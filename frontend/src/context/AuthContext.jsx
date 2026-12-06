import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import { api, jsonBody, restoreSession as restoreAuthSession, setAccessToken } from '../lib/api'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function restoreSessionState() {
      try {
        const session = await restoreAuthSession()
        if (active) {
          if (!session) {
            setAccessToken(null)
            setUser(null)
            return
          }
          if (session.accessToken) setAccessToken(session.accessToken)
          setUser(session?.user || null)
        }
      } catch {
        setAccessToken(null)
        if (active) setUser(null)
      } finally {
        if (active) setLoading(false)
      }
    }
    restoreSessionState()
    return () => { active = false }
  }, [])

  const signIn = useCallback(async (credentials) => {
    const session = await api('/auth/login', {
      method: 'POST',
      body: jsonBody(credentials)
    }, false)
    setAccessToken(session.accessToken)
    setUser(session.user)
    return session.user
  }, [])

  const signUp = useCallback(async (details) => {
    const session = await api('/auth/register', {
      method: 'POST',
      body: jsonBody(details)
    }, false)
    setAccessToken(session.accessToken)
    setUser(session.user)
    return session.user
  }, [])

  const signOut = useCallback(async () => {
    try {
      await api('/auth/logout', { method: 'POST' }, false)
    } finally {
      setAccessToken(null)
      setUser(null)
    }
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    signIn,
    signUp,
    signOut,
    setUser
  }), [user, loading, signIn, signUp, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
