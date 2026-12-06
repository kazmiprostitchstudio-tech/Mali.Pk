import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { io } from 'socket.io-client'
import { api, apiUrl, getAccessToken, jsonBody } from '../lib/api'
import { useAuth } from '../context/authContext'
import '../App.css'

function Chat() {
  const { peerId } = useParams()
  const { user } = useAuth()
  const socketRef = useRef(null)
  const [messages, setMessages] = useState([])
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [connectionMode, setConnectionMode] = useState('connecting')

  useEffect(() => {
    let active = true
    let pollingInterval = null
    let requestPending = false
    async function loadMessages() {
      if (!active || requestPending) return
      requestPending = true
      try {
        const result = await api(`/messages/${peerId}`)
        if (active) {
          setMessages(result.items)
          setError('')
        }
      } catch (requestError) {
        if (active) setError(requestError.message)
      } finally {
        requestPending = false
        if (active) setLoading(false)
      }
    }

    function enablePolling() {
      if (!active) return
      setConnectionMode('polling')
      if (pollingInterval === null) {
        pollingInterval = window.setInterval(loadMessages, 5000)
      }
    }

    const socketOrigin = new URL(apiUrl('/messages'), window.location.origin).origin
    const socket = io(socketOrigin, {
      auth: { token: getAccessToken() },
      withCredentials: true,
      reconnection: false,
      timeout: 3000,
      transports: ['websocket']
    })
    socketRef.current = socket
    socket.on('connect', () => {
      setConnectionMode('live')
      socket.emit('conversation:join', { peerId })
      if (pollingInterval !== null) {
        window.clearInterval(pollingInterval)
        pollingInterval = null
      }
    })
    socket.on('message:new', (message) => {
      if (message.conversationId !== [user.id, peerId].sort().join(':')) return
      setMessages((items) => items.some((item) => item._id === message._id) ? items : [...items, message])
    })
    socket.on('socket:error', (event) => setError(event.message))
    socket.on('disconnect', enablePolling)
    socket.on('connect_error', enablePolling)
    loadMessages()

    return () => {
      active = false
      if (pollingInterval !== null) window.clearInterval(pollingInterval)
      socket.disconnect()
      socketRef.current = null
    }
  }, [peerId, user.id])

  const sendMessage = async (event) => {
    event.preventDefault()
    const messageBody = body.trim()
    if (!messageBody) return
    setSending(true)
    setError('')
    try {
      const result = await api(`/messages/${peerId}`, {
        method: 'POST',
        body: jsonBody({ body: messageBody })
      })
      setMessages((items) => items.some((item) => item._id === result.message._id) ? items : [...items, result.message])
      setBody('')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSending(false)
    }
  }

  const peer = messages.find((message) => message.sender?._id === peerId || message.recipient?._id === peerId)
  const peerName = peer?.sender?._id === peerId ? peer.sender.fullName : peer?.recipient?.fullName

  return (
    <main className="chat-page">
      <header>
        <Link to="/community">Back to community</Link>
        <h1>{peerName || 'Conversation'}</h1>
      </header>
      {error && <p role="alert" className="marketplace-message error">{error}</p>}
      {connectionMode === 'polling' && <p role="status">Live chat is unavailable; checking for new messages periodically.</p>}
      <section className="chat-messages" aria-live="polite">
        {loading && <p role="status">Loading messages…</p>}
        {!loading && messages.length === 0 && <p>This conversation has no messages yet.</p>}
        {messages.map((message) => (
          <article className={message.sender?._id === user.id ? 'chat-message mine' : 'chat-message'} key={message._id}>
            <strong>{message.sender?.fullName || 'Member'}</strong>
            <p>{message.body}</p>
            <time>{new Date(message.createdAt).toLocaleString()}</time>
          </article>
        ))}
      </section>
      <form className="chat-compose" onSubmit={sendMessage}>
        <label htmlFor="chat-message">Message</label>
        <textarea id="chat-message" value={body} onChange={(event) => setBody(event.target.value)} maxLength={4000} required />
        <button type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send message'}</button>
      </form>
    </main>
  )
}

export default Chat
