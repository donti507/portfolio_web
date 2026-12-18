import { lazy, Suspense, type CSSProperties } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, CitationCard, Figure } from '../components/ui';
import { cv } from '../components/Shell';
import { useExperience } from '../components/ExperienceMode';
import { projectBySlug } from '../data/catalog';
import { home, person, education, publications } from '../data/site';
import './home.css';
import { NeuroOSCard } from '../components/NeuroOSFeatured';
import { cyberVideoId, videoThumbnail } from '../components/VideoFacade';

const FlyAnatomy = lazy(() => import('../components/anatomy/FlyAnatomy'));
const LivingLandscape = lazy(() => import('../components/LivingLandscape'));
const featured = ['neuroos', 'connectometwin', 'chessfly', 'budgetaware-hpo', 'physics-residual-aqa', 'cyber-defense-generalization']
  .map(projectBySlug)
  .filter(project => project !== undefined);
const preprint = publications.find(publication => publication.kind === 'Preprint');

function KineticName() {
  return <h1 aria-label={person.name} className="home-name">
    {person.name.split(' ').map((word, wordIndex) => <span className={wordIndex > 1 ? 'home-surname' : undefined} aria-hidden="true" key={word}>
      {Array.from(word).map((letter, index) => <span key={index} style={{ '--letter-delay': `${(wordIndex * 3 + index) * 32}ms` } as CSSProperties}>{letter}</span>)}
    </span>)}
  </h1>;
}

export default function Home() {
  const { mode } = useExperience();
  const figure = projectBySlug('fly-connectome')?.figures?.[0];
  const intro = <div className="home-exhibit-intro">
    <p className="home-kicker"><span /> NeuroAI · Connectomics</p>
    <KineticName />
    <p className="home-exhibit-question">Explore the wiring of the fly’s compass.</p>
  </div>;
  return <div className="home-editorial">
    {mode === 'experience' ? <Suspense fallback={<div className="home-viewer-load">{intro}<p role="status">Loading fly anatomy…</p></div>}>
      <FlyAnatomy compact intro={intro} />
    </Suspense> : <section className="home-intro" aria-label="Introduction">
      <div>
        <p className="home-kicker"><span /> NeuroAI · Connectomics · Computing</p>
        <KineticName />
        <p className="home-question">{home.heroTitle}</p>
      </div>
      <p className="text-muted">{education[0].school}<br />{education[0].degree} · {person.location}</p>
    </section>}
    {mode === 'academic' && figure && <Figure figure={figure} priority />}
    <nav className="home-quicklinks" aria-label="Homepage sections">
      <button type="button" className="home-link impact-action" onClick={() => {
        const target = document.getElementById('featured-research');
        target?.scrollIntoView();
        target?.focus({ preventScroll: true });
      }}>Explore research <ArrowDown size={16} /></button>
      {cv ? <a href={cv} className="home-link">Download CV <ArrowUpRight size={16} /></a>
        : <Link to="/cv" className="home-link">View CV <ArrowUpRight size={16} /></Link>}
    </nav>

    <section id="featured-research" className="home-section" tabIndex={-1}>
      <div className="home-section-title">
        <h2>Selected research</h2>
        <Link to="/projects" className="home-link">All projects <ArrowRight size={16} /></Link>
      </div>
      <NeuroOSCard />
      {featured.filter(project => project.slug !== 'neuroos').map(project => <Link className="home-research-row" key={project.slug} to={`/projects/${project.slug}`}>
        {project.slug === 'cyber-defense-generalization' && <span className="relative block w-24 shrink-0 overflow-hidden rounded-md bg-black sm:w-40" data-cyber-card>
          <img src={videoThumbnail(cyberVideoId)} alt="" loading="lazy" className="block aspect-video w-full object-cover" />
          <span className="absolute inset-0 grid place-items-center"><span className="rounded-full bg-black/80 p-2 text-white"><Play size={16} fill="currentColor" aria-hidden="true" /></span></span>
        </span>}
        <h3 className={project.slug === 'cyber-defense-generalization' ? 'min-w-0 flex-1' : undefined}>{project.shortTitle || project.title}</h3>
        <ArrowUpRight size={22} />
      </Link>)}
    </section>

    <div className="home-reading">
      <section>
        <h2>About my research</h2>
        <p className="text-muted">{home.heroBody}</p>
        <Link to="/about" className="home-link">Academic experience <ArrowRight size={16} /></Link>
      </section>
      {preprint && <section>
        <h2>Latest preprint</h2>
        <CitationCard publication={preprint} />
        <Link to="/research?section=publications" className="home-link">All publications <ArrowRight size={16} /></Link>
      </section>}
    </div>

    {mode === 'experience' && <Suspense fallback={null}><LivingLandscape /></Suspense>}
    <section className="home-contact">
      <h2>Working on something related?</h2>
      <Button to="/contact">Get in touch <ArrowUpRight size={16} /></Button>
    </section>
  </div>;
}
