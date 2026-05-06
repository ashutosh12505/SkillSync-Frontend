import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useModal } from '../context/ModalContext'
import { mentorAPI } from '../utils/api'
import { 
  ArrowLeft, Send, User, Briefcase, Award, 
  FileText, CheckCircle 
} from 'lucide-react'
import { Link } from 'react-router-dom'

const MentorApplication = () => {
  const { isLearner } = useAuth()
  const { alert } = useModal()
  const navigate = useNavigate()
  
  const [formData, setFormData] = useState({
    name: '',
    expertise: '',
    experience: '',
    bio: ''
  })
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.name || !formData.expertise || !formData.experience) {
      await alert({ 
        title: 'Missing Information', 
        message: 'Please fill in all required fields', 
        type: 'warning' 
      })
      return
    }

    setLoading(true)
    try {
      await mentorAPI.apply({
        ...formData,
        experience: parseInt(formData.experience) || 0
      })
      setSubmitted(true)
    } catch (error) {
      const message = error.response?.data?.message || 'Application failed. Please try again.'
      await alert({ title: 'Error', message, type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="page-container">
        <div className="max-w-2xl mx-auto page-content">
          <div className="card p-12 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Application Submitted!</h2>
            <p className="text-gray-600 mb-8">
              Thank you for applying to become a mentor. Our team will review your application 
              and get back to you within 2-3 business days.
            </p>
            <div className="flex justify-center gap-4">
              <Link to="/mentors" className="btn-outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Mentors
              </Link>
              <Link to="/dashboard" className="btn-primary">
                Go to Dashboard
              </Link>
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
          <Link to="/mentors" className="text-gray-500 hover:text-gray-700 flex items-center gap-2 mb-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Mentors
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Become a Mentor</h1>
          <p className="text-gray-600 mt-1">Share your expertise and help others grow</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto page-content">
        <div className="card">
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Name */}
            <div className="form-group">
              <label className="label flex items-center gap-2">
                <User className="h-4 w-4 text-gray-400" />
                Full Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                className="input"
                required
              />
            </div>

            {/* Expertise */}
            <div className="form-group">
              <label className="label flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-gray-400" />
                Areas of Expertise *
              </label>
              <input
                type="text"
                name="expertise"
                value={formData.expertise}
                onChange={handleChange}
                placeholder="e.g., Java, Python, Machine Learning, Data Science"
                className="input"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Separate multiple skills with commas</p>
            </div>

            {/* Experience */}
            <div className="form-group">
              <label className="label flex items-center gap-2">
                <Award className="h-4 w-4 text-gray-400" />
                Years of Experience *
              </label>
              <input
                type="number"
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                placeholder="e.g., 5"
                className="input"
                min="0"
                max="50"
                required
              />
            </div>

            {/* Bio */}
            <div className="form-group">
              <label className="label flex items-center gap-2">
                <FileText className="h-4 w-4 text-gray-400" />
                Bio / About You
              </label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Tell us about your background, achievements, and teaching style..."
                className="input min-h-[120px] resize-y"
                rows={4}
              />
            </div>

            {/* Info box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> All mentor applications are reviewed by our admin team. 
                You'll be notified via email once your application is approved.
              </p>
            </div>

            {/* Submit */}
            <div className="flex items-center justify-end gap-4 pt-4">
              <Link to="/mentors" className="btn-outline">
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
                    Submitting...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Send className="h-4 w-4" />
                    Submit Application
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

export default MentorApplication
