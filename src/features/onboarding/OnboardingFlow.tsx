import { OpeningBook } from '../../components/layout/OpeningBook';
import { useState, type FormEvent } from 'react';
import type { FamilyAppController } from '../../app/controller/FamilyAppController';
import { AvatarImage } from '../../components/profile/AvatarImage';
import { Button } from '../../components/primitives/Button';
import { Field } from '../../components/primitives/Field';
import { avatarsForAgeBand, defaultAvatarForAge } from '../../content/avatars/avatarCatalog';
import type { AgeBand, ReadingLevel, ValidationMode } from '../../domain/shared/types';

interface OnboardingFlowProps {
  readonly app: FamilyAppController;
  readonly onComplete: () => void;
}

export function OnboardingFlow({ app, onComplete }: OnboardingFlowProps) {
  const [automatic, setAutomatic] = useState(true);
  const [step, setStep] = useState(0);
  const [privateUseConfirmed, setPrivateUseConfirmed] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [ageBand, setAgeBand] = useState<AgeBand>('3-5');
  const [readingLevel, setReadingLevel] = useState<ReadingLevel>('visual');
  const [avatarId, setAvatarId] = useState(defaultAvatarForAge('3-5'));
  const [withPin, setWithPin] = useState(true);
  const [pin, setPin] = useState('');
  const [validationMode, setValidationMode] = useState<ValidationMode>('parent');
  function suggestions(band: AgeBand) {
    const seen = new Set<string>();
    return app.builtinTemplates.filter(template => {
      if (template.ageBands[0] !== band || seen.has(template.worldId)) return false;
      seen.add(template.worldId);
      return true;
    }).sort((a, b) => Number(b.worldId === 'world.mouse-house') - Number(a.worldId === 'world.mouse-house'));
  }
  const [questIds, setQuestIds] = useState<readonly string[]>(() => suggestions('3-5').slice(0, 3).map(template => template.id));
  const [message, setMessage] = useState('');
  const suggestedTemplates = suggestions(ageBand);

  function changeAgeBand(nextAgeBand: AgeBand) {
    setAgeBand(nextAgeBand);
    setReadingLevel(nextAgeBand === '3-5' ? 'visual' : nextAgeBand === '6-8' ? 'short-text' : 'independent');
    setAvatarId(defaultAvatarForAge(nextAgeBand));
    setQuestIds(suggestions(nextAgeBand).slice(0, 3).map((template) => template.id));
  }

  function toggleQuest(id: string) {
    setQuestIds((current) => current.includes(id)
      ? current.filter((candidate) => candidate !== id)
      : current.length < 3 ? [...current, id] : current);
  }

  async function finish(event: FormEvent) {
    event.preventDefault();
    setMessage('');
    try {
      await app.completeOnboarding({
        pin: withPin ? pin : null,
        child: { displayName, ageBand, readingLevel, avatarId },
        defaultValidationMode: validationMode,
        automatic,
        suggestedTemplateIds: questIds,
      });
      onComplete();
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : 'Premier lancement impossible.');
    }
  }

  return (
    <OpeningBook first>
      {step === 0 ? (
        <form className="first-page" key="child" onSubmit={event => {
          event.preventDefault();
          if (displayName.trim()) setStep(1);
        }}>
          <p className="page-number">1 / 2 · Mon profil</p>
          <h2>Qui part à l’aventure ?</h2>
          <Field label="Prénom ou pseudonyme">
            <input value={displayName} maxLength={30} required autoComplete="off" placeholder="Ton prénom"
              onChange={event => setDisplayName(event.target.value)} />
          </Field>
          <fieldset className="paper-choices">
            <legend>Ton âge</legend>
            {(['3-5', '6-8', '9-10'] as const).map(band =>
              <label key={band}>
                <input type="radio" name="age" checked={ageBand === band} onChange={() => changeAgeBand(band)} />
                {band.replace('-', '–')} ans
              </label>)}
          </fieldset>
          <fieldset className="paper-choices portraits">
            <legend>Ton personnage</legend>
            {avatarsForAgeBand(ageBand).map(avatar =>
              <label key={avatar.id}>
                <input type="radio" name="avatar" aria-label={avatar.label} checked={avatarId === avatar.id} onChange={() => setAvatarId(avatar.id)} />
                <AvatarImage assetId={avatar.assetId} className="portrait" />
              </label>)}
          </fieldset>
          <Button type="submit" disabled={!displayName.trim()}>Continuer</Button>
        </form>
      ) : (
        <form className="first-page" key="adult" onSubmit={event => {
          if (!privateUseConfirmed || (withPin && pin.length !== 4) || !questIds.length) { event.preventDefault(); return; }
          void finish(event);
        }}>
          <p className="page-number">2 / 2 · Pour les parents</p>
          <h2>Accès aux parents</h2>
          <fieldset className="paper-choices">
            <legend className="sr-label">Accès à l’espace parents</legend>
            <label><input type="radio" name="access" checked={withPin} onChange={() => setWithPin(true)} />Avec code</label>
            <label><input type="radio" name="access" checked={!withPin} onChange={() => { setWithPin(false); setPin(''); }} />Sans code</label>
          </fieldset>
          {withPin ?
          <Field label="Code parent à quatre chiffres">
            <input className="story-pin" type="password" inputMode="numeric" pattern="[0-9]{4}" required autoComplete="new-password"
              placeholder="· · · ·" maxLength={4} value={pin} onChange={event => setPin(event.target.value.replace(/\D/g, '').slice(0, 4))} />
          </Field> : <p>Tout le monde pourra ouvrir l’espace parents et valider des quêtes sur cet appareil.</p>}
          <p>{automatic ? 'Le carnet de ' + displayName.trim() + ' se remplit chaque jour avec cinq quêtes.' : 'Tu choisiras les quêtes du carnet.'} Les données restent sur cet appareil.</p>
          <details className="opening-options">
            <summary>Personnaliser le carnet</summary>
            <Field label="Niveau de lecture"><select value={readingLevel} onChange={event => setReadingLevel(event.target.value as ReadingLevel)}><option value="visual">Principalement visuel</option><option value="short-text">Phrases courtes</option><option value="independent">Lecture autonome</option></select></Field>
            <Field label="Validation par défaut"><select value={validationMode} onChange={event => setValidationMode(event.target.value as ValidationMode)}><option value="parent">Par un adulte</option><option value="together">Ensemble</option><option value="child">Par l’enfant</option></select></Field>
            <label><input type="checkbox" checked={automatic} onChange={event => setAutomatic(event.target.checked)} /> Préparer le carnet chaque jour</label>
            <fieldset><legend>Premières quêtes · 1 à 3</legend>
              {suggestedTemplates.map(template => <label key={template.id}>
                <input type="checkbox" checked={questIds.includes(template.id)} disabled={questIds.length === 3 && !questIds.includes(template.id)}
                  onChange={() => toggleQuest(template.id)} /> {template.title}
              </label>)}
            </fieldset>
          </details>
          {!questIds.length && <p role="alert">Choisis au moins une quête dans « Personnaliser le carnet ».</p>}
          <label className="family-use"><input type="checkbox" required checked={privateUseConfirmed}
            onChange={event => setPrivateUseConfirmed(event.target.checked)} /> Je confirme un usage familial privé.</label>
          {message && <p className="form-message" role="alert">{message}</p>}
          <div className="button-row">
            <Button variant="quiet" onClick={() => setStep(0)}>Retour</Button>
            <Button type="submit" disabled={!privateUseConfirmed || (withPin && pin.length !== 4) || !questIds.length}>Ouvrir les univers</Button>
          </div>
        </form>
      )}
    </OpeningBook>
  );
}
