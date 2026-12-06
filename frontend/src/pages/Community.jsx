import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiHeart, FiMessageCircle } from 'react-icons/fi'
import { api, jsonBody } from '../lib/api'
import { useAuth } from '../context/authContext'
import '../App.css'

function Community() {
  const { user } = useAuth()
  const [posts, setPosts] = useState([])
  const [body, setBody] = useState('')
  const [commentDrafts, setCommentDrafts] = useState({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const loadPosts = useCallback(async () => {
    try {
      const result = await api('/posts')
      setPosts(result.items)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadPosts() }, [loadPosts])

  const publishPost = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await api('/posts', { method: 'POST', body: jsonBody({ body }) })
      setBody('')
      await loadPosts()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  const toggleLike = async (postId) => {
    setError('')
    try {
      const result = await api(`/posts/${postId}/like`, { method: 'PUT' })
      setPosts((items) => items.map((post) => post._id === postId
        ? { ...post, likeCount: result.likes, likedByMe: result.liked }
        : post))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const addComment = async (event, postId) => {
    event.preventDefault()
    const comment = commentDrafts[postId]?.trim()
    if (!comment) return
    setError('')
    try {
      const result = await api(`/posts/${postId}/comments`, {
        method: 'POST',
        body: jsonBody({ body: comment })
      })
      setPosts((items) => items.map((post) => post._id === postId ? { ...post, comments: result.comments } : post))
      setCommentDrafts((drafts) => ({ ...drafts, [postId]: '' }))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main className="community-page">
      <header className="marketplace-heading">
        <span className="section-tag">MALI.PK COMMUNITY</span>
        <h1>Share your gardening journey.</h1>
        <p>Learn from plant lovers, gardeners and approved plant-care professionals.</p>
      </header>

      {error && <p role="alert" className="marketplace-message error">{error}</p>}
      {user ? (
        <form className="community-compose" onSubmit={publishPost}>
          <label htmlFor="community-post">Share an update</label>
          <textarea id="community-post" value={body} onChange={(event) => setBody(event.target.value)} required maxLength={5000} />
          <button type="submit" disabled={submitting}>{submitting ? 'Publishing…' : 'Publish post'}</button>
        </form>
      ) : <p><Link to="/login">Sign in</Link> to publish, like and comment on posts.</p>}

      {loading && <p role="status">Loading community posts…</p>}
      {!loading && posts.length === 0 && <p>No community posts yet. Be the first to share an update.</p>}
      <section className="community-feed">
        {posts.map((post) => (
          <article className="community-post" key={post._id}>
            <h2>{post.author?.fullName || 'Mali.pk member'}</h2>
            {user && post.author?._id !== user.id && <Link to={`/messages/${post.author._id}`}>Message author</Link>}
            <small>{new Date(post.createdAt).toLocaleString()}</small>
            <p>{post.body}</p>
            <div className="community-post-actions">
              <button type="button" disabled={!user} onClick={() => toggleLike(post._id)}>
                <FiHeart /> {post.likeCount ?? post.likes?.length ?? 0}
              </button>
              <span><FiMessageCircle /> {post.comments?.length || 0}</span>
            </div>
            <div className="community-comments">
              {post.comments?.map((comment) => (
                <p key={comment._id || `${post._id}-${comment.createdAt}`}>
                  <strong>{comment.author?.fullName || 'Member'}:</strong> {comment.body}
                </p>
              ))}
            </div>
            {user && (
              <form onSubmit={(event) => addComment(event, post._id)}>
                <input
                  aria-label="Write a comment"
                  value={commentDrafts[post._id] || ''}
                  onChange={(event) => setCommentDrafts((drafts) => ({ ...drafts, [post._id]: event.target.value }))}
                  maxLength={1000}
                  required
                />
                <button type="submit">Comment</button>
              </form>
            )}
          </article>
        ))}
      </section>
    </main>
  )
}

export default Community
