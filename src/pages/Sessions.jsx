import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useModal } from '../context/ModalContext'
import { sessionAPI, userAPI } from '../utils/api'
import { 
  Calendar, Clock, User, CheckCircle, XCircle, 
  PlayCircle, Ban, ArrowRight, RefreshCw 
} from 'lucide-react'
import { Link } from 'react-router-dom'

const Sessions = () => {
  const { user, isLearner, isMentor } = useAuth()
  const { confirm, alert } = useModal()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [userDetails, setUserDetails] = useState({})

  useEffect(() => {
    fetchSessions()
  }, [user])

  const fetchSessions = async () => {
    if (!user?.id) {
      setLoading(false)
      return
    }
    
    try {
      setLoading(true)
      let response
      if (isLearner()) {
        response = await sessionAPI.getByUser(user.id)
      } else if (isMentor()) {
        // For mentor, we'd need mentor ID - fetch from user or use user ID
        response = await sessionAPI.getByUser(user.id)
      } else {
        // Admin - fetch all or specific
        response = await sessionAPI.getByUser(user.id)
      }
      
      const sessionsData = response.data?.data || response.data || []
      setSessions(sessionsData)

      // Fetch user details for session participants
      const userIds = [...new Set(sessionsData.flatMap(s => [s.userId, s.mentorId]))]
      const userPromises = userIds.map(async (id) => {
        try {
          const res = await userAPI.getById(id)
          return { id, name: res.data?.name || res.data?.email || 'Unknown' }
        } catch {
          return { id, name: 'Unknown' }
        }
      })
      const users = await Promise.all(userPromises)
      setUserDetails(Object.fromEntries(users.map(u => [u.id, u.name])))
    } catch (error) {
      console.error('Failed to fetch sessions:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status) => {
    const badges = {
      REQUESTED: <span className="badge-warning">Requested</span>,
      ACCEPTED: <span className="badge-success">Accepted</span>,
      REJECTED: <span className="badge-danger">Rejected</span>,
      COMPLETED: <span className="badge-info">Completed</span>,
      CANCELLED: <span className="badge-secondary">Cancelled</span>
    }
    return badges[status] || <span className="badge">{status}</span>
  }

  const canAccept = (session) => session.status === 'REQUESTED' && isMentor()
  const canReject = (session) => session.status === 'REQUESTED' && isMentor()
  const canComplete = (session) => session.status === 'ACCEPTED' && isMentor()
  const canCancel = (session) => 
    (session.status === 'REQUESTED' || session.status === 'ACCEPTED') && 
    (isLearner() || isMentor())

  const handleAction = async (session, action, confirmMessage) => {
    const result = await confirm({
      title: `${action} Session`,
      message: confirmMessage,
      type: 'confirm',
      confirmText: action
    })

    if (!result.confirmed) return

    try {
      const actionMap = {
        'Accept': sessionAPI.accept,
        'Reject': sessionAPI.reject,
        'Complete': sessionAPI.complete,
        'Cancel': sessionAPI.cancel
      }
      
      await actionMap[action](session.id)
      await alert({ title: 'Success', message: `Session ${action.toLowerCase()}ed`, type: 'success' })
      fetchSessions()
    } catch (error) {
      const message = error.response?.data?.message || `Failed to ${action.toLowerCase()} session`
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  const formatDateTime = (dateStr) => {
    if (!dateStr) return 'Not scheduled'
    const date = new Date(dateStr)
    return date.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Sessions</h1>
            <p className="text-gray-600 mt-1">Manage your learning sessions</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchSessions}
              className="btn-outline"
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            {isLearner() && (
              <Link to="/sessions/book" className="btn-primary">
                <Calendar className="h-4 w-4 mr-2" />
                Book New Session
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="page-content max-w-7xl mx-auto">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : sessions.length === 0 ? (
          <div className="card p-12 text-center">
            <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Sessions Yet</h3>
            <p className="text-gray-600 mb-6">
              {isLearner() 
                ? "You haven't booked any sessions yet. Start your learning journey today!"
                : "You don't have any scheduled sessions at the moment."}
            </p>
            {isLearner() && (
              <Link to="/sessions/book" className="btn-primary">
                Book Your First Session
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => (
              <div key={session.id} className="card p-6">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  {/* Session Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      {getStatusBadge(session.status)}
                      <span className="text-sm text-gray-500">#{session.id}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-900 font-medium">
                          {formatDateTime(session.sessionTime)}
                        </span>
                      </div>
                      
                      {session.durationMinutes && (
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-600">{session.durationMinutes} minutes</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 text-sm">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">
                          {isLearner() ? 'Mentor: ' : 'Learner: '}
                          {userDetails[isLearner() ? session.mentorId : session.userId] || 'Unknown'}
                        </span>
                      </div>

                      {session.topic && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-gray-500">Topic:</span>
                          <span className="text-gray-900">{session.topic}</span>
                        </div>
                      )}
                    </div>

                    {session.createdAt && (
                      <p className="text-xs text-gray-500">
                        Booked on {new Date(session.createdAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2 lg:justify-end">
                    {canAccept(session) && (
                      <button
                        onClick={() => handleAction(session, 'Accept', 'Accept this session request?')}
                        className="btn-success text-sm py-2"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Accept
                      </button>
                    )}
                    {canReject(session) && (
                      <button
                        onClick={() => handleAction(session, 'Reject', 'Reject this session request?')}
                        className="btn-danger text-sm py-2"
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </button>
                    )}
                    {canComplete(session) && (
                      <button
                        onClick={() => handleAction(session, 'Complete', 'Mark this session as completed?')}
                        className="btn-primary text-sm py-2"
                      >
                        <PlayCircle className="h-4 w-4 mr-1" />
                        Complete
                      </button>
                    )}
                    {canCancel(session) && (
                      <button
                        onClick={() => handleAction(session, 'Cancel', 'Cancel this session?')}
                        className="btn-outline text-sm py-2 border-red-300 text-red-600 hover:bg-red-50"
                      >
                        <Ban className="h-4 w-4 mr-1" />
                        Cancel
                      </button>
                    )}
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

export default Sessions
