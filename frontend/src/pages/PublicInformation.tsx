import { useState } from 'react'
import { Link } from 'react-router-dom'

const sections = [
  { title: 'Training Programmes Overview', text: 'Explore study in Scripture, theology, history, philosophy and apologetics.' },
  { title: 'Featured Courses', text: 'Sign in to browse published courses and their modules in the course catalogue.' },
  { title: 'Our Learning Approach', text: 'Study through reading, reflection, discussion and practical exercises.' },
  { title: 'Featured Resources', text: 'Explore learning materials in the resource library.' },
]

export function PublicLinks() {
  return <><Link to="/programmes" className="px-1 py-3 text-[13px] font-medium text-[#b9c8d9] hover:text-white">Programmes</Link>
    <Link to="/contact" className="px-1 py-3 text-[13px] font-medium text-[#b9c8d9] hover:text-white">Contact</Link></>
}

function PublicHeader() {
  return <header className="flex min-h-[76px] flex-wrap items-center justify-between gap-3 bg-[#07182d] px-5 py-3 text-white sm:px-[clamp(22px,7vw,112px)]">
    <Link to="/" className="text-lg font-bold tracking-widest">PRO TRUTH</Link>
    <nav aria-label="Website navigation" className="flex flex-wrap items-center gap-4">
      <Link to="/" className="text-sm text-[#b9c8d9] hover:text-white">Home</Link>
      <Link to="/about" className="text-sm text-[#b9c8d9] hover:text-white">About</Link>
      <PublicLinks />
      <Link to="/login" className="rounded border border-[#4e83b1] px-3 py-2 text-sm">Log in</Link>
    </nav>
  </header>
}

export function HomeProgrammeSections() {
  return <section className="bg-white px-7 py-16 sm:px-[clamp(26px,11vw,170px)]">
    <div className="grid gap-4 sm:grid-cols-2">{sections.map((section, index) => <article key={section.title} className="rounded-xl border border-[#dce6f0] bg-[#f3f7fb] p-5">
      <p className="text-xs font-bold tracking-widest text-[#3477ad]">0{index + 1}</p>
      <h2 className="mt-2 font-display text-2xl text-[#0b203a]">{section.title}</h2>
      <p className="mt-2 text-sm leading-6 text-[#536077]">{section.text}</p>
      <Link className="mt-3 inline-block text-sm font-bold text-[#294765] underline" to={index === 1 || index === 3 ? '/login' : '/programmes'}>{index === 1 || index === 3 ? 'Log in to explore' : 'Explore programmes'}</Link>
    </article>)}</div>
  </section>
}

export function Programmes() {
  const blocks = [
    ['Programme Overview', 'Explore Christian training grounded in Scripture, theology, history and philosophy.'],
    ['Course Categories', 'Biblical studies · Theology · History · Philosophy · Apologetics'],
    ['Learning Pathways', 'Browse the course catalogue to explore available courses and modules.'],
    ['Programme Requirements', 'Review the requirements for each available course before beginning.'],
  ]
  return <div className="site-church-background min-h-screen bg-[#f3f7fb] text-[#18243a]"><PublicHeader />
    <main className="mx-auto max-w-6xl px-5 py-14">
      <p className="text-xs font-bold tracking-widest text-[#3477ad]">PRO TRUTH TRAINING</p>
      <h1 className="mt-2 font-display text-4xl">Training Programmes</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">{blocks.map(([title, text]) => <article key={title} className="rounded-xl border border-[#dce6f0] bg-white p-6"><h2 className="text-xl font-bold">{title}</h2><p className="mt-2 text-[#536077]">{text}</p></article>)}</div>
      <Link to="/login" className="mt-6 inline-flex rounded-lg bg-[#172944] px-5 py-3 font-semibold text-white">Log in to browse courses</Link>
    </main>
  </div>
}

export function Contact() {
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  async function copy() {
    try { await navigator.clipboard.writeText(message); setStatus('Enquiry copied.') }
    catch { setStatus('Copy is unavailable in this browser. Select and copy your message manually.') }
  }
  return <div className="site-church-background min-h-screen bg-[#f3f7fb] text-[#18243a]"><PublicHeader />
    <main className="mx-auto max-w-2xl px-5 py-14">
      <h1 className="font-display text-4xl">Contact & Enquiries</h1>
      <p className="mt-3 text-[#536077]">Prepare an enquiry about training programmes or learning resources.</p>
      <label className="mt-6 grid gap-2 font-semibold">Your enquiry
        <textarea value={message} onChange={event => { setMessage(event.target.value); setStatus('') }} rows={7} className="rounded-lg border border-[#cad5e1] bg-white p-3 font-normal" />
      </label>
      <button disabled={!message.trim()} onClick={copy} className="mt-4 rounded-lg bg-[#172944] px-5 py-3 font-semibold text-white disabled:opacity-50">Copy enquiry</button>
      <p className="mt-3 text-sm text-[#536077]" role="status">{status || 'Online enquiry delivery has not been configured.'}</p>
    </main>
  </div>
}
