// CohortAnalysisPage.jsx
// Purpose: Show monthly cohort conversion performance.
// Answers the question: "Is our onboarding getting better over time?"

import React, { useEffect, useState } from 'react'
import { Row, Col, Spin, Alert } from 'antd'
import { CalendarOutlined, TrophyOutlined, FallOutlined, RiseOutlined } from '@ant-design/icons'
import { useParams } from 'react-router-dom'
import CohortTable from '../components/CohortTable.jsx'
import CohortChart from '../components/CohortChart.jsx'
import { getCohortData } from '../services/api.js'

function CohortAnalysisPage() {
  const { projectId } = useParams()
  const [cohorts, setCohorts] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getCohortData(projectId)
        setCohorts(data)
      } catch {
        setError('Failed to load cohort data. Please upload data first.')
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
  if (!cohorts || cohorts.length === 0) return (
    <div className="page-content">
      <Alert type="info" message="No cohort data found. Upload data first." showIcon />
    </div>
  )

  // Compute KPI card values
  const best = cohorts.reduce((max, c) => c.conversionRate > max.conversionRate ? c : max, cohorts[0])
  const worst = cohorts.reduce((min, c) => c.conversionRate < min.conversionRate ? c : min, cohorts[0])
  const avg = Math.round(cohorts.reduce((sum, c) => sum + c.conversionRate, 0) / cohorts.length * 10) / 10

  const kpiCards = [
    {
      title: 'Best Cohort',
      value: best.cohort,
      sub: `${best.conversionRate}% conversion`,
      icon: <TrophyOutlined />,
      color: '#10b981',
    },
    {
      title: 'Worst Cohort',
      value: worst.cohort,
      sub: `${worst.conversionRate}% conversion`,
      icon: <FallOutlined />,
      color: '#ef4444',
    },
    {
      title: 'Average Conversion',
      value: `${avg}%`,
      sub: `across ${cohorts.length} cohorts`,
      icon: <RiseOutlined />,
      color: '#4f8ef7',
    },
    {
      title: 'Total Cohorts',
      value: cohorts.length,
      sub: `monthly groups analyzed`,
      icon: <CalendarOutlined />,
      color: '#8b5cf6',
    },
  ]

  return (
    <div className="page-content fade-in">
      {/* Page Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 className="section-title">
          <CalendarOutlined style={{ marginRight: '10px', color: '#4f8ef7' }} />
          Cohort Analysis
        </h1>
        <p className="section-subtitle">
          Monthly conversion trends — are newer cohorts performing better than older ones?
        </p>
      </div>

      {/* KPI Cards */}
      <Row gutter={[20, 20]} style={{ marginBottom: '24px' }}>
        {kpiCards.map((card, i) => (
          <Col xs={24} sm={12} lg={6} key={i}>
            <div
              className="glass-card"
              style={{ padding: '24px', transition: 'transform 0.2s ease', cursor: 'default' }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)' }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)' }}
            >
              <div style={{
                width: '40px', height: '40px', borderRadius: '10px',
                background: `${card.color}18`, display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                fontSize: '18px', color: card.color, marginBottom: '14px',
              }}>
                {card.icon}
              </div>
              <div style={{ fontSize: '22px', fontWeight: '700', color: card.color, marginBottom: '4px' }}>
                {card.value}
              </div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>{card.title}</div>
              <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>{card.sub}</div>
            </div>
          </Col>
        ))}
      </Row>

      {/* Line Chart */}
      <div className="glass-card" style={{ padding: '28px', marginBottom: '24px' }}>
        <div style={{ fontWeight: '600', fontSize: '15px', marginBottom: '8px', color: '#e2e8f0' }}>
          Conversion Rate Trend by Cohort
        </div>
        <div style={{ fontSize: '12px', color: '#475569', marginBottom: '20px' }}>
          🟢 Green dot = best performing month · 🔴 Red dot = worst performing month · Dashed line = average
        </div>
        <CohortChart cohorts={cohorts} />
      </div>

      {/* Cohort Table */}
      <div className="glass-card" style={{ padding: '28px' }}>
        <div style={{ fontWeight: '600', fontSize: '15px', marginBottom: '20px', color: '#e2e8f0' }}>
          Monthly Breakdown
        </div>
        <CohortTable cohorts={cohorts} />
      </div>
    </div>
  )
}

export default CohortAnalysisPage
