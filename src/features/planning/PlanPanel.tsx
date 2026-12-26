import { useState } from 'react';
import type { FamilyAppController } from '../../app/controller/FamilyAppController';
import { defaultPlan, type DayPlan } from '../../application/model/DayPlan';
import { Button } from '../../components/primitives/Button';
import { worldCatalog } from '../../content/world/worldCatalog';
import type { ChildProfile } from '../../domain/child/ChildProfile';
import { WEEKDAYS } from '../../domain/shared/types';

type Props = { app: FamilyAppController };

function toggle<T>(values: readonly T[], item: T) {
  return values.includes(item) ? values.filter(value => value !== item) : [...values, item];
}

export function PlanPanel({ app }: Props) {
  const profiles = app.state.children.filter(child => !child.deletedAt && !child.isArchived);
  const child = profiles.find(profile => profile.id === app.state.settings.activeChildId) ?? profiles[0];
  if (!child) return <p>Crée un profil dans Enfants pour préparer son programme.</p>;
  return <section className="day-plan">
    <select aria-label="Programme de" value={child.id} onChange={event => void app.selectChild(event.target.value)}>
      {profiles.map(profile => <option key={profile.id} value={profile.id}>{profile.displayName}</option>)}
    </select>
    <Editor key={child.id} child={child} app={app} />
  </section>;
}

function Editor({ child, app }: Props & { child: ChildProfile }) {
  const saved = app.state.settings.plans?.[child.id];
  const [plan, setPlan] = useState<DayPlan>(saved ?? defaultPlan);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const variants = app.builtinTemplates.filter(q => q.ageBands.includes(child.ageBand));
  function change(patch: Partial<DayPlan>) {
    setPlan({ ...plan, ...patch });
    setMessage('');
  }
  async function save() {
    setBusy(true);
    try {
      await app.savePlan(child.id, plan);
      setMessage(plan.enabled ? 'Programme enregistré. Le carnet est prêt.' : 'Suggestions en pause. Les missions des parents sont conservées.');
    } catch { setMessage('Le programme n’a pas été enregistré.'); }
    finally { setBusy(false); }
  }
  return <div className="spread">
    <section>
      <h3>Le rythme de {child.displayName}</h3>
      <label><input type="checkbox" checked={plan.enabled} onChange={() => change({ enabled: !plan.enabled })} /> Préparer le carnet chaque jour</label>
      <p>Les quêtes ajoutées par la famille passent en premier. Les propositions non commencées sont renouvelées chaque matin.</p>
      <label>Quêtes par jour, routines comprises
        <select value={plan.target} onChange={e => change({ target: Number(e.target.value) })}>
          {Array.from({ length: 10 }, (_, i) => <option key={i} value={i + 1}>{i + 1}{['', '', ' · Tranquille', '', ' · Équilibré', '', '', ' · Aventurier'][i]}</option>)}
        </select>
      </label>
      <label>Validation des propositions
        <select value={plan.mode} onChange={e => change({ mode: e.target.value as DayPlan['mode'] })}>
          <option value="trust">Confiance · en groupe</option>
          <option value="alone">Autonomie · par l’enfant</option>
          <option value="guided">Accompagnement · une par une</option>
        </select>
      </label>
      <small>Les missions avec aide restent à valider ensemble.</small>
      <h4>Jours d’école</h4>
      <div className="button-row">{WEEKDAYS.map((day, i) => <button key={day} aria-pressed={plan.schoolDays.includes(day)}
        onClick={() => change({ schoolDays: toggle(plan.schoolDays, day) })}>{['Lu','Ma','Me','Je','Ve','Sa','Di'][i]}</button>)}</div>
      <label><input type="checkbox" checked={plan.outdoors} onChange={() => change({ outdoors: !plan.outdoors })} /> Proposer des sorties</label>
      <label><input type="checkbox" checked={plan.plant} onChange={() => change({ plant: !plan.plant })} /> Une plante à arroser</label>
      <Button disabled={busy} onClick={() => void save()}>{!saved?.enabled && plan.enabled ? 'Activer le programme' : 'Enregistrer'}</Button>
      <p role="status">{message}</p>
    </section>
    <section>
      <h3>Découvertes et routines</h3>
      <p>Sans sélection, tous les thèmes participent à la rotation. Les routines restent prioritaires.</p>
      <div className="button-row">{worldCatalog.map(world => <button key={world.id} aria-pressed={plan.themes.includes(world.id)}
        onClick={() => change({ themes: toggle(plan.themes, world.id) })}>{world.shortName}</button>)}</div>
      <h4>Les gestes du quotidien</h4>
      <p>Choisis les routines à répéter ou écarte une mission. Les chiffres indiquent les réussites de {child.displayName}.</p>
      {worldCatalog.map(world => <details key={world.id}>
        <summary>{world.name}</summary>
        {variants.filter(q => q.worldId === world.id).map(q => {
          const id = q.familyId;
          const count = app.state.occurrences.filter(o => !o.deletedAt && o.childId === child.id && o.questFamilyId === id && o.status === 'completed').length;
          return <label key={id}>{q.title} · {count}
            <select value={plan.routines.includes(id) ? 'daily' : plan.excluded.includes(id) ? 'off' : 'rotate'}
              onChange={e => change({
                routines: [...plan.routines.filter(v => v !== id), ...(e.target.value === 'daily' ? [id] : [])],
                excluded: [...plan.excluded.filter(v => v !== id), ...(e.target.value === 'off' ? [id] : [])],
              })}>
              <option value="rotate">En rotation</option><option value="daily">Routine</option><option value="off">Exclure</option>
            </select>
          </label>;
        })}
      </details>)}
      {plan.routines.length > plan.target && <p role="alert">Il y a plus de routines que de places. Les premières seront prioritaires.</p>}
    </section>
  </div>;
}
