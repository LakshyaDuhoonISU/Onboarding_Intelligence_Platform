// CohortTable.jsx
// Purpose: Display cohort data in a sortable table with visual conversion rate bars.

import React from 'react'
import { Table, Progress, Tag } from 'antd'
import { TrophyOutlined, FallOutlined } from '@ant-design/icons'

/**
 * CohortTable
 * @param {Array} cohorts - [{ cohort, users, paidUsers, conversionRate }]
 */
function CohortTable({ cohorts }) {
  if (!cohorts || cohorts.length === 0) return null

  // Find best and worst cohorts for highlighting
  const maxRate = Math.max(...cohorts.map((c) => c.conversionRate))
  const minRate = Math.min(...cohorts.map((c) => c.conversionRate))

  const getColor = (rate) => {
    if (rate === maxRate) return '#10b981'
    if (rate === minRate) return '#ef4444'
    if (rate >= 30) return '#4f8ef7'
    if (rate >= 20) return '#f59e0b'
    return '#94a3b8'
  }

  const columns = [
    {
      title: 'Cohort Month',
      dataIndex: 'cohort',
      key: 'cohort',
      render: (text, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {record.conversionRate === maxRate && (
            <TrophyOutlined style={{ color: '#10b981', fontSize: '13px' }} />
          )}
          {record.conversionRate === minRate && (
            <FallOutlined style={{ color: '#ef4444', fontSize: '13px' }} />
          )}
          <span style={{ color: '#e2e8f0', fontWeight: '500' }}>{text}</span>
        </div>
      ),
    },
    {
      title: 'Total Users',
      dataIndex: 'users',
      key: 'users',
      render: (v) => <span style={{ color: '#94a3b8' }}>{v.toLocaleString()}</span>,
      sorter: (a, b) => a.users - b.users,
    },
    {
      title: 'Paid Users',
      dataIndex: 'paidUsers',
      key: 'paidUsers',
      render: (v) => <span style={{ color: '#10b981' }}>{v.toLocaleString()}</span>,
      sorter: (a, b) => a.paidUsers - b.paidUsers,
    },
    {
      title: 'Conversion Rate',
      dataIndex: 'conversionRate',
      key: 'conversionRate',
      render: (rate, record) => {
        const color = getColor(rate)
        const isMax = rate === maxRate
        const isMin = rate === minRate
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Progress
              percent={rate}
              size="small"
              showInfo={false}
              strokeColor={color}
              trailColor="#252a45"
              style={{ width: '90px' }}
            />
            <Tag
              color={isMax ? 'success' : isMin ? 'error' : 'default'}
              style={!isMax && !isMin ? { background: 'rgba(79,142,247,0.12)', border: '1px solid rgba(79,142,247,0.3)', color: '#4f8ef7' } : {}}
            >
              {rate}%
            </Tag>
          </div>
        )
      },
      sorter: (a, b) => a.conversionRate - b.conversionRate,
      defaultSortOrder: 'descend',
    },
  ]

  return (
    <Table
      dataSource={cohorts.map((c, i) => ({ ...c, key: i }))}
      columns={columns}
      pagination={false}
      size="middle"
    />
  )
}

export default CohortTable
