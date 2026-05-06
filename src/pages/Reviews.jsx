import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useModal } from '../context/ModalContext'
import { reviewAPI, mentorAPI, userAPI } from '../utils/api'
import { 
  Star, Send, User, Calendar, MessageSquare, 
  Trash2, ArrowLeft, RefreshCw 
} from 'lucide-react'
import { Link } from 'react-router-dom'

const Reviews = () => {
  const { user, isLearner, isAdmin } = useAuth()
  const { confirm, alert, prompt } = useModal()
  const [searchParams] = useSearchParams()
  const preselectedMentorId = searchParams.get('mentorId')

  const [reviews, setReviews] = useState([])
  const [mentors, setMentors] = useState([])
  const [selectedMentor, setSelectedMentor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [userDetails, setUserDetails] = useState({})
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    mentorId: preselectedMentorId || '',
    rating: 5,
    comment: ''
  })

  useEffect(() => {
    fetchMentors()
    fetchReviews()
  }, [])

  useEffect(() => {
    if (preselectedMentorId && mentors.length > 0) {
      const mentor = mentors.find(m => m.id === parseInt(preselectedMentorId))
      if (mentor) {
        setSelectedMentor(mentor)
        setShowForm(true)
      }
    }
  }, [preselectedMentorId, mentors])

  const fetchMentors = async () => {
    try {
      const response = await mentorAPI.getAll()
      setMentors(response.data || [])
    } catch (error) {
      console.error('Failed to fetch mentors:', error)
    }
  }

  const fetchReviews = async () => {
    try {
      setLoading(true)
      // If we have a preselected mentor, fetch their reviews
      if (preselectedMentorId) {
        const response = await reviewAPI.getByMentor(preselectedMentorId)
        const reviewsData = response.data || []
        setReviews(reviewsData)
        await fetchUserDetails(reviewsData)
      } else {
        // Fetch all reviews (would need an endpoint for this)
        // For now, show empty or fetch from first mentor
        setReviews([])
      }
    } catch (error) {
      console.error('Failed to fetch reviews:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUserDetails = async (reviewsData) => {
    const userIds = [...new Set(reviewsData.map(r => r.userId))]
    const promises = userIds.map(async (id) => {
      try {
        const res = await userAPI.getById(id)
        return { id, name: res.data?.name || res.data?.email || 'Unknown' }
      } catch {
        return { id, name: 'Unknown' }
      }
    })
    const users = await Promise.all(promises)
    setUserDetails(Object.fromEntries(users.map(u => [u.id, u.name])))
  }

  const handleMentorChange = (e) => {
    const mentorId = e.target.value
    const mentor = mentors.find(m => m.id === parseInt(mentorId))
    setSelectedMentor(mentor || null)
    setFormData(prev => ({ ...prev, mentorId }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.mentorId) {
      await alert({ title: 'Error', message: 'Please select a mentor', type: 'error' })
      return
    }

    try {
      await reviewAPI.create({
        mentorId: parseInt(formData.mentorId),
        rating: formData.rating,
        comment: formData.comment
      })
      await alert({ title: 'Success', message: 'Review submitted!', type: 'success' })
      setFormData({ mentorId: '', rating: 5, comment: '' })
      setSelectedMentor(null)
      setShowForm(false)
      fetchReviews()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to submit review'
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  const handleDelete = async (review) => {
    const result = await confirm({
      title: 'Delete Review',
      message: 'Are you sure you want to delete this review?',
      type: 'confirm',
      confirmText: 'Delete'
    })

    if (!result.confirmed) return

    try {
      await reviewAPI.delete(review.id)
      await alert({ title: 'Success', message: 'Review deleted', type: 'success' })
      fetchReviews()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete review'
      await alert({ title: 'Error', message, type: 'error' })
    }
  }

  const renderStars = (rating, interactive = false, onRate = null) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type={interactive ? 'button' : undefined}
            onClick={interactive ? () => onRate?.(star) : undefined}
            className={interactive ? 'hover:scale-110 transition-transform' : ''}
            disabled={!interactive}
          >
            <Star
              className={`h-5 w-5 ${
                star <= rating 
                  ? 'text-yellow-400 fill-yellow-400' 
                  : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="max-w-4xl mx-auto">
          {preselectedMentorId && (
            <Link to="/mentors" className="text-gray-500 hover:text-gray-700 flex items-center gap-2 mb-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Mentors
            </Link>
          )}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {selectedMentor ? `Reviews for ${selectedMentor.name}` : 'Reviews'}
              </h1>
              <p className="text-gray-600 mt-1">
                {selectedMentor 
                  ? `See what others are saying about ${selectedMentor.name}`
                  : 'Read and write reviews for mentors'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={fetchReviews}
                className="btn-outline"
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              {isLearner() && !showForm && (
                <button
                  onClick={() => setShowForm(true)}
                  className="btn-primary"
                >
                  <Send className="h-4 w-4 mr-2" />
                  Write Review
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="page-content max-w-4xl mx-auto">
        {/* Review Form */}
        {showForm && isLearner() && (
          <div className="card p-6 mb-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary-600" />
              Write a Review
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!preselectedMentorId && (
                <div className="form-group">
                  <label className="label">Select Mentor</label>
                  <select
                    value={formData.mentorId}
                    onChange={handleMentorChange}
                    className="input"
                    required
                  >
                    <option value="">Choose a mentor</option>
                    {mentors.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {selectedMentor && (
                <div className="bg-primary-50 border border-primary-200 rounded-lg p-3">
                  <p className="text-sm text-primary-800">
                    Reviewing: <strong>{selectedMentor.name}</strong>
                  </p>
                </div>
              )}

              <div className="form-group">
                <label className="label">Your Rating</label>
                <div className="flex items-center gap-3">
                  {renderStars(formData.rating, true, (rating) => 
                    setFormData(prev => ({ ...prev, rating }))
                  )}
                  <span className="text-sm text-gray-600">{formData.rating}/5</span>
                </div>
              </div>

              <div className="form-group">
                <label className="label">Your Review</label>
                <textarea
                  value={formData.comment}
                  onChange={(e) => setFormData(prev => ({ ...prev, comment: e.target.value }))}
                  placeholder="Share your experience with this mentor..."
                  className="input min-h-[100px] resize-y"
                  rows={4}
                />
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setSelectedMentor(null)
                  }}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Send className="h-4 w-4 mr-2" />
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Reviews List */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : reviews.length === 0 ? (
          <div className="card p-12 text-center">
            <MessageSquare className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Reviews Yet</h3>
            <p className="text-gray-600 mb-6">
              {selectedMentor 
                ? `${selectedMentor.name} hasn't received any reviews yet. Be the first to share your experience!`
                : 'No reviews to display. Select a mentor to see their reviews.'}
            </p>
            {isLearner() && selectedMentor && !showForm && (
              <button
                onClick={() => setShowForm(true)}
                className="btn-primary"
              >
                <Send className="h-4 w-4 mr-2" />
                Write First Review
              </button>
            )}
            {!selectedMentor && (
              <Link to="/mentors" className="btn-primary">
                Browse Mentors
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="card p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white font-medium">
                      {userDetails[review.userId]?.charAt(0).toUpperCase() || <User className="h-5 w-5" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900">
                          {userDetails[review.userId] || 'Unknown'}
                        </span>
                        <span className="text-xs text-gray-500">
                          <Calendar className="h-3 w-3 inline mr-1" />
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        {renderStars(review.rating)}
                        <span className="text-sm font-medium text-gray-900">{review.rating}/5</span>
                      </div>
                      {review.comment && (
                        <p className="text-gray-600">{review.comment}</p>
                      )}
                    </div>
                  </div>
                  {(isAdmin() || review.userId === user?.id) && (
                    <button
                      onClick={() => handleDelete(review)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Reviews
