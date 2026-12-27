import { getAssetUrl } from '../assets/registry/catalog';
import { lazy, Suspense, useReducer, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { OnboardingFlow } from '../features/onboarding/OnboardingFlow';
import { ChildHomePage } from '../pages/child/ChildHomePage';

import { WelcomePage } from '../pages/WelcomePage';
import { useFamilyApp } from './controller/useFamilyApp';
import { initialSessionState, sessionReducer } from './state/session';

const ParentHomePage = lazy(async () => ({ default: (await import('../pages/parent/ParentHomePage')).ParentHomePage }));

export function App() {
  const [session, dispatch] = useReducer(sessionReducer, initialSessionState);
  const [journal, setJournal] = useState(false);
  const app = useFamilyApp();

  return (
    <AppShell reducedMotion={app.state.settings.reducedMotion}>
      {!app.ready && <section className="loading-page" aria-live="polite"><img className="book-mark" src={getAssetUrl('brand.app-icon')} alt="" /><h2>Le livre s’ouvre…</h2></section>}
      {app.ready && !app.state.settings.onboardingCompleted && (
        <OnboardingFlow app={app} onComplete={() => dispatch({ type: 'OPEN_CHILD_SPACE' })} />
      )}
      {app.ready && app.state.settings.onboardingCompleted && session.activeSpace === 'welcome' && (
        <WelcomePage app={app} onOpenChild={open => { setJournal(open); dispatch({ type: 'OPEN_CHILD_SPACE' }); }} onOpenParent={() => dispatch({ type: 'OPEN_PARENT_SPACE' })} />
      )}
      {app.ready && app.state.settings.onboardingCompleted && session.activeSpace === 'child' && (
        <ChildHomePage initialJournal={journal} app={app} onBack={() => { app.lockParent(); dispatch({ type: 'GO_HOME' }); }} />
      )}
      {app.ready && app.state.settings.onboardingCompleted && session.activeSpace === 'parent' && (
        <Suspense fallback={<p role="status">Ouverture de l’espace parents…</p>}><ParentHomePage app={app} onBack={() => { app.lockParent(); dispatch({ type: 'GO_HOME' }); }} /></Suspense>
      )}
    </AppShell>
  );
}
