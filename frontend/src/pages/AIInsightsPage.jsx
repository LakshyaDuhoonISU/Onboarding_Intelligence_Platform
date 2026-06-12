// AIInsightsPage.jsx
// Purpose: Page where users generate AI insights and view/download past reports.
// Users click "Generate" to call Gemini, then see the result rendered as markdown.

import React, { useEffect, useState } from 'react'
import { Button, Spin, Alert, Empty, Space, Divider } from 'antd'
import { BulbOutlined, ReloadOutlined, HistoryOutlined } from '@ant-design/icons'
import { useParams } from 'react-router-dom'
import InsightCard from '../components/InsightCard.jsx'
import { generateAIInsights, getAllInsights, downloadInsightPDF } from '../services/api.js'

function AIInsightsPage() {
  const { projectId } = useParams()
  const [generating, setGenerating] = useState(false)
  const [loading, setLoading] = useState(true)
  const [insights, setInsights] = useState([]) // Array of past insights
  const [latestInsight, setLatestInsight] = useState(null) // Just-generated insight
  const [error, setError] = useState(null)

  // Load all past insights when page mounts
  useEffect(() => {
    loadAllInsights()
  }, [])

  const loadAllInsights = async () => {
    try {
      setLoading(true)
      const data = await getAllInsights(projectId)
      setInsights(data)
    } catch {
      // If no insights exist yet, show empty state (not an error)
      setInsights([])
    } finally {
      setLoading(false)
    }
  }

  // Trigger Gemini analysis and refresh the list
  const handleGenerate = async () => {
    setGenerating(true)
    setError(null)
    setLatestInsight(null)

    try {
      const result = await generateAIInsights(projectId)
      setLatestInsight(result)
      // Refresh the full list to include the new insight
      await loadAllInsights()
    } catch (err) {
      // 429 = rate limit hit — show a specific, actionable message
      if (err.response?.status === 429) {
        setError(
          '⏱️ Gemini API rate limit reached (free tier). The service is automatically retrying — if it still fails, please wait 30–60 seconds and click Generate again.'
        )
      } else {
        const msg = err.response?.data?.error || 'Failed to generate insights. Check your Gemini API key in backend/.env'
        setError(msg)
      }
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="page-content fade-in">
      {/* Page Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '32px',
        flexWrap: 'wrap',
        gap: '16px',
      }}>
        <div>
          <h1 className="section-title">
            <BulbOutlined style={{ marginRight: '10px', color: '#8b5cf6' }} />
            AI Insights
          </h1>
          <p className="section-subtitle">
            Generate AI-powered analysis using Google Gemini.
          </p>
        </div>

        {/* Generate Button */}
        <Button
          type="primary"
          size="large"
          icon={<ReloadOutlined spin={generating} />}
          onClick={handleGenerate}
          loading={generating}
          disabled={generating}
          style={{
            background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)',
            border: 'none',
            height: '44px',
            borderRadius: '10px',
            fontWeight: '600',
            paddingLeft: '24px',
            paddingRight: '24px',
          }}
        >
          {generating ? 'Analyzing with Gemini...' : 'Generate AI Insights'}
        </Button>
      </div>

      {/* Error Alert */}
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

      {/* Generating State */}
      {generating && (
        <div className="glass-card" style={{ padding: '48px', textAlign: 'center', marginBottom: '24px' }}>
          <Spin size="large" />
          <p style={{ color: '#94a3b8', marginTop: '16px', fontSize: '14px' }}>
            Gemini is analyzing your onboarding data...
            <br />
            <span style={{ fontSize: '12px', color: '#475569' }}>This may take 10-30 seconds</span>
          </p>
        </div>
      )}

      {/* Latest Generated Insight (shown prominently) */}
      {latestInsight && !generating && (
        <div style={{ marginBottom: '32px' }}>
          <div style={{ fontWeight: '600', fontSize: '15px', color: '#e2e8f0', marginBottom: '16px' }}>
            ✨ Just Generated
          </div>
          <InsightCard insight={{ ...latestInsight, _id: latestInsight.id }} isLatest />
        </div>
      )}

      {/* Past Reports Section */}
      {!loading && insights.length > 0 && (
        <div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '16px',
          }}>
            <HistoryOutlined style={{ color: '#475569' }} />
            <span style={{ color: '#94a3b8', fontSize: '14px' }}>
              {insights.length} saved report{insights.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {insights.map((insight, index) => (
              <InsightCard
                key={insight._id}
                insight={insight}
                isLatest={index === 0 && !latestInsight}
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && insights.length === 0 && !generating && (
        <div className="glass-card" style={{ padding: '64px', textAlign: 'center' }}>
          <Empty
            description={
              <span style={{ color: '#475569' }}>
                No insights generated yet. Upload data and click "Generate AI Insights".
              </span>
            }
          />
        </div>
      )}
    </div>
  )
}

export default AIInsightsPage
