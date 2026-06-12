// RootCausePage.jsx
// Purpose: Shows conversion rate breakdowns by segment (device, country, etc.)
// Helps identify which user groups are underperforming.

import React, { useEffect, useState } from 'react'
import { Row, Col, Spin, Alert, Select, Table, Progress, Tag } from 'antd'
import { BarChartOutlined } from '@ant-design/icons'
import { useParams } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'
import { getRootCauseAnalysis } from '../services/api.js'

const { Option } = Select

// Segments the user can switch between
const SEGMENTS = [
  { label: 'Device', value: 'device' },
  { label: 'Browser', value: 'browser' },
  { label: 'Country', value: 'country' },
  { label: 'Traffic Source', value: 'trafficSource' },
  { label: 'Plan Type', value: 'planType' },
]

// Generate a bar color based on conversion rate (green = high, red = low)
function getBarColor(rate) {
  if (rate >= 40) return '#10b981'
  if (rate >= 25) return '#4f8ef7'
  if (rate >= 15) return '#f59e0b'
  return '#ef4444'
}

// Custom tooltip for Recharts bar chart
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: '#1a1e35',
        border: '1px solid #252a45',
        borderRadius: '8px',
        padding: '12px 16px',
      }}>
        <p style={{ color: '#4f8ef7', fontWeight: '600', marginBottom: '4px' }}>{label}</p>
        <p style={{ color: '#e2e8f0' }}>Conversion: <strong>{payload[0].value}%</strong></p>
        <p style={{ color: '#94a3b8', fontSize: '12px' }}>
          {payload[0].payload.conversions} / {payload[0].payload.signups} users
        </p>
      </div>
    )
  }
  return null
}

function RootCausePage() {
  const { projectId } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeSegment, setActiveSegment] = useState('device')

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await getRootCauseAnalysis(projectId)
        setData(result)
      } catch {
        setError('Failed to load segment data. Please upload data first.')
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

  // Get current segment data and transform for Recharts
  const segmentData = data?.[activeSegment] || {}
  const chartData = Object.entries(segmentData)
    .map(([name, stats]) => ({
      name,
      conversionRate: stats.conversionRate,
      signups: stats.signups,
      conversions: stats.conversions,
    }))
    .sort((a, b) => b.conversionRate - a.conversionRate)

  // Table columns
  const columns = [
    {
      title: 'Segment',
      dataIndex: 'name',
      key: 'name',
      render: (val) => <span style={{ color: '#e2e8f0', fontWeight: '500' }}>{val}</span>,
    },
    {
      title: 'Signups',
      dataIndex: 'signups',
      key: 'signups',
      render: (v) => <span style={{ color: '#94a3b8' }}>{v?.toLocaleString()}</span>,
      sorter: (a, b) => a.signups - b.signups,
    },
    {
      title: 'Conversions',
      dataIndex: 'conversions',
      key: 'conversions',
      render: (v) => <span style={{ color: '#10b981' }}>{v?.toLocaleString()}</span>,
      sorter: (a, b) => a.conversions - b.conversions,
    },
    {
      title: 'Conversion Rate',
      dataIndex: 'conversionRate',
      key: 'conversionRate',
      render: (rate) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Progress
            percent={rate}
            size="small"
            showInfo={false}
            strokeColor={getBarColor(rate)}
            trailColor="#252a45"
            style={{ width: '80px' }}
          />
          <Tag color={rate >= 40 ? 'success' : rate >= 25 ? 'processing' : rate >= 15 ? 'warning' : 'error'}>
            {rate}%
          </Tag>
        </div>
      ),
      sorter: (a, b) => a.conversionRate - b.conversionRate,
      defaultSortOrder: 'descend',
    },
  ]

  return (
    <div className="page-content fade-in">
      <div style={{ marginBottom: '32px' }}>
        <h1 className="section-title">
          <BarChartOutlined style={{ marginRight: '10px', color: '#4f8ef7' }} />
          Root Cause Analysis
        </h1>
        <p className="section-subtitle">
          Identify which user segments have the lowest conversion rates.
        </p>
      </div>

      {/* Segment Selector */}
      <div className="glass-card" style={{ padding: '20px 28px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <span style={{ color: '#94a3b8', fontSize: '14px' }}>Analyze by:</span>
          {SEGMENTS.map((seg) => (
            <button
              key={seg.value}
              onClick={() => setActiveSegment(seg.value)}
              style={{
                padding: '6px 16px',
                borderRadius: '20px',
                border: activeSegment === seg.value
                  ? '1px solid #4f8ef7'
                  : '1px solid #252a45',
                background: activeSegment === seg.value
                  ? 'rgba(79, 142, 247, 0.15)'
                  : 'transparent',
                color: activeSegment === seg.value ? '#4f8ef7' : '#94a3b8',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: activeSegment === seg.value ? '600' : '400',
                transition: 'all 0.2s ease',
              }}
            >
              {seg.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bar Chart */}
      <div className="glass-card" style={{ padding: '28px', marginBottom: '24px' }}>
        <div style={{ fontWeight: '600', fontSize: '15px', marginBottom: '20px', color: '#e2e8f0' }}>
          Conversion Rate by {SEGMENTS.find(s => s.value === activeSegment)?.label}
        </div>
        <div style={{ height: 280 }}>
          <ResponsiveContainer>
            <BarChart data={chartData} margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#252a45" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={{ stroke: '#252a45' }} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(79,142,247,0.05)' }} />
              <Bar dataKey="conversionRate" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={index} fill={getBarColor(entry.conversionRate)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Data Table */}
      <div className="glass-card" style={{ padding: '28px' }}>
        <div style={{ fontWeight: '600', fontSize: '15px', marginBottom: '20px', color: '#e2e8f0' }}>
          Detailed Breakdown
        </div>
        <Table
          dataSource={chartData.map((d, i) => ({ ...d, key: i }))}
          columns={columns}
          pagination={false}
          size="middle"
        />
      </div>
    </div>
  )
}

export default RootCausePage
