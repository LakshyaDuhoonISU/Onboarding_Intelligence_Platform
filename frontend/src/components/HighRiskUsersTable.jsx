// HighRiskUsersTable.jsx
// Purpose: Table showing the top 50 highest-risk users with their features
//          and completion probability scores.

import React from 'react'
import { Table, Tag, Progress } from 'antd'
import { WarningOutlined } from '@ant-design/icons'

// Risk level badge colors
const riskColors = {
  High:   'error',
  Medium: 'warning',
  Low:    'success',
}

// Probability bar color
const probColor = (prob) => {
  if (prob < 0.30) return '#ef4444'
  if (prob < 0.70) return '#f59e0b'
  return '#10b981'
}

/**
 * HighRiskUsersTable
 * @param {Array} users - Array of user prediction objects
 *                        [{ userId, completionProbability, riskLevel, country, trafficSource, planType, device }]
 * @param {boolean} loading
 */
function HighRiskUsersTable({ users = [], loading = false }) {
  const columns = [
    {
      title: 'User ID',
      dataIndex: 'userId',
      key: 'userId',
      render: (id) => (
        <span style={{ color: '#94a3b8', fontFamily: 'monospace', fontSize: '12px' }}>
          {id}
        </span>
      ),
    },
    {
      title: 'Risk Level',
      dataIndex: 'riskLevel',
      key: 'riskLevel',
      filters: [
        { text: 'High', value: 'High' },
        { text: 'Medium', value: 'Medium' },
        { text: 'Low', value: 'Low' },
      ],
      onFilter: (value, record) => record.riskLevel === value,
      render: (risk) => (
        <Tag
          color={riskColors[risk]}
          icon={risk === 'High' ? <WarningOutlined /> : null}
          style={{ fontWeight: '600' }}
        >
          {risk}
        </Tag>
      ),
    },
    {
      title: 'Completion Probability',
      dataIndex: 'completionProbability',
      key: 'completionProbability',
      sorter: (a, b) => a.completionProbability - b.completionProbability,
      defaultSortOrder: 'ascend',
      render: (prob) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Progress
            percent={Math.round(prob * 100)}
            size="small"
            showInfo={false}
            strokeColor={probColor(prob)}
            trailColor="#252a45"
            style={{ width: '70px' }}
          />
          <span style={{ color: probColor(prob), fontWeight: '700', fontSize: '13px' }}>
            {Math.round(prob * 100)}%
          </span>
        </div>
      ),
    },
    {
      title: 'Device',
      dataIndex: 'device',
      key: 'device',
      render: (v) => <span style={{ color: '#94a3b8' }}>{v}</span>,
      filters: ['mobile', 'desktop', 'tablet'].map((v) => ({ text: v, value: v })),
      onFilter: (value, record) => record.device === value,
    },
    {
      title: 'Country',
      dataIndex: 'country',
      key: 'country',
      render: (v) => <span style={{ color: '#94a3b8' }}>{v}</span>,
    },
    {
      title: 'Traffic Source',
      dataIndex: 'trafficSource',
      key: 'trafficSource',
      render: (v) => <span style={{ color: '#94a3b8' }}>{v}</span>,
    },
    {
      title: 'Plan',
      dataIndex: 'planType',
      key: 'planType',
      render: (v) => (
        <Tag color={v === 'Premium' ? 'gold' : 'default'}>
          {v}
        </Tag>
      ),
      filters: ['Free', 'Premium'].map((v) => ({ text: v, value: v })),
      onFilter: (value, record) => record.planType === value,
    },
  ]

  return (
    <Table
      dataSource={users.map((u, i) => ({ ...u, key: i }))}
      columns={columns}
      loading={loading}
      pagination={{ pageSize: 10, showSizeChanger: false }}
      size="middle"
      scroll={{ x: 700 }}
    />
  )
}

export default HighRiskUsersTable
