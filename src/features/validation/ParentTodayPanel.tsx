import { isSuggestion } from '../../application/model/DayPlan';
import { groupable } from '../../application/services/dayPlanner';
import { getAssetUrl } from '../../assets/registry/catalog';
import type { FamilyAppController } from '../../app/controller/FamilyAppController';
import { Button } from '../../components/primitives/Button';
import { Card } from '../../components/primitives/Card';
import { findQuestTemplate } from '../../content/quests/builtinQuests';
import type { QuestOccurrence } from '../../domain/completion/QuestOccurrenceTypes';

import { SystemClock } from '../../platform/clock/SystemClock';

interface ParentTodayPanelProps {
  readonly onPlan: () => void;
  readonly onManage: () => void;
  readonly app: FamilyAppController;
}

const statusLabels: Readonly<Record<QuestOccurrence['status'], string>> = {
  upcoming: 'à venir',
  available: 'disponible',
  started: 'commencée',
  'validation-requested': 'validation demandée',
  completed: 'terminée',
  postponed: 'reportée',
  ignored: 'laissée de côté',
};

export function ParentTodayPanel({ app, onManage, onPlan }: ParentTodayPanelProps) {
  const profiles = app.state.children.filter(child => !child.deletedAt && !child.isArchived);
  const current = profiles.find(child => child.id === app.state.settings.activeChildId) ?? profiles[0];
  const today = new SystemClock().todayLocal();
  const batch = current ? groupable(app.state, current.id, today) : [];
  const total = app.state.occurrences.filter(q => !q.deletedAt && q.childId === current?.id &&
    q.status === 'completed' && q.localDate === today).length;
  const activeSchedule = (item: QuestOccurrence) => {
    const schedule = app.state.schedules.find((candidate) => candidate.id === item.scheduleId);
    return schedule !== undefined && !schedule.isSuspended && schedule.deletedAt === undefined;
  };
  const pending = app.state.occurrences.filter(
    (item) => item.childId === current?.id && item.deletedAt === undefined && item.status === 'validation-requested',
  );
  const open = app.state.occurrences.filter(
    (item) => item.childId === current?.id && item.deletedAt === undefined && activeSchedule(item) &&
      ['available', 'started', 'upcoming', 'postponed'].includes(item.status),
  );
  const recent = app.state.occurrences
    .filter((item) => item.childId === current?.id && item.deletedAt === undefined && ['completed', 'ignored'].includes(item.status) &&
      !(isSuggestion(item.scheduleId) && item.status === 'ignored' && item.revision === 1))
    .slice(-12)
    .reverse();

  function labels(occurrence: QuestOccurrence) {
    const quest = findQuestTemplate(occurrence.questTemplateId, app.state.customQuestTemplates);
    const child = app.state.children.find((item) => item.id === occurrence.childId);
    return { quest, child };
  }

  return (
    <div className="stack">
      {profiles.filter(child => child.id !== current?.id && app.state.occurrences.some(q =>
        q.childId === child.id && !q.deletedAt && q.status === 'validation-requested')).map(child =>
        <Button key={child.id} variant="secondary" onClick={() => void app.selectChild(child.id)}>Voir les demandes de {child.displayName}</Button>)}
      <section className="stack inbox" aria-labelledby="validation-title">
        <h3 id="validation-title">À valider en famille</h3>
        {current && batch.length > 1 && <Button onClick={() => void app.approveGroup(current.id, batch.map(q => q.id))}>
          Confirmer les {batch.length} quêtes de {current.displayName} · aujourd’hui
        </Button>}
        {pending.length === 0 && <p>Aucune demande en attente.</p>}
        {pending.map((item) => {
          const { quest, child } = labels(item);
          const requestedAt = item.validationRequestedAt
            ? new Date(item.validationRequestedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
            : 'heure inconnue';
          return (
            <Card key={item.id} className="action-card">
              <div>{quest && <img className="pending-art" alt="" src={getAssetUrl(quest.illustrationId)} />}<strong>{quest?.title ?? 'Quête'}</strong>{batch.includes(item) && <small> · En groupe</small>}<p>{child?.displayName} · demande à {requestedAt}</p><small>{quest?.instruction}</small></div>
              <div className="button-row"><Button onClick={() => void app.approveQuest(item.id)}>Valider</Button><Button variant="secondary" onClick={() => void app.requestJointReview(item.id)}>Regarder ensemble</Button><Button variant="quiet" onClick={() => void app.requestAnotherStep(item.id)}>Petite étape restante</Button></div>
            </Card>
          );
        })}
      </section>

      {current && <div className="daily-summary">
        <img src="/book/tree.webp" alt="" />
        <div><h3>La journée de {current.displayName}</h3>
          <p>{total} quête{total === 1 ? ' validée' : 's validées'} · {open.filter(q => q.status === 'available' || q.status === 'started').length} à faire</p>
          <div className="button-row">
            {!app.state.settings.plans?.[current.id]?.enabled && <Button onClick={onPlan}>Activer les quêtes automatiques</Button>}
            <Button variant="secondary" onClick={onManage}>Ajouter une quête</Button>
          </div>
        </div>
      </div>}
      <details className="fold"><summary>Quêtes en cours et à venir ({open.length})</summary>
      <div className="stack">
        {open.length === 0 && <Card><p>Aucune quête ouverte.</p></Card>}
        {open.map((item) => {
          const { quest, child } = labels(item);
          return (
            <Card key={item.id} className="list-card">
              <div><strong>{quest?.title ?? 'Quête'}</strong><p>{child?.displayName} · {new Date(item.localDate + 'T12:00:00').toLocaleDateString('fr-FR', {day:'numeric', month:'long'})} · {statusLabels[item.status]}</p></div>
              <div className="button-row"><Button variant="quiet" onClick={() => void app.postponeQuest(item.id)}>Demain</Button><Button variant="quiet" onClick={() => void app.ignoreQuest(item.id)}>Laisser de côté</Button></div>
            </Card>
          );
        })}
      </div></details>
      <details className="fold"><summary>Historique</summary>
        <div className="compact-list">{recent.length === 0 ? <p>Aucun passage enregistré.</p> : recent.map((item) => { const { quest, child } = labels(item); return <p key={item.id}><strong>{child?.displayName}</strong> · {quest?.title} · {statusLabels[item.status]}</p>; })}</div>
      </details>
    </div>
  );
}
