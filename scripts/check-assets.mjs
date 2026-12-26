import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const registryFiles = ['assets.json', 'avatars.json'];
const registries = registryFiles.map((file) => ({
  file,
  assets: JSON.parse(readFileSync(join(root, 'src/assets/registry', file), 'utf8')),
}));
const errors = [];

const assets = registries.flatMap((registry) => registry.assets);
const globalIds = new Set();
for (const asset of assets) {
  if (!asset.id || globalIds.has(asset.id)) errors.push(`Identifiant absent ou dupliqué : ${asset.id}.`);
  globalIds.add(asset.id);
}

if (assets.length === 0) errors.push('Le registre doit contenir au moins un asset.');

for (const asset of assets) {
  if (!asset.path || !asset.alt || !asset.type) errors.push(`Métadonnées incomplètes pour ${asset.id}.`);
  if (!Number.isInteger(asset.width) || !Number.isInteger(asset.height)) errors.push(`Dimensions invalides pour ${asset.id}.`);
  if (!Number.isInteger(asset.maxBytes) || asset.maxBytes <= 0) errors.push(`Budget invalide pour ${asset.id}.`);
  if (!Array.isArray(asset.ageBands) || asset.ageBands.length === 0) errors.push(`Tranche d’âge absente pour ${asset.id}.`);

  const publicPath = join(root, 'public', asset.path ?? '');
  if (!existsSync(publicPath)) {
    errors.push(`Fichier introuvable pour ${asset.id} : public/${asset.path}`);
    continue;
  }

  const bytes = statSync(publicPath).size;
  if (bytes > asset.maxBytes) errors.push(`${asset.id} dépasse son budget : ${bytes}/${asset.maxBytes} octets.`);
}

if (errors.length > 0) {
  console.error(`Validation des assets en échec :\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

console.log(`${assets.length} assets effectifs validés dans ${registryFiles.length} registres.`);
