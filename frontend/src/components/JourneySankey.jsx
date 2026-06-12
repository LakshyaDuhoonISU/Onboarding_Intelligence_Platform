// JourneySankey.jsx
// Purpose: Custom SVG Sankey-style flow diagram showing user drop-off at each funnel step.
//
// This is a simplified Sankey implementation using pure SVG — no extra dependencies needed.
// It shows how many users enter each step and how many exit vs proceed to the next step.
//
// Input: funnelData — { signup: N, email_verified: N, ... }

import React from 'react'

// The ordered funnel steps
const STEPS = [
  { key: 'signup', label: 'Signup' },
  { key: 'email_verified', label: 'Email Verified' },
  { key: 'profile_completed', label: 'Profile Done' },
  { key: 'kyc_completed', label: 'KYC Done' },
  { key: 'payment_completed', label: 'Payment' },
]

const NODE_COLORS = ['#4f8ef7', '#818cf8', '#a78bfa', '#f59e0b', '#10b981']
const EXIT_COLOR = '#ef444440'

/**
 * JourneySankey
 * @param {Object} funnel - { signup: N, email_verified: N, ... }
 */
function JourneySankey({ funnel }) {
  if (!funnel || !funnel.signup) return null

  const totalUsers = funnel.signup
  const SVG_WIDTH = 900
  const SVG_HEIGHT = 340
  const NODE_WIDTH = 120
  const NODE_MAX_HEIGHT = 200
  const PADDING_TOP = 60
  const STEP_GAP = (SVG_WIDTH - NODE_WIDTH * STEPS.length) / (STEPS.length - 1) + NODE_WIDTH

  // Calculate node heights proportional to user count
  const nodes = STEPS.map((step, i) => {
    const count = funnel[step.key] || 0
    const height = Math.max(24, Math.round((count / totalUsers) * NODE_MAX_HEIGHT))
    const x = i * STEP_GAP
    const y = PADDING_TOP + (NODE_MAX_HEIGHT - height) / 2
    return { ...step, count, height, x, y, color: NODE_COLORS[i] }
  })

  // Build curved flow paths between consecutive nodes
  const flows = []
  for (let i = 0; i < nodes.length - 1; i++) {
    const from = nodes[i]
    const to = nodes[i + 1]
    const continued = to.count
    const exited = from.count - continued

    // Proportion of "flow" that continues
    const continuedHeight = Math.round((continued / from.count) * from.height)
    const exitedHeight = from.height - continuedHeight

    // The "continue" flow (curved path from right side of from-node to left side of to-node)
    const x1 = from.x + NODE_WIDTH
    const y1Top = from.y
    const y1Bot = from.y + continuedHeight
    const x2 = to.x
    const y2Top = to.y
    const y2Bot = to.y + to.height
    const midX = (x1 + x2) / 2

    flows.push({
      type: 'continue',
      d: `M ${x1} ${y1Top} C ${midX} ${y1Top}, ${midX} ${y2Top}, ${x2} ${y2Top}
          L ${x2} ${y2Bot} C ${midX} ${y2Bot}, ${midX} ${y1Bot}, ${x1} ${y1Bot} Z`,
      color: to.color,
      continued,
      exited,
      step: from.label,
      exitedHeight,
      exitY: from.y + continuedHeight,
      exitX: from.x + NODE_WIDTH,
    })
  }

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <svg
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        style={{ width: '100%', minWidth: '600px', height: SVG_HEIGHT }}
      >
        {/* Flow paths */}
        {flows.map((flow, i) => (
          <g key={i}>
            {/* Continuation flow */}
            <path
              d={flow.d}
              fill={flow.color}
              opacity={0.25}
              style={{ transition: 'opacity 0.2s ease' }}
            >
              <title>{`${flow.continued.toLocaleString()} users continue to next step`}</title>
            </path>

            {/* Exit drop (downward stub) */}
            {flow.exited > 0 && (
              <rect
                x={flow.exitX - NODE_WIDTH}
                y={flow.exitY}
                width={NODE_WIDTH}
                height={Math.max(4, flow.exitedHeight)}
                fill="#ef4444"
                opacity={0.3}
                rx={2}
              >
                <title>{`${flow.exited.toLocaleString()} users dropped off`}</title>
              </rect>
            )}
          </g>
        ))}

        {/* Step nodes */}
        {nodes.map((node, i) => (
          <g key={node.key}>
            <rect
              x={node.x}
              y={node.y}
              width={NODE_WIDTH}
              height={node.height}
              fill={node.color}
              rx={6}
              opacity={0.9}
            />

            {/* Step label above */}
            <text
              x={node.x + NODE_WIDTH / 2}
              y={node.y - 12}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11"
              fontFamily="Inter, sans-serif"
            >
              {node.label}
            </text>

            {/* User count inside node */}
            <text
              x={node.x + NODE_WIDTH / 2}
              y={node.y + node.height / 2 + 5}
              textAnchor="middle"
              fill="#ffffff"
              fontSize="13"
              fontWeight="600"
              fontFamily="Inter, sans-serif"
            >
              {node.count.toLocaleString()}
            </text>

            {/* Drop-off label below (except last node) */}
            {i < nodes.length - 1 && flows[i] && (
              <text
                x={node.x + NODE_WIDTH + (nodes[i + 1].x - node.x - NODE_WIDTH) / 2}
                y={SVG_HEIGHT - 14}
                textAnchor="middle"
                fill="#ef4444"
                fontSize="11"
                fontFamily="Inter, sans-serif"
              >
                -{flows[i].exited.toLocaleString()} exit
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  )
}

export default JourneySankey
