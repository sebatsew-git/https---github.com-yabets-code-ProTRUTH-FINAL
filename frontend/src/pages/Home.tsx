import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f7f8fb] text-[#142239]">
      <header className="border-b border-[#e4e8ef] bg-white">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-7">
          <Link to="/" className="font-display text-lg font-bold text-[#172944]">Pro TRUTH LMS</Link>
          <nav aria-label="Account" className="flex items-center gap-2">
            <Link to="/login" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#dce1e9] px-4 text-sm font-semibold text-[#182b47] hover:bg-[#f2f5fa]">Log in</Link>
            <Link to="/signup" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#172944] px-4 text-sm font-semibold text-white hover:bg-[#294567]">Sign up</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl content-center gap-8 px-4 py-16 sm:px-7 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,.85fr)] lg:items-center">
        <section>
          <p className="mb-4 text-sm font-bold tracking-[.16em] text-[#8a6428]">PRO TRUTH LEARNING PLATFORM</p>
          <h1 className="max-w-3xl font-display text-4xl font-bold leading-tight tracking-[-.035em] text-[#172944] sm:text-5xl">
            Deepen your understanding. Strengthen your faith.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[#536077]">
            Learn apologetics, theology, and biblical studies through guided courses and a thoughtful learning community.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/signup" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#172944] px-5 font-semibold text-white hover:bg-[#294567]">Create learner account</Link>
            <Link to="/login" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#dce1e9] bg-white px-5 font-semibold text-[#182b47] hover:bg-[#f2f5fa]">Log in</Link>
          </div>
        </section>
        <aside className="rounded-2xl border border-[#e1e6ee] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="font-display text-2xl font-bold text-[#172944]">A clear path for learning</h2>
          <ul className="mt-5 space-y-4 text-[#536077]">
            <li><span className="font-semibold text-[#172944]">Study at your pace.</span> Continue lessons and review course resources when you are ready.</li>
            <li><span className="font-semibold text-[#172944]">Join the conversation.</span> Share questions and learn alongside the community.</li>
            <li><span className="font-semibold text-[#172944]">Access is assigned securely.</span> Your account only sees the learning areas allowed by its assigned role.</li>
          </ul>
        </aside>
      </main>
    </div>
  )
}
