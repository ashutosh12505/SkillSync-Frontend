import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { 
  Users, Calendar, MessageSquare, Award, BookOpen, 
  TrendingUp, Clock, Star, ArrowRight 
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { mentorAPI, sessionAPI, groupAPI, reviewAPI } from '../utils/api'

const Dashboard = () => {
  const { user, isAdmin, isMentor, isLearner } = useAuth()
  const [stats, setStats] = useState({
    mentors: 0,
    sessions: 0,
    groups: 0,
    reviews: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [mentorsRes, groupsRes] = await Promise.all([
          mentorAPI.getAll(),
          groupAPI.getAll()
        ])
        
        setStats({
          mentors: mentorsRes.data?.length || 0,
          groups: groupsRes.data?.length || 0,
          sessions: 0,
          reviews: 0
        })
      } catch (error) {
        console.error('Failed to fetch stats:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const quickActions = [
    ...(isLearner() ? [
      { path: '/sessions/book', label: 'Book a Session', icon: Calendar, color: 'bg-blue-500' },
      { path: '/mentors/apply', label: 'Become a Mentor', icon: Award, color: 'bg-purple-500' },
    ] : []),
    ...(isMentor() ? [
      { path: '/sessions', label: 'View Sessions', icon: Calendar, color: 'bg-green-500' },
    ] : []),
    ...(isAdmin() ? [
      { path: '/mentors/pending', label: 'Review Mentors', icon: Users, color: 'bg-orange-500' },
      { path: '/users', label: 'Manage Users', icon: Users, color: 'bg-red-500' },
    ] : []),
    { path: '/groups', label: 'Join Groups', icon: BookOpen, color: 'bg-secondary-500' },
    { path: '/reviews', label: 'Write Reviews', icon: MessageSquare, color: 'bg-pink-500' },
  ]

  const statCards = [
    { label: 'Available Mentors', value: stats.mentors, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Learning Groups', value: stats.groups, icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Your Sessions', value: '-', icon: Calendar, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Active Reviews', value: '-', icon: Star, color: 'text-yellow-600', bg: 'bg-yellow-50' },
  ]

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Welcome back, {user?.email?.split('@')[0]}! Here's what's happening today.
          </p>
        </div>
      </div>

      <div className="page-content">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => {
            const Icon = stat.icon
            return (
              <div key={index} className="card p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${stat.bg}`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    <p className="text-sm text-gray-500">{stat.label}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action, index) => {
              const Icon = action.icon
              return (
                <Link
                  key={index}
                  to={action.path}
                  className="card p-4 hover:shadow-md transition-shadow group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${action.color} text-white`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-medium text-gray-900">{action.label}</span>
                    </div>
                    <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-primary-600 transition-colors" />
                  </div>
                </Link>
              )
            })}
          </div>
        </div>

        {/* Role-specific info */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <div className="card">
            <div className="p-6 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary-600" />
                Getting Started
              </h3>
            </div>
            <div className="p-6">
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-green-600 text-sm font-medium">1</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Complete your profile</p>
                    <p className="text-sm text-gray-500">Add your details to help others know you better</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary-600 text-sm font-medium">2</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {isLearner() ? 'Find a mentor' : isMentor() ? 'Set your availability' : 'Manage the platform'}
                    </p>
                    <p className="text-sm text-gray-500">
                      {isLearner() 
                        ? 'Browse mentors and book your first session' 
                        : isMentor() 
                          ? 'Configure your skills and session slots'
                          : 'Review pending mentor applications and user reports'}
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-secondary-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-secondary-600 text-sm font-medium">3</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Join learning groups</p>
                    <p className="text-sm text-gray-500">Connect with peers in your field of interest</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          {/* Tips */}
          <div className="card">
            <div className="p-6 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Clock className="h-5 w-5 text-secondary-600" />
                Platform Tips
              </h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                  <p className="text-sm text-blue-800">
                    <strong>Tip:</strong> {isLearner() 
                      ? 'Book sessions in advance to secure your preferred time slots with top mentors.' 
                      : isMentor()
                        ? 'Keep your profile updated with your latest skills and experience to attract more learners.'
                        : 'Regularly review pending mentor applications to maintain platform quality.'}
                  </p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
                  <p className="text-sm text-purple-800">
                    <strong>Did you know?</strong> Learning groups are a great way to collaborate with peers 
                    and share knowledge on specific topics.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
