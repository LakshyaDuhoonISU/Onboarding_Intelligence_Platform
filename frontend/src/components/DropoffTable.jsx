// DropoffTable.jsx
// Purpose: Display drop-off rates between funnel steps in a styled table.
// Highlights the worst drop-off in red to draw attention.

import React from 'react'
import { Table, Tag, Progress } from 'antd'
import { ArrowDownOutlined, WarningOutlined } from '@ant-design/icons'

// Human-readable labels for each transition key
const STEP_LABELS = {
  signup_to_email: { from: 'Signup', to: 'Email Verified' },
  email_to_profile: { from: 'Email Verified', to: 'Profile Completed' },
  profile_to_kyc: { from: 'Profile Completed', to: 'KYC Completed' },
  kyc_to_payment: { from: 'KYC Completed', to: 'Payment Completed' },
}

/**
 * DropoffTable
 * @param {Object} dropoff - { signup_to_email: 15, email_to_profile: 23.5, ... }
 * @param {Object} funnel - { signup: N, email_verified: N, ... }
 */
function DropoffTable({ dropoff, funnel }) {
  if (!dropoff || !funnel) return null

  // Find the step with the highest drop-off rate
  const maxDropoff = Math.max(...Object.values(dropoff))

  // Map keys to funnel user counts
  const stepKeys = {
    signup_to_email: { from: 'signup', to: 'email_verified' },
    email_to_profile: { from: 'email_verified', to: 'profile_completed' },
    profile_to_kyc: { from: 'profile_completed', to: 'kyc_completed' },
    kyc_to_payment: { from: 'kyc_completed', to: 'payment_completed' },
  }

  // Build table rows
  const tableData = Object.entries(dropoff).map(([key, rate], index) => {
    const labels = STEP_LABELS[key]
    const keys = stepKeys[key]
    const usersLost = (funnel[keys.from] || 0) - (funnel[keys.to] || 0)
    const isWorst = rate === maxDropoff

    return {
      key: index,
      transition: `${labels.from} → ${labels.to}`,
      dropoffRate: rate,
      usersLost,
      isWorst,
    }
  })

  const columns = [
    {
      title: 'Funnel Step',
      dataIndex: 'transition',
      key: 'transition',
      render: (text, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {record.isWorst && (
            <WarningOutlined style={{ color: '#ef4444', fontSize: '14px' }} />
          )}
          <span style={{ color: '#e2e8f0', fontWeight: record.isWorst ? '600' : '400' }}>
            {text}
          </span>
          {record.isWorst && (
            <Tag color="error" style={{ fontSize: '10px', padding: '0 6px' }}>
              Worst
            </Tag>
          )}
        </div>
      ),
    },
    {
      title: 'Drop-off Rate',
      dataIndex: 'dropoffRate',
      key: 'dropoffRate',
      render: (rate, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Progress
            percent={rate}
            size="small"
            showInfo={false}
            strokeColor={rate === maxDropoff ? '#ef4444' : rate > 25 ? '#f59e0b' : '#4f8ef7'}
            trailColor="#252a45"
            style={{ width: '100px' }}
          />
          <span style={{
            color: rate === maxDropoff ? '#ef4444' : '#e2e8f0',
            fontWeight: '600',
            fontSize: '14px',
          }}>
            {rate}%
          </span>
        </div>
      ),
      sorter: (a, b) => a.dropoffRate - b.dropoffRate,
    },
    {
      title: 'Users Lost',
      dataIndex: 'usersLost',
      key: 'usersLost',
      render: (count) => (
        <span style={{ color: '#ef4444', fontWeight: '500' }}>
          <ArrowDownOutlined style={{ fontSize: '12px' }} /> {count.toLocaleString()}
        </span>
      ),
    },
  ]

  return (
    <Table
      dataSource={tableData}
      columns={columns}
      pagination={false}
      size="middle"
      style={{
        background: 'transparent',
      }}
    />
  )
}

export default DropoffTable
