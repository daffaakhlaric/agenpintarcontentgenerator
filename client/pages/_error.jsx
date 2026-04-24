export default function Error({ statusCode }) {
  return (
    <div style={{ padding: '2rem', textAlign: 'center', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a', color: '#f1f5f9', fontFamily: 'sans-serif' }}>
      <div>
        <h1>{statusCode || 'Error'}</h1>
        <p>Something went wrong</p>
      </div>
    </div>
  )
}
