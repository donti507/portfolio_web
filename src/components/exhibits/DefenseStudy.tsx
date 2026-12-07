import { useState } from 'react';
import seeds from '../../data/evidence/defense-seeds.json';
import { researchEvidence } from '../../data/researchEvidence';
import { Choice, Study, StudyTable, valueOptions } from './Study';

const rows = researchEvidence['cyber-defense-generalization'].csv.trim().split('\n').slice(1).map(row => {
  const [topology, split, profile, profileSplit, baseReward, baseContainment, trainedReward, trainedContainment] = row.split(',');
  return { topology, split, profile, profileSplit, baseReward: Number(baseReward), baseContainment: Number(baseContainment),
    trainedReward: Number(trainedReward), trainedContainment: Number(trainedContainment) };
});
const networkLabel = (topology: string) => 'Topology ' + topology.split('_')[1];
const formatProfile = (profile: string) => profile.replaceAll('_', ' ');
const profileNames = Array.from(new Set(rows.map(row => row.profile)));
const topologies = Array.from(new Set(rows.map(row => row.topology)));

export default function DefenseStudy() {
  const [split, setSplit] = useState('All');
  const [profile, setProfile] = useState('All');
  const [metric, setMetric] = useState('Reward');
  const filtered = rows.filter(row => (split === 'All' || row.split === split) && (profile === 'All' || row.profile === profile));
  const shownTopologies = topologies.filter(topology => filtered.some(row => row.topology === topology));
  const shownProfiles = profile === 'All' ? profileNames : [profile];
  const display = (row: typeof rows[number]) => metric === 'Reward'
    ? [row.baseReward.toFixed(1), row.trainedReward.toFixed(1)]
    : [Math.round(row.baseContainment * 100) + '%', Math.round(row.trainedContainment * 100) + '%'];
  const multiRows = Object.entries(seeds).map(([topology, record]) => {
    const stats = (values: number[]) => {
      const mean = values.reduce((total, value) => total + value, 0) / values.length;
      return mean.toFixed(1) + ' (' + Math.min(...values) + ' to ' + Math.max(...values) + ')';
    };
    return [networkLabel(topology), stats(record.baseline), stats(record.dr)];
  });

  return <Study title="Defender generalization matrix" kind="Published defensive evaluation">
    <p>Filter the paper’s reported single-seed evaluation. Each cell compares the baseline defender with the domain-randomized defender on the same recorded test condition.</p>
    <div className="study-toolbar">
      <Choice label="Network split" value={split} options={valueOptions(['All', 'seen', 'unseen'])} onChange={setSplit} />
      <Choice label="Profile" value={profile} options={[{ value: 'All', label: 'All' }, ...profileNames.map(value => ({ value, label: formatProfile(value) }))]} onChange={setProfile} />
      <Choice label="Metric" value={metric} options={valueOptions(['Reward', 'Containment'])} onChange={setMetric} />
    </div>
    <StudyTable title={'Single-seed ' + metric.toLowerCase() + ' matrix: baseline → randomized'}
      header={['Network', ...shownProfiles.map(formatProfile)]}
      rows={shownTopologies.map(topology => [networkLabel(topology), ...shownProfiles.map(which => {
        const row = filtered.find(entry => entry.topology === topology && entry.profile === which);
        if (!row) return '—';
        const [left, right] = display(row);
        const improved = metric === 'Reward' ? row.trainedReward > row.baseReward : row.trainedContainment > row.baseContainment;
        return <span style={{color: improved ? 'var(--study-accent)' : 'var(--study-muted)'}}>{left} → {right}</span>;
      })])} />
    <p className="study-note">The held-out cloud-pivot row shows no improvement in the reported conditions. Containment in the displayed run is 0% for both defenders across all five evaluated topologies. Generalization across topologies should be interpreted separately from generalization across profiles.</p>
    <details><summary>Separate multi-seed reward result</summary>
      <StudyTable title="Three-seed mean reward with observed min–max" header={['Network', 'Baseline mean (range)', 'Randomized mean (range)']} rows={multiRows} />
      <p className="study-copy">Three observed seeds per condition. Parentheses are the observed range and do not quantify uncertainty beyond these runs. This source table reports reward and does not provide a matching multi-seed containment estimate.</p>
    </details>
    <p className="study-copy"><a href="https://github.com/donti507/domain-randomized-ippo-cyber-defense/tree/84c245b596d6bb7acb09253294aa1a60b1b8dde3/results">Pinned evaluation tables</a></p>
  </Study>;
}
