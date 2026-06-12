// PredictiveAnalyticsPage.jsx
// Purpose: Full predictive analytics dashboard (Phase 4).
//
// Sections:
//   1. Train Model button + status
//   2. Model Performance metrics (accuracy, F1, ROC AUC, etc.)
//   3. Risk Distribution pie chart
//   4. Feature Importance bar chart (which features matter most)
//   5. High-Risk Users table (top 50 risky users)
//   6. Single User Prediction form (try a custom user profile)

import React, { useEffect, useState } from 'react'
import {
  Button, Spin, Alert, Form, Select, Divider, Row, Col, Tag,
} from 'antd'
import {
  ExperimentOutlined, ThunderboltOutlined, ReloadOutlined, WarningOutlined,
} from '@ant-design/icons'
import { useParams } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'

import ModelMetricsCard from '../components/ModelMetricsCard.jsx'
import RiskDistributionChart from '../components/RiskDistributionChart.jsx'
import HighRiskUsersTable from '../components/HighRiskUsersTable.jsx'
import PredictionCard from '../components/PredictionCard.jsx'
import {
  trainMLModel,
  getMLMetrics,
  predictUser,
  getHighRiskUsers,
} from '../services/api.js'

const { Option } = Select

// Feature options for the prediction form (based on our sample data patterns)
const FEATURE_OPTIONS = {
  device:        ['mobile', 'desktop', 'tablet'],
  browser:       ['chrome', 'safari', 'firefox', 'edge'],
  country:       ['India', 'USA', 'UK', 'Canada', 'Australia', 'Germany'],
  trafficSource: ['Google Ads', 'Facebook Ads', 'Organic', 'Direct', 'Email', 'Referral'],
  planType:      ['Free', 'Premium'],
}

function PredictiveAnalyticsPage() {
  const { projectId } = useParams()

  // Model state
  const [metrics, setMetrics] = useState(null)
  const [training, setTraining] = useState(false)
  const [metricsLoading, setMetricsLoading] = useState(true)

  // High-risk users state
  const [riskData, setRiskData] = useState(null)   // { users, totalUsers, distribution }
  const [riskLoading, setRiskLoading] = useState(false)

  // Single prediction state
  const [predicting, setPredicting] = useState(false)
  const [prediction, setPrediction] = useState(null)
  const [predictionFeatures, setPredictionFeatures] = useState(null)
  const [predictionError, setPredictionError] = useState(null)

  // Global error state
  const [error, setError] = useState(null)

  const [form] = Form.useForm()

  // ─────────────────────────────────────────────────────
  // On mount: load model metrics (if model is already trained)
  // ─────────────────────────────────────────────────────
  useEffect(() => {
    loadMetrics()
  }, [projectId])

  const loadMetrics = async () => {
    try {
      setMetricsLoading(true)
      const data = await getMLMetrics(projectId)
      setMetrics(data)
      // NOTE: We do NOT auto-load high-risk users on page open.
      // Batch predicting 1000 users can take a few seconds.
      // The user loads them explicitly via the Refresh button.
    } catch (err) {
      // 404 = model not trained yet — normal state, show the Train prompt
      if (err.response?.status !== 404) {
        setError('Failed to load model metrics.')
      }
      setMetrics(null)
    } finally {
      setMetricsLoading(false)
    }
  }

  const loadHighRiskUsers = async () => {
    try {
      setRiskLoading(true)
      const data = await getHighRiskUsers(projectId)
      setRiskData(data)
    } catch (err) {
      // Not a critical error — model may need retraining
      console.warn('Could not load high-risk users:', err.message)
    } finally {
      setRiskLoading(false)
    }
  }

  // ─────────────────────────────────────────────────────
  // Train Model
  // ─────────────────────────────────────────────────────
  const handleTrain = async () => {
    setTraining(true)
    setError(null)
    try {
      const result = await trainMLModel(projectId)
      setMetrics({ trained: true, ...result.metrics })
      // After training, immediately load risk data — user already waited, so show full results
      await loadHighRiskUsers()
    } catch (err) {
      setError(err.response?.data?.error || 'Model training failed. Make sure data is uploaded.')
    } finally {
      setTraining(false)
    }
  }

  // ─────────────────────────────────────────────────────
  // Single User Prediction
  // ─────────────────────────────────────────────────────
  const handlePredict = async (values) => {
    setPredicting(true)
    setPrediction(null)
    setPredictionError(null)
    setPredictionFeatures(values)
    try {
      const result = await predictUser(values, projectId)
      setPrediction(result)
    } catch (err) {
      setPredictionError(err.response?.data?.error || 'Prediction failed.')
    } finally {
      setPredicting(false)
    }
  }

  // ─────────────────────────────────────────────────────
  // Feature Importance Bar Chart data
  // ─────────────────────────────────────────────────────
  const featureImportanceData = metrics?.featureImportance
    ? metrics.featureImportance.slice(0, 12).map((f) => ({
        feature: f.feature.replace(/_/g, ' '),
        value: Math.abs(f.coefficient),
        rawCoeff: f.coefficient,
        impact: f.impact,
      }))
    : []

  // Is the model currently trained?
  const modelTrained = metrics?.trained === true

  // ─────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────
  return (
    <div className="page-content fade-in">
      {/* Page Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 className="section-title">
          <ExperimentOutlined style={{ marginRight: '10px', color: '#8b5cf6' }} />
          Predictive Analytics
        </h1>
        <p className="section-subtitle">
          Machine learning model predicts which users are at risk of dropping off before completing onboarding.
        </p>
      </div>

      {error && (
        <Alert
          type="error"
          message={error}
          showIcon
          closable
          onClose={() => setError(null)}
          style={{ marginBottom: '24px' }}
        />
      )}

      {/* ── Train Model Section ── */}
      <div className="glass-card" style={{ padding: '28px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ fontWeight: '700', fontSize: '16px', color: '#e2e8f0', marginBottom: '4px' }}>
              🤖 Logistic Regression Model
            </div>
            <div style={{ color: '#475569', fontSize: '13px' }}>
              {modelTrained
                ? `Model trained on ${metrics?.totalUsers?.toLocaleString()} users`
                : 'Train the model on your project\'s data to enable predictions'}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            {modelTrained && (
              <Tag color="success" style={{ fontSize: '13px', padding: '4px 12px' }}>
                ✓ Model Trained
              </Tag>
            )}
            <Button
              type="primary"
              icon={<ThunderboltOutlined />}
              loading={training}
              onClick={handleTrain}
              style={{
                background: 'linear-gradient(135deg, #8b5cf6, #4f8ef7)',
                border: 'none',
                fontWeight: '600',
              }}
            >
              {training ? 'Training...' : modelTrained ? 'Retrain Model' : 'Train Model'}
            </Button>
          </div>
        </div>

        {training && (
          <div style={{ marginTop: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
            <Spin size="small" style={{ marginRight: '8px' }} />
            Training Logistic Regression on your data... this takes a few seconds.
          </div>
        )}
      </div>

      {/* Show everything else only if model is trained */}
      {metricsLoading ? (
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <Spin size="large" />
        </div>
      ) : !modelTrained ? (
        <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
          <ExperimentOutlined style={{ fontSize: '48px', color: '#475569', marginBottom: '16px' }} />
          <div style={{ color: '#475569', fontSize: '15px' }}>
            Click <strong style={{ color: '#8b5cf6' }}>Train Model</strong> above to analyze your data and enable predictions.
          </div>
          <div style={{ color: '#334155', fontSize: '13px', marginTop: '8px' }}>
            Make sure you have uploaded a CSV file first.
          </div>
        </div>
      ) : (
        <>
          {/* ── Model Performance ── */}
          <div className="glass-card" style={{ padding: '28px', marginBottom: '24px' }}>
            <div style={{ fontWeight: '600', fontSize: '15px', color: '#e2e8f0', marginBottom: '20px' }}>
              📊 Model Performance
            </div>
            <ModelMetricsCard metrics={metrics} />
          </div>

          {/* ── Risk Distribution + Feature Importance ── */}
          <Row gutter={[20, 20]} style={{ marginBottom: '24px' }}>
            {/* Pie chart */}
            <Col xs={24} lg={12}>
              <div className="glass-card" style={{ padding: '28px', height: '100%' }}>
                <div style={{ fontWeight: '600', fontSize: '15px', color: '#e2e8f0', marginBottom: '20px' }}>
                  🎯 Risk Distribution
                </div>
                {riskLoading ? (
                  <div style={{ textAlign: 'center', padding: '40px' }}><Spin /></div>
                ) : riskData ? (
                  <RiskDistributionChart
                    distribution={riskData.distribution}
                    totalUsers={riskData.totalUsers}
                  />
                ) : (
                  <div style={{ color: '#475569', textAlign: 'center', padding: '40px' }}>
                    <Button type="link" onClick={loadHighRiskUsers} icon={<ReloadOutlined />}>
                      Load Risk Distribution
                    </Button>
                  </div>
                )}
              </div>
            </Col>

            {/* Feature Importance */}
            <Col xs={24} lg={12}>
              <div className="glass-card" style={{ padding: '28px', height: '100%' }}>
                <div style={{ fontWeight: '600', fontSize: '15px', color: '#e2e8f0', marginBottom: '4px' }}>
                  🔍 Feature Importance
                </div>
                <div style={{ color: '#475569', fontSize: '12px', marginBottom: '20px' }}>
                  Which features most influence completion probability (logistic regression coefficients)
                </div>
                {featureImportanceData.length > 0 ? (
                  <div style={{ height: 280 }}>
                    <ResponsiveContainer>
                      <BarChart
                        data={featureImportanceData}
                        layout="vertical"
                        margin={{ top: 0, right: 30, bottom: 0, left: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#252a45" horizontal={false} />
                        <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis type="category" dataKey="feature" tick={{ fill: '#94a3b8', fontSize: 11 }} width={130} axisLine={false} tickLine={false} />
                        <Tooltip
                          formatter={(val, name, props) => [
                            `Coefficient: ${props.payload.rawCoeff > 0 ? '+' : ''}${props.payload.rawCoeff}`,
                            props.payload.impact === 'positive' ? '✅ Increases completion' : '❌ Decreases completion',
                          ]}
                          contentStyle={{ background: '#1a1e35', border: '1px solid #252a45', borderRadius: '8px' }}
                          itemStyle={{ color: '#e2e8f0' }}
                        />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                          {featureImportanceData.map((entry, i) => (
                            <Cell key={i} fill={entry.impact === 'positive' ? '#10b981' : '#ef4444'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '10px', height: '10px', background: '#10b981', borderRadius: '2px' }} />
                        <span style={{ color: '#475569', fontSize: '11px' }}>Increases completion</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '10px', height: '10px', background: '#ef4444', borderRadius: '2px' }} />
                        <span style={{ color: '#475569', fontSize: '11px' }}>Decreases completion</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ color: '#475569', textAlign: 'center', padding: '40px' }}>No importance data</div>
                )}
              </div>
            </Col>
          </Row>

          {/* ── High Risk Users Table ── */}
          <div className="glass-card" style={{ padding: '28px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ fontWeight: '600', fontSize: '15px', color: '#e2e8f0' }}>
                  ⚠️ High Risk Users (Top 50)
                </div>
                <div style={{ color: '#475569', fontSize: '12px', marginTop: '2px' }}>
                  Users most likely to drop off — sorted by completion probability (lowest first)
                </div>
              </div>
              <Button
                icon={<ReloadOutlined />}
                onClick={loadHighRiskUsers}
                loading={riskLoading}
                style={{ background: 'transparent', borderColor: '#252a45', color: '#94a3b8' }}
                size="small"
              >
                Refresh
              </Button>
            </div>
            <HighRiskUsersTable users={riskData?.users || []} loading={riskLoading} />
          </div>

          {/* ── Single User Prediction Form ── */}
          <div className="glass-card" style={{ padding: '28px' }}>
            <div style={{ fontWeight: '600', fontSize: '15px', color: '#e2e8f0', marginBottom: '4px' }}>
              🔮 Try a Prediction
            </div>
            <div style={{ color: '#475569', fontSize: '12px', marginBottom: '24px' }}>
              Enter a user's characteristics to predict their onboarding completion probability.
            </div>

            <Form
              form={form}
              layout="vertical"
              onFinish={handlePredict}
              initialValues={{
                device: 'mobile',
                browser: 'safari',
                country: 'USA',
                trafficSource: 'Facebook Ads',
                planType: 'Free',
              }}
            >
              <Row gutter={[16, 0]}>
                {Object.entries(FEATURE_OPTIONS).map(([key, options]) => (
                  <Col xs={24} sm={12} md={8} key={key}>
                    <Form.Item
                      label={<span style={{ color: '#94a3b8', textTransform: 'capitalize' }}>{key.replace(/([A-Z])/g, ' $1')}</span>}
                      name={key}
                      rules={[{ required: true }]}
                    >
                      <Select style={{ width: '100%' }}>
                        {options.map((opt) => (
                          <Option key={opt} value={opt}>{opt}</Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                ))}
              </Row>

              <Button
                type="primary"
                htmlType="submit"
                loading={predicting}
                icon={<ExperimentOutlined />}
                style={{
                  background: 'linear-gradient(135deg, #8b5cf6, #4f8ef7)',
                  border: 'none',
                  fontWeight: '600',
                }}
              >
                {predicting ? 'Predicting...' : 'Predict Completion'}
              </Button>
            </Form>

            {predictionError && (
              <Alert type="error" message={predictionError} showIcon style={{ marginTop: '20px' }} />
            )}

            {prediction && !predicting && (
              <div style={{ marginTop: '24px' }}>
                <Divider style={{ borderColor: '#252a45' }} />
                <div style={{ fontWeight: '600', fontSize: '14px', color: '#e2e8f0', marginBottom: '16px' }}>
                  Prediction Result
                </div>
                <PredictionCard prediction={prediction} features={predictionFeatures} />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default PredictiveAnalyticsPage
