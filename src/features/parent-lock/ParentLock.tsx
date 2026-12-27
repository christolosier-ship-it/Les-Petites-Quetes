import { OpeningBook } from '../../components/layout/OpeningBook';
import { appCopy } from '../../content/validation/appCopy';
import { useState, type FormEvent } from 'react';
import { Button } from '../../components/primitives/Button';

import { Field } from '../../components/primitives/Field';

interface ParentLockProps {
  readonly onUnlock: (pin: string) => boolean;
  readonly onBack: () => void;
}

export function ParentLock({ onUnlock, onBack }: ParentLockProps) {
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    setMessage('');
    if (!/^\d{4}$/.test(pin)) {
      setMessage('Choisis quatre chiffres.');
      return;
    }
    if (!onUnlock(pin)) setMessage('Le code ne correspond pas.');
  }

  return (
    <OpeningBook>
      <div className="first-page">
        <p className="page-number">{appCopy.parentSpaceLabel}</p>
        <h2>Entre ton code</h2>

        <form className="stack" onSubmit={(event) => void submit(event)}>
          <Field label="Code à quatre chiffres">
            <input
              className="story-pin" placeholder="· · · ·" type="password" inputMode="numeric"
              pattern="[0-9]{4}"
              maxLength={4}
              value={pin}
              onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 4))}
              aria-describedby={message ? 'pin-message' : undefined}
              autoComplete="off"
            />
          </Field>
          {message && <p className="form-message" id="pin-message" role="alert">{message}</p>}
          <div className="button-row">
            <Button type="submit">Ouvrir</Button>
            <Button variant="quiet" onClick={onBack}>Accueil</Button>
          </div>
        </form>
      </div>
    </OpeningBook>
  );
}
