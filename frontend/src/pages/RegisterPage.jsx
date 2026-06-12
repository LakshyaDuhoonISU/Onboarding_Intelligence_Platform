// RegisterPage.jsx
// Purpose: User registration form.
// On success: saves token → navigates to /projects.

import React, { useState } from 'react'
import { Form, Input, Button, Alert } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined, RocketOutlined } from '@ant-design/icons'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { registerUser } from '../services/api.js'

function RegisterPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (values) => {
    setLoading(true)
    setError(null)

    try {
      // Call POST /api/auth/register
      const { token, user } = await registerUser(values.name, values.email, values.password)

      // Save to context + localStorage
      login(token, user)

      // Redirect to projects dashboard
      navigate('/projects')
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create account. Try again.')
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
          <p style={{ color: '#475569', fontSize: '14px' }}>Create your free account</p>
        </div>

        {/* Register Card */}
        <div className="glass-card" style={{ padding: '36px' }}>
          {error && <Alert type="error" message={error} showIcon style={{ marginBottom: '20px' }} />}

          <Form layout="vertical" onFinish={handleSubmit} size="large">
            <Form.Item
              label={<span style={{ color: '#94a3b8' }}>Full Name</span>}
              name="name"
              rules={[{ required: true, message: 'Please enter your name.' }]}
            >
              <Input
                prefix={<UserOutlined style={{ color: '#475569' }} />}
                placeholder="Lakshya Duhoon"
                style={{ background: 'rgba(255,255,255,0.04)', borderColor: '#252a45' }}
              />
            </Form.Item>

            <Form.Item
              label={<span style={{ color: '#94a3b8' }}>Email</span>}
              name="email"
              rules={[
                { required: true, message: 'Please enter your email.' },
                { type: 'email', message: 'Please enter a valid email.' },
              ]}
            >
              <Input
                prefix={<MailOutlined style={{ color: '#475569' }} />}
                placeholder="you@example.com"
                style={{ background: 'rgba(255,255,255,0.04)', borderColor: '#252a45' }}
              />
            </Form.Item>

            <Form.Item
              label={<span style={{ color: '#94a3b8' }}>Password</span>}
              name="password"
              rules={[
                { required: true, message: 'Please enter a password.' },
                { min: 6, message: 'Password must be at least 6 characters.' },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#475569' }} />}
                placeholder="Min. 6 characters"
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
              Create Account
            </Button>
          </Form>

          <div style={{ textAlign: 'center', marginTop: '20px', color: '#475569', fontSize: '14px' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#4f8ef7', fontWeight: '600' }}>
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
