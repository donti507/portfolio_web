import { useEffect } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { CitationCard } from '../components/ui';
import { EditorialHeader, EditorialPage, ProjectRow } from '../components/ui/EditorialPage';
import { projectBySlug } from '../data/catalog';
import { publications, researchInterests } from '../data/site';

const interestSlugs = ['fly-connectome', 'adni-brain-age', 'budgetaware-hpo', 'trust-but-verify'];
const ongoingSlugs = ['trust-but-verify', 'adni-brain-age', 'budgetaware-hpo'];

function focusSection(id: string) {
  const section = document.getElementById(id);
  if (!section) return;
  section.scrollIntoView();
  section.focus({ preventScroll: true });
}

export default function Research() {
  const [params, setParams] = useSearchParams();
  const view = params.get('section');
  useEffect(() => {
    if (view !== 'publications' && view !== 'research-interests') return;
    const frame = requestAnimationFrame(() => focusSection(view));
    return () => cancelAnimationFrame(frame);
  }, [view]);

  function openSection(id: string) {
    if (view === id) focusSection(id);
    else setParams({ section: id });
  }

  return <EditorialPage>
    <EditorialHeader label="Research" title="Research questions">
      <p>How does the evidence we choose shape the models we build? My work takes that question into connectomics, large-scale experiments and language-model reliability.</p>
      <nav className="editorial-contents" aria-label="Research contents">
        <button type="button" onClick={() => openSection('publications')}>Publications <ArrowDown size={16} aria-hidden="true" /></button>
        <Link to="/projects">Project index <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </nav>
    </EditorialHeader>

    <section className="editorial-section" aria-labelledby="research-interests">
      <h2 id="research-interests" tabIndex={-1} className="scroll-mt-24">Areas of inquiry</h2>
      <ul className="editorial-questions">
        {researchInterests.map((interest, index) => <li className="editorial-question" key={interest.title}>
          <h3><Link to={`/projects/${interestSlugs[index]}`}>{interest.title}</Link></h3>
          <p>{interest.body}</p>
        </li>)}
      </ul>
    </section>

    <section className="editorial-section" aria-labelledby="publications">
      <h2 id="publications" tabIndex={-1} className="scroll-mt-24">Publications</h2>
      <ol className="editorial-citations">{publications.map(publication =>
        <li key={publication.title}><CitationCard publication={publication} /></li>)}</ol>
    </section>

    <section className="editorial-section" aria-labelledby="ongoing-research">
      <h2 id="ongoing-research">In progress</h2>
      <ul className="editorial-project-list">{ongoingSlugs.map(projectBySlug)
        .map(project => project && <li key={project.slug}><ProjectRow project={project} /></li>)}</ul>
    </section>
    <section className="editorial-section editorial-strip">
      <h2>How I work</h2>
      <p>Preregister, release code and data where possible, and report what failed.</p>
    </section>
  </EditorialPage>;
}
