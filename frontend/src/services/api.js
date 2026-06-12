// api.js
// Purpose: Centralized API service layer for all backend calls.
// Using Axios makes it easy to set a base URL and handle errors in one place.
//
// Phase 3 updates:
//   - Request interceptor automatically adds the JWT token to every request
//   - New auth functions: registerUser, loginUser
//   - New project functions: getProjects, createProject, deleteProject
//   - All analytics functions now use project-scoped endpoints

import axios from 'axios'

// Base URL — Point to Render deployed backend, falling back to local for dev
const API_BASE = import.meta.env.VITE_API_URL || 'https://onboarding-intelligence-platform.onrender.com/api'

// Create an Axios instance with shared config
const api = axios.create({
  baseURL: API_BASE,
  timeout: 120000, // 120 seconds (AI generation can be slow)
})

// --- Request Interceptor ---
// Before every API call, attach the JWT token if one exists in localStorage.
// This is how the backend knows who is making the request.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ─────────────────────────────────────────────────────────
// Auth API
// ─────────────────────────────────────────────────────────

/**
 * registerUser
 * Creates a new account.
 * @returns {Promise<Object>} - { token, user: { id, name, email } }
 */
export const registerUser = async (name, email, password) => {
  const response = await api.post('/auth/register', { name, email, password })
  return response.data
}

/**
 * loginUser
 * Authenticates an existing user.
 * @returns {Promise<Object>} - { token, user: { id, name, email } }
 */
export const loginUser = async (email, password) => {
  const response = await api.post('/auth/login', { email, password })
  return response.data
}

// ─────────────────────────────────────────────────────────
// Project API (Phase 3)
// ─────────────────────────────────────────────────────────

/**
 * getProjects
 * Returns all projects owned by the logged-in user.
 * @returns {Promise<Array>} - Array of project objects
 */
export const getProjects = async () => {
  const response = await api.get('/projects')
  return response.data
}

/**
 * createProject
 * Creates a new project for the logged-in user.
 * @returns {Promise<Object>} - The created project
 */
export const createProject = async (name, description) => {
  const response = await api.post('/projects', { name, description })
  return response.data
}

/**
 * deleteProject
 * Deletes a project and all its data.
 * @param {string} projectId - MongoDB ObjectId
 */
export const deleteProject = async (projectId) => {
  const response = await api.delete(`/projects/${projectId}`)
  return response.data
}

// ─────────────────────────────────────────────────────────
// Upload API (project-scoped)
// ─────────────────────────────────────────────────────────

/**
 * uploadCSV
 * Uploads a CSV file to a specific project.
 * @param {File} file - The CSV file object
 * @param {string} projectId - The project to upload to
 */
export const uploadCSV = async (file, projectId = null) => {
  const formData = new FormData()
  formData.append('csvFile', file)

  // If projectId is provided, use the project-scoped endpoint
  const endpoint = projectId ? `/projects/${projectId}/upload` : '/upload'

  const response = await api.post(endpoint, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data
}

// ─────────────────────────────────────────────────────────
// Analytics API (project-scoped)
// ─────────────────────────────────────────────────────────

/**
 * getFunnelMetrics
 * @param {string|null} projectId - If provided, uses project-scoped endpoint
 */
export const getFunnelMetrics = async (projectId = null) => {
  const endpoint = projectId
    ? `/projects/${projectId}/analytics/funnel`
    : '/analytics/funnel'
  const response = await api.get(endpoint)
  return response.data
}

/**
 * getDropoffRates
 * @param {string|null} projectId
 */
export const getDropoffRates = async (projectId = null) => {
  const endpoint = projectId
    ? `/projects/${projectId}/analytics/dropoff`
    : '/analytics/dropoff'
  const response = await api.get(endpoint)
  return response.data
}

/**
 * getRootCauseAnalysis
 * @param {string|null} projectId
 */
export const getRootCauseAnalysis = async (projectId = null) => {
  const endpoint = projectId
    ? `/projects/${projectId}/analytics/root-cause`
    : '/analytics/root-cause'
  const response = await api.get(endpoint)
  return response.data
}

/**
 * getCohortData
 * @param {string|null} projectId
 */
export const getCohortData = async (projectId = null) => {
  const endpoint = projectId
    ? `/projects/${projectId}/analytics/cohorts`
    : '/analytics/cohorts'
  const response = await api.get(endpoint)
  return response.data
}

/**
 * getJourneyData
 * @param {string|null} projectId
 */
export const getJourneyData = async (projectId = null) => {
  const endpoint = projectId
    ? `/projects/${projectId}/analytics/journeys`
    : '/analytics/journeys'
  const response = await api.get(endpoint)
  return response.data
}

// ─────────────────────────────────────────────────────────
// AI Insights API (project-scoped)
// ─────────────────────────────────────────────────────────

/**
 * generateAIInsights
 * Triggers AI insight generation.
 * @param {string|null} projectId
 */
export const generateAIInsights = async (projectId = null) => {
  const endpoint = projectId
    ? `/projects/${projectId}/ai/insights`
    : '/ai/insights'
  const response = await api.post(endpoint)
  return response.data
}

/**
 * getAllInsights
 * @param {string|null} projectId
 */
export const getAllInsights = async (projectId = null) => {
  const endpoint = projectId
    ? `/projects/${projectId}/ai/insights`
    : '/ai/insights'
  const response = await api.get(endpoint)
  return response.data
}

/**
 * downloadInsightPDF
 * Opens the PDF download in a new tab.
 * @param {string} id - Insight ObjectId
 * @param {string|null} projectId
 */
export const downloadInsightPDF = (id, projectId = null) => {
  const endpoint = projectId
    ? `/projects/${projectId}/ai/insights/${id}/download`
    : `/ai/insights/${id}/download`
  window.open(`${API_BASE}${endpoint}`, '_blank')
}

// ─────────────────────────────────────────────────────────
// Phase 4: ML Predictive Analytics API
// ─────────────────────────────────────────────────────────

/**
 * trainMLModel
 * Triggers model training using the project's event data.
 * This calls Python via Node.js child_process on the backend.
 * @param {string} projectId
 */
export const trainMLModel = async (projectId) => {
  const response = await api.post(`/projects/${projectId}/ml/train`)
  return response.data
}

/**
 * getMLMetrics
 * Returns saved model performance metrics and feature importance.
 * Returns 404 if model hasn't been trained yet.
 * @param {string} projectId
 */
export const getMLMetrics = async (projectId) => {
  const response = await api.get(`/projects/${projectId}/ml/metrics`)
  return response.data
}

/**
 * predictUser
 * Predict onboarding completion for a single user profile.
 * @param {Object} features - { device, browser, country, trafficSource, planType }
 * @param {string} projectId
 * @returns {Promise<Object>} - { completionProbability, riskLevel }
 */
export const predictUser = async (features, projectId) => {
  const response = await api.post(`/projects/${projectId}/predict`, features)
  return response.data
}

/**
 * getHighRiskUsers
 * Batch-predict all users in the project and return top 50 highest-risk ones.
 * Also returns the risk distribution summary (for the pie chart).
 * @param {string} projectId
 * @returns {Promise<Object>} - { users, totalUsers, distribution }
 */
export const getHighRiskUsers = async (projectId) => {
  const response = await api.get(`/projects/${projectId}/high-risk-users`)
  return response.data
}
