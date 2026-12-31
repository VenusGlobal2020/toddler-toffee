import { Link } from 'react-router-dom';
import { useSeo } from '../lib';
import { Empty } from '../components/ui';

export default function NotFound() {
  useSeo({ title: 'Page not found | Toddler Toffee', noindex: true });
  return (
    <Empty title="404: Toffee got lost!" text="We could not find that page.">
      <Link to="/" className="btn btn-accent">Take me home</Link>
    </Empty>
  );
}
