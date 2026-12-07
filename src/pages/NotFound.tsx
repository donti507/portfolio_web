import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { EditorialHeader, EditorialPage } from '../components/ui/EditorialPage';

export default function NotFound() {
  return <EditorialPage>
    <EditorialHeader label="Error 404" title="Page not found">
      <p>The address may have changed. You can find the current research and software in the project index.</p>
      <nav className="editorial-contents" aria-label="Continue browsing">
        <Link to="/">Home <ArrowRight size={15} aria-hidden="true" /></Link>
        <Link to="/projects">Project index <ArrowRight size={15} aria-hidden="true" /></Link>
      </nav>
    </EditorialHeader>
  </EditorialPage>;
}
