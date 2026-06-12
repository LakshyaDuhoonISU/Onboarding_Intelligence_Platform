// Dashboard.jsx
// Purpose: The main overview page showing KPI cards + funnel chart + drop-off table.
// Fetches data from all analytics endpoints on load.

import React, { useEffect, useState } from 'react'
import { Row, Col, Spin, Alert } from 'antd'
import { DashboardOutlined } from '@ant-design/icons'
import { useParams } from 'react-router-dom'
import KPICards from '../components/KPICards.jsx'
import FunnelChart from '../components/FunnelChart.jsx'
import DropoffTable from '../components/DropoffTable.jsx'
import { getFunnelMetrics, getDropoffRates } from '../services/api.js'

function Dashboard() {
  const { projectId } = useParams() // Get project from URL (e.g. /projects/:projectId/dashboard)
  const [funnel, setFunnel] = useState(null)
  const [dropoff, setDropoff] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Load data when the component mounts (page loads)
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        // Fetch funnel and drop-off data in parallel
        const [funnelData, dropoffData] = await Promise.all([
          getFunnelMetrics(projectId),
          getDropoffRates(projectId),
        ])
        setFunnel(funnelData)
        setDropoff(dropoffData)
      } catch (err) {
        setError('Failed to load analytics. Please upload data first.')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <Spin size="large" tip="Loading analytics..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="page-content">
        <Alert type="warning" message={error} showIcon />
      </div>
    )
  }

  return (
    <div className="page-content fade-in">
      {/* Page Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 className="section-title">
          <DashboardOutlined style={{ marginRight: '10px', color: '#4f8ef7' }} />
          Dashboard
        </h1>
        <p className="section-subtitle">
          Overview of your onboarding funnel performance.
        </p>
      </div>

      {/* KPI Cards */}
      <KPICards funnel={funnel} dropoff={dropoff} />

      {/* Funnel Chart */}
      <div className="glass-card" style={{ padding: '28px', marginTop: '24px' }}>
        <div style={{ fontWeight: '600', fontSize: '15px', marginBottom: '20px', color: '#e2e8f0' }}>
          Funnel Overview
        </div>
        <FunnelChart funnel={funnel} />
      </div>

      {/* Drop-off Table */}
      <div className="glass-card" style={{ padding: '28px', marginTop: '24px' }}>
        <div style={{ fontWeight: '600', fontSize: '15px', marginBottom: '20px', color: '#e2e8f0' }}>
          Stage-by-Stage Drop-off
        </div>
        <DropoffTable dropoff={dropoff} funnel={funnel} />
      </div>
    </div>
  )
}

export default Dashboard
