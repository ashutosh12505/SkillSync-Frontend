import { useEffect, useState } from 'react'
import { X, Save, User, Briefcase, Award, FileText } from 'lucide-react'
import { mentorAPI } from '../utils/api'
import { useModal } from '../context/ModalContext'

const EditMentorModal = ({ mentor, onClose, onSaved }) => {
  const { alert } = useModal()
  const [form, setForm] = useState({
    name: '',
    expertise: '',
    bio: '',
    experience: 0
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (mentor) {
      setForm({
        name: mentor.name || '',
        expertise: mentor.expertise || '',
        bio: mentor.bio || '',
        experience: mentor.experience || 0
      })
    }
  }, [mentor])

  if (!mentor) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) {
      await alert({ title: 'Error', message: 'Name cannot be empty', type: 'error' })
      return
    }
    setSaving(true)
    try {
      await mentorAPI.update(mentor.id, {
        name: form.name.trim(),
        expertise: form.expertise.trim(),
        bio: form.bio.trim(),
        experience: Number(form.experience) || 0
      })
      await alert({ title: 'Success', message: 'Mentor profile updated', type: 'success' })
      onSaved && onSaved()
      onClose()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update mentor'
      await alert({ title: 'Error', message, type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="card animate-fade-in"
        style={{ maxWidth: '32rem', width: '100%', margin: '0 1rem' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Edit Mentor Profile</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-gray-100 text-gray-500"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="form-group">
            <label className="label flex items-center gap-2">
              <User className="h-4 w-4 text-gray-400" />
              Name
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="input"
              placeholder="Mentor's full name"
              required
            />
          </div>

          <div className="form-group">
            <label className="label flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-gray-400" />
              Expertise (comma-separated skills)
            </label>
            <input
              type="text"
              value={form.expertise}
              onChange={(e) => setForm((p) => ({ ...p, expertise: e.target.value }))}
              className="input"
              placeholder="Java, Spring Boot, React"
            />
          </div>

          <div className="form-group">
            <label className="label flex items-center gap-2">
              <Award className="h-4 w-4 text-gray-400" />
              Years of experience
            </label>
            <input
              type="number"
              min="0"
              value={form.experience}
              onChange={(e) => setForm((p) => ({ ...p, experience: e.target.value }))}
              className="input"
            />
          </div>

          <div className="form-group">
            <label className="label flex items-center gap-2">
              <FileText className="h-4 w-4 text-gray-400" />
              Bio
            </label>
            <textarea
              rows={4}
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              className="input"
              placeholder="Short description of the mentor's background"
            />
          </div>

          <div className="flex items-center justify-end gap-3 mt-2">
            <button type="button" onClick={onClose} className="btn-outline" disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditMentorModal
