const variantStyles = {
  success: 'bg-green-500/20 text-green-400 border border-green-500/30',
  danger: 'bg-red-500/20 text-red-400 border border-red-500/30',
  warning: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  info: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  neutral: 'bg-gray-500/20 text-gray-400 border border-gray-500/30',
  purple: 'bg-purple-500/20 text-purple-400 border border-purple-500/30',
  orange: 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
  emerald: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
}

export default function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span className={`badge ${variantStyles[variant] || variantStyles.neutral} ${className}`}>
      {children}
    </span>
  )
}
