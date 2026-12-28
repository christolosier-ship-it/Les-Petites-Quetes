import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';

const executablePath = process.env.CHROME_BIN ?? ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(existsSync);
if (!executablePath) throw new Error('Chrome ou Chromium est requis.');

const preview = spawn(process.execPath, [join(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--host', '127.0.0.1', '--strictPort'], { stdio: 'ignore' });
const url = 'http://127.0.0.1:4173/';

async function waitForPreview() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try { if ((await fetch(url)).ok) return; } catch { /* démarrage */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('La prévisualisation ne répond pas.');
}

async function clickButton(page, text) {
  const clicked = await page.$$eval('button', (buttons, expected) => {
    const button = buttons.find((candidate) => !candidate.disabled && candidate.textContent?.includes(expected));
    if (!button) return false;
    button.click();
    return true;
  }, text);
  if (!clicked) throw new Error(`Bouton introuvable : ${text}`);
}

async function clickLabel(page, text) {
  const clicked = await page.$$eval('label', (labels, expected) => {
    const label = labels.find((candidate) => candidate.textContent?.includes(expected));
    if (!label) return false;
    label.click();
    return true;
  }, text);
  if (!clicked) throw new Error(`Libellé introuvable : ${text}`);
}

async function selectByLabel(page, labelText, value) {
  const selected = await page.$$eval('label', (labels, args) => {
    const select = labels.find((candidate) => candidate.textContent?.includes(args.labelText))?.querySelector('select');
    if (!select) return false;
    select.value = args.value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }, { labelText, value });
  if (!selected) throw new Error(`Sélecteur introuvable : ${labelText}`);
}

async function waitForText(page, text) {
  await page.waitForFunction((expected) => document.body.textContent?.includes(expected), { timeout: 15_000 }, text);
}

async function assertNoOverflow(page, label) {
  if (!(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1))) throw new Error(`${label} déborde horizontalement.`);
}

async function readState(page) {
  return page.evaluate(() => new Promise((resolve, reject) => {
    const request = indexedDB.open('les-petites-quetes', 2);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      const get = database.transaction('familyState', 'readonly').objectStore('familyState').get('current');
      get.onerror = () => reject(get.error);
      get.onsuccess = () => { resolve(get.result?.value); database.close(); };
    };
  }));
}

let browser;
try {
  await waitForPreview();
  browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox', '--disable-gpu'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'networkidle0' });

  await page.waitForSelector('.opening-book');
  await assertNoOverflow(page, 'Premier profil');
  await page.type('input[maxlength="30"]', 'Maddie');
  await clickButton(page, 'Continuer');
  await clickLabel(page, 'usage familial privé');
  await page.waitForSelector('input[pattern="[0-9]{4}"]');
  await page.type('input[pattern="[0-9]{4}"]', '1234');
  await clickButton(page, 'Ouvrir les univers');
  await page.waitForSelector('.world-tile-grid');

  const initial = await readState(page);
  if (initial.occurrences.filter(q => q.status === 'available').length !== 5) throw new Error('Cinq quêtes attendues au premier lancement.');
  const tileCount = await page.$$eval('[data-world-tile]', (tiles) => tiles.length);
  if (tileCount !== 8) throw new Error(`Huit univers attendus, ${tileCount} trouvés.`);
  if (!(await page.$('[data-world-tile="world.firefly-forest"] .world-notification'))) throw new Error('Pastille forêt absente.');

  const worlds = await page.$$eval('[data-world-tile]', (tiles) => tiles.map((tile) => tile.dataset.worldTile));
  for (const id of worlds) {
    await page.click(`[data-world-tile="${id}"]`);
    await page.waitForSelector(`[data-world-space="${id}"] .parallax-scene[data-world-id="${id}"]`);
    if (id === 'world.mouse-house') {
      await page.waitForSelector('.mouse-kitchen .target-lamp');
      if (await page.$('[data-dev-scene-tools], .target-bowl')) throw new Error('Cuisine initiale incorrecte.');
      await page.click('.quest-stepper button:last-child');
      await page.waitForSelector('.target-bowl');
      await page.click('.quest-stepper button:first-child');
      await page.waitForSelector('.target-bowl', { hidden: true });
      await page.click('.target-lamp');
      await page.waitForSelector('.kitchen-stage .shower');
      await page.evaluate(async () => {
        const files = ['tartine', 'pantry', 'bakery', 'great-oak', 'inside', 'work', 'rooms', 'oak-0', 'oak-1', 'oak-2', 'oak-3'];
        await Promise.all(files.map(async name => {
          const image = new Image();
          image.src = '/book/' + name + '.webp';
          await image.decode();
          if (!image.naturalWidth) throw new Error(name);
        }));
        for (let count = 1; count <= 150; count++) {
          document.querySelector('.quest-stepper button:last-child').click();
          const selector = count === 150 ? '.oak-replay' : count >= 13 ? '[data-goal="' + count + '"]' : '.mouse-kitchen';
          let loaded = false;
          for (let retry = 0; retry < 100; retry++) {
            await new Promise(resolve => requestAnimationFrame(resolve));
            if (!document.querySelector(selector)) continue;
            loaded = true;
            break;
          }
          if (!loaded) throw new Error('Découverte absente à ' + count);
          if (count >= 13 && count < 150) {
            const room = document.querySelector('.oak-stage').getBoundingClientRect();
            const prop = document.querySelector(selector).getBoundingClientRect();
            const x = (prop.left + prop.width / 2 - room.left) / room.width;
            const y = (prop.top + prop.height / 2 - room.top) / room.height;
            if (!(prop.width > 0 && prop.height > 0 && x > 0 && x < 1 && y > 0 && y < 1)) {
              throw new Error('Découverte hors cadre à ' + count);
            }
            if (count === 90) {
              const bed = document.querySelector('[data-goal="90"]');
              if (Math.abs(prop.width / prop.height - 1) > .02 || prop.height / room.height < .6) {
                throw new Error('Le lit a perdu ses proportions.');
              }
              bed.click();
              await new Promise(resolve => requestAnimationFrame(resolve));
              if (bed.getBoundingClientRect().bottom !== prop.bottom) throw new Error('Le lit quitte son appui.');
            }
          }
        }
        const replay = document.querySelector('.oak-replay');
        replay.click();
        await new Promise(resolve => requestAnimationFrame(resolve));
        if (replay.isConnected) throw new Error('La fête ne redémarre pas.');
      });
      await page.click('.quest-stepper button:first-child');
      await page.waitForSelector('[data-goal="149"]');
    }
    if (await page.$('iframe')) throw new Error(`Contenu embarqué inattendu dans ${id}.`);
    await clickButton(page, 'Mes univers');
    await page.waitForSelector('.world-tile-grid');
  }
  await page.click('[data-world-tile="world.firefly-forest"]');
  if (await page.$('[data-dev-scene-tools]')) throw new Error('Outils de développement visibles.');
  await clickButton(page, 'Mes quêtes');
  await page.click('.child-quest-card');
  await page.waitForSelector('dialog[open]');
  for (const [width, height] of [[320, 640], [844, 390], [1024, 768], [390, 844]]) {
    await page.setViewport({ width, height });
    const good = await page.$$eval('dialog[open] button', buttons =>
      buttons.map(b => b.textContent).join('/') === 'Écouter/Valider/Retour' && buttons.every(button => {
        const rect = button.getBoundingClientRect();
        return rect.width >= 80 && rect.height >= 64 && rect.right <= innerWidth && rect.bottom <= innerHeight;
      }));
    if (!good) throw new Error('Commandes de quête inadaptées à ' + width);
  }
  await page.click('[data-action="finish-quest"]');
  await waitForText(page, 'Ta demande est partie vers ton adulte');

  await clickButton(page, 'Accueil');
  await clickButton(page, 'Espace parent');
  await page.waitForSelector('input[pattern="[0-9]{4}"]');
  await page.type('input[pattern="[0-9]{4}"]', '1234');
  await clickButton(page, 'Ouvrir');
  await waitForText(page, 'À valider en famille');
  await clickButton(page, 'Valider');
  await waitForText(page, 'Aucune demande en attente');

  await clickButton(page, 'Programme');
  await waitForText(page, 'Découvertes et routines');
  await assertNoOverflow(page, 'Programme');
  await clickButton(page, 'Famille');
  await page.click('.family-index > details:nth-child(3) > summary');
  await assertNoOverflow(page, 'Réglages');
  await page.click('.family-index > details:nth-child(2) > summary');
  await assertNoOverflow(page, 'Progrès');
  await page.click('.family-index summary');
  await assertNoOverflow(page, 'Profils');
  const profileForm = await page.$('.panel-grid form');
  if (!profileForm) throw new Error('Formulaire de profil introuvable.');
  const nameInput = await profileForm.$('input[maxlength="30"]');
  if (!nameInput) throw new Error('Champ prénom introuvable.');
  await nameInput.type('Nais');
  await selectByLabel(page, 'Tranche d’âge', '6-8');
  await clickButton(page, 'Créer le profil');
  await waitForText(page, 'Nais');

  await clickButton(page, 'Quêtes');
  await page.type('.quest-search', 'armure');
  await page.waitForSelector('.library-group[open] .quest-template-card');
  await assertNoOverflow(page, 'Recherche');
  await page.click('.quest-search', { clickCount: 3 });
  await page.keyboard.press('Backspace');
  await selectByLabel(page, 'Univers', 'world.dragon-mountain');
  await selectByLabel(page, 'Tranche d’âge', '3-5');
  await waitForText(page, 'L’armure du matin');
  await page.$$eval('.quest-template-card', (cards) => {
    const card = cards.find((candidate) => candidate.textContent?.includes('L’armure du matin'));
    [...(card?.querySelectorAll('button') ?? [])].find((button) => button.textContent?.includes('Préparer'))?.click();
  });
  await clickLabel(page, 'Nais');
  await clickButton(page, 'Ajouter la quête');

  let state = await readState(page);
  for (let attempt = 0; attempt < 30 && !state.occurrences.some(item => !item.scheduleId.startsWith('daily:') && item.questTemplateId === 'family.morning.dress.6-8'); attempt++) {
    await new Promise(resolve => setTimeout(resolve, 100));
    state = await readState(page);
  }
  const variants = new Set(state.occurrences.filter((item) => !item.scheduleId.startsWith('daily:') && item.questFamilyId === 'family.morning.dress').map((item) => item.questTemplateId));
  if (!variants.has('family.morning.dress.3-5') || !variants.has('family.morning.dress.6-8')) throw new Error('Variantes d’âge incomplètes.');

  await page.setViewport({ width: 768, height: 1024, deviceScaleFactor: 1 });
  await assertNoOverflow(page, 'La tablette');
  await page.setViewport({ width: 1366, height: 900, deviceScaleFactor: 1 });
  await assertNoOverflow(page, 'Le bureau');

  await page.evaluate(async () => navigator.serviceWorker.ready);
  await page.setOfflineMode(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.app-shell');
  await page.waitForSelector('.cover');
  await page.click('.journal-link');
  await page.waitForSelector('.timeline-row');
  await assertNoOverflow(page, 'Carnet hors ligne');
  await clickButton(page, 'Accueil');
  await page.click('.parents-link');
  await page.waitForSelector('.opening-book .story-art');
  await page.waitForFunction(() => document.querySelector('.opening-book .story-art')?.naturalWidth === 960);
  await page.setOfflineMode(false);

  // Un deuxième foyer démarre sans code, puis active et retire le verrou.
  const context = await browser.createBrowserContext();
  const family = await context.newPage();
  await family.setViewport({ width: 1024, height: 768 });
  await family.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await family.goto(url, { waitUntil: 'networkidle0' });
  await family.waitForSelector('.turn-cover', { hidden:true });
  await family.type('input[maxlength="30"]', 'Lou');
  await clickButton(family, 'Continuer');
  await clickLabel(family, 'Sans code');
  await clickLabel(family, 'usage familial privé');
  await clickButton(family, 'Ouvrir les univers');
  await family.waitForSelector('.world-tile-grid');
  await family.reload();
  await family.waitForSelector('.parents-link');
  await family.click('.parents-link');
  await waitForText(family, 'À valider en famille');
  async function accessSettings() {
    await clickButton(family, 'Famille');
    await family.click('.family-index > details:nth-child(3) > summary');
  }
  await accessSettings();
  await family.type('[aria-label="Nouveau code parent"]', '0572');
  await clickButton(family, 'Créer un code');
  await waitForText(family, 'Code enregistré.');
  await clickButton(family, 'Accueil');
  await family.click('.parents-link');
  await family.waitForSelector('.story-pin');
  await family.type('.story-pin', '0572');
  await clickButton(family, 'Ouvrir');
  await waitForText(family, 'À valider en famille');
  await accessSettings();
  await clickButton(family, 'Retirer le code');
  await clickButton(family, 'Confirmer le retrait');
  await waitForText(family, 'Accès sans code activé.');
  await family.reload();
  await family.waitForSelector('.parents-link');
  await family.click('.parents-link');
  await waitForText(family, 'À valider en famille');
  await context.close();

  console.log('Smoke V3 conforme : univers, validation, profils, variantes, responsive et hors ligne.');
} finally {
  if (browser) await browser.close();
  if (preview.exitCode === null) preview.kill('SIGTERM');
}
