import ParticleBackground from './components/ParticleBackground'

export default function App() {
  return (
    <div className="relative min-h-screen bg-white overflow-hidden">
      <ParticleBackground />

      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen px-8 text-center">
        {/* Brand label */}
        <span className="mb-6 text-[11px] font-medium tracking-[0.25em] uppercase text-gray-400 select-none">
          Interactive Demo
        </span>

        {/* Headline */}
        <h1 className="text-[clamp(3rem,10vw,7.5rem)] font-black tracking-tighter text-gray-950 leading-[0.92] mb-8">
          Move your
          <br />
          <span className="text-blue-500">mouse around</span>
        </h1>

        {/* Subtext */}
        <p className="max-w-sm text-[15px] leading-relaxed text-gray-400 mb-12 font-light">
          Particles drift through a live flow field and gently part for your
          cursor — Canvas 2D, React, TypeScript.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <a
            href="https://github.com"
            className="inline-flex items-center px-7 py-3 rounded-full bg-gray-950 text-white text-sm font-medium tracking-wide hover:bg-gray-800 transition-colors duration-200"
          >
            View Source
          </a>
          <a
            href="#"
            className="inline-flex items-center px-7 py-3 rounded-full border border-gray-200 text-gray-500 text-sm font-medium tracking-wide hover:border-gray-400 hover:text-gray-800 transition-colors duration-200"
          >
            Learn More
          </a>
        </div>
      </main>
    </div>
  )
}
