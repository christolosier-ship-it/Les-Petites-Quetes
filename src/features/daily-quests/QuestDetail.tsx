import { useLayoutEffect, useRef, useState } from 'react';
import { getAssetUrl } from '../../assets/registry/catalog';
import type { QuestTemplate } from '../../domain/quest/QuestTemplateTypes';
import { speakText, stopSpeaking } from '../../platform/audio/speakText';

interface QuestDetailProps {
  template: QuestTemplate;
  waiting: boolean;
  narration: boolean;
  onBack: () => void;
  onValidate: () => Promise<void>;
}

function ActionIcon() {
  return <span aria-hidden="true"><img src={getAssetUrl('book.quest-actions')} alt="" /></span>;
}

export function QuestDetail({ template, waiting, narration, onBack, onValidate }: QuestDetailProps) {
  const panel = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const help = template.requiresAdultHelp ? 'Fais cette quête avec un adulte.' : '';

  useLayoutEffect(() => {
    const dialog = panel.current!;
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute('open', '');
    return () => {
      stopSpeaking();
      dialog.close?.();
    };
  }, []);

  function listen() {
    const text = [help, template.instruction, ...template.steps.map(step => step.instruction)].filter(Boolean).join(' ');
    setMessage(speakText(text, narration) ? '' : 'La lecture à voix haute est indisponible sur cet appareil.');
  }

  async function validate() {
    if (busy || waiting) return;
    stopSpeaking();
    setBusy(true);
    try {
      await onValidate();
    } catch {
      setBusy(false);
      setMessage('La quête n’a pas été enregistrée. Réessaie avec un adulte.');
    }
  }

  return (
    <dialog ref={panel} className="quest-detail" data-quest-detail aria-labelledby="quest-title"
      onCancel={event => { event.preventDefault(); if (!busy) onBack(); }}>
      <div className="quest-sheet">
        <div className="quest-copy">
          <img src={getAssetUrl(template.illustrationId)} alt="" />
          <div>
            <h2 id="quest-title">{template.title}</h2>
            <p>{template.instruction}</p>
            {template.steps.length > 0 && <ol>{template.steps.map(step => <li key={step.id}>{step.instruction}</li>)}</ol>}
            {help && <strong>{help}</strong>}
          </div>
        </div>
        <div className="quest-controls">
          {waiting && <p role="status">Ta demande est déjà envoyée. Ton adulte va la regarder.</p>}
          {!narration && <p>La lecture à voix haute est désactivée.</p>}
          {message && <p role="alert">{message}</p>}
          <div className="quest-actions">
            <button type="button" disabled={!narration || busy} onClick={listen}><ActionIcon />Écouter</button>
            <button type="button" data-action="finish-quest" disabled={busy || waiting} onClick={() => void validate()}><ActionIcon />Valider</button>
            <button type="button" disabled={busy} onClick={onBack}><ActionIcon />Retour</button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
