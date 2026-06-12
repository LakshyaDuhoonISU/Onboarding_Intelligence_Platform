// RiskDistributionChart.jsx
// Purpose: Pie chart showing what % of users are High / Medium / Low risk.
// Uses Recharts PieChart.

import React from 'react'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

// Colors for each risk level
const RISK_COLORS = {
  High:   '#ef4444',  // red
  Medium: '#f59e0b',  // amber
  Low:    '#10b981',  // green
}

// Custom tooltip that appears on hover
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const { name, value } = payload[0]
    return (
      <div style={{
        background: '#1a1e35',
        border: '1px solid #252a45',
        borderRadius: '8px',
        padding: '10px 14px',
      }}>
        <div style={{ color: RISK_COLORS[name], fontWeight: '700', marginBottom: '4px' }}>{name} Risk</div>
        <div style={{ color: '#e2e8f0' }}>{value.toLocaleString()} users</div>
      </div>
    )
  }
  return null
}

/**
 * RiskDistributionChart
 * @param {Object} distribution - { High: 120, Medium: 350, Low: 530 }
 * @param {number} totalUsers - Total user count for percentage calculation
 */
function RiskDistributionChart({ distribution, totalUsers }) {
  // Convert distribution object to array for Recharts
  const data = Object.entries(distribution)
    .filter(([, count]) => count > 0)
    .map(([risk, count]) => ({
      name: risk,
      value: count,
      percentage: Math.round((count / totalUsers) * 100),
    }))

  if (data.length === 0) {
    return <div style={{ color: '#475569', textAlign: 'center', padding: '40px' }}>No data</div>
  }

  // Custom legend that shows counts
  const renderLegend = ({ payload }) => (
    <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', marginTop: '16px', flexWrap: 'wrap' }}>
      {payload.map((entry) => {
        const item = data.find((d) => d.name === entry.value)
        return (
          <div key={entry.value} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '10px', height: '10px', borderRadius: '2px',
              background: RISK_COLORS[entry.value],
            }} />
            <span style={{ color: '#94a3b8', fontSize: '13px' }}>
              {entry.value} Risk
            </span>
            <span style={{ color: RISK_COLORS[entry.value], fontWeight: '700', fontSize: '13px' }}>
              {item?.percentage}%
            </span>
            <span style={{ color: '#475569', fontSize: '12px' }}>
              ({item?.value?.toLocaleString()})
            </span>
          </div>
        )
      })}
    </div>
  )

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={70}
          outerRadius={110}
          paddingAngle={3}
          dataKey="value"
          nameKey="name"
          animationBegin={0}
          animationDuration={800}
          label={({ name, percentage }) => `${name}: ${percentage}%`}
          labelLine={{ stroke: '#475569' }}
        >
          {data.map((entry) => (
            <Cell key={entry.name} fill={RISK_COLORS[entry.name]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend content={renderLegend} dataKey="name" />
      </PieChart>
    </ResponsiveContainer>
  )
}

export default RiskDistributionChart
