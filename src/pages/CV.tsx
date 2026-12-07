import { Link } from 'react-router-dom';
import { Button, CitationCard, Tags, Timeline, label } from '../components/ui';
import { EditorialHeader, EditorialPage } from '../components/ui/EditorialPage';
import { cv } from '../components/Shell';
import { publishedProjects } from '../data/catalog';
import { education, honors, person, publications, skills } from '../data/site';
import { Experience } from './About';

function dateOrder(value: string) {
  const year = /(?:19|20)\d{2}/.exec(value)?.[0];
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(value.slice(0, 3));
  return Number(year ?? 0) * 12 + month;
}
const researchProjects = publishedProjects.filter(project => project.tier !== 'engineering')
  .sort((left, right) => dateOrder(right.dates) - dateOrder(left.dates));
const sections = [
  ['education', 'Education'], ['honors', 'Honors'], ['publications', 'Publications'],
  ['research-projects', 'Research projects'], ['experience', 'Experience and leadership'], ['skills', 'Skills'],
] as const;

export default function CV() {
  return <EditorialPage className="cv">
    <EditorialHeader label="Curriculum vitae" title={person.name}>
      <p>{person.tagline}</p>
      <div className="flex flex-wrap gap-2 print:hidden">
        {cv && <Button href={cv} variant="primary">Download PDF</Button>}
        <Button onClick={() => window.print()}>{cv ? 'Print CV' : 'Print or save as PDF'}</Button>
      </div>
    </EditorialHeader>
    <div className="grid gap-8 md:grid-cols-[minmax(9rem,11rem)_minmax(0,1fr)] print:block">
      <aside className="print:hidden">
        <nav aria-label="CV contents" className="editorial-contents md:sticky md:top-24 md:m-0 md:flex-col md:gap-1">
          {sections.map(([id, title]) => <button key={id} type="button" className="text-left" onClick={() => {
            const heading = document.getElementById(`cv-${id}`);
            heading?.scrollIntoView();
            heading?.focus({ preventScroll: true });
          }}>{title}</button>)}
        </nav>
      </aside>
      <div>
        <section className="editorial-section" aria-labelledby="cv-education">
          <h2 id="cv-education" tabIndex={-1} className="scroll-mt-24">Education</h2>
          <Timeline>{education.map(item => <li key={item.degree}>
            <p className={label}>{item.dates}</p><h3>{item.degree}</h3><p>{item.school} · {item.location}</p>
          </li>)}</Timeline>
        </section>
        <section className="editorial-section" aria-labelledby="cv-honors">
          <h2 id="cv-honors" tabIndex={-1} className="scroll-mt-24">Honors</h2>
          <Timeline>{honors.filter(item => !item.title.includes('IBM Z'))
            .map(item => <li key={item.title}><p className={label}>{item.date}</p><p>{item.title}</p></li>)}</Timeline>
        </section>
        <section className="editorial-section" aria-labelledby="cv-publications">
          <h2 id="cv-publications" tabIndex={-1} className="scroll-mt-24">Publications</h2>
          <ul className="editorial-citations">{publications.map(publication =>
            <li key={publication.title}><CitationCard publication={publication} compact /></li>)}</ul>
          <div className="editorial-contents print:hidden"><Link to="/research?section=publications">Publication links and citations</Link></div>
        </section>
        <section className="editorial-section" aria-labelledby="cv-research-projects">
          <h2 id="cv-research-projects" tabIndex={-1} className="scroll-mt-24">Research projects</h2>
          <ul className="divide-y divide-line border-y border-line">
            {researchProjects.map(project => <li key={project.slug} className="flex flex-wrap justify-between gap-2 py-2">
              <Link to={`/projects/${project.slug}`}>{project.shortTitle}</Link><span className={label}>{project.dates}</span>
            </li>)}
          </ul>
        </section>
        <section className="editorial-section" aria-labelledby="cv-experience">
          <h2 id="cv-experience" tabIndex={-1} className="scroll-mt-24">Experience and leadership</h2>
          <Experience />
        </section>
        <section className="editorial-section" aria-labelledby="cv-skills">
          <h2 id="cv-skills" tabIndex={-1} className="scroll-mt-24">Skills</h2>
          <dl className="space-y-3">{Object.entries(skills).map(([name, values]) =>
            <div key={name}><dt className="mb-1 font-semibold">{name}</dt><dd><Tags values={values} /></dd></div>)}</dl>
        </section>
      </div>
    </div>
  </EditorialPage>;
}
