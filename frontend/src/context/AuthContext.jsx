// AuthContext.jsx
// Purpose: Global authentication state management using React Context.
//
// This context is the single source of truth for:
//   - Whether a user is logged in
//   - The user's info (name, email, id)
//   - The JWT token (stored in localStorage for persistence)
//
// Why localStorage?
//   localStorage persists across browser refreshes.
//   Without it, users would be logged out every time they refresh the page.
//
// Usage:
//   const { user, login, logout, isAuthenticated } = useAuth()

import React, { createContext, useContext, useState, useEffect } from 'react'

// Create the context object
const AuthContext = createContext(null)

/**
 * AuthProvider
 * Wrap the entire app with this so all components can access auth state.
 */
export function AuthProvider({ children }) {
  // State: user object or null
  const [user, setUser] = useState(null)
  // State: JWT token string or null
  const [token, setToken] = useState(null)
  // State: loading while we check localStorage on initial mount
  const [loading, setLoading] = useState(true)

  // On component mount, check if a token was saved from a previous session
  useEffect(() => {
    const savedToken = localStorage.getItem('auth_token')
    const savedUser = localStorage.getItem('auth_user')

    if (savedToken && savedUser) {
      try {
        setToken(savedToken)
        setUser(JSON.parse(savedUser))
      } catch {
        // If JSON parsing fails, clear corrupted data
        localStorage.removeItem('auth_token')
        localStorage.removeItem('auth_user')
      }
    }

    setLoading(false)
  }, [])

  /**
   * login
   * Called after a successful /api/auth/login or /api/auth/register response.
   * Saves token + user to state AND localStorage.
   *
   * @param {string} token - JWT string
   * @param {Object} userData - { id, name, email }
   */
  const login = (token, userData) => {
    setToken(token)
    setUser(userData)
    localStorage.setItem('auth_token', token)
    localStorage.setItem('auth_user', JSON.stringify(userData))
  }

  /**
   * logout
   * Clears all auth state and removes from localStorage.
   */
  const logout = () => {
    setToken(null)
    setUser(null)
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
  }

  // Computed: is the user currently logged in?
  const isAuthenticated = !!token && !!user

  // Value provided to all child components
  const value = {
    user,
    token,
    login,
    logout,
    isAuthenticated,
    loading, // Use this to avoid flashing the login screen on refresh
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/**
 * useAuth
 * Custom hook for consuming the AuthContext.
 * Throws if used outside AuthProvider (helpful for debugging).
 *
 * Usage:
 *   const { user, isAuthenticated, logout } = useAuth()
 */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return context
}
