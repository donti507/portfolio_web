import { Component, lazy, Suspense, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { HashRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import './components/creative.css';
import { person } from './data/site';
import { ExperienceProvider, useExperience } from "./components/ExperienceMode";
import { Shell } from "./components/Shell";

const Home = lazy(() => import("./pages/Home"));
const Research = lazy(() => import("./pages/Research"));
const CV = lazy(() => import("./pages/CV"));
const About = lazy(() => import("./pages/About"));
const Photography = lazy(() => import("./pages/Photography"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));
const loadProjectDetail = () => import("./pages/ProjectDetail");
let firstDetail = window.location.hash.startsWith('#/projects/') ? loadProjectDetail() : undefined;
const ProjectDetail = lazy(() => firstDetail ??= loadProjectDetail());
const Projects = lazy(() => import("./pages/Projects"));

function Page({ title, children }: { title: string; children?: ReactNode }) {
  useEffect(() => { document.title = `${title} · ${person.name}`; }, [title]);
  return children ?? <h1>{title}</h1>;
}

class PageErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <section className="mx-auto max-w-2xl space-y-4 py-10" role="alert">
      <h1>This page could not load</h1>
      <p className="text-muted">Reload to try again, or choose another page from the navigation.</p>
      <div className="flex flex-wrap gap-4">
        <button type="button" className="border border-line px-3 py-2" onClick={() => window.location.reload()}>Reload page</button>
        <Link className="px-3 py-2 underline" to="/">Home</Link>
      </div>
    </section>;
  }
}

function Pages() {
  const { pathname } = useLocation();
  const { mode } = useExperience();
  const content = useRef<HTMLDivElement>(null);
  const previousPath = useRef(pathname);
  useLayoutEffect(() => {
    const changed = previousPath.current !== pathname;
    if (changed && (window.scrollY || window.scrollX)) window.scrollTo(0, 0);
    previousPath.current = pathname;
    if (!changed || mode === 'academic' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const transition = content.current?.animate([
      { opacity: 0, clipPath: 'inset(5% 0 0)', transform: 'translateY(12px)' },
      { opacity: 1, clipPath: 'inset(0)', transform: 'translateY(0)' },
    ], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    return () => transition?.cancel();
  }, [pathname, mode]);
  return <main tabIndex={-1} id="main-content" className="mx-auto min-h-[calc(100svh-5rem)] w-full max-w-7xl px-4 py-10 sm:px-8">
    <div key={pathname} ref={content}>
      <PageErrorBoundary>
        <Suspense fallback={<p role="status">Loading page…</p>}>
          <Routes>
            <Route path="/" element={<Page title="Home"><Home /></Page>} />
            <Route path="/research" element={<Page title="Research"><Research /></Page>} />
            <Route path="/projects" element={<Page title="Projects"><Projects /></Page>} />
            <Route path="/projects/:slug" element={<ProjectDetail />} />
            <Route path="/cv" element={<Page title="CV"><CV /></Page>} />
            <Route path="/about" element={<Page title="About"><About /></Page>} />
            <Route path="/photography" element={<Page title="Photography"><Photography /></Page>} />
            <Route path="/contact" element={<Page title="Contact"><Contact /></Page>} />
            <Route path="*" element={<Page title="Page not found"><NotFound /></Page>} />
          </Routes>
        </Suspense>
      </PageErrorBoundary>
    </div>
  </main>;
}

export default function App() {
  useEffect(() => {
    const impact = (event: MouseEvent) => {
      if (!event.detail || !(event.target instanceof Element) || !event.target.closest('.impact-action')) return;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || event.target.closest('[data-experience="academic"]')) return;
      const ring = document.createElement('span');
      ring.className = 'yad-impact';
      ring.setAttribute('aria-hidden', 'true');
      ring.style.setProperty('--x', event.clientX + 'px');
      ring.style.setProperty('--y', event.clientY + 'px');
      document.body.append(ring);
      ring.addEventListener('animationend', () => ring.remove(), { once: true });
    };
    document.addEventListener('click', impact);
    return () => document.removeEventListener('click', impact);
  }, []);
  return <HashRouter><ExperienceProvider><Shell><Pages /></Shell></ExperienceProvider></HashRouter>;
}
