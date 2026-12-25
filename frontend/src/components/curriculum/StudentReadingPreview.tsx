import { useEffect, useMemo, useRef, useState } from 'react'
import { generateHTML } from '@tiptap/core'
import DOMPurify from 'dompurify'
import type { Extensions } from '@tiptap/core'
import type { ReadingPart } from './ModuleContentEditor'

export default function StudentReadingPreview({ parts, extensions, close }: { parts: ReadingPart[]; extensions: Extensions; close: () => void }) {
  const [index, setIndex] = useState(0)
  const [coverage, setCoverage] = useState<Record<string, number[]>>({})
  const [completed, setCompleted] = useState<string[]>([])
  const [visible, setVisible] = useState<number[]>([])
  const seconds = useRef<Record<string, number>>({})
  const root = useRef<HTMLDivElement>(null)
  const part = parts[index]
  const blocks = useMemo(() => (part?.content.content ?? []).map(node => {
    const html = generateHTML({ type: 'doc', content: [node] }, extensions)
    return DOMPurify.sanitize(html)
  }), [part, extensions])
  const progress = blocks.length ? Math.round((coverage[part?.id] ?? []).length / blocks.length * 100) : 0

  useEffect(() => {
    setVisible([])
    const elements = root.current?.querySelectorAll('[data-reading-block]')
    if (!elements || !part) return
    const observer = new IntersectionObserver(entries => {
      setVisible(old => {
        const next = new Set(old)
        entries.forEach(entry => {
          const block = Number((entry.target as HTMLElement).dataset.readingBlock)
          if (entry.isIntersecting && entry.intersectionRatio >= 0.35) next.add(block)
          else next.delete(block)
        })
        return [...next]
      })
    }, { threshold: [0, 0.35, 1] })
    elements.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [part?.id, blocks, part])

  useEffect(() => {
    if (!part || !visible.length) return
    const timer = window.setInterval(() => {
      if (document.hidden || !document.hasFocus()) return
      const newlyRead: number[] = []
      for (const block of visible) {
        const key = `${part.id}:${block}`
        seconds.current[key] = (seconds.current[key] ?? 0) + 1
        if (seconds.current[key] >= 3) newlyRead.push(block)
      }
      if (newlyRead.length) setCoverage(old => ({ ...old, [part.id]: [...new Set([...(old[part.id] ?? []), ...newlyRead])] }))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [part, visible])

  useEffect(() => {
    if (part && blocks.length && progress >= part.required) {
      setCompleted(old => old.includes(part.id) ? old : [...old, part.id])
    }
  }, [part, blocks.length, progress])

  if (!part) return <p>Add a reading part before starting a preview.</p>
  const unlocked = (i: number) => parts.slice(0, i).every(p => completed.includes(p.id))
  return <section className="reading-studio">
    <div className="reading-heading"><div><h2>Student reading simulation</h2><p>Preview progress is temporary and stays in this editor.</p></div>
      <button onClick={close}>Return to editor</button></div>
    <div className="reading-grid"><aside className="reading-parts">{parts.map((p, i) => <div key={p.id}>
      <button disabled={!unlocked(i)} className={i === index ? 'current' : ''} onClick={() => setIndex(i)}>
        {completed.includes(p.id) ? '✓' : unlocked(i) ? '•' : 'Locked'} · {p.title}</button></div>)}</aside>
      <div><h3>{part.title}</h3><p>{part.description}</p><p>{progress}% covered · {part.required}% required</p>
        <progress value={progress} max={100} aria-label="Reading progress" />
        <div className="reading-document" ref={root}>{blocks.map((html, i) => <div className="tiptap" key={i} data-reading-block={i} dangerouslySetInnerHTML={{ __html: html }} />)}</div>
        <div className="reading-actions"><button disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous</button>
          <button disabled={index === parts.length - 1 || !completed.includes(part.id)} onClick={() => setIndex(index + 1)}>Next</button></div>
        {!completed.includes(part.id) && <p>Continue reading until you have covered at least {part.required}% of this section to unlock the next part.</p>}
      </div></div>
  </section>
}
