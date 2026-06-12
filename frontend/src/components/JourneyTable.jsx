// JourneyTable.jsx
// Purpose: Display the top 10 user journey paths in a table.

import React from 'react'
import { Table, Tag, Progress } from 'antd'
import { CheckCircleOutlined, ArrowRightOutlined } from '@ant-design/icons'

// The full conversion journey string (for highlighting)
const FULL_JOURNEY = 'signup → email_verified → profile_completed → kyc_completed → payment_completed'

/**
 * JourneyTable
 * @param {Array} journeys - [{ journey: string, users: number, percentage: number }]
 */
function JourneyTable({ journeys }) {
  if (!journeys || journeys.length === 0) return null

  const maxUsers = Math.max(...journeys.map((j) => j.users))

  const columns = [
    {
      title: '#',
      key: 'rank',
      width: 50,
      render: (_, __, index) => (
        <span style={{
          color: index === 0 ? '#4f8ef7' : '#475569',
          fontWeight: index === 0 ? '700' : '400',
          fontSize: '13px',
        }}>
          {index + 1}
        </span>
      ),
    },
    {
      title: 'Journey Path',
      dataIndex: 'journey',
      key: 'journey',
      render: (text) => {
        const isFullConversion = text === FULL_JOURNEY
        // Replace arrows with styled spans
        const steps = text.split(' → ')
        return (
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
            {steps.map((step, i) => (
              <React.Fragment key={i}>
                <span style={{
                  background: isFullConversion ? 'rgba(16, 185, 129, 0.12)' : 'rgba(79, 142, 247, 0.08)',
                  border: `1px solid ${isFullConversion ? 'rgba(16,185,129,0.25)' : 'rgba(79,142,247,0.2)'}`,
                  color: isFullConversion ? '#10b981' : '#94a3b8',
                  borderRadius: '4px',
                  padding: '2px 8px',
                  fontSize: '11px',
                  fontFamily: 'monospace',
                  whiteSpace: 'nowrap',
                }}>
                  {step.replace(/_/g, ' ')}
                </span>
                {i < steps.length - 1 && (
                  <ArrowRightOutlined style={{ color: '#475569', fontSize: '10px' }} />
                )}
              </React.Fragment>
            ))}
            {isFullConversion && (
              <Tag color="success" style={{ marginLeft: '4px', fontSize: '10px' }}>
                <CheckCircleOutlined /> Full
              </Tag>
            )}
          </div>
        )
      },
    },
    {
      title: 'Users',
      dataIndex: 'users',
      key: 'users',
      width: 100,
      render: (v) => <span style={{ color: '#e2e8f0', fontWeight: '600' }}>{v.toLocaleString()}</span>,
      sorter: (a, b) => a.users - b.users,
    },
    {
      title: 'Share',
      dataIndex: 'percentage',
      key: 'percentage',
      width: 160,
      render: (pct, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Progress
            percent={pct}
            size="small"
            showInfo={false}
            strokeColor={record.users === maxUsers ? '#4f8ef7' : '#8b5cf6'}
            trailColor="#252a45"
            style={{ width: '70px' }}
          />
          <span style={{ color: '#94a3b8', fontSize: '13px' }}>{pct}%</span>
        </div>
      ),
      sorter: (a, b) => a.percentage - b.percentage,
    },
  ]

  return (
    <Table
      dataSource={journeys.map((j, i) => ({ ...j, key: i }))}
      columns={columns}
      pagination={false}
      size="middle"
    />
  )
}

export default JourneyTable
