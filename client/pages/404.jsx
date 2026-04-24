import Link from 'next/link';

export default function NotFound() {
  return (
    <div style={{
      padding: '2rem',
      textAlign: 'center',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      color: '#f1f5f9',
      fontFamily: 'sans-serif'
    }}>
      <div>
        <h1 style={{ fontSize: '3rem', margin: '0 0 1rem 0' }}>404</h1>
        <p style={{ fontSize: '1.2rem', color: '#94a3b8', margin: '0 0 2rem 0' }}>Page not found</p>
        <Link href="/" style={{
          display: 'inline-block',
          padding: '0.75rem 1.5rem',
          background: 'linear-gradient(135deg, #60a5fa, #3b82f6)',
          color: 'white',
          textDecoration: 'none',
          borderRadius: '8px',
          fontWeight: '600'
        }}>
          Go Home
        </Link>
      </div>
    </div>
  );
}
