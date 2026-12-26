import { useState } from 'react'
import type { ReactNode } from 'react'
import { pageSections } from './portalStructureData'

export default function PageSections({ page, children }: { page: string; children: ReactNode }) {
  const [section, setSection] = useState('')
  const sections = pageSections[page] ?? []
  if (!sections.length) return <>{children}</>
  return <div className="space-y-4">
    <details className="rounded-xl border border-slate-200 bg-white p-3">
      <summary className="cursor-pointer px-2 py-1 text-sm font-bold text-[#294765]">Page sections</summary>
      <nav aria-label={`${page} page sections`} className="mt-3 flex flex-wrap gap-2">
        {['Overview', ...sections].map(name => <button key={name} aria-current={(section || 'Overview') === name ? 'page' : undefined}
          onClick={() => setSection(name === 'Overview' ? '' : name)}
          className={`min-h-10 rounded-lg px-3 text-sm ${(section || 'Overview') === name ? 'bg-[#172944] font-semibold text-white' : 'bg-[#f0f5fa] text-[#294765] hover:bg-[#e0ebf5]'}`}>{name}</button>)}
      </nav>
    </details>
    {section ? <article className="min-h-52 rounded-xl border border-slate-200 bg-white p-6">
      <p className="text-sm text-slate-500">{page}</p>
      <h1 className="mt-1 text-2xl font-bold text-[#18243a]">{section}</h1>
      <p className="mt-3 text-sm text-slate-600">This section has not yet been connected to a workflow.</p>
    </article> : children}
  </div>
}
