import { useState } from 'react'
import { workspaceSections } from './portalStructureData'

export default function WorkspaceStructure({ title }: { title: string }) {
  const sections = workspaceSections[title] ?? []
  const [selected, setSelected] = useState(sections[0] ?? '')
  return <section className="space-y-5">
    <header>
      <p className="text-xs font-bold uppercase tracking-widest text-[#47789f]">Workspace</p>
      <h1 className="mt-1 text-3xl font-bold text-[#18243a]">{title}</h1>
    </header>
    <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
      <nav aria-label={`${title} sections`} className="rounded-xl border border-slate-200 bg-white p-2">
        {sections.map(section => <button key={section} aria-current={selected === section ? 'page' : undefined}
          onClick={() => setSelected(section)}
          className={`block min-h-11 w-full rounded-lg px-3 py-2 text-left text-sm ${selected === section ? 'bg-[#e6eff8] font-bold text-[#183b60]' : 'text-slate-700 hover:bg-slate-50'}`}>{section}</button>)}
      </nav>
      <article className="min-h-52 rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
        <h2 className="text-xl font-bold text-[#18243a]">{selected}</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">This section is ready for its content and workflow to be connected.</p>
      </article>
    </div>
  </section>
}
