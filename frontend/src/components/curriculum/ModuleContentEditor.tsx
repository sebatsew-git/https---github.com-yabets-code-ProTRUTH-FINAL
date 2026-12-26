import { useEffect, useState } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import type { JSONContent } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import TextAlign from '@tiptap/extension-text-align'
import { TextStyle } from '@tiptap/extension-text-style'
import Color from '@tiptap/extension-color'
import Highlight from '@tiptap/extension-highlight'
import Image from '@tiptap/extension-image'
import { Table, TableRow, TableHeader, TableCell } from '@tiptap/extension-table'
import DOMPurify from 'dompurify'
import StudentReadingPreview from './StudentReadingPreview'
import './ModuleContentEditor.css'

export type ReadingPart = {
  id: string
  title: string
  description: string
  content: JSONContent
  required: number
  mandatory: boolean
  revisit: boolean
  track: boolean
  published: boolean
  versions: JSONContent[]
}

const extensions = [StarterKit, TextAlign.configure({ types: ['heading', 'paragraph'] }),
  TextStyle, Color, Highlight.configure({ multicolor: true }), Image,
  Table.configure({ resizable: true }), TableRow, TableHeader, TableCell]
export { extensions as readingExtensions }
const emptyDoc = (): JSONContent => ({ type: 'doc', content: [{ type: 'paragraph' }] })
const newPart = (title: string): ReadingPart => ({ id: crypto.randomUUID(), title, description: '',
  content: emptyDoc(), required: 80, mandatory: true, revisit: true, track: true, published: false, versions: [] })
const nodeText = (node: JSONContent): string => (node.text ?? '') + (node.content ?? []).map(nodeText).join(' ')
const plainDoc = (text: string): JSONContent => ({ type: 'doc', content: text.split(/\n\s*\n/).map(p => ({
  type: 'paragraph', ...(p.trim() ? { content: [{ type: 'text', text: p.trim() }] } : {}),
})) })

function RichEditor({ part, update, preview }: { part: ReadingPart; update: (patch: Partial<ReadingPart>) => void; preview: boolean }) {
  const [find, setFind] = useState('')
  const [replacement, setReplacement] = useState('')
  const editor = useEditor({ extensions, content: part.content, editable: !preview,
    onUpdate: ({ editor }) => update({ content: editor.getJSON() }),
  }, [part.id])
  useEffect(() => { editor?.setEditable(!preview) }, [editor, preview])
  if (!editor) return null
  const command = (action: () => void) => (event: React.MouseEvent) => { event.preventDefault(); action() }
  const replaceAll = () => {
    if (!find) return
    const matches: { from: number; to: number }[] = []
    editor.state.doc.descendants((node, pos) => {
      if (!node.isText || !node.text) return
      let index = node.text.indexOf(find)
      while (index !== -1) { matches.push({ from: pos + index, to: pos + index + find.length }); index = node.text.indexOf(find, index + find.length) }
    })
    const transaction = editor.state.tr
    matches.reverse().forEach(({ from, to }) => transaction.insertText(replacement, from, to))
    if (matches.length) editor.view.dispatch(transaction)
  }
  return <>
    {!preview && <><div className="reading-toolbar" aria-label="Formatting tools">
      {[
        ['Bold', () => editor.chain().focus().toggleBold().run()], ['Italic', () => editor.chain().focus().toggleItalic().run()],
        ['Underline', () => editor.chain().focus().toggleUnderline().run()], ['Strike', () => editor.chain().focus().toggleStrike().run()],
        ...([1, 2, 3] as const).map(level => [`H${level}`, () => editor.chain().focus().toggleHeading({ level }).run()] as const),
        ['Paragraph', () => editor.chain().focus().setParagraph().run()], ['Quote', () => editor.chain().focus().toggleBlockquote().run()],
        ['Bullets', () => editor.chain().focus().toggleBulletList().run()], ['Numbers', () => editor.chain().focus().toggleOrderedList().run()],
        ['Code', () => editor.chain().focus().toggleCodeBlock().run()], ['Left', () => editor.chain().focus().setTextAlign('left').run()],
        ['Center', () => editor.chain().focus().setTextAlign('center').run()], ['Right', () => editor.chain().focus().setTextAlign('right').run()],
        ['Highlight', () => editor.chain().focus().toggleHighlight().run()], ['Table', () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()],
        ['Link', () => { const href = window.prompt('Link URL'); if (href) editor.chain().focus().setLink({ href }).run() }],
        ['Image', () => { const src = window.prompt('Image URL'); if (src) editor.chain().focus().setImage({ src }).run() }],
        ['Undo', () => editor.chain().focus().undo().run()], ['Redo', () => editor.chain().focus().redo().run()],
      ].map(([label, fn]) => <button key={String(label)} type="button" onMouseDown={command(fn as () => void)}>{String(label)}</button>)}
      <label>Color <input type="color" onChange={e => editor.chain().focus().setColor(e.target.value).run()} /></label>
    </div><div className="reading-find"><input placeholder="Find text" value={find} onChange={e => setFind(e.target.value)} />
      <input placeholder="Replace with" value={replacement} onChange={e => setReplacement(e.target.value)} />
      <button type="button" onClick={replaceAll}>Replace all</button></div></>}
    <EditorContent editor={editor} className="reading-document" />
    {!preview && <small className="reading-meta">{nodeText(part.content).trim().split(/\s+/).filter(Boolean).length} words · about {Math.max(1, Math.ceil(nodeText(part.content).trim().split(/\s+/).filter(Boolean).length / 200))} min read</small>}
  </>
}

export default function ModuleContentEditor({ parts, onChange }: { parts: ReadingPart[]; onChange: (parts: ReadingPart[]) => void }) {
  const [selected, setSelected] = useState('')
  const [preview, setPreview] = useState(false)
  const [simulation, setSimulation] = useState(false)
  const [revision, setRevision] = useState(0)
  const [message, setMessage] = useState('')
  const [suggestion, setSuggestion] = useState<ReadingPart[]>([])
  const [dragged, setDragged] = useState('')
  const part = parts.find(p => p.id === selected) ?? parts[0]
  const update = (patch: Partial<ReadingPart>) => onChange(parts.map(p => p.id === part?.id ? { ...p, ...patch } : p))
  const add = () => { const p = newPart(`Part ${parts.length + 1}`); onChange([...parts, p]); setSelected(p.id); setPreview(false) }
  const move = (from: string, to: string) => {
    const next = [...parts]; const a = next.findIndex(p => p.id === from); const b = next.findIndex(p => p.id === to)
    if (a < 0 || b < 0 || a === b) return
    next.splice(b, 0, next.splice(a, 1)[0]); onChange(next)
  }
  const importFile = async (file?: File) => {
    if (!file || !part) return
    setMessage('Reading document…')
    try {
      let content: JSONContent
      const ext = file.name.split('.').pop()?.toLowerCase()
      if (ext === 'txt') content = plainDoc(await file.text())
      else if (ext === 'docx') {
        const mammoth = await import('mammoth/mammoth.browser')
        const result = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() })
        const { generateJSON } = await import('@tiptap/core')
        content = generateJSON(DOMPurify.sanitize(result.value), extensions)
        setMessage(result.messages.length ? `Review import warnings: ${result.messages.map(m => m.message).join('; ')}` : 'DOCX imported. Review formatting before publishing.')
      } else if (ext === 'pdf') {
        const pdfjs = await import('pdfjs-dist')
        const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default
        const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise
        const pages: string[] = []
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i); const text = await page.getTextContent()
          pages.push(text.items.map(item => 'str' in item ? item.str + (item.hasEOL ? '\n' : ' ') : '').join(''))
        }
        content = plainDoc(pages.join('\n\n'))
        setMessage('PDF text imported. Images, tables and scanned pages may need manual reconstruction.')
      } else throw new Error('Choose a PDF, DOCX or TXT file.')
      update({ content })
      setRevision(old => old + 1)
      if (ext === 'txt') setMessage('Text imported. Review before publishing.')
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not import document.') }
  }
  const suggest = () => {
    if (!part) return
    const groups: JSONContent[][] = []
    for (const node of part.content.content ?? []) {
      if (!groups.length || node.type === 'heading') groups.push([])
      groups[groups.length - 1].push(node)
    }
    if (groups.length < 2) { setMessage('Add headings to suggest multiple parts.'); return }
    setSuggestion(groups.map((nodes, i) => ({ ...newPart(nodes[0].type === 'heading' ? nodeText(nodes[0]) : `Part ${i + 1}`), content: { type: 'doc', content: nodes } })))
  }
  if (simulation) return <StudentReadingPreview parts={parts} extensions={extensions} close={() => setSimulation(false)} />
  return <section className="reading-studio">
    <div className="reading-heading"><div><h2>Module reading editor</h2><p>Organize the selected lesson into sequential reading parts.</p></div>
      <div className="reading-actions"><button type="button" disabled={!parts.length} onClick={() => setSimulation(true)}>Simulate reading</button><button type="button" onClick={add}>＋ Add part</button></div></div>
    <div className="reading-grid"><aside className="reading-parts">{parts.map((p, i) => <div key={p.id} draggable onDragStart={() => setDragged(p.id)} onDragOver={e => e.preventDefault()} onDrop={() => move(dragged, p.id)}>
      <button className={p.id === part?.id ? 'current' : ''} onClick={() => { setSelected(p.id); setPreview(false); setSuggestion([]) }}>{i + 1}. {p.title}</button>
      <span><button disabled={i === 0} onClick={() => move(p.id, parts[i - 1].id)}>↑</button><button disabled={i === parts.length - 1} onClick={() => move(p.id, parts[i + 1].id)}>↓</button></span>
    </div>)}</aside><div className="reading-workspace">{part ? <>
      <label>Part title<input value={part.title} onChange={e => update({ title: e.target.value })} /></label>
      <label>Description<input value={part.description} onChange={e => update({ description: e.target.value })} /></label>
      <div className="reading-actions"><button onClick={() => setPreview(!preview)}>{preview ? 'Edit content' : 'Student preview'}</button>
        <button onClick={() => { const copy = { ...part, id: crypto.randomUUID(), title: part.title + ' (copy)' }; onChange([...parts, copy]); setSelected(copy.id) }}>Duplicate</button>
        <button onClick={() => { if (window.confirm('Delete this reading part?')) onChange(parts.filter(p => p.id !== part.id)) }}>Delete</button></div>
      {!preview && <><label className="reading-upload" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); void importFile(e.dataTransfer.files[0]) }}>
        Drop a PDF, DOCX or TXT file here or browse<input type="file" accept=".pdf,.docx,.txt" onChange={e => { void importFile(e.target.files?.[0]); e.target.value = '' }} /></label>
        <div className="reading-actions"><button onClick={suggest}>Suggest parts from headings</button>
          <button onClick={() => { update({ versions: [...part.versions, part.content] }); setMessage('Version saved in this draft.') }}>Save version</button>
          {!!part.versions.length && <button onClick={() => { update({ content: part.versions[part.versions.length - 1] }); setRevision(old => old + 1); setMessage('Version restored.') }}>Restore last version</button>}</div></>}
      {suggestion.length > 0 && <div className="reading-suggestions"><p>Review suggested parts</p>{suggestion.map((p, i) => <label key={p.id}><input value={p.title} onChange={e => setSuggestion(old => old.map((x, j) => i === j ? { ...x, title: e.target.value } : x))} /></label>)}
        <button onClick={() => { onChange(parts.flatMap(p => p.id === part.id ? suggestion : [p])); setSelected(suggestion[0].id); setSuggestion([]) }}>Replace part with suggestions</button>
        <button onClick={() => setSuggestion([])}>Cancel</button></div>}
      <RichEditor key={`${part.id}:${preview}:${revision}`} part={part} update={update} preview={preview} />
      {!preview && <div className="reading-settings"><label>Required reading %<input type="number" min="0" max="100" value={part.required} onChange={e => update({ required: Math.max(0, Math.min(100, Number(e.target.value))) })} /></label>
        {([['mandatory','Mandatory'], ['revisit','Allow revisiting'], ['track','Track progress'], ['published','Published']] as const).map(([key, label]) => <label key={key}><input type="checkbox" checked={part[key]} onChange={e => update({ [key]: e.target.checked })} />{label}</label>)}</div>}
    </> : <p>Add a reading part to begin editing.</p>}
    {message && <p role="status">{message}</p>}</div></div>
  </section>
}
