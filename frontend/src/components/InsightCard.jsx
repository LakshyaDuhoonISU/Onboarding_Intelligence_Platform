// InsightCard.jsx
// Purpose: Renders a single AI insight in a styled card.
// Supports markdown rendering so Gemini's formatted output looks great.

import React from 'react'
import { Button, Tag } from 'antd'
import { DownloadOutlined, ClockCircleOutlined } from '@ant-design/icons'
import ReactMarkdown from 'react-markdown'
import { downloadInsightPDF } from '../services/api.js'

/**
 * InsightCard
 * @param {Object} insight - { _id, content, generatedAt, funnelSnapshot }
 * @param {boolean} isLatest - Whether this is the most recently generated insight
 */
function InsightCard({ insight, isLatest = false }) {
  if (!insight) return null

  const formattedDate = new Date(insight.generatedAt).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div
      className="glass-card"
      style={{
        padding: '28px',
        border: isLatest ? '1px solid rgba(79, 142, 247, 0.3)' : undefined,
        boxShadow: isLatest ? '0 0 40px rgba(79, 142, 247, 0.08)' : undefined,
      }}
    >
      {/* Card Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '20px',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ClockCircleOutlined style={{ color: '#94a3b8', fontSize: '13px' }} />
          <span style={{ color: '#94a3b8', fontSize: '13px' }}>{formattedDate}</span>
          {isLatest && (
            <Tag
              color="blue"
              style={{
                background: 'rgba(79, 142, 247, 0.15)',
                border: '1px solid rgba(79, 142, 247, 0.3)',
                color: '#4f8ef7',
              }}
            >
              Latest
            </Tag>
          )}
        </div>

        {/* PDF Download Button */}
        <Button
          icon={<DownloadOutlined />}
          size="small"
          onClick={() => downloadInsightPDF(insight._id)}
          style={{
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            color: '#10b981',
          }}
        >
          Download PDF
        </Button>
      </div>

      {/* AI Content rendered as Markdown */}
      <div
        style={{
          color: '#e2e8f0',
          fontSize: '14px',
          lineHeight: '1.8',
        }}
      >
        {/* Custom markdown styles via inline class on wrapper */}
        <div className="markdown-content">
          <ReactMarkdown>{insight.content}</ReactMarkdown>
        </div>
      </div>
    </div>
  )
}

export default InsightCard
