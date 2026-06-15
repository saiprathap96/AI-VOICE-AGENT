import { HiArrowUp, HiArrowDown, HiMinus } from 'react-icons/hi'

const colorMap = {
  blue: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  green: 'bg-green-500/20 text-green-400 border-green-500/30',
  purple: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  red: 'bg-red-500/20 text-red-400 border-red-500/30',
  yellow: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  emerald: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  orange: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
}

export default function StatCard({
  title,
  value,
  change,
  changeType = 'up',
  icon: Icon,
  color = 'blue',
  subtitle,
}) {
  const colors = colorMap[color] || colorMap.blue

  return (
    <div className="stat-card group animate-in">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg border flex items-center justify-center flex-shrink-0 ${colors}`}>
          {Icon && <Icon className="w-5 h-5" />}
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
            changeType === 'up'
              ? 'text-green-400 bg-green-500/10'
              : changeType === 'down'
              ? 'text-red-400 bg-red-500/10'
              : 'text-gray-400 bg-white/5'
          }`}>
            {changeType === 'up' ? <HiArrowUp className="w-3 h-3" /> : changeType === 'down' ? <HiArrowDown className="w-3 h-3" /> : <HiMinus className="w-3 h-3" />}
            <span>{change}</span>
          </div>
        )}
      </div>
      <div>
        <p className="text-gray-400 text-xs font-medium uppercase tracking-wider mb-1">{title}</p>
        <p className="text-2xl font-bold text-white group-hover:text-primary-300 transition-colors">{value}</p>
        {subtitle && <p className="text-gray-500 text-xs mt-1">{subtitle}</p>}
      </div>
    </div>
  )
}
