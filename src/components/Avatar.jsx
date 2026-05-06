import { useState } from 'react'

/**
 * Unique, colorful avatar generated from a seed (name/email).
 * Uses DiceBear's free "initials" collection — no API key required.
 * Falls back to a gradient circle with an initial if the image fails to load.
 */
const sizeMap = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 56,
  xl: 96
}

const Avatar = ({ seed = '', size = 'md', className = '', style }) => {
  const [failed, setFailed] = useState(false)
  const px = typeof size === 'number' ? size : sizeMap[size] || 40
  const cleanSeed = (seed || 'user').trim()
  const url = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(cleanSeed)}&backgroundType=gradientLinear&fontSize=42&fontWeight=600`

  const baseStyle = {
    width: `${px}px`,
    height: `${px}px`,
    borderRadius: '9999px',
    flexShrink: 0,
    ...style
  }

  if (failed) {
    return (
      <div
        className={className}
        style={{
          ...baseStyle,
          background: 'linear-gradient(135deg, var(--primary-500), var(--secondary-500))',
          color: '#fff',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 600,
          fontSize: `${Math.max(12, px / 2.5)}px`
        }}
        aria-label={cleanSeed}
      >
        {cleanSeed.charAt(0).toUpperCase()}
      </div>
    )
  }

  return (
    <img
      src={url}
      alt={cleanSeed}
      className={className}
      style={baseStyle}
      onError={() => setFailed(true)}
      loading="lazy"
    />
  )
}

export default Avatar
