import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useModal } from '../context/ModalContext'
import { mentorAPI, reviewAPI } from '../utils/api'
import { 
  Search, Star, Award, MapPin, Clock, ChevronRight, 
  Filter, User, Briefcase, GraduationCap, Edit2, Trash2 
} from 'lucide-react'
import { Link } from 'react-router-dom'
import EditMentorModal from '../components/EditMentorModal'
import Avatar from '../components/Avatar'

const Mentors = () => {
  const { isAdmin } = useAuth()
  const { alert, confirm } = useModal()
  const [mentors, setMentors] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSkill, setSelectedSkill] = useState('')
  const [editingMentor, setEditingMentor] = useState(null)

  const handleDelete = async (mentor) => {
    const result = await confirm({
      title: 'Delete Mentor',
      message: `Permanently delete mentor profile for ${mentor.name}? They will be demoted back to a learner.`,
      type: 'confirm',
      confirmText: 'Delete'
    })
    if (!result.confirmed) return
    try {
      await mentorAPI.delete(mentor.id)
      await alert({ title: 'Deleted', message: 'Mentor profile removed', type: 'success' })
      fetchMentors()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete mentor'
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  useEffect(() => {
    fetchMentors()
  }, [])

  const fetchMentors = async () => {
    try {
      setLoading(true)
      const response = await mentorAPI.getAll()
      // Fetch ratings for each mentor
      const mentorsWithRatings = await Promise.all(
        (response.data || []).map(async (mentor) => {
          try {
            const ratingRes = await reviewAPI.getAverage(mentor.id)
            return { ...mentor, computedRating: ratingRes.data }
          } catch {
            return { ...mentor, computedRating: mentor.rating || 0 }
          }
        })
      )
      setMentors(mentorsWithRatings)
    } catch (error) {
      console.error('Failed to fetch mentors:', error)
      await alert({ title: 'Error', message: 'Failed to load mentors', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchMentors()
      return
    }
    try {
      setLoading(true)
      const response = await mentorAPI.search(searchTerm)
      setMentors(response.data || [])
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredMentors = mentors.filter(mentor => {
    if (selectedSkill && !mentor.expertise?.toLowerCase().includes(selectedSkill.toLowerCase())) {
      return false
    }
    return true
  })

  const allSkills = [...new Set(mentors.flatMap(m => m.expertise?.split(',').map(s => s.trim()) || []))]

  const renderStars = (rating) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
        <span className="text-sm text-gray-600 ml-1">{rating?.toFixed(1) || '0.0'}</span>
      </div>
    )
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Find Mentors</h1>
            <p className="text-gray-600 mt-1">Connect with experienced professionals in your field</p>
          </div>
          {isAdmin() && (
            <Link 
              to="/mentors/pending" 
              className="btn-secondary"
            >
              <Award className="h-4 w-4 mr-2" />
              Review Pending
            </Link>
          )}
        </div>
      </div>

      <div className="page-content">
        {/* Search & Filter */}
        <div className="card p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by skill (e.g., Java, Python, React)..."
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
          
          {allSkills.length > 0 && (
            <div className="flex items-center gap-2 mt-4 flex-wrap">
              <Filter className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-600">Filter by skill:</span>
              <button
                onClick={() => setSelectedSkill('')}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  !selectedSkill ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              {allSkills.slice(0, 8).map((skill) => (
                <button
                  key={skill}
                  onClick={() => setSelectedSkill(skill)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    selectedSkill === skill ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {skill}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Mentors Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : filteredMentors.length === 0 ? (
          <div className="card p-12 text-center">
            <GraduationCap className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No mentors found</h3>
            <p className="text-gray-600">Try adjusting your search criteria or check back later.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMentors.map((mentor) => (
              <div key={mentor.id} className="card hover:shadow-lg transition-shadow">
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start gap-4 mb-4">
                    <Avatar seed={mentor.name || mentor.email || `mentor-${mentor.id}`} size={56} />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">{mentor.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        {renderStars(mentor.computedRating)}
                      </div>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Briefcase className="h-4 w-4 text-gray-400" />
                      <span className="truncate">{mentor.expertise || 'No expertise listed'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Award className="h-4 w-4 text-gray-400" />
                      <span>{mentor.experience || 0} years experience</span>
                    </div>
                  </div>

                  {/* Bio */}
                  {mentor.bio && (
                    <p className="text-sm text-gray-600 line-clamp-2 mb-4">{mentor.bio}</p>
                  )}

                  {/* Skills */}
                  {mentor.expertise && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {mentor.expertise.split(',').slice(0, 3).map((skill, idx) => (
                        <span 
                          key={idx} 
                          className="px-2 py-1 bg-primary-50 text-primary-700 text-xs font-medium rounded-md"
                        >
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
                    <Link
                      to={`/sessions/book?mentorId=${mentor.id}`}
                      className="flex-1 btn-primary py-2 text-sm"
                    >
                      <Clock className="h-4 w-4 mr-1" />
                      Book Session
                    </Link>
                    <Link
                      to={`/reviews?mentorId=${mentor.id}`}
                      className="btn-outline py-2 text-sm px-3"
                      title="View reviews"
                    >
                      <Star className="h-4 w-4" />
                    </Link>
                    {isAdmin() && (
                      <>
                        <button
                          type="button"
                          onClick={() => setEditingMentor(mentor)}
                          className="btn-outline py-2 text-sm px-3"
                          title="Edit mentor (admin)"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(mentor)}
                          className="btn-outline py-2 text-sm px-3"
                          style={{ color: 'var(--danger-600)', borderColor: 'var(--danger-100)' }}
                          title="Delete mentor (admin)"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editingMentor && (
        <EditMentorModal
          mentor={editingMentor}
          onClose={() => setEditingMentor(null)}
          onSaved={fetchMentors}
        />
      )}
    </div>
  )
}

export default Mentors
