import { lazy, Suspense } from 'react';
import { useExperience } from './ExperienceMode';
import { Study } from './exhibits/Study';

const FlyAnatomy = lazy(() => import('./anatomy/FlyAnatomy'));
const ChessFly = lazy(() => import('./exhibits/ChessFly'));
const Comparison = lazy(() => import('./exhibits/ConnectomeComparison'));
const PosePhase = lazy(() => import('./exhibits/PosePhase'));
const NeuroModules = lazy(() => import('./exhibits/NeuroModules'));
const BudgetStudy = lazy(() => import('./exhibits/BudgetStudy'));
const DefenseStudy = lazy(() => import('./exhibits/DefenseStudy'));
const MethodsExhibit = lazy(() => import('./exhibits/MethodsExhibit'));

export default function ResearchExhibit({ slug }: { slug: string }) {
  const { mode } = useExperience();
  const experience = mode === 'experience';
  let exhibit;
  switch (slug) {
    case 'neuroos':
      exhibit = <>{experience && <FlyAnatomy title="The fly compass anatomy" />}<NeuroModules /></>;
      break;
    case 'connectometwin':
      exhibit = <>{experience && <FlyAnatomy title="FlyWire compass reconstruction" />}<Comparison /></>;
      break;
    case 'chessfly':
    case 'fly-connectome':
      exhibit = <ChessFly key={mode} academic={!experience} />;
      break;
    case 'budgetaware-hpo': exhibit = <BudgetStudy />; break;
    case 'physics-residual-aqa': exhibit = <PosePhase />; break;
    case 'cyber-defense-generalization': exhibit = <DefenseStudy />; break;
    default: exhibit = <MethodsExhibit slug={slug} />;
  }
  return exhibit ? <Suspense fallback={<Study title="Loading exhibit"><p role="status">Loading the research exhibit…</p></Study>}>{exhibit}</Suspense> : null;
}
