import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useModal } from '../context/ModalContext'
import { userAPI } from '../utils/api'
import Avatar from '../components/Avatar'
import { 
  User, Mail, Shield, Calendar, Edit2, CheckCircle,
  Key, AlertTriangle 
} from 'lucide-react'

const Profile = () => {
  const { user, isAdmin, isMentor, isLearner } = useAuth()
  const { confirm, alert, prompt } = useModal()
  
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: ''
  })

  useEffect(() => {
    fetchProfile()
  }, [user])

  const fetchProfile = async () => {
    if (!user?.id) {
      setLoading(false)
      return
    }
    
    try {
      setLoading(true)
      const response = await userAPI.getById(user.id)
      setProfile(response.data)
      setFormData({
        name: response.data?.name || '',
        email: response.data?.email || ''
      })
    } catch (error) {
      console.error('Failed to fetch profile:', error)
      await alert({ title: 'Error', message: 'Failed to load profile', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      await userAPI.update(user.id, formData)
      await alert({ title: 'Success', message: 'Profile updated!', type: 'success' })
      setEditing(false)
      fetchProfile()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update profile'
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  const handleChangePassword = async () => {
    const result = await prompt({
      title: 'Change Password',
      message: 'Enter your new password (minimum 6 characters):',
      inputPlaceholder: 'New password',
      confirmText: 'Change',
      type: 'prompt'
    })

    if (!result.confirmed || !result.value) return

    if (result.value.length < 6) {
      await alert({ title: 'Error', message: 'Password must be at least 6 characters', type: 'error' })
      return
    }

    try {
      await userAPI.update(user.id, { ...profile, password: result.value })
      await alert({ title: 'Success', message: 'Password changed!', type: 'success' })
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to change password'
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  const handleDeleteAccount = async () => {
    const result = await confirm({
      title: 'Delete Account',
      message: 'WARNING: This will permanently delete your account and all associated data. This action cannot be undone.',
      type: 'confirm',
      confirmText: 'Delete Account'
    })

    if (!result.confirmed) return

    const confirmText = await prompt({
      title: 'Confirm Deletion',
      message: 'Type "DELETE" to confirm account deletion:',
      inputPlaceholder: 'Type DELETE',
      confirmText: 'Confirm Delete'
    })

    if (!confirmText.confirmed || confirmText.value !== 'DELETE') {
      await alert({ title: 'Cancelled', message: 'Account deletion cancelled', type: 'info' })
      return
    }

    try {
      await userAPI.delete(user.id)
      await alert({ title: 'Success', message: 'Account deleted', type: 'success' })
      window.location.href = '/login'
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete account'
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  if (loading) {
    return (
      <div className="page-container">
        <div className="page-content flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-1">Manage your account settings and preferences</p>
        </div>
      </div>

      <div className="page-content max-w-3xl mx-auto">
        {/* Profile Card */}
        <div className="card mb-6">
          <div className="p-6">
            <div className="flex items-start gap-6">
              <Avatar
                seed={profile?.name || profile?.email || 'user'}
                size={96}
              />
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {profile?.name || profile?.email}
                  </h2>
                  <button
                    onClick={() => setEditing(!editing)}
                    className="btn-outline py-2 px-3 text-sm"
                  >
                    <Edit2 className="h-4 w-4 mr-1" />
                    {editing ? 'Cancel' : 'Edit'}
                  </button>
                </div>
                <div className="flex items-center gap-2 mb-4">
                  <span className={`badge ${
                    isAdmin() ? 'badge-danger' : isMentor() ? 'badge-success' : 'badge-info'
                  }`}>
                    {profile?.role?.replace('ROLE_', '')}
                  </span>
                  <span className="text-sm text-gray-500">
                    Member since {new Date(profile?.createdAt || Date.now()).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Edit Form */}
            {editing ? (
              <div className="mt-6 pt-6 border-t border-gray-200 space-y-4">
                <div className="form-group">
                  <label className="label flex items-center gap-2">
                    <User className="h-4 w-4 text-gray-400" />
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="input"
                  />
                </div>
                <div className="form-group">
                  <label className="label flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gray-400" />
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="input"
                  />
                </div>
                <div className="flex items-center justify-end gap-3">
                  <button
                    onClick={() => setEditing(false)}
                    className="btn-outline"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="btn-primary"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Save Changes
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-6 pt-6 border-t border-gray-200 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                    <Mail className="h-5 w-5 text-gray-500" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium text-gray-900">{profile?.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                    <Shield className="h-5 w-5 text-gray-500" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Role</p>
                    <p className="font-medium text-gray-900">{profile?.role?.replace('ROLE_', '')}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Security Section */}
        <div className="card mb-6">
          <div className="p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Key className="h-5 w-5 text-primary-600" />
              Security
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Password</p>
                  <p className="text-sm text-gray-500">Change your account password</p>
                </div>
                <button
                  onClick={handleChangePassword}
                  className="btn-outline"
                >
                  Change Password
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="card border-red-200">
          <div className="p-6">
            <h3 className="font-semibold text-red-600 mb-4 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Danger Zone
            </h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Delete Account</p>
                <p className="text-sm text-gray-500">Permanently delete your account and all data</p>
              </div>
              <button
                onClick={handleDeleteAccount}
                className="btn-danger"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
