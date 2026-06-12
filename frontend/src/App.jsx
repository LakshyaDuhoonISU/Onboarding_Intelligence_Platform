// App.jsx
// Purpose: Root React component. Sets up routing, auth protection, and layout.
//
// Phase 3 Architecture:
//   - AuthProvider wraps the whole app so any component can read auth state
//   - Public routes: /login, /register
//   - Protected routes: /projects, /projects/:projectId/*
//   - ProtectedRoute component redirects unauthenticated users to /login
//   - When inside a project, the sidebar shows project-scoped nav links

import React from 'react'
import { BrowserRouter, Routes, Route, NavLink, Navigate, useParams, useNavigate } from 'react-router-dom'
import { ConfigProvider, Layout, theme, Button } from 'antd'
import {
  UploadOutlined,
  DashboardOutlined,
  FunnelPlotOutlined,
  BulbOutlined,
  BarChartOutlined,
  CalendarOutlined,
  NodeIndexOutlined,
  ArrowLeftOutlined,
  LogoutOutlined,
  ExperimentOutlined,
} from '@ant-design/icons'

// Auth
import { AuthProvider, useAuth } from './context/AuthContext.jsx'

// Pages
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ProjectsPage from './pages/ProjectsPage.jsx'
import UploadPage from './pages/UploadPage.jsx'
import Dashboard from './pages/Dashboard.jsx'
import FunnelPage from './pages/FunnelPage.jsx'
import RootCausePage from './pages/RootCausePage.jsx'
import AIInsightsPage from './pages/AIInsightsPage.jsx'
import CohortAnalysisPage from './pages/CohortAnalysisPage.jsx'
import JourneyAnalysisPage from './pages/JourneyAnalysisPage.jsx'
import PredictiveAnalyticsPage from './pages/PredictiveAnalyticsPage.jsx'

const { Sider, Content } = Layout

// ─────────────────────────────────────────────────────────
// ProtectedRoute: Redirects to /login if not authenticated.
// Shows a loading spinner while auth state is being restored from localStorage.
// ─────────────────────────────────────────────────────────
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#0d0f18',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#4f8ef7',
        fontSize: '16px',
      }}>
        Loading...
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}

// ─────────────────────────────────────────────────────────
// ProjectLayout: Layout for project-scoped pages.
// Sidebar shows project nav links built from the :projectId URL param.
// ─────────────────────────────────────────────────────────
function ProjectLayout({ children }) {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  // Build nav items using the current projectId in the URL
  const navItems = [
    { key: 'upload', icon: <UploadOutlined />, label: 'Upload Data' },
    { key: 'dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
    { key: 'funnel', icon: <FunnelPlotOutlined />, label: 'Funnel Analysis' },
    { key: 'root-cause', icon: <BarChartOutlined />, label: 'Root Cause' },
    { key: 'cohort', icon: <CalendarOutlined />, label: 'Cohort Analysis' },
    { key: 'journey', icon: <NodeIndexOutlined />, label: 'User Journeys' },
    { key: 'ai-insights', icon: <BulbOutlined />, label: 'AI Insights' },
    { key: 'predict', icon: <ExperimentOutlined />, label: 'Predictive AI' },
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sider
        width={240}
        style={{
          background: '#13162b',
          borderRight: '1px solid #252a45',
          position: 'fixed',
          height: '100vh',
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
        }}
      >
        {/* Back to projects + brand */}
        <div style={{ padding: '16px 16px 8px', borderBottom: '1px solid #252a45' }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/projects')}
            style={{
              background: 'transparent',
              border: '1px solid #252a45',
              color: '#94a3b8',
              marginBottom: '14px',
              width: '100%',
            }}
            size="small"
          >
            All Projects
          </Button>
          <div style={{
            fontSize: '15px',
            fontWeight: '700',
            background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            Onboarding
          </div>
          <div style={{ fontSize: '10px', color: '#475569', marginTop: '1px' }}>
            Intelligence Platform
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ padding: '10px 0', flex: 1 }}>
          {navItems.map((item) => (
            <NavLink
              key={item.key}
              to={`/projects/${projectId}/${item.key}`}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 16px',
                color: isActive ? '#4f8ef7' : '#94a3b8',
                textDecoration: 'none',
                borderRight: isActive ? '2px solid #4f8ef7' : '2px solid transparent',
                background: isActive ? 'rgba(79, 142, 247, 0.08)' : 'transparent',
                transition: 'all 0.2s ease',
                fontSize: '13px',
                fontWeight: isActive ? '600' : '400',
                margin: '1px 0',
              })}
            >
              <span style={{ fontSize: '15px' }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User info + logout */}
        <div style={{ padding: '12px 16px', borderTop: '1px solid #252a45' }}>
          <div style={{ fontSize: '12px', color: '#475569', marginBottom: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {user?.name}
          </div>
          <Button
            icon={<LogoutOutlined />}
            onClick={() => { logout(); navigate('/login') }}
            size="small"
            style={{ background: 'transparent', borderColor: '#252a45', color: '#94a3b8', width: '100%' }}
          >
            Logout
          </Button>
        </div>
      </Sider>

      {/* Main content */}
      <Layout style={{ marginLeft: 240, background: '#0d0f18' }}>
        <Content style={{ minHeight: '100vh', overflowY: 'auto' }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  )
}

// ─────────────────────────────────────────────────────────
// App: Root component with all routes
// ─────────────────────────────────────────────────────────
function App() {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#4f8ef7',
          fontFamily: 'Inter, sans-serif',
          colorBgBase: '#0d0f18',
          borderRadius: 10,
        },
      }}
    >
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* ── Public Routes ── */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* ── Projects Dashboard (protected) ── */}
            <Route
              path="/projects"
              element={<ProtectedRoute><ProjectsPage /></ProtectedRoute>}
            />

            {/* ── Project-scoped Analytics Routes (protected) ── */}
            {/* Each route uses useParams() in ProjectLayout to get projectId */}
            <Route
              path="/projects/:projectId/upload"
              element={
                <ProtectedRoute>
                  <ProjectLayout><UploadPage /></ProjectLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects/:projectId/dashboard"
              element={
                <ProtectedRoute>
                  <ProjectLayout><Dashboard /></ProjectLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects/:projectId/funnel"
              element={
                <ProtectedRoute>
                  <ProjectLayout><FunnelPage /></ProjectLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects/:projectId/root-cause"
              element={
                <ProtectedRoute>
                  <ProjectLayout><RootCausePage /></ProjectLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects/:projectId/cohort"
              element={
                <ProtectedRoute>
                  <ProjectLayout><CohortAnalysisPage /></ProjectLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects/:projectId/journey"
              element={
                <ProtectedRoute>
                  <ProjectLayout><JourneyAnalysisPage /></ProjectLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects/:projectId/ai-insights"
              element={
                <ProtectedRoute>
                  <ProjectLayout><AIInsightsPage /></ProjectLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects/:projectId/predict"
              element={
                <ProtectedRoute>
                  <ProjectLayout><PredictiveAnalyticsPage /></ProjectLayout>
                </ProtectedRoute>
              }
            />

            {/* ── Default redirect ── */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ConfigProvider>
  )
}

export default App
