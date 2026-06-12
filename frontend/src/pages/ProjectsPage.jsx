// ProjectsPage.jsx
// Purpose: The main dashboard after login. Shows all user projects.
// Users can create new projects, open existing ones, or delete them.

import React, { useEffect, useState } from 'react'
import { Modal, Form, Input, Button, Spin, Empty, Popconfirm, Alert } from 'antd'
import {
  PlusOutlined, FolderOpenOutlined, DeleteOutlined,
  CalendarOutlined, BarChartOutlined, LogoutOutlined,
  RocketOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { getProjects, createProject, deleteProject } from '../services/api.js'

function ProjectsPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Create project modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [form] = Form.useForm()

  // Load projects on mount
  const loadProjects = async () => {
    try {
      setLoading(true)
      const data = await getProjects()
      setProjects(data)
    } catch {
      setError('Failed to load projects.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadProjects() }, [])

  // Handle creating a new project
  const handleCreate = async (values) => {
    setCreating(true)
    try {
      await createProject(values.name, values.description)
      form.resetFields()
      setModalOpen(false)
      await loadProjects()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create project.')
    } finally {
      setCreating(false)
    }
  }

  // Handle deleting a project
  const handleDelete = async (projectId) => {
    try {
      await deleteProject(projectId)
      setProjects((prev) => prev.filter((p) => p._id !== projectId))
    } catch {
      setError('Failed to delete project.')
    }
  }

  // Handle logout
  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  // Format creation date
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0d0f18',
      padding: '32px',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '40px',
        maxWidth: '1100px',
        margin: '0 auto 40px',
      }}>
        <div>
          <div style={{
            fontSize: '24px',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <RocketOutlined /> Onboarding Intelligence
          </div>
          <div style={{ color: '#475569', fontSize: '13px', marginTop: '4px' }}>
            Welcome back, <span style={{ color: '#94a3b8', fontWeight: '600' }}>{user?.name}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setModalOpen(true)}
            style={{
              background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)',
              border: 'none',
              fontWeight: '600',
            }}
          >
            New Project
          </Button>
          <Button
            icon={<LogoutOutlined />}
            onClick={handleLogout}
            style={{ background: 'transparent', borderColor: '#252a45', color: '#94a3b8' }}
          >
            Logout
          </Button>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <h1 style={{ color: '#e2e8f0', fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>
          My Projects
        </h1>
        <p style={{ color: '#475569', marginBottom: '28px' }}>
          Each project contains its own onboarding data, analytics, and AI insights.
        </p>

        {error && <Alert type="error" message={error} showIcon style={{ marginBottom: '20px' }} closable onClose={() => setError(null)} />}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <Spin size="large" />
          </div>
        ) : projects.length === 0 ? (
          <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
            <Empty
              description={
                <span style={{ color: '#475569' }}>
                  No projects yet. Create your first project to get started.
                </span>
              }
            />
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setModalOpen(true)}
              style={{
                marginTop: '20px',
                background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)',
                border: 'none',
              }}
            >
              Create First Project
            </Button>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '20px',
          }}>
            {projects.map((project) => (
              <div
                key={project._id}
                className="glass-card"
                style={{
                  padding: '24px',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  cursor: 'default',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)' }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)' }}
              >
                {/* Project Icon + Name */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', marginBottom: '16px' }}>
                  <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, rgba(79,142,247,0.2), rgba(139,92,246,0.2))',
                    border: '1px solid rgba(79,142,247,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    flexShrink: 0,
                  }}>
                    <BarChartOutlined style={{ color: '#4f8ef7' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      color: '#e2e8f0',
                      fontWeight: '700',
                      fontSize: '15px',
                      marginBottom: '4px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}>
                      {project.name}
                    </div>
                    <div style={{
                      color: '#475569',
                      fontSize: '12px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}>
                      {project.description || 'No description'}
                    </div>
                  </div>
                </div>

                {/* Date */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: '#475569',
                  fontSize: '12px',
                  marginBottom: '20px',
                }}>
                  <CalendarOutlined />
                  Created {formatDate(project.createdAt)}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '10px' }}>
                  <Button
                    type="primary"
                    icon={<FolderOpenOutlined />}
                    onClick={() => navigate(`/projects/${project._id}/dashboard`)}
                    style={{
                      flex: 1,
                      background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)',
                      border: 'none',
                      fontWeight: '600',
                    }}
                  >
                    Open
                  </Button>
                  <Popconfirm
                    title="Delete this project?"
                    description="This will permanently delete all events and AI insights for this project."
                    onConfirm={() => handleDelete(project._id)}
                    okText="Delete"
                    okType="danger"
                    cancelText="Cancel"
                  >
                    <Button
                      icon={<DeleteOutlined />}
                      danger
                      style={{ background: 'transparent' }}
                    />
                  </Popconfirm>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Project Modal */}
      <Modal
        title={<span style={{ color: '#e2e8f0' }}>Create New Project</span>}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); form.resetFields() }}
        footer={null}
        styles={{
          content: { background: '#13162b', border: '1px solid #252a45' },
          header: { background: '#13162b', borderBottom: '1px solid #252a45' },
        }}
      >
        <Form layout="vertical" form={form} onFinish={handleCreate} style={{ marginTop: '16px' }}>
          <Form.Item
            label={<span style={{ color: '#94a3b8' }}>Project Name</span>}
            name="name"
            rules={[{ required: true, message: 'Please enter a project name.' }]}
          >
            <Input
              placeholder="e.g., Mobile Banking App"
              style={{ background: 'rgba(255,255,255,0.04)', borderColor: '#252a45' }}
            />
          </Form.Item>
          <Form.Item
            label={<span style={{ color: '#94a3b8' }}>Description (optional)</span>}
            name="description"
          >
            <Input.TextArea
              placeholder="What does this project track?"
              rows={3}
              style={{ background: 'rgba(255,255,255,0.04)', borderColor: '#252a45' }}
            />
          </Form.Item>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <Button onClick={() => { setModalOpen(false); form.resetFields() }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={creating}
              style={{ background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)', border: 'none' }}
            >
              Create Project
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  )
}

export default ProjectsPage
