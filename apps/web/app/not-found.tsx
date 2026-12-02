import Link from 'next/link';
export default function NotFound() { return <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', textAlign: 'center' }}><div><h1>That page slipped through review.</h1><p style={{ color: 'var(--muted)' }}>It may have moved or no longer exists.</p><Link className="button button-primary" href="/chat">Back to chat</Link></div></main>; }
