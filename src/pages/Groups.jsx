import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useModal } from '../context/ModalContext'
import { groupAPI, userAPI } from '../utils/api'
import { 
  Users, Search, Plus, User, BookOpen, ArrowRight,
  LogOut, LogIn, RefreshCw 
} from 'lucide-react'
import { Link } from 'react-router-dom'

const Groups = () => {
  const { user, isAdmin } = useAuth()
  const { confirm, alert } = useModal()
  const [groups, setGroups] = useState([])
  const [myGroups, setMyGroups] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [userDetails, setUserDetails] = useState({})
  const [activeTab, setActiveTab] = useState('all') // 'all', 'my'

  useEffect(() => {
    fetchGroups()
    fetchMyGroups()
  }, [])

  const fetchGroups = async () => {
    try {
      setLoading(true)
      const response = await groupAPI.getAll()
      const groupsData = response.data || []
      setGroups(groupsData)

      // Fetch creator details
      const creatorIds = [...new Set(groupsData.map(g => g.createdBy))]
      const userPromises = creatorIds.map(async (id) => {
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
      console.error('Failed to fetch groups:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMyGroups = async () => {
    try {
      const response = await groupAPI.getMyGroups()
      setMyGroups(response.data || [])
    } catch (error) {
      console.error('Failed to fetch my groups:', error)
    }
  }

  const handleJoin = async (group) => {
    try {
      await groupAPI.join(group.id)
      await alert({ title: 'Success', message: `Joined ${group.name}!`, type: 'success' })
      fetchMyGroups()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to join group'
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  const handleLeave = async (group) => {
    const result = await confirm({
      title: 'Leave Group',
      message: `Are you sure you want to leave ${group.name}?`,
      type: 'confirm'
    })

    if (!result.confirmed) return

    try {
      await groupAPI.leave(group.id)
      await alert({ title: 'Success', message: `Left ${group.name}`, type: 'success' })
      fetchMyGroups()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to leave group'
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  const handleDelete = async (group) => {
    const result = await confirm({
      title: 'Delete Group',
      message: `Are you sure you want to delete ${group.name}? This action cannot be undone.`,
      type: 'confirm',
      confirmText: 'Delete'
    })

    if (!result.confirmed) return

    try {
      await groupAPI.delete(group.id)
      await alert({ title: 'Success', message: 'Group deleted', type: 'success' })
      fetchGroups()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete group'
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  const isMember = (groupId) => myGroups.some(g => g.groupId === groupId)

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchGroups()
      return
    }
    try {
      setLoading(true)
      const response = await groupAPI.search(searchTerm)
      setGroups(response.data || [])
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const displayGroups = activeTab === 'my' 
    ? groups.filter(g => isMember(g.id))
    : groups

  const allSkills = [...new Set(groups.flatMap(g => g.skillTag ? [g.skillTag] : []))].filter(Boolean)

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Learning Groups</h1>
            <p className="text-gray-600 mt-1">Join peer learning communities and collaborate</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => { fetchGroups(); fetchMyGroups(); }}
              className="btn-outline"
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link to="/groups/create" className="btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Create Group
            </Link>
          </div>
        </div>
      </div>

      <div className="page-content max-w-7xl mx-auto">
        {/* Search & Tabs */}
        <div className="card p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search groups by name or skill..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="input pl-10"
              />
            </div>
            <button
              onClick={handleSearch}
              className="btn-primary"
            >
              <Search className="h-4 w-4 mr-2" />
              Search
            </button>
          </div>

          <div className="flex items-center gap-4 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('all')}
              className={`pb-3 text-sm font-medium transition-colors ${
                activeTab === 'all' 
                  ? 'text-primary-600 border-b-2 border-primary-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              All Groups ({groups.length})
            </button>
            <button
              onClick={() => setActiveTab('my')}
              className={`pb-3 text-sm font-medium transition-colors ${
                activeTab === 'my' 
                  ? 'text-primary-600 border-b-2 border-primary-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              My Groups ({myGroups.length})
            </button>
          </div>
        </div>

        {/* Groups Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : displayGroups.length === 0 ? (
          <div className="card p-12 text-center">
            <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {activeTab === 'my' ? 'No Groups Yet' : 'No Groups Found'}
            </h3>
            <p className="text-gray-600 mb-6">
              {activeTab === 'my' 
                ? "You haven't joined any learning groups yet."
                : "No groups match your search. Try different keywords or create a new group."}
            </p>
            <Link to="/groups/create" className="btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Create New Group
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayGroups.map((group) => (
              <div key={group.id} className="card hover:shadow-lg transition-shadow">
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">{group.name}</h3>
                      {group.skillTag && (
                        <span className="inline-block mt-1 px-2 py-0.5 bg-primary-50 text-primary-700 text-xs font-medium rounded">
                          {group.skillTag}
                        </span>
                      )}
                    </div>
                    {isMember(group.id) && (
                      <span className="badge-success text-xs">Member</span>
                    )}
                  </div>

                  {/* Description */}
                  {group.description && (
                    <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                      {group.description}
                    </p>
                  )}

                  {/* Meta */}
                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                    <div className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      <span>Created by {userDetails[group.createdBy] || 'Unknown'}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
                    <Link
                      to={`/groups/${group.id}`}
                      className="flex-1 btn-outline py-2 text-sm"
                    >
                      <BookOpen className="h-4 w-4 mr-1" />
                      View Details
                    </Link>
                    
                    {isMember(group.id) ? (
                      <button
                        onClick={() => handleLeave(group)}
                        className="btn-outline py-2 px-3 text-sm border-red-300 text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleJoin(group)}
                        className="btn-primary py-2 px-3 text-sm"
                      >
                        <LogIn className="h-4 w-4" />
                      </button>
                    )}

                    {isAdmin() && (
                      <button
                        onClick={() => handleDelete(group)}
                        className="btn-outline py-2 px-3 text-sm border-red-300 text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" />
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

export default Groups
