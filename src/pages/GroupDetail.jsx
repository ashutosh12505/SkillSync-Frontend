import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useModal } from '../context/ModalContext'
import { groupAPI, userAPI } from '../utils/api'
import { 
  ArrowLeft, Users, User, Calendar, LogIn, LogOut, 
  MessageSquare, Crown 
} from 'lucide-react'

const GroupDetail = () => {
  const { id } = useParams()
  const { user, isAdmin } = useAuth()
  const { confirm, alert } = useModal()
  
  const [group, setGroup] = useState(null)
  const [members, setMembers] = useState([])
  const [memberCount, setMemberCount] = useState(0)
  const [isMember, setIsMember] = useState(false)
  const [loading, setLoading] = useState(true)
  const [userDetails, setUserDetails] = useState({})

  useEffect(() => {
    fetchGroupDetails()
  }, [id])

  const fetchGroupDetails = async () => {
    try {
      setLoading(true)
      const [groupRes, membersRes, countRes] = await Promise.all([
        groupAPI.getById(id),
        groupAPI.getMembers(id),
        groupAPI.getMemberCount(id)
      ])
      
      setGroup(groupRes.data)
      const membersData = membersRes.data || []
      setMembers(membersData)
      setMemberCount(countRes.data || 0)
      
      // Check if current user is a member
      const memberIds = membersData.map(m => m.userId)
      setIsMember(memberIds.includes(user?.id))

      // Fetch user details
      const userIds = [...new Set(membersData.map(m => m.userId)), groupRes.data?.createdBy]
      const userPromises = userIds.map(async (uid) => {
        try {
          const res = await userAPI.getById(uid)
          return { id: uid, name: res.data?.name || res.data?.email || 'Unknown' }
        } catch {
          return { id: uid, name: 'Unknown' }
        }
      })
      const users = await Promise.all(userPromises)
      setUserDetails(Object.fromEntries(users.map(u => [u.id, u.name])))
    } catch (error) {
      console.error('Failed to fetch group details:', error)
      await alert({ title: 'Error', message: 'Failed to load group details', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleJoin = async () => {
    try {
      await groupAPI.join(id)
      await alert({ title: 'Success', message: 'You have joined the group!', type: 'success' })
      fetchGroupDetails()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to join group'
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  const handleLeave = async () => {
    const result = await confirm({
      title: 'Leave Group',
      message: `Are you sure you want to leave ${group?.name}?`,
      type: 'confirm'
    })

    if (!result.confirmed) return

    try {
      await groupAPI.leave(id)
      await alert({ title: 'Success', message: 'You have left the group', type: 'success' })
      fetchGroupDetails()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to leave group'
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  const handleDelete = async () => {
    const result = await confirm({
      title: 'Delete Group',
      message: `Delete ${group?.name}? This cannot be undone.`,
      type: 'confirm',
      confirmText: 'Delete'
    })

    if (!result.confirmed) return

    try {
      await groupAPI.delete(id)
      await alert({ title: 'Success', message: 'Group deleted', type: 'success' })
      window.location.href = '/groups'
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete group'
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  const isCreator = group?.createdBy === user?.id

  if (loading) {
    return (
      <div className="page-container">
        <div className="page-content flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  if (!group) {
    return (
      <div className="page-container">
        <div className="page-content text-center">
          <div className="card p-12">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Group Not Found</h2>
            <p className="text-gray-600 mb-6">The group you're looking for doesn't exist.</p>
            <Link to="/groups" className="btn-primary">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Groups
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="max-w-4xl mx-auto">
          <Link to="/groups" className="text-gray-500 hover:text-gray-700 flex items-center gap-2 mb-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Groups
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{group.name}</h1>
              {group.skillTag && (
                <span className="inline-block mt-1 px-3 py-1 bg-primary-100 text-primary-700 text-sm font-medium rounded-full">
                  {group.skillTag}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              {isMember ? (
                <button
                  onClick={handleLeave}
                  className="btn-outline border-red-300 text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Leave Group
                </button>
              ) : (
                <button
                  onClick={handleJoin}
                  className="btn-primary"
                >
                  <LogIn className="h-4 w-4 mr-2" />
                  Join Group
                </button>
              )}
              {(isCreator || isAdmin()) && (
                <button
                  onClick={handleDelete}
                  className="btn-danger"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="page-content max-w-4xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            {group.description && (
              <div className="card p-6">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary-600" />
                  About This Group
                </h3>
                <p className="text-gray-600 whitespace-pre-wrap">{group.description}</p>
              </div>
            )}

            {/* Welcome Message for New Members */}
            {isMember && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 text-sm">
                  <strong>Welcome!</strong> You're a member of this group. Connect with other members and start learning together!
                </p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Stats */}
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Group Info</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Members
                  </span>
                  <span className="font-medium text-gray-900">{memberCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Created
                  </span>
                  <span className="font-medium text-gray-900">
                    {new Date(group.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 flex items-center gap-2">
                    <Crown className="h-4 w-4" />
                    Created by
                  </span>
                  <span className="font-medium text-gray-900">
                    {userDetails[group.createdBy] || 'Unknown'}
                  </span>
                </div>
              </div>
            </div>

            {/* Members List */}
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-primary-600" />
                Members ({memberCount})
              </h3>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {members.length === 0 ? (
                  <p className="text-gray-500 text-sm">No members yet</p>
                ) : (
                  members.map((member) => (
                    <div 
                      key={member.id} 
                      className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white font-medium">
                        {userDetails[member.userId]?.charAt(0).toUpperCase() || <User className="h-5 w-5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">
                          {userDetails[member.userId] || 'Unknown'}
                        </p>
                        <p className="text-xs text-gray-500">
                          Joined {new Date(member.joinedAt).toLocaleDateString()}
                        </p>
                      </div>
                      {member.userId === group.createdBy && (
                        <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full font-medium">
                          Creator
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default GroupDetail
