import { Link } from 'react-router-dom';
import { guides } from '../data/generators';
import '../styles/GeneratorLinks.css';

export default function GeneratorLinks({ current }: { current?: string }) {
  return (
    <div className="generator-links" role="navigation" aria-label="Prompt generators">
      {Object.entries(guides).filter(([path]) => path !== current).map(([path, guide]) => (
        <Link key={path} to={path}>{guide.name} prompt generator</Link>
      ))}
    </div>
  );
}
