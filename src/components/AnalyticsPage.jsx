import { useEffect, useState } from 'react'
import { fetchExternalPosts } from '../services/externalApi.js'

function AnalyticsPage({ tasks }) {
  const [posts, setPosts] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    const timeoutId = globalThis.setTimeout(() => controller.abort(), 8000)

    fetchExternalPosts({ signal: controller.signal, limit: 6 })
      .then((data) => {
        setPosts(data)
        setStatus('success')
      })
      .catch((requestError) => {
        if (controller.signal.aborted) {
          setError('The external API took too long to respond.')
        } else {
          setError(requestError instanceof Error ? requestError.message : 'Could not load external activity.')
        }
        setStatus('error')
      })
      .finally(() => globalThis.clearTimeout(timeoutId))

    return () => {
      globalThis.clearTimeout(timeoutId)
      controller.abort()
    }
  }, [])

  const completed = tasks.filter((task) => task.completed).length
  const active = tasks.length - completed
  const completionRate = tasks.length ? Math.round((completed / tasks.length) * 100) : 0

  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">WORKSPACE INSIGHTS</p>
          <h1>Analytics</h1>
          <p className="welcome-copy">A clear view of progress and workspace activity.</p>
        </div>
      </div>

      <section className="stats-row analytics-stats" aria-label="Workspace analytics">
        <div className="stat-card"><span className="stat-icon purple">▦</span><div><p>Total tasks</p><strong>{tasks.length}</strong></div></div>
        <div className="stat-card"><span className="stat-icon blue">◷</span><div><p>In progress</p><strong>{active}</strong></div></div>
        <div className="stat-card"><span className="stat-icon green">✓</span><div><p>Completion</p><strong>{completionRate}%</strong></div></div>
      </section>

      <section className="activity-section">
        <div className="section-heading">
          <div><h2>External activity</h2><p>Safely loaded JSONPlaceholder posts</p></div>
          {status === 'success' && <span className="api-status"><span /> Live</span>}
        </div>

        {status === 'loading' && <div className="loading-state">Loading external activity...</div>}
        {status === 'error' && (
          <div className="api-error" role="alert">
            <strong>Could not load external activity</strong>
            <p>{error}</p>
          </div>
        )}
        {status === 'success' && (
          <div className="activity-grid">
            {posts.map((post) => (
              <article className="activity-card" key={post.id}>
                <span className="activity-index">{String(post.id).padStart(2, '0')}</span>
                <h3>{post.title}</h3>
                {post.body && <p>{post.body}</p>}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default AnalyticsPage
