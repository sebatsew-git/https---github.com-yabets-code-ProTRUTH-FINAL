import { useEffect, useState } from 'react'
import { api } from '../../api/client'

type CatalogCourse = {
  id: number
  title: string
  slug: string
  description: string
  category: string
  level: string
  duration: string
  outcomes: string[]
  modules: { id: number; title: string; description: string | null; sequence: number }[]
}

type CatalogResource = {
  id: number
  title: string
  author: string | null
  type: string
  year: number | null
  category: string
  externalUrl: string | null
}

const card = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'
const button = 'inline-flex min-h-10 items-center rounded-lg bg-[#18243a] px-4 text-sm font-semibold text-white hover:bg-[#293c59]'

function useCatalog<T>(path: string, key: string) {
  const [items, setItems] = useState<T[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    api<Record<string, T[]>>(path).then(result => {
      if (active) setItems(result[key] ?? [])
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : 'Could not load the catalogue.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [path, key, revision])
  return { items, error, loading, reload: () => setRevision(value => value + 1) }
}

function Status({ loading, error, reload }: { loading: boolean; error: string; reload: () => void }) {
  if (loading) return <p role="status" className="py-5 text-slate-600">Loading…</p>
  if (error) return <div role="alert" className={card}><p>{error}</p><button className={`${button} mt-3`} onClick={reload}>Try again</button></div>
  return null
}

export function LiveCourseCatalog() {
  const { items, loading, error, reload } = useCatalog<CatalogCourse>('/catalog/courses', 'courses')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<number | null>(null)
  const course = items.find(item => item.id === selected)
  const filtered = items.filter(item => `${item.title} ${item.category} ${item.description}`.toLowerCase().includes(query.trim().toLowerCase()))
  return <section className="space-y-5">
    <Status loading={loading} error={error} reload={reload} />
    {!loading && !error && (course ? <>
      <button className={button} onClick={() => setSelected(null)}>Back to catalogue</button>
      <article className={card}>
        <p className="text-sm font-semibold text-slate-500">{course.category} · {course.level}</p>
        <h1 className="mt-2 text-3xl font-bold text-[#18243a]">{course.title}</h1>
        <p className="mt-3 whitespace-pre-wrap text-slate-700">{course.description}</p>
        <p className="mt-3 text-sm text-slate-600">Duration · {course.duration}</p>
      </article>
      {course.outcomes?.length > 0 && <article className={card}>
        <h2 className="text-xl font-bold text-[#18243a]">Learning objectives</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-700">{course.outcomes.map((outcome, index) => <li key={index}>{outcome}</li>)}</ul>
      </article>}
      <h2 className="text-xl font-bold text-[#18243a]">Course modules</h2>
      {course.modules.length ? <ol className="grid gap-3">{course.modules.map((module, index) => <li className={card} key={module.id}>
        <h3 className="font-semibold text-[#18243a]">{index + 1}. {module.title}</h3>
        {module.description && <p className="mt-2 text-slate-600">{module.description}</p>}
      </li>)}</ol> : <p className="text-slate-600">No modules have been added yet.</p>}
    </> : <>
      <header><h1 className="text-3xl font-bold text-[#18243a]">Course Catalogue</h1><p className="mt-1 text-slate-600">Explore published courses and their modules.</p></header>
      <label className="block"><span className="sr-only">Search courses</span><input className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3" placeholder="Search courses" value={query} onChange={event => setQuery(event.target.value)} /></label>
      {filtered.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{filtered.map(item => <article className={card} key={item.id}>
        <p className="text-sm font-semibold text-slate-500">{item.category} · {item.level}</p>
        <h2 className="mt-2 text-xl font-bold text-[#18243a]">{item.title}</h2>
        <p className="mt-2 text-slate-600">{item.description}</p>
        <p className="mt-3 text-sm text-slate-500">{item.modules.length} modules · {item.duration}</p>
        <button className={`${button} mt-4`} onClick={() => setSelected(item.id)}>View course</button>
      </article>)}</div> : <p className="text-slate-600">No published courses match your search.</p>}
    </>)}
  </section>
}

export function LiveResourceLibrary() {
  const { items, loading, error, reload } = useCatalog<CatalogResource>('/catalog/resources', 'resources')
  const [query, setQuery] = useState('')
  const filtered = items.filter(item => `${item.title} ${item.author ?? ''} ${item.category} ${item.type}`.toLowerCase().includes(query.trim().toLowerCase()))
  return <section className="space-y-5">
    <header><h1 className="text-3xl font-bold text-[#18243a]">Resource Library</h1><p className="mt-1 text-slate-600">Browse published learning resources.</p></header>
    <label className="block"><span className="sr-only">Search resources</span><input className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3" placeholder="Search resources" value={query} onChange={event => setQuery(event.target.value)} /></label>
    <Status loading={loading} error={error} reload={reload} />
    {!loading && !error && (filtered.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{filtered.map(item => <article key={item.id} className={card}>
      <p className="text-sm font-semibold text-slate-500">{item.category} · {item.type}</p>
      <h2 className="mt-2 text-xl font-bold text-[#18243a]">{item.title}</h2>
      {item.author && <p className="mt-2 text-slate-600">{item.author}</p>}
      {item.year && <p className="text-sm text-slate-500">{item.year}</p>}
      {item.externalUrl && <a className={`${button} mt-4`} href={item.externalUrl} target="_blank" rel="noreferrer">Open resource</a>}
    </article>)}</div> : <p className="text-slate-600">No public resources match your search.</p>)}
  </section>
}

type CatalogAssessment = {
  id: number
  title: string
  course: string
  type: string
  instructions: string | null
  dueAt: string | null
}

export function LiveAssessmentList() {
  const { items, loading, error, reload } = useCatalog<CatalogAssessment>('/catalog/assessments', 'assessments')
  const [expanded, setExpanded] = useState<number | null>(null)
  return <section className="space-y-5">
    <header><h1 className="text-3xl font-bold text-[#18243a]">Assessments</h1><p className="mt-1 text-slate-600">View assessments for published courses.</p></header>
    <Status loading={loading} error={error} reload={reload} />
    {!loading && !error && (items.length ? <div className="grid gap-3">{items.map(item => <article className={card} key={item.id}>
      <p className="text-sm font-semibold text-slate-500">{item.course} · {item.type}</p>
      <h2 className="mt-2 text-xl font-bold text-[#18243a]">{item.title}</h2>
      <p className="mt-2 text-sm text-slate-600">{item.dueAt ? `Due ${new Date(item.dueAt).toLocaleString()}` : 'No due date set'}</p>
      {item.instructions && <><button className={`${button} mt-4`} aria-expanded={expanded === item.id} onClick={() => setExpanded(expanded === item.id ? null : item.id)}>{expanded === item.id ? 'Hide instructions' : 'View instructions'}</button>
        {expanded === item.id && <p className="mt-3 whitespace-pre-wrap text-slate-700">{item.instructions}</p>}</>}
    </article>)}</div> : <p className="text-slate-600">No assessments are available for published courses.</p>)}
  </section>
}
