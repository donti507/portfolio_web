import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

import VideoFacade, { VideoThumbnail, videoThumbnail } from './VideoFacade';

export const thumbnail = videoThumbnail('KLvC0Ma4xqQ');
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
  return <Link to="/projects/neuroos" className="group neuroos-home-card mb-6 rounded-xl border border-coral/50 p-4 sm:p-6" data-neuroos-card>
    <div className="neuroos-home-thumbnail overflow-hidden rounded-xl"><VideoThumbnail id="KLvC0Ma4xqQ" alt="NeuroOS teaser thumbnail" eager /></div>
    <div className="neuroos-home-copy min-w-0 space-y-3">
      <p className="text-sm font-semibold text-coral">Featured project</p>
      <h3 className="break-words text-xl sm:text-2xl">{title}</h3>
      <p>{pitch}</p>
      <ul className="list-disc space-y-1 pl-5 text-sm text-muted">{highlights.map(line => <li key={line}>{line}</li>)}</ul>
      <span className="home-link inline-flex rounded-md border border-line px-3 py-2">Explore NeuroOS <ArrowUpRight size={18} /></span>
    </div>
  </Link>;
}

export default function NeuroOSFeatured() {
  return <article className="mx-auto max-w-5xl space-y-6" data-neuroos-featured>
    <VideoFacade id="KLvC0Ma4xqQ" title="NeuroOS teaser" playLabel="Play NeuroOS teaser" />
    <h1 className="text-3xl sm:text-5xl break-words">{title}</h1>
    <p className="text-xl">{pitch}</p>
    <ul className="list-disc space-y-3 pl-5 break-words">{highlights.map(line => <li key={line}>{line}</li>)}</ul>
    <div className="flex flex-wrap gap-3">{links.map(([label, url]) => <a key={label} href={url} className="inline-flex items-center gap-2 rounded-md border border-line px-4 py-3 hover:underline">{label}<ArrowUpRight size={16} aria-hidden="true" /></a>)}</div>
    <div className="flex flex-wrap gap-2" aria-label="Project tags">{tags.map(tag => <span key={tag} className="rounded-full border border-line px-3 py-1 text-sm text-muted">{tag}</span>)}</div>
    <section className="mx-auto max-w-[880px] space-y-3 border-t border-line pt-6" aria-labelledby="neuroos-part-four">
      <h2 id="neuroos-part-four" className="text-xl sm:text-2xl">NeuroOS — Part 4</h2>
      <VideoFacade id="qzM29MMnXgY" title="NeuroOS — Part 4" playLabel="Play NeuroOS Part 4" />
    </section>
  </article>;
}
