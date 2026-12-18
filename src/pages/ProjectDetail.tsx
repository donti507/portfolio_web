import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { DeepDetail } from '../components/deep/DeepDetail';
import { publishedProjects, projectBySlug } from '../data/catalog';
import { deepProjects, type DeepProject } from '../data/deep';
import type { ProjectDetail as Project } from '../data/projects';
import { person } from '../data/site';
import ResearchEvidence from '../components/ResearchEvidence';
import ResearchExhibit from '../components/ResearchExhibit';
import "./projects-visual.css";
import NotFound from './NotFound';
import NeuroOSFeatured from '../components/NeuroOSFeatured';
import VideoFacade, { cyberVideoId } from '../components/VideoFacade';

function fromProject(project: Project): DeepProject {
  const sections: DeepProject['sections'] = [
    {id: 'question', title: 'The question', base: ['question'], blocks: []},
    {id: 'importance', title: 'Why it matters', base: ['why'], blocks: []},
    {id: 'approach', title: 'What I did', base: ['approach'], blocks: []},
    {id: 'findings', title: 'What I found', base: ['findings'], blocks: []},
    {id: 'limits', title: 'What this does not show', base: ['limits'], blocks: []},
    {id: 'reproduce', title: 'Reproduce it', base: ['reproduce'], blocks: []},
    {id: 'next', title: 'What’s next', base: ['next'], blocks: []},
  ];
  return {
    metrics: project.stats.map(stat => ({label: stat.label, value: stat.value, caption: '', tone: 'primary', icon: 'layers'})),
    sections: sections.filter(section => section.base?.some(field => {
      const value = project[field];
      return typeof value === 'string' ? Boolean(value) : Boolean(value?.length);
    })),
  };
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const project = projectBySlug(slug ?? '');
  useEffect(() => {
    document.title = `${project?.shortTitle ?? 'Page not found'} · ${person.name}`;
  }, [project]);
  if (!project) return <NotFound />;
  if (project.slug === 'neuroos') return <div data-project="neuroos"><NeuroOSFeatured /></div>;
  const index = publishedProjects.indexOf(project);
  return <div data-project={project.slug}><DeepDetail project={project} content={deepProjects[project.slug] ?? fromProject(project)}
    exhibit={<>{project.slug === 'cyber-defense-generalization' && <section aria-label="Cyber project video" data-cyber-video><VideoFacade id={cyberVideoId} title={project.title} playLabel="Play cyber project video" /></section>}<ResearchExhibit key={project.slug} slug={project.slug} /><ResearchEvidence slug={project.slug} /></>}
    previous={publishedProjects[index - 1]} next={publishedProjects[index + 1]} /></div>;
}
