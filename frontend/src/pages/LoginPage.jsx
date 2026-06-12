// LoginPage.jsx
// Purpose: User login form.
// On success: saves token to AuthContext (and localStorage) → navigates to /projects.

import React, { useState } from 'react'
import { Form, Input, Button, Alert } from 'antd'
import { UserOutlined, LockOutlined, RocketOutlined } from '@ant-design/icons'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { loginUser } from '../services/api.js'

function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (values) => {
    setLoading(true)
    setError(null)

    try {
      // Call POST /api/auth/login
      const { token, user } = await loginUser(values.email, values.password)

      // Save to context + localStorage
      login(token, user)

      // Redirect to projects dashboard
      navigate('/projects')
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0d0f18',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
    }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>
        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{
            fontSize: '32px',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginBottom: '8px',
          }}>
            <RocketOutlined style={{ marginRight: '8px' }} />
            Onboarding Intelligence
          </div>
          <p style={{ color: '#475569', fontSize: '14px' }}>Sign in to your account</p>
        </div>

        {/* Login Card */}
        <div className="glass-card" style={{ padding: '36px' }}>
          {error && <Alert type="error" message={error} showIcon style={{ marginBottom: '20px' }} />}

          <Form layout="vertical" onFinish={handleSubmit} size="large">
            <Form.Item
              label={<span style={{ color: '#94a3b8' }}>Email</span>}
              name="email"
              rules={[
                { required: true, message: 'Please enter your email.' },
                { type: 'email', message: 'Please enter a valid email.' },
              ]}
            >
              <Input
                prefix={<UserOutlined style={{ color: '#475569' }} />}
                placeholder="you@example.com"
                style={{ background: 'rgba(255,255,255,0.04)', borderColor: '#252a45' }}
              />
            </Form.Item>

            <Form.Item
              label={<span style={{ color: '#94a3b8' }}>Password</span>}
              name="password"
              rules={[{ required: true, message: 'Please enter your password.' }]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#475569' }} />}
                placeholder="••••••••"
                style={{ background: 'rgba(255,255,255,0.04)', borderColor: '#252a45' }}
              />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              style={{
                height: '44px',
                background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)',
                border: 'none',
                fontWeight: '600',
                fontSize: '15px',
                marginTop: '8px',
              }}
            >
              Sign In
            </Button>
          </Form>

          <div style={{ textAlign: 'center', marginTop: '20px', color: '#475569', fontSize: '14px' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#4f8ef7', fontWeight: '600' }}>
              Create one
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
