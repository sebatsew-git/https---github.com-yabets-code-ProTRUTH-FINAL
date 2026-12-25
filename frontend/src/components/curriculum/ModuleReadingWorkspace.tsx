import { useState } from 'react'
import ModuleContentEditor from './ModuleContentEditor'
import type { ReadingPart } from './ModuleContentEditor'

type Module = { id: string; title: string; lessons: unknown[]; readingParts?: ReadingPart[] }

export default function ModuleReadingWorkspace({ modules, onChange }: { modules: Module[]; onChange: (modules: Module[]) => void }) {
  const [selected, setSelected] = useState('')
  const module = modules.find(item => item.id === selected) ?? modules[0]
  const update = (patch: Partial<Module>) => onChange(modules.map(item => item.id === module?.id ? { ...item, ...patch } : item))
  const move = (offset: number) => {
    const index = modules.findIndex(item => item.id === module?.id)
    const next = [...modules]
    if (index < 0 || index + offset < 0 || index + offset >= next.length) return
    next.splice(index + offset, 0, next.splice(index, 1)[0])
    onChange(next)
  }
  const add = () => {
    const item: Module = { id: crypto.randomUUID(), title: `Module ${modules.length + 1}`, lessons: [], readingParts: [] }
    onChange([...modules, item]); setSelected(item.id)
  }
  return <div className="reading-studio">
    <div className="reading-heading"><div><h2>Module content</h2><p>Select a module to manage its reading parts. Changes currently remain in this workspace session.</p></div>
      <button onClick={add}>＋ Add module</button></div>
    <div className="reading-actions"><label>Module <select value={module?.id ?? ''} onChange={e => setSelected(e.target.value)}>
      {modules.map((item, i) => <option key={item.id} value={item.id}>{i + 1}. {item.title}</option>)}</select></label>
      {module && <><label>Title <input value={module.title} onChange={e => update({ title: e.target.value })} /></label>
        <button disabled={modules[0]?.id === module.id} onClick={() => move(-1)}>Move up</button>
        <button disabled={modules[modules.length - 1]?.id === module.id} onClick={() => move(1)}>Move down</button>
        <button onClick={() => { if (window.confirm('Remove this module and its local edits?')) onChange(modules.filter(item => item.id !== module.id)) }}>Remove module</button></>}
    </div>
    {module ? <ModuleContentEditor key={module.id} parts={module.readingParts ?? []} onChange={readingParts => update({ readingParts })} />
      : <p>Add a module to start editing reading content.</p>}
  </div>
}
