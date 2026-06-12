// FunnelPage.jsx
// Purpose: Dedicated funnel analysis page with detailed step-by-step metrics.
// Shows both a bar chart and a visual funnel representation.

import React, { useEffect, useState } from 'react'
import { Row, Col, Spin, Alert, Statistic } from 'antd'
import { FunnelPlotOutlined } from '@ant-design/icons'
import { useParams } from 'react-router-dom'
import FunnelChart from '../components/FunnelChart.jsx'
import DropoffTable from '../components/DropoffTable.jsx'
import { getFunnelMetrics, getDropoffRates } from '../services/api.js'

// Visual funnel step display (stacked narrowing blocks)
function FunnelStep({ label, count, total, color, isLast }) {
  const widthPercent = total > 0 ? Math.round((count / total) * 100) : 0

  return (
    <div style={{ marginBottom: '4px' }}>
      <div
        style={{
          background: `linear-gradient(90deg, ${color}22, ${color}11)`,
          border: `1px solid ${color}44`,
          borderRadius: '8px',
          padding: '14px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: `${Math.max(40, widthPercent)}%`,
          minWidth: '280px',
          transition: 'width 0.5s ease',
        }}
      >
        <span style={{ color: '#e2e8f0', fontWeight: '500', fontSize: '14px' }}>{label}</span>
        <div style={{ textAlign: 'right' }}>
          <span style={{ color: color, fontWeight: '700', fontSize: '16px' }}>
            {count?.toLocaleString()}
          </span>
          <span style={{ color: '#475569', fontSize: '12px', marginLeft: '6px' }}>
            ({widthPercent}%)
          </span>
        </div>
      </div>
    </div>
  )
}

function FunnelPage() {
  const { projectId } = useParams()
  const [funnel, setFunnel] = useState(null)
  const [dropoff, setDropoff] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [funnelData, dropoffData] = await Promise.all([
          getFunnelMetrics(projectId),
          getDropoffRates(projectId),
        ])
        setFunnel(funnelData)
        setDropoff(dropoffData)
      } catch {
        setError('Failed to load funnel data. Please upload data first.')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <Spin size="large" />
    </div>
  )

  if (error) return <div className="page-content"><Alert type="warning" message={error} showIcon /></div>

  const total = funnel?.signup || 1

  const steps = [
    { label: 'Signup', key: 'signup', color: '#4f8ef7' },
    { label: 'Email Verified', key: 'email_verified', color: '#818cf8' },
    { label: 'Profile Completed', key: 'profile_completed', color: '#a78bfa' },
    { label: 'KYC Completed', key: 'kyc_completed', color: '#f59e0b' },
    { label: 'Payment Completed', key: 'payment_completed', color: '#10b981' },
  ]

  return (
    <div className="page-content fade-in">
      <div style={{ marginBottom: '32px' }}>
        <h1 className="section-title">
          <FunnelPlotOutlined style={{ marginRight: '10px', color: '#4f8ef7' }} />
          Funnel Analysis
        </h1>
        <p className="section-subtitle">
          Track user progression through each onboarding step.
        </p>
      </div>

      {/* Visual Funnel */}
      <div className="glass-card" style={{ padding: '32px', marginBottom: '24px' }}>
        <div style={{ fontWeight: '600', fontSize: '15px', marginBottom: '24px', color: '#e2e8f0' }}>
          Visual Funnel
        </div>
        <div>
          {steps.map((step, i) => (
            <FunnelStep
              key={step.key}
              label={step.label}
              count={funnel?.[step.key]}
              total={total}
              color={step.color}
              isLast={i === steps.length - 1}
            />
          ))}
        </div>
      </div>

      {/* Bar Chart */}
      <div className="glass-card" style={{ padding: '28px', marginBottom: '24px' }}>
        <div style={{ fontWeight: '600', fontSize: '15px', marginBottom: '20px', color: '#e2e8f0' }}>
          Funnel Bar Chart
        </div>
        <FunnelChart funnel={funnel} />
      </div>

      {/* Drop-off Table */}
      <div className="glass-card" style={{ padding: '28px' }}>
        <div style={{ fontWeight: '600', fontSize: '15px', marginBottom: '20px', color: '#e2e8f0' }}>
          Drop-off Details
        </div>
        <DropoffTable dropoff={dropoff} funnel={funnel} />
      </div>
    </div>
  )
}

export default FunnelPage
