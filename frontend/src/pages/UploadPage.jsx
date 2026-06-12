// UploadPage.jsx
// Purpose: The first page users see. Allows them to upload a CSV file.
// Uses Ant Design's Upload component for drag-and-drop support.
//
// Key design decisions:
//   - We use `customRequest` on the Dragger so Ant Design never tries to
//     do its own HTTP upload. We handle the request entirely ourselves.
//   - We avoid antd's static `message.success()` (which needs an App context)
//     and instead use Alert components directly in the UI.

import React, { useState } from 'react'
import { Upload, Alert, Spin } from 'antd'
import { InboxOutlined, CheckCircleOutlined, FileTextOutlined } from '@ant-design/icons'
import { useParams } from 'react-router-dom'
import { uploadCSV } from '../services/api.js'

const { Dragger } = Upload

function UploadPage() {
  const { projectId } = useParams() // Scoped to the current project
  // Track the current upload state
  const [uploading, setUploading] = useState(false)
  const [uploadResult, setUploadResult] = useState(null) // null | { message, recordsInserted }
  const [error, setError] = useState(null)

  // customRequest is called by Ant Design instead of its own HTTP logic.
  // We receive { file, onSuccess, onError } and handle everything manually.
  const handleCustomRequest = async ({ file, onSuccess, onError }) => {
    setError(null)
    setUploadResult(null)
    setUploading(true)

    try {
      const result = await uploadCSV(file, projectId)
      setUploadResult(result)
      // Tell Ant Design the upload succeeded (clears the loading state in the component)
      onSuccess(result)
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Upload failed. Please try again.'
      setError(errorMsg)
      // Tell Ant Design the upload failed
      onError(new Error(errorMsg))
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="page-content fade-in">
      {/* Page Header */}
      <div style={{ marginBottom: '40px' }}>
        <h1 className="section-title">Upload Onboarding Data</h1>
        <p className="section-subtitle">
          Upload your CSV file to start analyzing user onboarding funnel performance.
        </p>
      </div>

      {/* Upload Card */}
      <div className="glass-card" style={{ padding: '40px', maxWidth: '680px' }}>
        <Spin spinning={uploading} tip="Processing your data...">
          <Dragger
            accept=".csv"
            customRequest={handleCustomRequest}
            showUploadList={false}
            multiple={false}
            style={{
              background: 'rgba(79, 142, 247, 0.04)',
              border: '1.5px dashed rgba(79, 142, 247, 0.4)',
              borderRadius: '12px',
            }}
          >
            <div style={{ padding: '30px' }}>
              <p style={{ fontSize: '48px', marginBottom: '12px' }}>
                <InboxOutlined style={{ color: '#4f8ef7' }} />
              </p>
              <p style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#e2e8f0',
                marginBottom: '6px',
              }}>
                Drop your CSV file here
              </p>
              <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                or click to browse — only .csv files accepted
              </p>
            </div>
          </Dragger>
        </Spin>

        {/* Success Message */}
        {uploadResult && (
          <Alert
            style={{ marginTop: '20px' }}
            type="success"
            icon={<CheckCircleOutlined />}
            showIcon
            message="Upload Successful!"
            description={`${uploadResult.recordsInserted} events imported. Navigate to Dashboard to see your analytics.`}
          />
        )}

        {/* Error Message */}
        {error && (
          <Alert
            style={{ marginTop: '20px' }}
            type="error"
            showIcon
            message="Upload Failed"
            description={error}
          />
        )}
      </div>

      {/* Expected CSV Format Guide */}
      <div className="glass-card" style={{ padding: '32px', maxWidth: '680px', marginTop: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <FileTextOutlined style={{ color: '#4f8ef7', fontSize: '18px' }} />
          <span style={{ fontWeight: '600', fontSize: '15px' }}>Expected CSV Format</span>
        </div>

        <div style={{
          background: '#0d0f18',
          borderRadius: '8px',
          padding: '16px',
          fontFamily: 'monospace',
          fontSize: '12px',
          color: '#94a3b8',
          overflowX: 'auto',
        }}>
          <div style={{ color: '#4f8ef7', marginBottom: '4px' }}>
            userId,event,timestamp,device,browser,country,trafficSource,planType
          </div>
          <div>U001,signup,2025-01-01T10:00:00,mobile,chrome,India,Google Ads,Free</div>
          <div>U001,email_verified,2025-01-01T10:10:00,mobile,chrome,India,Google Ads,Free</div>
          <div style={{ color: '#475569', marginTop: '8px' }}>
            ... (1000+ rows recommended for meaningful insights)
          </div>
        </div>

        <div style={{ marginTop: '16px' }}>
          <span style={{ color: '#94a3b8', fontSize: '13px' }}>
            <strong style={{ color: '#e2e8f0' }}>Allowed events:</strong>{' '}
            signup • email_verified • profile_completed • kyc_completed • payment_completed
          </span>
        </div>
      </div>
    </div>
  )
}

export default UploadPage
