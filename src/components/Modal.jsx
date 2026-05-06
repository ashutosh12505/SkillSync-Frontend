import { useState, useEffect } from 'react'
import { useModal } from '../context/ModalContext'
import { X, AlertCircle, CheckCircle, Info, HelpCircle } from 'lucide-react'

const Modal = () => {
  const { modal, hideModal } = useModal()
  const [inputValue, setInputValue] = useState('')

  useEffect(() => {
    if (modal?.inputValue) {
      setInputValue(modal.inputValue)
    } else {
      setInputValue('')
    }
  }, [modal])

  if (!modal || !modal.isOpen) return null

  const icons = {
    info: <Info className="h-6 w-6 text-blue-500" />,
    success: <CheckCircle className="h-6 w-6 text-green-500" />,
    warning: <AlertCircle className="h-6 w-6 text-yellow-500" />,
    error: <AlertCircle className="h-6 w-6 text-red-500" />,
    confirm: <HelpCircle className="h-6 w-6 text-primary-500" />,
    alert: <Info className="h-6 w-6 text-blue-500" />,
    prompt: <HelpCircle className="h-6 w-6 text-primary-500" />
  }

  const handleConfirm = () => {
    if (modal.onConfirm) {
      modal.onConfirm(modal.input ? inputValue : undefined)
    }
  }

  const handleCancel = () => {
    if (modal.onCancel) {
      modal.onCancel()
    }
    hideModal()
  }

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      handleCancel()
    }
  }

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            {icons[modal.type] || icons.info}
            <h3 className="text-lg font-semibold text-gray-900">
              {modal.title || (modal.type === 'confirm' ? 'Confirm' : 'Notice')}
            </h3>
          </div>
          <button 
            onClick={handleCancel}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-4">
          {modal.message && (
            <p className="text-gray-600 leading-relaxed">{modal.message}</p>
          )}
          
          {modal.input && (
            <div className="mt-4">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={modal.inputPlaceholder || 'Enter value...'}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleConfirm()
                  if (e.key === 'Escape') handleCancel()
                }}
                autoFocus
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50">
          {modal.showCancel && (
            <button
              onClick={handleCancel}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-200 rounded-lg transition-colors"
            >
              {modal.cancelText}
            </button>
          )}
          <button
            onClick={handleConfirm}
            className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${
              modal.type === 'danger' || modal.type === 'error'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-primary-600 hover:bg-primary-700'
            }`}
          >
            {modal.confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Modal
