import { useEffect, useMemo, useRef, useState } from 'react'
import { generateHTML } from '@tiptap/core'
import DOMPurify from 'dompurify'
import type { Extensions } from '@tiptap/core'
import type { ReadingPart } from './ModuleContentEditor'

export default function StudentReadingPreview({ parts, extensions, close, courseTitle, moduleTitle }: {
  parts: ReadingPart[]; extensions: Extensions; close: () => void; courseTitle?: string; moduleTitle?: string
}) {
  const [index, setIndex] = useState(0)
  const [coverage, setCoverage] = useState<Record<string, number[]>>({})
  const [completed, setCompleted] = useState<string[]>([])
  const seconds = useRef<Record<string, number>>({})
  const root = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const part = parts[index]
  const blocks = useMemo(() => (part?.content.content ?? []).map(node => {
    try {
      return DOMPurify.sanitize(generateHTML({ type: 'doc', content: [node] }, extensions))
    } catch {
      return ''
    }
  }).filter(Boolean), [part, extensions])
  const progress = blocks.length ? Math.round((coverage[part?.id] ?? []).length / blocks.length * 100) : 0

  useEffect(() => {
    if (!part || !blocks.length) return
    const timer = window.setInterval(() => {
      if (document.hidden || !document.hasFocus() || !root.current) return
      const newlyRead: number[] = []
      root.current.querySelectorAll<HTMLElement>('[data-reading-block]').forEach(element => {
        const rect = element.getBoundingClientRect()
        const visibleHeight = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0))
        // Tall blocks can exceed the viewport, so measure against the smaller height.
        if (visibleHeight < Math.min(rect.height, window.innerHeight) * 0.35 || rect.height === 0) return
        const block = Number(element.dataset.readingBlock)
        const key = `${part.id}:${block}`
        seconds.current[key] = (seconds.current[key] ?? 0) + 1
        if (seconds.current[key] === 3) newlyRead.push(block)
      })
      if (newlyRead.length) setCoverage(old => ({ ...old, [part.id]: [...new Set([...(old[part.id] ?? []), ...newlyRead])] }))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [part, blocks.length])

  useEffect(() => {
    if (part && blocks.length && progress >= part.required) {
      setCompleted(old => old.includes(part.id) ? old : [...old, part.id])
    }
  }, [part, blocks.length, progress])

  const navigate = (next: number) => {
    setIndex(next)
    heading.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
    heading.current?.focus({ preventScroll: true })
  }
  if (!part) return <div className="reading-studio"><p>Add a reading part before starting a preview.</p><button onClick={close}>Return to editor</button></div>
  const unlocked = (i: number) => parts.slice(0, i).every(p => completed.includes(p.id))
  return <section className="reading-studio">
    <div className="reading-heading"><div><h2>Student reading simulation</h2><p>Preview progress is temporary and stays in this editor.</p></div>
      <button onClick={close}>Return to editor</button></div>
    <div className="reading-grid"><aside className="reading-parts">{parts.map((p, i) => <div key={p.id}>
      <button disabled={!unlocked(i)} className={i === index ? 'current' : ''} onClick={() => navigate(i)}>
        {completed.includes(p.id) ? '✓' : unlocked(i) ? '•' : 'Locked'} · {p.title}</button></div>)}</aside>
      <div>{(courseTitle || moduleTitle) && <p>{[courseTitle, moduleTitle].filter(Boolean).join(' / ')}</p>}
        <h3 ref={heading} tabIndex={-1}>{part.title}</h3><p>{part.description}</p><p>{progress}% covered · {part.required}% required</p>
        <progress value={progress} max={100} aria-label="Reading progress" />
        <div className="reading-document" ref={root}>{blocks.map((html, i) => <div className="tiptap" key={i} data-reading-block={i} dangerouslySetInnerHTML={{ __html: html }} />)}</div>
        {!blocks.length && <p>No preview content is available for this part.</p>}
        <div className="reading-actions"><button disabled={index === 0} onClick={() => navigate(index - 1)}>Previous</button>
          <button disabled={index === parts.length - 1 || !completed.includes(part.id)} onClick={() => navigate(index + 1)}>Next</button></div>
        {!completed.includes(part.id) && <p>Continue reading until you have covered at least {part.required}% of this section to unlock the next part.</p>}
      </div></div>
  </section>
}
