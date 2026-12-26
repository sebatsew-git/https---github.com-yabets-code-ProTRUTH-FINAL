import { useState } from 'react'
import { readingExtensions } from './ModuleContentEditor'
import type { ReadingPart } from './ModuleContentEditor'
import StudentReadingPreview from './StudentReadingPreview'

type Course = { id: string; title: string; modules: { id: string; title: string; readingParts?: ReadingPart[] }[] }

export default function CourseReadingPreview({ courses, courseId, onCourseChange }: {
  courses: Course[]; courseId: string; onCourseChange: (id: string) => void
}) {
  const [moduleId, setModuleId] = useState('')
  const [simulating, setSimulating] = useState(false)
  const course = courses.find(item => item.id === courseId) ?? courses[0]
  const module = course?.modules.find(item => item.id === moduleId) ?? course?.modules[0]
  if (!course) return <section className="reading-studio">Create a course to preview its reading content.</section>
  if (simulating && module?.readingParts?.length) return <StudentReadingPreview parts={module.readingParts}
    extensions={readingExtensions} close={() => setSimulating(false)} courseTitle={course.title} moduleTitle={module.title} />
  return <section className="reading-studio">
    <div className="reading-heading"><div><h2>Student page preview</h2><p>Choose a course and module to simulate the reading sequence.</p></div></div>
    <div className="reading-actions"><label>Course <select value={course.id} onChange={e => { onCourseChange(e.target.value); setModuleId(''); setSimulating(false) }}>
      {courses.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
      <label>Module <select value={module?.id ?? ''} onChange={e => setModuleId(e.target.value)}>
        {course.modules.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
      <button disabled={!module?.readingParts?.length} onClick={() => setSimulating(true)}>Start reading preview</button></div>
    {!module?.readingParts?.length && <p>Add reading parts in the course builder to preview this module.</p>}
  </section>
}
