import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="center-screen">
      <div>
        <h1>Page not found</h1>
        <p>This route does not exist.</p>
        <Link to="/">Back to reviewer</Link>
      </div>
    </main>
  );
}
