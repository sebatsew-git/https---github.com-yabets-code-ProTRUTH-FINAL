import { useState } from 'react'
import { LiveCourseCatalog, LiveResourceLibrary } from '../learning-portal/LiveCatalog'
import CurriculumStudio from './CurriculumStudio'

type View = 'courses' | 'resources' | 'drafts'

export default function ContentWorkspace() {
  const [view, setView] = useState<View>('courses')
  const [draftOpened, setDraftOpened] = useState(false)
  const tabs: { id: View; label: string }[] = [
    { id: 'courses', label: 'Published courses' },
    { id: 'resources', label: 'Resource library' },
    { id: 'drafts', label: 'Draft editor' },
  ]
  return <section className="space-y-5">
    <header>
      <p className="text-xs font-bold uppercase tracking-widest text-[#47789f]">Training management</p>
      <h1 className="mt-1 text-3xl font-bold text-[#18243a]">Content workspace</h1>
    </header>
    <nav aria-label="Content workspace" className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-2">
      {tabs.map(tab => <button key={tab.id} onClick={() => { setView(tab.id); if (tab.id === 'drafts') setDraftOpened(true) }} aria-current={view === tab.id ? 'page' : undefined}
        className={`min-h-11 rounded-lg px-4 text-sm ${view === tab.id ? 'bg-[#172944] font-semibold text-white' : 'text-[#294765] hover:bg-slate-100'}`}>{tab.label}</button>)}
    </nav>
    {view === 'courses' && <LiveCourseCatalog />}
    {view === 'resources' && <LiveResourceLibrary />}
    {draftOpened && <div hidden={view !== 'drafts'}>
      <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Drafts are saved in this browser. Publishing to the shared database is not connected.</p>
      <CurriculumStudio />
    </div>}
  </section>
}
