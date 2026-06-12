// JourneyAnalysisPage.jsx
// Purpose: Show what actual paths users take through the onboarding funnel.
// Answers: "Where exactly do users fall off and what are the most common journeys?"

import React, { useEffect, useState } from 'react'
import { Row, Col, Spin, Alert, Tabs } from 'antd'
import { NodeIndexOutlined, BranchesOutlined } from '@ant-design/icons'
import { useParams } from 'react-router-dom'
import JourneyTable from '../components/JourneyTable.jsx'
import JourneyCard from '../components/JourneyCard.jsx'
import JourneySankey from '../components/JourneySankey.jsx'
import { getJourneyData, getFunnelMetrics } from '../services/api.js'

function JourneyAnalysisPage() {
  const { projectId } = useParams()
  const [journeyData, setJourneyData] = useState(null)
  const [funnel, setFunnel] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [jData, fData] = await Promise.all([getJourneyData(projectId), getFunnelMetrics(projectId)])
        setJourneyData(jData)
        setFunnel(fData)
      } catch {
        setError('Failed to load journey data. Please upload data first.')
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

  const { journeys, summary } = journeyData || {}

  // KPI cards from summary
  const kpiCards = [
    {
      title: 'Most Common Journey',
      value: summary?.mostCommonJourney
        ? summary.mostCommonJourney.split(' → ').length + ' steps'
        : '—',
      sub: (summary?.mostCommonJourney || '').slice(0, 40) + (summary?.mostCommonJourney?.length > 40 ? '...' : ''),
      icon: '🏆',
      color: '#4f8ef7',
    },
    {
      title: 'Full Conversion %',
      value: `${summary?.fullConversionPercent ?? 0}%`,
      sub: 'users completing all 5 steps',
      icon: '✅',
      color: '#10b981',
    },
    {
      title: 'Immediate Drop-off %',
      value: `${summary?.immediateDropoffPercent ?? 0}%`,
      sub: 'users who only signed up',
      icon: '⚡',
      color: '#ef4444',
    },
    {
      title: 'Avg Journey Length',
      value: `${summary?.avgJourneyLength ?? 0}`,
      sub: 'steps per user on average',
      icon: '📏',
      color: '#8b5cf6',
    },
  ]

  return (
    <div className="page-content fade-in">
      {/* Page Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 className="section-title">
          <NodeIndexOutlined style={{ marginRight: '10px', color: '#8b5cf6' }} />
          User Journey Analysis
        </h1>
        <p className="section-subtitle">
          Understand the actual paths users take — not just the ideal funnel.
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
              <div style={{ fontSize: '28px', marginBottom: '10px' }}>{card.icon}</div>
              <div style={{ fontSize: '22px', fontWeight: '700', color: card.color, marginBottom: '4px' }}>
                {card.value}
              </div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>{card.title}</div>
              <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px', lineHeight: '1.4' }}>{card.sub}</div>
            </div>
          </Col>
        ))}
      </Row>

      {/* Top 3 Journey Cards */}
      {journeys && journeys.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontWeight: '600', fontSize: '15px', color: '#e2e8f0', marginBottom: '16px' }}>
            Top 3 Most Common Journeys
          </div>
          <Row gutter={[16, 16]}>
            {journeys.slice(0, 3).map((j, i) => (
              <Col xs={24} md={8} key={i}>
                <JourneyCard journey={j} rank={i + 1} />
              </Col>
            ))}
          </Row>
        </div>
      )}

      {/* Tabs: Sankey + Table */}
      <div className="glass-card" style={{ padding: '28px' }}>
        <Tabs
          defaultActiveKey="sankey"
          items={[
            {
              key: 'sankey',
              label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <BranchesOutlined /> Flow Diagram
                </span>
              ),
              children: (
                <div>
                  <div style={{ fontSize: '12px', color: '#475569', marginBottom: '16px' }}>
                    Node height = number of users. Blue flow = users who continue. Red block = users who drop off.
                  </div>
                  <JourneySankey funnel={funnel} />
                </div>
              ),
            },
            {
              key: 'table',
              label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <NodeIndexOutlined /> Top 10 Journeys
                </span>
              ),
              children: <JourneyTable journeys={journeys} />,
            },
          ]}
        />
      </div>
    </div>
  )
}

export default JourneyAnalysisPage
