import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useModal } from '../context/ModalContext'
import { mentorAPI } from '../utils/api'
import { 
  CheckCircle, XCircle, User, Briefcase, Award, 
  Clock, ArrowLeft, RefreshCw 
} from 'lucide-react'
import { Link } from 'react-router-dom'

const PendingMentors = () => {
  const { isAdmin } = useAuth()
  const { confirm, alert } = useModal()
  const [mentors, setMentors] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isAdmin()) {
      fetchPendingMentors()
    }
  }, [isAdmin])

  const fetchPendingMentors = async () => {
    try {
      setLoading(true)
      const response = await mentorAPI.getPending()
      setMentors(response.data || [])
    } catch (error) {
      console.error('Failed to fetch pending mentors:', error)
      await alert({ title: 'Error', message: 'Failed to load pending applications', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (mentor) => {
    const result = await confirm({
      title: 'Approve Mentor',
      message: `Are you sure you want to approve ${mentor.name}'s application?`,
      type: 'confirm',
      confirmText: 'Approve',
      cancelText: 'Cancel'
    })

    if (!result.confirmed) return

    try {
      await mentorAPI.approve(mentor.id)
      await alert({ title: 'Success', message: 'Mentor approved successfully', type: 'success' })
      fetchPendingMentors()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to approve mentor'
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  const handleReject = async (mentor) => {
    const result = await confirm({
      title: 'Reject Mentor',
      message: `Are you sure you want to reject ${mentor.name}'s application?`,
      type: 'confirm',
      confirmText: 'Reject',
      cancelText: 'Cancel'
    })

    if (!result.confirmed) return

    try {
      await mentorAPI.reject(mentor.id)
      await alert({ title: 'Success', message: 'Mentor application rejected', type: 'success' })
      fetchPendingMentors()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to reject mentor'
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  if (!isAdmin()) {
    return (
      <div className="page-container">
        <div className="page-content text-center">
          <div className="card p-12">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Access Denied</h2>
            <p className="text-gray-600">Only administrators can access this page.</p>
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
            <Link to="/mentors" className="text-gray-500 hover:text-gray-700 flex items-center gap-2 mb-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Mentors
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">Pending Mentor Applications</h1>
            <p className="text-gray-600 mt-1">Review and approve mentor applications</p>
          </div>
          <button
            onClick={fetchPendingMentors}
            className="btn-outline"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="page-content max-w-7xl mx-auto">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : mentors.length === 0 ? (
          <div className="card p-12 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">All Caught Up!</h3>
            <p className="text-gray-600">There are no pending mentor applications at this time.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {mentors.map((mentor) => (
              <div key={mentor.id} className="card p-6">
                <div className="flex flex-col lg:flex-row lg:items-start gap-6">
                  {/* Avatar & Info */}
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                      {mentor.name?.charAt(0).toUpperCase() || <User className="h-8 w-8" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{mentor.name}</h3>
                        <span className="badge-warning">Pending</span>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Briefcase className="h-4 w-4 text-gray-400" />
                          <span>{mentor.expertise || 'Not specified'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Award className="h-4 w-4 text-gray-400" />
                          <span>{mentor.experience || 0} years experience</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock className="h-4 w-4 text-gray-400" />
                          <span>Applied: {new Date(mentor.appliedAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {mentor.bio && (
                        <div className="bg-gray-50 rounded-lg p-4 mb-4">
                          <p className="text-sm text-gray-700">{mentor.bio}</p>
                        </div>
                      )}

                      {/* Skills */}
                      {mentor.expertise && (
                        <div className="flex flex-wrap gap-2">
                          {mentor.expertise.split(',').map((skill, idx) => (
                            <span 
                              key={idx} 
                              className="px-2 py-1 bg-primary-50 text-primary-700 text-xs font-medium rounded-md"
                            >
                              {skill.trim()}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex lg:flex-col gap-3 lg:min-w-[140px]">
                    <button
                      onClick={() => handleApprove(mentor)}
                      className="btn-success flex-1 lg:flex-none"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(mentor)}
                      className="btn-danger flex-1 lg:flex-none"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default PendingMentors
