import { Link } from 'react-router-dom'

const features = [
  { icon: '🤖', title: 'AI Voice Calls', desc: 'Fully automated inbound & outbound calls powered by advanced AI that speaks naturally in 5+ languages.' },
  { icon: '📝', title: 'Live Transcription', desc: 'Real-time speech-to-text with speaker labeling. Every word captured and searchable.' },
  { icon: '👥', title: 'Lead Capture', desc: 'Automatically extract customer details, requirements, and budget from every call.' },
  { icon: '📊', title: 'Smart Analytics', desc: 'Deep insights into call performance, sentiment analysis, and conversion rates.' },
  { icon: '🌐', title: 'Multi-Language', desc: 'English, Hindi, Telugu, Tamil, Kannada — speak your customer\'s language.' },
  { icon: '🎙️', title: 'Call Recording', desc: 'Every call recorded, stored securely, and available for instant playback and download.' },
]

const steps = [
  { num: '01', title: 'Add Your Knowledge Base', desc: 'Upload your products, services, pricing, and FAQs. The AI learns from your content.' },
  { num: '02', title: 'Initiate AI Calls', desc: 'Make outbound calls or receive inbound calls. The AI handles conversations naturally.' },
  { num: '03', title: 'Review & Convert Leads', desc: 'Get instant summaries, transcripts, and leads. Convert prospects with one click.' },
]

const plans = [
  { name: 'Starter', price: '₹2,999', period: '/month', features: ['100 AI Calls', 'Basic Transcription', 'Lead Capture', 'Email Support', '5 Languages', '30-day Recording Storage'], cta: 'Start Free Trial', highlighted: false },
  { name: 'Professional', price: '₹7,999', period: '/month', features: ['500 AI Calls', 'Full Transcription', 'Lead & Appointment CRM', 'CRM Integration', 'Priority Support', '90-day Recording Storage', 'Advanced Analytics', 'WhatsApp Follow-up'], cta: 'Start Free Trial', highlighted: true },
  { name: 'Enterprise', price: 'Custom', period: '', features: ['Unlimited AI Calls', 'Custom AI Training', 'Dedicated Account Manager', 'SLA Guarantee', 'On-premise Option', 'Custom Integrations', 'Voice Cloning', '24/7 Support'], cta: 'Contact Sales', highlighted: false },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-dark-900 text-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-dark-900/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
              <span className="text-white text-lg">🎙️</span>
            </div>
            <span className="font-bold text-white text-xl">AI Voice Hub</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-gray-400 hover:text-white transition-colors text-sm">Features</a>
            <a href="#how-it-works" className="text-gray-400 hover:text-white transition-colors text-sm">How it Works</a>
            <a href="#pricing" className="text-gray-400 hover:text-white transition-colors text-sm">Pricing</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-gray-300 hover:text-white text-sm transition-colors">Login</Link>
            <Link to="/register" className="bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-all duration-200">
              Get Started Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900/20 via-transparent to-purple-900/20 pointer-events-none" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-4xl mx-auto relative">
          <div className="inline-flex items-center gap-2 bg-primary-500/10 border border-primary-500/30 rounded-full px-4 py-1.5 text-sm text-primary-300 mb-6">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            AI-Powered Voice Platform for Indian Businesses
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
            AI That{' '}
            <span className="gradient-text">Speaks For</span>
            <br />Your Business
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
            Automate customer calls with AI, capture leads, generate transcripts, and close more deals — in English, Hindi, Telugu, Tamil & Kannada.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="bg-primary-600 hover:bg-primary-700 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 text-lg glow-blue">
              🚀 Start Free Trial — No Credit Card
            </Link>
            <Link to="/login" className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 text-lg">
              🎬 View Demo
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-y border-white/10">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { val: '10,000+', label: 'Calls Made' },
            { val: '95%', label: 'Satisfaction Rate' },
            { val: '5+', label: 'Languages Supported' },
            { val: '24/7', label: 'AI Availability' },
          ].map(s => (
            <div key={s.label}>
              <div className="text-3xl font-bold gradient-text mb-1">{s.val}</div>
              <div className="text-gray-400 text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold mb-4">Everything Your Business Needs</h2>
            <p className="text-gray-400 text-lg">One platform to automate, track, and convert all your customer calls.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(f => (
              <div key={f.title} className="glass-card p-6 hover:border-primary-500/30 transition-all duration-300 group">
                <div className="text-3xl mb-4">{f.icon}</div>
                <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-primary-300 transition-colors">{f.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-20 px-4 bg-white/2">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-gray-400 text-lg">Get up and running in under 30 minutes.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((s, i) => (
              <div key={s.num} className="text-center relative">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-primary-500/50 to-transparent -translate-x-4 z-0" />
                )}
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500/20 to-purple-500/20 border border-primary-500/30 flex items-center justify-center mx-auto mb-4 relative z-10">
                  <span className="text-2xl font-bold gradient-text">{s.num}</span>
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{s.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-gray-400 text-lg">14-day free trial. No credit card required.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {plans.map(p => (
              <div key={p.name} className={`rounded-2xl p-6 border transition-all duration-300 ${p.highlighted ? 'bg-gradient-to-b from-primary-600/20 to-purple-600/10 border-primary-500/50 shadow-lg shadow-primary-500/10 scale-105' : 'glass-card'}`}>
                {p.highlighted && <div className="text-center mb-3"><span className="bg-primary-600 text-white text-xs font-bold px-3 py-1 rounded-full">MOST POPULAR</span></div>}
                <h3 className="text-xl font-bold text-white mb-2">{p.name}</h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold text-white">{p.price}</span>
                  <span className="text-gray-400">{p.period}</span>
                </div>
                <ul className="space-y-2 mb-6">
                  {p.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-gray-300 text-sm">
                      <span className="text-green-400 flex-shrink-0">✓</span> {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/register"
                  className={`block text-center py-3 px-6 rounded-xl font-semibold transition-all duration-200 ${p.highlighted ? 'bg-primary-600 hover:bg-primary-700 text-white' : 'bg-white/10 hover:bg-white/20 text-white border border-white/10'}`}
                >
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 text-center">
        <div className="max-w-3xl mx-auto glass-card p-12 rounded-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-purple-500/10 pointer-events-none" />
          <h2 className="text-4xl font-bold mb-4 relative">Ready to Automate Your Calls?</h2>
          <p className="text-gray-400 text-lg mb-8 relative">Join 500+ businesses already using AI Voice Hub.</p>
          <Link to="/register" className="inline-block bg-primary-600 hover:bg-primary-700 text-white font-semibold px-10 py-4 rounded-xl transition-all duration-200 text-lg relative glow-blue">
            Get Started Free Today →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 px-4 text-center">
        <p className="text-gray-500 text-sm">© 2024 AI Voice Hub. Built for Indian Businesses. 🇮🇳</p>
      </footer>
    </div>
  )
}
