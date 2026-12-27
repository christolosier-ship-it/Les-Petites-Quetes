import { useState } from 'react';
import type { FamilyAppController } from '../../app/controller/FamilyAppController';
import { getAsset, getAssetUrl } from '../../assets/registry/catalog';
import { Button } from '../../components/primitives/Button';
import { Card } from '../../components/primitives/Card';
import { categoryLabels } from '../../content/copy/labels';
import { worldCatalog } from '../../content/world/worldCatalog';
import type { QuestTemplate } from '../../domain/quest/QuestTemplate';
import type { AgeBand, QuestCategoryId } from '../../domain/shared/types';
import type { WorldId } from '../../domain/world/WorldDefinition';
import { CustomQuestForm } from './CustomQuestForm';
import { CustomQuestManager } from './CustomQuestManager';
import { QuestScheduleForm } from './QuestScheduleForm';
import { RoutineManager } from './RoutineManager';

interface QuestLibraryPanelProps { readonly app: FamilyAppController; }
type QuestPanelMode = 'library' | 'custom' | 'routines';
type TemplateAction = 'schedule' | 'customize';

export function QuestLibraryPanel({ app }: QuestLibraryPanelProps) {
  const [mode, setMode] = useState<QuestPanelMode>('library');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<WorldId>();
  const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const [category, setCategory] = useState<'all' | QuestCategoryId>('all');
  const [worldId, setWorldId] = useState<'all' | WorldId>('all');
  const [ageBand, setAgeBand] = useState<AgeBand>(app.state.children.find((child) => child.id === app.state.settings.activeChildId)?.ageBand ?? '3-5');
  const [selected, setSelected] = useState<QuestTemplate>();
  const [action, setAction] = useState<TemplateAction>('schedule');
  const [customOpen, setCustomOpen] = useState(false);
  const templates = app.builtinTemplates.filter((template) =>
    normalize(template.title + ' ' + template.instruction).includes(normalize(search.trim())) &&
    template.ageBands.length === 1 && template.ageBands[0] === ageBand &&
    (worldId === 'all' || template.worldId === worldId) &&
    (category === 'all' || template.categoryId === category),
  );
  const reviewCount = app.state.questTemplateIdsNeedingWorldReview.length;

  function choose(template: QuestTemplate, nextAction: TemplateAction) {
    document.scrollingElement?.scrollTo?.(0, 0);
    setSelected(template);
    setAction(nextAction);
  }

  if (selected !== undefined) {
    return <Card as="section" className="editor-card">{action === 'schedule' ? <><p className="eyebrow">Planification · {worldCatalog.find((world) => world.id === selected.worldId)?.name}</p><h3>{selected.title}</h3><p>{selected.instruction}</p><QuestScheduleForm app={app} template={selected} onDone={() => setSelected(undefined)} /></> : <CustomQuestForm app={app} sourceTemplate={selected} onDone={() => { setSelected(undefined); setMode('custom'); }} />}</Card>;
  }
  if (customOpen) return <Card as="section" className="editor-card"><CustomQuestForm app={app} onDone={() => { setCustomOpen(false); setMode('custom'); }} /></Card>;

  return (
    <div className="stack">
      <div className="subnav" role="navigation" aria-label="Gestion des quêtes"><Button variant={mode === 'library' ? 'secondary' : 'quiet'} onClick={() => setMode('library')}>Bibliothèque</Button><Button variant={mode === 'custom' ? 'secondary' : 'quiet'} onClick={() => setMode('custom')}>Mes modèles{reviewCount > 0 ? ` · ${reviewCount} à vérifier` : ''}</Button><Button variant={mode === 'routines' ? 'secondary' : 'quiet'} onClick={() => setMode('routines')}>Planifiées</Button></div>
      {mode === 'custom' && <><div className="section-heading"><div><p className="eyebrow">Créations familiales</p><h3>Mes modèles</h3></div><Button onClick={() => setCustomOpen(true)}>Créer une quête</Button></div>{reviewCount > 0 && <Card className="notice-card"><strong>{reviewCount} ancienne quête personnalisée à classer</strong><p>Ouvre-la puis choisis son univers. Aucun historique n’a été déplacé automatiquement.</p></Card>}<CustomQuestManager app={app} /></>}
      {mode === 'routines' && <RoutineManager app={app} />}
      {mode === 'library' && (
        <section className="stack" aria-labelledby="library-title">
          <div className="section-heading"><div><h3 id="library-title">Choisir une quête</h3></div><Button onClick={() => setCustomOpen(true)}>Créer une quête</Button></div>
          <input className="quest-search" aria-label="Rechercher une quête" type="search" value={search}
            onChange={event => setSearch(event.target.value)} placeholder="Rechercher une quête…" />
          <div className="filter-panel">
            <label>Univers<select value={worldId} onChange={(event) => setWorldId(event.target.value as 'all' | WorldId)}><option value="all">Tous les univers</option>{worldCatalog.map((world) => <option key={world.id} value={world.id}>{world.name}</option>)}</select></label>
            <label>Tranche d’âge<select value={ageBand} onChange={(event) => setAgeBand(event.target.value as AgeBand)}><option value="3-5">3 à 5 ans</option><option value="6-8">6 à 8 ans</option><option value="9-10">9 à 10 ans</option></select></label>
            <label>Catégorie<select value={category} onChange={event => setCategory(event.target.value as typeof category)}>
              <option value="all">Toutes</option>
              {Object.entries(categoryLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select></label>
          </div>
          {!templates.length && <p>Aucune quête pour ces filtres. Essaie une autre catégorie ou un autre univers.</p>}
          {worldCatalog.map(world => {
            const matches = templates.filter(template => template.worldId === world.id);
            if (!matches.length) return null;
            const filtered = worldId !== 'all' || category !== 'all' || !!search.trim();
            return <details className="fold library-group" key={world.id} open={filtered || expanded === world.id}
              onToggle={event => {
                if (filtered) return;
                if (event.currentTarget.open) setExpanded(world.id);
                else setExpanded(previous => previous === world.id ? undefined : previous);
              }}>
              <summary>{world.name} · {matches.length}</summary>
              <div className="quest-library-grid">
            {matches.map((template) => {
              const asset = getAsset(template.illustrationId);
              return <Card key={template.id} className="quest-template-card"><img src={getAssetUrl(asset.id)} alt={asset.alt} /><div><h4>{template.title}</h4><p>{template.instruction}</p></div><div className="button-row"><Button variant="secondary" onClick={() => choose(template, 'schedule')}>Préparer</Button><Button variant="quiet" onClick={() => choose(template, 'customize')}>Personnaliser</Button></div></Card>;
            })}
              </div>
            </details>;
          })}
        </section>
      )}
    </div>
  );
}
