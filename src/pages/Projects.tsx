import { ArrowUpRight } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, Figure } from '../components/ui';
import { EditorialHeader, EditorialPage, ProjectRow } from '../components/ui/EditorialPage';
import { cv } from '../components/Shell';
import { hasAsset } from '../data/assets';
import { publishedProjects } from '../data/catalog';
import { home, person } from '../data/site';

const tiers = [
  { value: '', label: 'All project types' }, { value: 'research', label: 'Research' },
  { value: 'software', label: 'Software' }, { value: 'engineering', label: 'Engineering' },
];
const topics = [...new Set(publishedProjects.flatMap(project => project.tags))].sort();

export default function Projects() {
  const [params, setParams] = useSearchParams();
  const tier = tiers.find(option => option.value === params.get('tier'))?.value ?? '';
  const tag = topics.find(option => option === params.get('tag')) ?? '';
  function update(key: 'tier' | 'tag', value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }
  const filtered = publishedProjects.filter(project => (!tier || project.tier === tier) && (!tag || project.tags.includes(tag)));
  const feature = !tier && !tag ? home.featuredProjectSlugs
    .map(slug => filtered.find(project => project.slug === slug))
    .find(project => project?.figures?.some(figure => hasAsset(figure.src))) : undefined;
  const featureFigure = feature?.figures?.find(figure => hasAsset(figure.src));

  return <EditorialPage>
    <EditorialHeader label="Projects" title="Project index">
      <p>Research, software and engineering work. Follow a project to its methods, evidence and source material.</p>
    </EditorialHeader>
    {feature && featureFigure && <section className="editorial-section editorial-feature" aria-labelledby="featured-project">
      <div className="editorial-feature-copy">
        <p className="editorial-label">Selected project · {feature.status}</p>
        <h2 id="featured-project"><Link to={`/projects/${feature.slug}`}>{feature.shortTitle || feature.title}</Link></h2>
        <p className="editorial-project-description">{feature.oneLiner}</p>
        <div className="editorial-contents"><Link to={`/projects/${feature.slug}`}>Read the project <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
      </div>
      <Figure figure={featureFigure} interactive={false} />
    </section>}

    <section className="editorial-section" aria-labelledby="project-list-title">
      <h2 id="project-list-title">All projects</h2>
      <div className="editorial-project-tools">
        <div className="editorial-project-filter"><label htmlFor="project-type" className="editorial-label">Type</label>
          <select id="project-type" value={tier} onChange={event => update('tier', event.target.value)}>
            {tiers.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
        <div className="editorial-project-filter"><label htmlFor="project-topic" className="editorial-label">Topic</label>
          <select id="project-topic" value={tag} onChange={event => update('tag', event.target.value)}>
            <option value="">All topics</option>
            {topics.map(topic => <option key={topic} value={topic}>{topic}</option>)}
          </select>
        </div>
        <p className="editorial-label" role="status">{filtered.length} {filtered.length === 1 ? 'project' : 'projects'}</p>
      </div>
      {filtered.length ? <ul className="editorial-project-list">
        {filtered.map(project => <li key={project.slug}><ProjectRow project={project} /></li>)}
      </ul> : <div className="editorial-strip flex flex-wrap items-center justify-between gap-4">
        <p className="text-muted">No projects match these filters.</p>
        <Button onClick={() => setParams({})}>Clear filters</Button>
      </div>}
    </section>

    <aside className="editorial-strip flex flex-wrap items-center justify-between gap-4">
      <p className="font-heading text-headline-md">CV and publications</p>
      <div className="flex flex-wrap gap-2">
        {cv ? <Button href={cv}>Download CV (PDF)</Button> : <Button to="/cv">View CV</Button>}
        <Button href={person.links.arxiv} variant="primary">Read the preprint</Button>
      </div>
    </aside>
  </EditorialPage>;
}
