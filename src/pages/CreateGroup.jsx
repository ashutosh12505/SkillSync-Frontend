import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useModal } from '../context/ModalContext'
import { groupAPI } from '../utils/api'
import { 
  ArrowLeft, Users, BookOpen, FileText, CheckCircle, Tag 
} from 'lucide-react'
import { Link } from 'react-router-dom'

const CreateGroup = () => {
  const { alert } = useModal()
  const navigate = useNavigate()
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    skillTag: ''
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

    if (!formData.name) {
      await alert({ 
        title: 'Missing Information', 
        message: 'Please enter a group name', 
        type: 'warning' 
      })
      return
    }

    setLoading(true)
    try {
      await groupAPI.create(formData)
      setSubmitted(true)
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create group'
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
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Group Created!</h2>
            <p className="text-gray-600 mb-8">
              Your learning group has been created successfully. Others can now join and collaborate!
            </p>
            <div className="flex justify-center gap-4">
              <Link to="/groups" className="btn-outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Groups
              </Link>
              <Link to="/groups/create" className="btn-primary">
                Create Another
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
          <Link to="/groups" className="text-gray-500 hover:text-gray-700 flex items-center gap-2 mb-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Groups
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Create Learning Group</h1>
          <p className="text-gray-600 mt-1">Start a new peer learning community</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto page-content">
        <div className="card">
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Group Name */}
            <div className="form-group">
              <label className="label flex items-center gap-2">
                <Users className="h-4 w-4 text-gray-400" />
                Group Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., Java Masters, Python for Beginners"
                className="input"
                required
              />
            </div>

            {/* Skill Tag */}
            <div className="form-group">
              <label className="label flex items-center gap-2">
                <Tag className="h-4 w-4 text-gray-400" />
                Skill Tag
              </label>
              <input
                type="text"
                name="skillTag"
                value={formData.skillTag}
                onChange={handleChange}
                placeholder="e.g., Java, Python, Machine Learning"
                className="input"
              />
              <p className="text-xs text-gray-500 mt-1">
                This helps others discover your group when searching by skill
              </p>
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="label flex items-center gap-2">
                <FileText className="h-4 w-4 text-gray-400" />
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the purpose of this group, what members will learn, and any prerequisites..."
                className="input min-h-[120px] resize-y"
                rows={4}
              />
            </div>

            {/* Tips */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Tips for a great group
              </h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Choose a clear, descriptive name</li>
                <li>• Add a relevant skill tag for discoverability</li>
                <li>• Write a compelling description of what members will learn</li>
                <li>• Be active and engage with group members regularly</li>
              </ul>
            </div>

            {/* Submit */}
            <div className="flex items-center justify-end gap-4 pt-4">
              <Link to="/groups" className="btn-outline">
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
                    Creating...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Create Group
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

export default CreateGroup
