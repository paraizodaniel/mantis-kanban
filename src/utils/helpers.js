/**
 * Get initials from a name string
 */
export function getInitials(name) {
  if (!name) return '?'
  return name
    .split(/[\s._-]+/)
    .map(w => w[0]?.toUpperCase())
    .filter(Boolean)
    .slice(0, 2)
    .join('')
}

/**
 * Human-readable relative time
 */
export function timeAgo(dateStr) {
  if (!dateStr) return ''
  const now = new Date()
  const date = new Date(dateStr)
  const diff = Math.floor((now - date) / 1000)
  if (diff < 60) return 'agora'
  if (diff < 3600) return `${Math.floor(diff / 60)}min`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`
  if (diff < 604800) return `${Math.floor(diff / 86400)}d`
  return date.toLocaleDateString('pt-BR')
}

/**
 * Generate a consistent HSL color from a string (for avatars)
 */
export function hashColor(str) {
  let hash = 0
  for (let i = 0; i < (str || '').length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  const hue = Math.abs(hash % 360)
  return `hsl(${hue}, 55%, 55%)`
}

/**
 * Parse Mantis status_enum_string into structured array
 */
export function parseStatusEnum(enumStr, colorsObj = {}) {
  if (!enumStr) return null
  const parsed = enumStr.split(',').map(s => {
    const [id, name] = s.split(':')
    const numId = parseInt(id)
    return {
      id: numId,
      name: name?.trim(),
      label: name?.trim() ? name.trim().charAt(0).toUpperCase() + name.trim().slice(1) : '',
      color: colorsObj[numId] || null,
    }
  }).filter(s => s.id && s.name)
  return parsed.length > 0 ? parsed : null
}

/**
 * Simple classname combiner
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}
