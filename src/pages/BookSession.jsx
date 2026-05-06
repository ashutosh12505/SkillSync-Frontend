import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useModal } from '../context/ModalContext'
import { mentorAPI, sessionAPI } from '../utils/api'
import { 
  Calendar, Clock, User, ArrowLeft, CheckCircle, 
  BookOpen, ChevronDown 
} from 'lucide-react'
import { Link } from 'react-router-dom'

const BookSession = () => {
  const { isLearner } = useAuth()
  const { alert } = useModal()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const preselectedMentorId = searchParams.get('mentorId')

  const [mentors, setMentors] = useState([])
  const [selectedMentor, setSelectedMentor] = useState(null)
  const [formData, setFormData] = useState({
    mentorId: preselectedMentorId || '',
    sessionTime: '',
    durationMinutes: '60',
    topic: ''
  })
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [fetchingMentors, setFetchingMentors] = useState(true)

  useEffect(() => {
    fetchMentors()
  }, [])

  useEffect(() => {
    if (preselectedMentorId && mentors.length > 0) {
      const mentor = mentors.find(m => m.id === parseInt(preselectedMentorId))
      if (mentor) setSelectedMentor(mentor)
    }
  }, [preselectedMentorId, mentors])

  const fetchMentors = async () => {
    try {
      setFetchingMentors(true)
      const response = await mentorAPI.getAll()
      setMentors(response.data || [])
    } catch (error) {
      console.error('Failed to fetch mentors:', error)
    } finally {
      setFetchingMentors(false)
    }
  }

  const handleMentorChange = (e) => {
    const mentorId = e.target.value
    const mentor = mentors.find(m => m.id === parseInt(mentorId))
    setSelectedMentor(mentor || null)
    setFormData(prev => ({ ...prev, mentorId }))
  }

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.mentorId || !formData.sessionTime) {
      await alert({ 
        title: 'Missing Information', 
        message: 'Please select a mentor and session time', 
        type: 'warning' 
      })
      return
    }

    setLoading(true)
    try {
      await sessionAPI.create({
        mentorId: parseInt(formData.mentorId),
        sessionTime: formData.sessionTime,
        durationMinutes: parseInt(formData.durationMinutes),
        topic: formData.topic
      })
      setSubmitted(true)
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to book session'
      await alert({ title: 'Error', message, type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  if (!isLearner()) {
    return (
      <div className="page-container">
        <div className="page-content text-center">
          <div className="card p-12">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Learners Only</h2>
            <p className="text-gray-600">Only learners can book sessions with mentors.</p>
            <Link to="/sessions" className="btn-primary mt-6 inline-block">
              View My Sessions
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="page-container">
        <div className="max-w-2xl mx-auto page-content">
          <div className="card p-12 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Session Requested!</h2>
            <p className="text-gray-600 mb-8">
              Your session request has been sent to the mentor. You'll be notified once they accept it.
            </p>
            <div className="flex justify-center gap-4">
              <Link to="/sessions" className="btn-primary">
                View My Sessions
              </Link>
              <button 
                onClick={() => {
                  setSubmitted(false)
                  setFormData({
                    mentorId: '',
                    sessionTime: '',
                    durationMinutes: '60',
                    topic: ''
                  })
                  setSelectedMentor(null)
                }}
                className="btn-outline"
              >
                Book Another
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="max-w-2xl mx-auto">
          <Link to="/sessions" className="text-gray-500 hover:text-gray-700 flex items-center gap-2 mb-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Sessions
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Book a Session</h1>
          <p className="text-gray-600 mt-1">Schedule a one-on-one learning session with a mentor</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto page-content">
        <div className="card">
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Mentor Selection */}
            <div className="form-group">
              <label className="label flex items-center gap-2">
                <User className="h-4 w-4 text-gray-400" />
                Select Mentor *
              </label>
              <div className="relative">
                <select
                  name="mentorId"
                  value={formData.mentorId}
                  onChange={handleMentorChange}
                  className="input appearance-none pr-10"
                  required
                  disabled={fetchingMentors}
                >
                  <option value="">{fetchingMentors ? 'Loading mentors...' : 'Choose a mentor'}</option>
                  {mentors.map(mentor => (
                    <option key={mentor.id} value={mentor.id}>
                      {mentor.name} - {mentor.expertise}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Selected Mentor Info */}
            {selectedMentor && (
              <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold">
                    {selectedMentor.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{selectedMentor.name}</h4>
                    <p className="text-sm text-gray-600">{selectedMentor.expertise}</p>
                    <p className="text-sm text-gray-500">{selectedMentor.experience} years experience</p>
                  </div>
                </div>
              </div>
            )}

            {/* Date & Time */}
            <div className="form-group">
              <label className="label flex items-center gap-2">
                <Calendar className="h-4 w-4 text-gray-400" />
                Session Date & Time *
              </label>
              <input
                type="datetime-local"
                name="sessionTime"
                value={formData.sessionTime}
                onChange={handleChange}
                className="input"
                required
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>

            {/* Duration */}
            <div className="form-group">
              <label className="label flex items-center gap-2">
                <Clock className="h-4 w-4 text-gray-400" />
                Duration
              </label>
              <div className="relative">
                <select
                  name="durationMinutes"
                  value={formData.durationMinutes}
                  onChange={handleChange}
                  className="input appearance-none pr-10"
                >
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="90">1.5 hours</option>
                  <option value="120">2 hours</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Topic */}
            <div className="form-group">
              <label className="label flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-gray-400" />
                Topic / What you want to learn
              </label>
              <textarea
                name="topic"
                value={formData.topic}
                onChange={handleChange}
                placeholder="Describe what you'd like to learn or discuss in this session..."
                className="input min-h-[100px] resize-y"
                rows={3}
              />
            </div>

            {/* Info box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> The mentor will review your request and accept or reject it. 
                You'll receive a notification once they respond.
              </p>
            </div>

            {/* Submit */}
            <div className="flex items-center justify-end gap-4 pt-4">
              <Link to="/sessions" className="btn-outline">
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Requesting...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Request Session
                  </div>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default BookSession
