import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, ArrowUpRight } from 'lucide-react';

export const thumbnail = 'https://i.ytimg.com/vi/KLvC0Ma4xqQ/hqdefault.jpg';
const title = 'NeuroOS — robustness reports for connectome-constrained models';
const pitch = 'Change the connectome. Does the prediction survive?';
const highlights = [
  'Open-source Python package (PyPI, Zenodo DOI 10.5281/zenodo.25244688)',
  'Reproduces its reference results; an outside user reran it from a fresh clone and matched every value',
  'Tested a published whole-brain fly model under realistic reconstruction errors (exploratory, in-silico)',
];
const links = [
  ['Live demo', 'https://donti507.github.io/neuroos/'],
  ['Code', 'https://github.com/donti507/neuroos'],
  ['Explainer (2 min)', 'https://www.youtube.com/watch?v=-9kOOkTFG2M'],
];
const tags = ['Python', 'Computational neuroscience', 'Connectomics', 'Reproducibility', '3D visualization'];

export function NeuroOSCard() {
  return <Link to="/projects/neuroos" className="group block overflow-hidden rounded-xl border border-line mb-6" data-neuroos-card>
    <img src={thumbnail} alt="NeuroOS teaser thumbnail" loading="lazy" className="block aspect-video w-full object-cover" />
    <div className="p-5 sm:p-8 space-y-3">
      <p className="text-sm text-muted">Featured project</p>
      <h3 className="text-2xl sm:text-3xl">{title}</h3>
      <p>{pitch}</p>
      <span className="home-link">Explore NeuroOS <ArrowUpRight size={18} /></span>
    </div>
  </Link>;
}

export default function NeuroOSFeatured() {
  const [playing, setPlaying] = useState(false);
  return <article className="mx-auto max-w-5xl space-y-6" data-neuroos-featured>
    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
      {playing ? <iframe className="absolute inset-0 h-full w-full border-0" src="https://www.youtube-nocookie.com/embed/KLvC0Ma4xqQ?autoplay=1" title="NeuroOS teaser" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen ref={node => { node?.focus(); }} /> :
        <button type="button" aria-label="Play NeuroOS teaser" onClick={() => setPlaying(true)} className="absolute inset-0 h-full w-full cursor-pointer focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-[-4px] focus-visible:outline-white">
          <img src={thumbnail} alt="" loading="lazy" className="h-full w-full object-cover" />
          <span className="absolute inset-0 grid place-items-center"><span className="rounded-full bg-black/80 p-5 text-white"><Play size={32} fill="currentColor" aria-hidden="true" /></span></span>
        </button>}
    </div>
    <h1 className="text-3xl sm:text-5xl break-words">{title}</h1>
    <p className="text-xl">{pitch}</p>
    <ul className="list-disc space-y-3 pl-5 break-words">{highlights.map(line => <li key={line}>{line}</li>)}</ul>
    <div className="flex flex-wrap gap-3">{links.map(([label, url]) => <a key={label} href={url} className="inline-flex items-center gap-2 rounded-md border border-line px-4 py-3 hover:underline">{label}<ArrowUpRight size={16} aria-hidden="true" /></a>)}</div>
    <div className="flex flex-wrap gap-2" aria-label="Project tags">{tags.map(tag => <span key={tag} className="rounded-full border border-line px-3 py-1 text-sm text-muted">{tag}</span>)}</div>
  </article>;
}
