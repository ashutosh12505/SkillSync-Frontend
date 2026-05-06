import { createContext, useContext, useState, useCallback } from 'react'

const ModalContext = createContext(null)

export const useModal = () => {
  const context = useContext(ModalContext)
  if (!context) {
    throw new Error('useModal must be used within a ModalProvider')
  }
  return context
}

export const ModalProvider = ({ children }) => {
  const [modal, setModal] = useState(null)

  const showModal = useCallback((options) => {
    setModal({
      isOpen: true,
      title: options.title || '',
      message: options.message || '',
      type: options.type || 'info',
      confirmText: options.confirmText || 'OK',
      cancelText: options.cancelText || 'Cancel',
      showCancel: options.showCancel || false,
      onConfirm: options.onConfirm || (() => {}),
      onCancel: options.onCancel || (() => {}),
      input: options.input || false,
      inputPlaceholder: options.inputPlaceholder || '',
      inputValue: options.inputValue || ''
    })
  }, [])

  const hideModal = useCallback(() => {
    setModal(null)
  }, [])

  const confirm = useCallback((options) => {
    return new Promise((resolve) => {
      showModal({
        ...options,
        type: 'confirm',
        showCancel: true,
        onConfirm: (value) => {
          hideModal()
          resolve({ confirmed: true, value })
        },
        onCancel: () => {
          hideModal()
          resolve({ confirmed: false })
        }
      })
    })
  }, [showModal, hideModal])

  const alert = useCallback((options) => {
    return new Promise((resolve) => {
      showModal({
        ...options,
        type: 'alert',
        showCancel: false,
        onConfirm: () => {
          hideModal()
          resolve({ confirmed: true })
        }
      })
    })
  }, [showModal, hideModal])

  const prompt = useCallback((options) => {
    return new Promise((resolve) => {
      showModal({
        ...options,
        type: 'prompt',
        input: true,
        showCancel: true,
        onConfirm: (value) => {
          hideModal()
          resolve({ confirmed: true, value })
        },
        onCancel: () => {
          hideModal()
          resolve({ confirmed: false })
        }
      })
    })
  }, [showModal, hideModal])

  const value = {
    modal,
    showModal,
    hideModal,
    confirm,
    alert,
    prompt
  }

  return (
    <ModalContext.Provider value={value}>
      {children}
    </ModalContext.Provider>
  )
}
