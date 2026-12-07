import type { ReactNode, Ref } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ProjectDetail } from '../../data/projects';
import './editorial.css';

export function EditorialPage({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`editorial-page ${className}`}>{children}</div>;
}

export function EditorialHeader({ label, title, children, headingRef }: {
  label: string;
  title: string;
  children?: ReactNode;
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  return <header className="editorial-header">
    <p className="editorial-label">{label}</p>
    <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined}>{title}</h1>
    {children && <div className="editorial-intro">{children}</div>}
  </header>;
}

const sourceNames = { paper: 'Paper', code: 'Code', prereg: 'Preregistration', demo: 'Demo', data: 'Data' } as const;

export function ProjectRow({ project }: { project: ProjectDetail }) {
  return <article className="editorial-project-row">
    <p className="editorial-label">{project.status}<span>{project.dates}</span></p>
    <div>
      <h3><Link to={`/projects/${project.slug}`}>{project.shortTitle || project.title}<ArrowUpRight size={20} aria-hidden="true" /></Link></h3>
      <p className="editorial-project-description">{project.oneLiner}</p>
      <ul className="editorial-project-tags" aria-label="Topics">
        {project.tags.map(tag => <li key={tag}>{tag}</li>)}
      </ul>
    </div>
    <ul className="editorial-project-sources" aria-label="Project sources">
      {project.links.slice(0, 3).map((link, index) => <li key={`${link.kind}-${index}`}>
        <a href={link.href}>{sourceNames[link.kind]}<ArrowUpRight size={12} aria-hidden="true" /></a>
      </li>)}
    </ul>
  </article>;
}
