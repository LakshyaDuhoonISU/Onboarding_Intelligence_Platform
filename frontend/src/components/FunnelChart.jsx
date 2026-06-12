// FunnelChart.jsx
// Purpose: Visualize the onboarding funnel as a bar chart using Recharts.
// Each bar represents a funnel step, colored by drop-off severity.

import React from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from 'recharts'

// The ordered funnel steps for display
const STEP_LABELS = {
  signup: 'Signup',
  email_verified: 'Email Verified',
  profile_completed: 'Profile Done',
  kyc_completed: 'KYC Done',
  payment_completed: 'Payment',
}

// Color palette for funnel bars (gradient from blue to red as drop-off increases)
const BAR_COLORS = ['#4f8ef7', '#818cf8', '#a78bfa', '#f59e0b', '#ef4444']

// Custom tooltip that appears on hover
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: '#1a1e35',
          border: '1px solid #252a45',
          borderRadius: '8px',
          padding: '12px 16px',
        }}
      >
        <p style={{ color: '#4f8ef7', fontWeight: '600', marginBottom: '4px' }}>{label}</p>
        <p style={{ color: '#e2e8f0' }}>
          <strong>{payload[0].value.toLocaleString()}</strong> users
        </p>
      </div>
    )
  }
  return null
}

/**
 * FunnelChart
 * @param {Object} funnel - { signup: N, email_verified: N, ... }
 */
function FunnelChart({ funnel }) {
  if (!funnel) return null

  // Transform the funnel object into an array Recharts can use
  const data = Object.entries(STEP_LABELS).map(([key, label], index) => ({
    name: label,
    users: funnel[key] || 0,
    color: BAR_COLORS[index],
  }))

  return (
    <div style={{ width: '100%', height: 320 }}>
      <ResponsiveContainer>
        <BarChart
          data={data}
          margin={{ top: 20, right: 20, bottom: 10, left: 10 }}
          barCategoryGap="30%"
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#252a45"
            vertical={false}
          />
          <XAxis
            dataKey="name"
            tick={{ fill: '#94a3b8', fontSize: 12 }}
            axisLine={{ stroke: '#252a45' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#94a3b8', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => v.toLocaleString()}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(79,142,247,0.05)' }} />
          <Bar dataKey="users" radius={[6, 6, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
            <LabelList
              dataKey="users"
              position="top"
              formatter={(v) => v.toLocaleString()}
              style={{ fill: '#94a3b8', fontSize: 11 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default FunnelChart
