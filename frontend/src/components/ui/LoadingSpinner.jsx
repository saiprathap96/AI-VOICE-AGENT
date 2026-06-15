export default function LoadingSpinner() {
  return (
    <div className="min-h-screen bg-dark-900 flex flex-col items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center glow-blue">
            <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-white" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
            </svg>
          </div>
          <span className="text-xl font-bold gradient-text">AI Voice Hub</span>
        </div>

        {/* Spinner */}
        <div className="relative w-12 h-12">
          <div className="w-12 h-12 rounded-full border-2 border-white/10 absolute"></div>
          <div className="w-12 h-12 rounded-full border-2 border-primary-500 border-t-transparent animate-spin absolute"></div>
        </div>

        <p className="text-gray-400 text-sm animate-pulse">Loading your workspace...</p>
      </div>
    </div>
  )
}
