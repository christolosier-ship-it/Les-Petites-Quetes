import { useState } from 'react';
import type { FamilyAppController } from '../../app/controller/FamilyAppController';
import { getAssetUrl } from '../../assets/registry/catalog';
import { QuestDetail } from './QuestDetail';
import { Card } from '../../components/primitives/Card';
import { findQuestTemplate } from '../../content/quests/builtinQuests';
import type { QuestOccurrence } from '../../domain/completion/QuestOccurrenceTypes';
import type { WorldId } from '../../domain/world/WorldDefinition';


import { findWorldDefinition } from '../../content/world/worldCatalog';
import { SystemClock } from '../../platform/clock/SystemClock';

const periods = [
  { title: 'Matin', moments: ['morning'] },
  { title: 'Repas', moments: ['before-meal', 'after-meal'] },
  { title: 'Après-midi', moments: ['after-school'] },
  { title: 'Soir', moments: ['evening', 'bedtime'] },
];

interface ChildQuestListProps {
  readonly app: FamilyAppController;
  readonly childId: string;
  readonly worldId?: WorldId;
}

export function ChildQuestList({ app, childId, worldId }: ChildQuestListProps) {
  const [selectedId, setSelectedId] = useState<string>();
  const [notice, setNotice] = useState('');
  const scheduleFor = (occurrence: QuestOccurrence) => app.state.schedules.find((candidate) => candidate.id === occurrence.scheduleId);
  const today = new SystemClock().todayLocal();
  const occurrences = app.state.occurrences
    .filter((item) => {
      const schedule = scheduleFor(item);
      return item.childId === childId && (!worldId || item.worldId === worldId) && !item.deletedAt && !!schedule &&
        !schedule.deletedAt && !schedule.isSuspended && (['available', 'started', 'validation-requested'].includes(item.status)
        || (item.status === 'completed' && item.localDate === today));
    })
    .sort((left, right) => {
      const leftOptional = scheduleFor(left)?.priority === 'optional' ? 1 : 0;
      const rightOptional = scheduleFor(right)?.priority === 'optional' ? 1 : 0;
      return leftOptional - rightOptional || left.localDate.localeCompare(right.localDate);
    });

  const selected = occurrences.find((item) => item.id === selectedId);
  const templateFor = (occurrence: QuestOccurrence) => findQuestTemplate(occurrence.questTemplateId, app.state.customQuestTemplates);

  function openQuest(occurrenceId: string) {
    setSelectedId(occurrenceId);
    setNotice('');
  }

  async function finish(occurrence: QuestOccurrence) {
    const schedule = scheduleFor(occurrence);
    await app.finishQuest(occurrence.id);
    setSelectedId(undefined);
    if (schedule?.validationMode !== 'child') setNotice('Ta demande est partie vers ton adulte. Tu peux retourner jouer.');
  }

  const template = selected && templateFor(selected);

  function entry(q: QuestOccurrence) {
    const template = templateFor(q);
    if (!template) return null;
    const complete = q.status === 'completed';
    const world = findWorldDefinition(q.worldId);
    return <button key={q.id} className="child-quest-card paper-task" data-occurrence-id={q.id}
      disabled={complete} onClick={() => openQuest(q.id)}>
      <img src={getAssetUrl(template.illustrationId)} alt="" />
      <span><strong>{template.title}</strong>
        <small>{complete ? '✓ Validée' : q.status === 'validation-requested' ? 'En attente de ton adulte'
          : scheduleFor(q)?.priority === 'optional' ? 'À choisir' : world.shortName}</small>
      </span>
    </button>;
  }

  const free = occurrences.filter(q => q.dayMoment === 'anytime');
  const hour = new Date().getHours();
  const now = hour < 11 ? 0 : hour < 14 ? 1 : hour < 18 ? 2 : 3;
  return (
    <section aria-label="Carnet de quêtes">
      {selected && template && <QuestDetail template={template}
        narration={app.state.settings.narrationEnabled} waiting={selected.status === 'validation-requested'}
        onValidate={() => finish(selected)} onBack={() => setSelectedId(undefined)} />}
      {notice && <Card className="notice-card"><strong role="status">{notice}</strong></Card>}
      {worldId ? <div className="local-quests">
        {occurrences.length ? occurrences.map(entry) : <p>Aucune quête ici pour le moment. Ouvre ton carnet pour voir les autres.</p>}
      </div> : <div className="spread">
        <section><h3>Ma journée</h3>
          {periods.map((group, index) => {
            const list = occurrences.filter(q => group.moments.includes(q.dayMoment));
            return <div key={group.title} className="timeline-row" aria-current={index === now ? 'time' : undefined}>
              <img src={getAssetUrl('book.time' + index)} alt="" />
              <div><h4>{group.title}</h4>{list.length ? list.map(entry) : <small>Temps libre</small>}</div>
            </div>;
          })}
        </section>
        <section><h3>Quand je veux</h3>
          <div className="free-tasks">{free.map(entry)}</div>
          {!free.length && <p>Les quêtes sans horaire apparaîtront ici.</p>}
        </section>
      </div>}
    </section>
  );
}
