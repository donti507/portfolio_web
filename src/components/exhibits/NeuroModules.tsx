import { useState } from 'react';
import { Study } from './Study';

const modules = [
  { title: 'NeuroTwin', key: 'Dynamics', body: 'Fits and evaluates a leaky rate model on reconstructed wiring. Each microstep combines the prior state and recurrent input in a 0.5/0.5 update. The module maps trained parameters between reconstructions and tests whether cell-type gain refits recover compass function.', limit: 'Rate-model evidence. The software audit does not establish a biophysical model of spiking neurons.' },
  { title: 'NeuroTrust', key: 'Uncertainty', body: 'Measures the distance between wiring maps, including depth-matched comparisons. It examines whether reconstruction differences predict functional changes.', limit: 'The reported patterns depend on the comparison and animal. The Phase 6A audit records a failed H2.' },
  { title: 'NeuroCausal', key: 'Mechanism', body: 'Examines ring geometry through projection and persistent homology, then tests mechanisms by silencing defined sets of cells in a model.', limit: 'Causality here is in silico. A model intervention does not establish an in vivo outcome.' },
  { title: 'NeuroProof', key: 'Proofreading', body: 'Estimates how sensitive the simulated compass is to synapse changes. It checks derivatives against finite differences and audits changes between releases of the same wiring.', limit: 'Sensitivity identifies a possible review priority, with no confirmation of a biological error.' },
  { title: 'NeuroExperiment', key: 'Study design', body: 'Uses dependence-aware permutation procedures and information-gain calculations to design comparisons across animals.', limit: 'The source audit identifies a four-fly power limitation.' },
  { title: 'NeuroReproduce', key: 'Provenance', body: 'Builds reproducibility manifests and checks numerical parity against the source reference cases.', limit: 'Parity reproduces the specified reference outputs. Biological validation needs separate evidence.' },
];

export default function NeuroModules() {
  const [selected, setSelected] = useState(0);
  const active = modules[selected];
  return <Study title="Six modules, one circuit" kind="NeuroOS architecture">
    <p>Select a module to follow the path from reconstructed anatomy through simulated mechanism, uncertainty, and reproducibility. The portfolio presents documented methods. The Python backend remains in its source repository.</p>
    <div className="study-steps" role="group" aria-label="NeuroOS scientific modules">
      {modules.map((module, index) => <button key={module.title} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>
        <span>{module.key}</span>{module.title}
      </button>)}
    </div>
    <h3>{active.title}</h3>
    <p>{active.body}</p>
    <p className="study-note">{active.limit}</p>
    <p className="study-copy"><a href="https://github.com/donti507/neuroos/blob/2acc57436284d10d044db23bd966fcbe908199b2/research/phase6a/ORIGINAL_SIX_PRODUCTS_COMPLETENESS_MATRIX.md">Pinned Phase 6A completeness matrix</a></p>
  </Study>;
}
