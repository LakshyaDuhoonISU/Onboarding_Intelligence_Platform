// CohortChart.jsx
// Purpose: Line chart showing cohort conversion rate trends over time.
// Helps visualize whether onboarding is improving month-over-month.

import React from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Dot,
} from 'recharts'

// Custom tooltip for hover states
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
        <p style={{ color: '#e2e8f0' }}>
          Conversion Rate: <strong>{payload[0].value}%</strong>
        </p>
        {payload[0].payload && (
          <p style={{ color: '#94a3b8', fontSize: '12px' }}>
            {payload[0].payload.paidUsers} / {payload[0].payload.users} users converted
          </p>
        )}
      </div>
    )
  }
  return null
}

// Custom dot — larger for the max/min points
const CustomDot = (props) => {
  const { cx, cy, payload, data } = props
  const rates = data?.map(d => d.conversionRate) || []
  const max = Math.max(...rates)
  const min = Math.min(...rates)

  if (payload.conversionRate === max) {
    return <circle cx={cx} cy={cy} r={6} fill="#10b981" stroke="#0d0f18" strokeWidth={2} />
  }
  if (payload.conversionRate === min) {
    return <circle cx={cx} cy={cy} r={6} fill="#ef4444" stroke="#0d0f18" strokeWidth={2} />
  }
  return <circle cx={cx} cy={cy} r={4} fill="#4f8ef7" stroke="#0d0f18" strokeWidth={2} />
}

/**
 * CohortChart
 * @param {Array} cohorts - [{ cohort: "Jan 2025", conversionRate: 25, users: N, paidUsers: N }]
 */
function CohortChart({ cohorts }) {
  if (!cohorts || cohorts.length === 0) return null

  // Calculate average conversion for reference line
  const avg = Math.round(
    cohorts.reduce((sum, c) => sum + c.conversionRate, 0) / cohorts.length * 10
  ) / 10

  return (
    <div style={{ width: '100%', height: 280 }}>
      <ResponsiveContainer>
        <LineChart data={cohorts} margin={{ top: 20, right: 20, bottom: 10, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#252a45" vertical={false} />
          <XAxis
            dataKey="cohort"
            tick={{ fill: '#94a3b8', fontSize: 12 }}
            axisLine={{ stroke: '#252a45' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#94a3b8', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
            domain={[0, 'auto']}
          />
          <Tooltip content={<CustomTooltip />} />
          {/* Average reference line */}
          <ReferenceLine
            y={avg}
            stroke="#475569"
            strokeDasharray="4 4"
            label={{ value: `Avg ${avg}%`, fill: '#475569', fontSize: 11, position: 'insideTopRight' }}
          />
          <Line
            type="monotone"
            dataKey="conversionRate"
            stroke="#4f8ef7"
            strokeWidth={2.5}
            dot={(props) => <CustomDot {...props} data={cohorts} />}
            activeDot={{ r: 6, fill: '#8b5cf6', stroke: '#0d0f18', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export default CohortChart
