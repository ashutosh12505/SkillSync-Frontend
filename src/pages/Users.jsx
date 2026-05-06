import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useModal } from '../context/ModalContext'
import { userAPI } from '../utils/api'
import Avatar from '../components/Avatar'
import { 
  Users as UsersIcon, Search, Shield, User, Calendar, Trash2, 
  RefreshCw, CheckCircle, XCircle, Edit2 
} from 'lucide-react'
import { Link } from 'react-router-dom'

const Users = () => {
  const { isAdmin } = useAuth()
  const { confirm, alert, prompt } = useModal()
  
  const [users, setUsers] = useState([])
  const [filteredUsers, setFilteredUsers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isAdmin()) {
      fetchUsers()
    }
  }, [isAdmin])

  useEffect(() => {
    if (searchTerm) {
      const filtered = users.filter(u => 
        u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredUsers(filtered)
    } else {
      setFilteredUsers(users)
    }
  }, [searchTerm, users])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const response = await userAPI.getAll()
      setUsers(response.data || [])
      setFilteredUsers(response.data || [])
    } catch (error) {
      console.error('Failed to fetch users:', error)
      await alert({ title: 'Error', message: 'Failed to load users', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (user) => {
    const result = await confirm({
      title: 'Delete User',
      message: `Are you sure you want to delete ${user.email}? This action cannot be undone.`,
      type: 'confirm',
      confirmText: 'Delete'
    })

    if (!result.confirmed) return

    try {
      await userAPI.delete(user.id)
      await alert({ title: 'Success', message: 'User deleted', type: 'success' })
      fetchUsers()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete user'
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  const handleEditName = async (user) => {
    const result = await prompt({
      title: 'Edit Name',
      message: `Enter new name for ${user.email}:`,
      inputPlaceholder: user.name || 'Full name',
      confirmText: 'Save',
      type: 'prompt'
    })
    if (!result.confirmed || !result.value || !result.value.trim()) return

    try {
      await userAPI.update(user.id, { ...user, name: result.value.trim() })
      await alert({ title: 'Success', message: 'Name updated', type: 'success' })
      fetchUsers()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update name'
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  const handleChangeRole = async (user) => {
    const roles = ['ROLE_LEARNER', 'ROLE_MENTOR', 'ROLE_ADMIN']
    const result = await prompt({
      title: 'Change Role',
      message: `Enter new role for ${user.email}:\n\nOptions: ${roles.join(', ')}`,
      inputPlaceholder: 'ROLE_LEARNER',
      confirmText: 'Change',
      type: 'prompt'
    })

    if (!result.confirmed || !result.value) return

    if (!roles.includes(result.value)) {
      await alert({ title: 'Error', message: 'Invalid role. Use: ROLE_LEARNER, ROLE_MENTOR, or ROLE_ADMIN', type: 'error' })
      return
    }

    try {
      await userAPI.update(user.id, { ...user, role: result.value })
      await alert({ title: 'Success', message: 'Role updated', type: 'success' })
      fetchUsers()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update role'
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  const getRoleBadge = (role) => {
    const styles = {
      'ROLE_ADMIN': 'badge-danger',
      'ROLE_MENTOR': 'badge-success',
      'ROLE_LEARNER': 'badge-info'
    }
    return <span className={`badge ${styles[role] || 'badge'}`}>{role?.replace('ROLE_', '')}</span>
  }

  if (!isAdmin()) {
    return (
      <div className="page-container">
        <div className="page-content text-center">
          <div className="card p-12">
            <Shield className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-4">Admin Only</h2>
            <p className="text-gray-600">Only administrators can access user management.</p>
            <Link to="/dashboard" className="btn-primary mt-6 inline-block">
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
            <p className="text-gray-600 mt-1">Manage platform users and their roles</p>
          </div>
          <button
            onClick={fetchUsers}
            className="btn-outline"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="page-content max-w-7xl mx-auto">
        {/* Search */}
        <div className="card p-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>
        </div>

        {/* Users Table */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="card p-12 text-center">
            <UsersIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Users Found</h3>
            <p className="text-gray-600">
              {searchTerm ? 'No users match your search.' : 'No users in the system.'}
            </p>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white font-medium">
                            {u.name?.charAt(0).toUpperCase() || u.email?.charAt(0).toUpperCase() || <User className="h-5 w-5" />}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{u.name || 'No name'}</p>
                            <p className="text-sm text-gray-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {getRoleBadge(u.role)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 text-sm text-gray-500">
                          <Calendar className="h-4 w-4" />
                          {new Date(u.createdAt || Date.now()).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEditName(u)}
                            className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="Edit Name"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleChangeRole(u)}
                            className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="Change Role"
                          >
                            <Shield className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(u)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete User"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Users
