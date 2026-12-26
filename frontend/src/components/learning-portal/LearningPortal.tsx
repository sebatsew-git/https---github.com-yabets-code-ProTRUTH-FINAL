'use client'

import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../api/client'
import StudyAssistant from './StudyAssistant.tsx'
import FileUploadCenter from '../FileUploadCenter.tsx'
import RoleManagement from '../RoleManagement.tsx'
import CurriculumStudio from '../curriculum/CurriculumStudio.tsx'
import { LiveAssessmentList, LiveCourseCatalog, LiveResourceLibrary } from './LiveCatalog'
import WorkspaceStructure from './WorkspaceStructure'
import PageSections from './PageSections'
import { workspaceLocations } from './portalStructureData'

const paths = {
  logo: 'M4 5c4-1 6 0 8 2 2-2 4-3 8-2v13c-4-1-6 0-8 2-2-2-4-3-8-2ZM12 7v13M7 9l2 1m-2 3 2 1m6-4 2-1m-2 5 2-1',
  home: 'M3 10l9-7 9 7v10H3zM9 20v-6h6v6', book: 'M3 4h5a4 4 0 0 1 4 4v13a4 4 0 0 0-4-4H3zM21 4h-5a4 4 0 0 0-4 4m0 13a4 4 0 0 1 4-4h5V4',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z', chat: 'M21 11a8 8 0 0 1-8 8H5l-3 2 2-6a8 8 0 0 1 9-12 8 8 0 0 1 8 8zM8 11h.01m4 0h.01m4 0h.01',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3h.01',
  clipboard: 'M9 5H5v16h14V5h-4M9 3h6v5H9zM8 12h8m-8 4h8', folder: 'M3 7V4h6l3 3h9v13H3z', calendar: 'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18',
  bell: 'M18 8a6 6 0 1 0-12 0c0 8-3 8-3 10h18c0-2-3-2-3-10M10 21h4', chevron: 'm9 18 6-6-6-6', down: 'm6 9 6 6 6-6', arrow: 'M4 12h15m-6-6 6 6-6 6',
  chart: 'M3 20h18M6 16v-5m6 5V4m6 12V8', check: 'm5 12 4 4L19 6', clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM12 6v6l4 2',
  award: 'M19 9a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM8 15l-2 7 6-3 6 3-2-7', search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM15 15l6 6',
  menu: 'M3 6h18M3 12h18M3 18h18', close: 'm6 6 12 12M18 6 6 18', plus: 'M12 5v14M5 12h14', user: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21v-2a8 6 0 0 1 16 0v2', shield: 'M12 2 3 6v5c0 5 4 9 9 11 5-2 9-6 9-11V6z',
  spark: 'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z', file: 'M5 3h9l5 5v13H5zM14 3v6h5m-11 4h8m-8 4h8',
}
type Glyph = keyof typeof paths
function Icon({ name, size = 20 }: { name: Glyph; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={paths[name]} /></svg>
}

const courses = [
  { id: 'foundations', title: 'Foundations of Apologetics', category: 'APOLOGETICS', level: 'Beginner', total: 8, instructor: 'Daniel Mensah', theme: 'gold', summary: 'Build a thoughtful, gracious approach to explaining and defending the Christian faith.', lessons: ['Why apologetics matters', 'Listening before answering', 'Faith and reason', 'The place of evidence', 'Reasoning with clarity', 'Responding to objections', 'Apologetics in practice', 'Reflecting on your approach'] },
  { id: 'theology', title: 'Introduction to Christian Theology', category: 'THEOLOGY', level: 'Beginner', total: 10, instructor: 'Grace Okafor', theme: 'blue', summary: 'Explore the central beliefs of the Christian tradition and how they connect to life and ministry.', lessons: ['What is theology?', 'Sources of Christian belief', 'Scripture and authority', 'The doctrine of God', 'Creation', 'The person of Christ', 'The Holy Spirit', 'The church', 'Christian hope', 'Putting theology into practice'] },
  { id: 'scripture', title: 'Reading Scripture Well', category: 'BIBLICAL STUDIES', level: 'Intermediate', total: 6, instructor: 'Miriam Cole', theme: 'green', summary: 'Learn to interpret biblical texts with attention to genre, context, and the wider story of Scripture.', lessons: ['Reading in context', 'Literary genres', 'Historical setting', 'Tracing a theme', 'From interpretation to application', 'Interpretation workshop'] },
  { id: 'dialogue', title: 'Faith in Public Dialogue', category: 'APOLOGETICS', level: 'Intermediate', total: 5, instructor: 'Daniel Mensah', theme: 'blue', summary: 'Practise discussing matters of faith in a diverse public square with humility and clarity.', lessons: ['Dialogue and debate', 'Finding shared ground', 'Asking better questions', 'Disagreeing well', 'Public dialogue workshop'] },
]
type Course = typeof courses[number]
type LearnerAccess = {
  user: { id: number; name: string; email: string; mustChangePassword: boolean }
  roles: string[]
  permissions: string[]
}
type NavigationItem = { title: string; icon: Glyph; permission: string; alternatives?: string[] }
const nav: NavigationItem[] = [
  { title: 'Dashboard', icon: 'home', permission: 'progress:read' },
  { title: 'My Learning', icon: 'book', permission: 'progress:read' },
  { title: 'Course Catalogue', icon: 'grid', permission: 'course:read' },
  { title: 'Question Bank', icon: 'help', permission: 'question:read' },
  { title: 'Assessments', icon: 'clipboard', permission: 'assessment:read' },
  { title: 'Resource Library', icon: 'folder', permission: 'resource:read' },
  { title: 'Calendar', icon: 'calendar', permission: 'event:read', alternatives: ['event:create', 'event:update'] },
]
const staffNav: NavigationItem[] = [
  { title: 'Training Dashboard', icon: 'chart', permission: 'report:read' },
  { title: 'Curriculum Management', icon: 'book', permission: 'curriculum:read' },
  { title: 'Course Management', icon: 'grid', permission: 'course:update' },
  { title: 'Member Management', icon: 'user', permission: 'user:read' },
  { title: 'Assessment Management', icon: 'clipboard', permission: 'assessment:grade' },
  { title: 'Training Evaluation', icon: 'award', permission: 'report:read' },
  { title: 'Team Meetings', icon: 'calendar', permission: 'meeting:read', alternatives: ['meeting:create'] },
  { title: 'Reports and Analytics', icon: 'chart', permission: 'report:read' },
]
const adminNav: NavigationItem[] = [
  { title: 'User and Roles', icon: 'shield', permission: 'role:manage' },
  { title: 'Settings', icon: 'grid', permission: 'settings:manage' },
]
const filesNav: NavigationItem[] = [
  { title: 'Files & Uploads', icon: 'folder', permission: 'assessment:submit', alternatives: ['resource:upload', 'resource:read', 'assessment:grade'] },
]
const pagePermissions: Record<string, string> = {
  Dashboard: 'progress:read',
  'My Learning': 'progress:read',
  'Course Details': 'course:read',
}
const elevatedPagePermissions: Record<string, string[]> = {
  'Course Management': ['course:create', 'course:update'],
}
const assessmentSeed = [
  { id: 'reason', title: 'Faith and Reason Quiz', course: courses[0].title, type: 'Quiz', days: 2, prompt: 'Which response best opens a thoughtful conversation with someone who disagrees?' },
  { id: 'reflection', title: 'Theology Reflection Essay', course: courses[1].title, type: 'Assignment', days: 6, prompt: 'In your own words, explain why the study of theology matters for everyday Christian life.' },
]
const discussionSeed = [
  { title: 'How do we share our faith without sounding defensive?', body: 'What has helped you have honest conversations about faith when there is disagreement?', author: 'Grace Okafor', replies: ['Listening carefully has helped me understand the actual question first.'] },
  { title: 'What does context change about how we read a passage?', body: 'Share an example where learning the background of a passage changed your understanding.', author: 'Miriam Cole', replies: [] as string[] },
]
const questionSeed = [{ title: 'How should Christians respond to the problem of suffering?', status: 'Under review' }, { title: 'What is the relationship between faith and evidence?', status: 'Answered' }, { title: 'How do we evaluate conflicting interpretations?', status: 'Research required' }]
const resources = [
  { title: 'A Framework for Thoughtful Dialogue', author: 'Daniel Mensah', type: 'Study guide', body: 'Start by asking what the other person means. Restate their perspective fairly before offering a response, and distinguish what you know from what you are still exploring.' },
  { title: 'Key Terms in Christian Theology', author: 'Grace Okafor', type: 'Reference', body: 'Doctrine is an agreed teaching. Creeds are concise statements of belief. Theology is the disciplined study of God and the beliefs and practices that follow.' },
  { title: 'Reading Scripture in Context', author: 'Miriam Cole', type: 'Worksheet', body: 'Before interpreting a passage, identify its genre, audience and setting. Compare what precedes and follows it, then write a short summary in your own words.' },
]
const dateText = (date: Date, options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }) => new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(date)
const panel = 'rounded-2xl border border-[#e5e7ec] bg-white shadow-[0_2px_4px_#18284705]'
const muted = 'text-[#536077]'
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#172944] px-4 py-2 text-sm font-semibold text-white hover:bg-[#294567]'
const lightButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#dce1e9] bg-white px-4 py-2 text-sm font-semibold text-[#182b47] hover:bg-[#f2f5fa]'
const field = 'min-h-11 w-full rounded-lg border border-[#cbd2de] bg-white px-3 py-2 text-sm text-[#16243b]'
const link = 'inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-[#263e62] hover:underline'

function Artwork({ theme, hero = false }: { theme: string; hero?: boolean }) {
  const ink = theme === 'blue' ? '#8daacb' : theme === 'green' ? '#aec5a3' : '#dbba77'
  return <svg aria-hidden="true" viewBox={hero ? '0 0 440 240' : '0 20 440 175'} preserveAspectRatio="xMidYMid slice" className="h-full w-full" fill="none" stroke={ink}>
    <g opacity=".32" strokeWidth=".65">{[38, 68, 98, 128, 158, 188, 218].map(y => <path key={y} d={`M0 ${y}h440`} />)}{[30, 65, 100, 135, 170, 205, 240, 275, 310, 345, 380, 415].map(x => <path key={x} d={`M${x} 0v240`} />)}<circle cx="287" cy="118" r="106" /><circle cx="287" cy="118" r="94" strokeDasharray="2 5" /><circle cx="287" cy="118" r="78" /><path d="m287 12 106 106-106 106-106-106Z M157 118h260m-130-118v240" /></g>
    <g strokeWidth="1.2" opacity=".83">
      {theme === 'blue' ? <><path d="M218 147h138m-131 8h124m-116-15V99m24 41V99m60 41V99m24 41V99m-115-4h122m-120-5 59-31 59 31Zm45 50v-25a14 14 0 0 1 28 0v25m-60-41v41m12-41v41m72-41v41m12-41v41" /><circle cx="287" cy="78" r="4" /></> : <><path d="M287 103c-20-15-48-17-76-9l-9 64c31-8 60-5 85 8 25-13 54-16 85-8l-9-64c-28-8-56-6-76 9zm0 0v63M211 94l-14 5-11 68c37-10 72-8 101 6 29-14 64-16 101-6l-11-68-14-5M199 119l-6 44m182-44 6 44" />{[0, 1, 2, 3].map(i => <path key={i} opacity=".64" d={`M${220-i} ${108+i*10}q32-7 57 7m20 0q25-14 ${57+i} -7`} />)}<path d="M287 46v37m-17-19h34m-25-8 16 16m0-16-16 16" /></>}
      <path d="M143 72v17m-8-8h16m232-28v20m-10-10h20m-240 76v12m-6-6h12m255-31v12m-6-6h12M223 44l3-5 3 5-3 5zm94 151 3-5 3 5-3 5z" />
    </g>
  </svg>
}
function Progress({ value }: { value: number }) {
  return <div role="progressbar" aria-label="Course completion" aria-valuenow={value} className="h-1.5 overflow-hidden rounded-full bg-[#e8edf4]"><div className="h-full rounded-full bg-[#3c638f] motion-safe:transition-all" style={{ width: `${value}%` }} /></div>
}
function Pill({ children }: { children: ReactNode }) { return <span className="rounded-md bg-[#edf2f8] px-2.5 py-1 text-xs font-bold tracking-wide text-[#294765]">{children}</span> }
function Dialog({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return <dialog ref={ref} onCancel={close} aria-label={title} className="m-auto max-h-[90dvh] w-[min(92vw,560px)] overflow-auto rounded-2xl border border-[#dce1e9] bg-white p-6 text-[#17253c] shadow-xl backdrop:bg-[#0a1729]/65">
    <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-xl font-bold">{title}</h2><button aria-label="Close dialog" onClick={close} className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-[#edf2f8]"><Icon name="close" /></button></div>{children}
  </dialog>
}

export default function LearningPortal({ initialTime, access }: { initialTime: number; access: LearnerAccess }) {
  const navigate = useNavigate()
  const hasPermission = (permission: string) => access.permissions.includes(permission)
  const canAccessItem = (item: NavigationItem) =>
    hasPermission(item.permission) || Boolean(item.alternatives?.some(hasPermission))
  const canVisitPage = (title: string) => {
    const alternatives = elevatedPagePermissions[title]
    if (alternatives) return alternatives.some(hasPermission)
    const required = pagePermissions[title]
    if (required) return hasPermission(required)
    if (title === 'My Profile' || title === 'Notifications' || title === 'Change password') return true
    const item = [...nav, ...staffNav, ...adminNav, ...filesNav].find(({ title: itemTitle }) => itemTitle === title)
    return Boolean(item && canAccessItem(item))
  }
  const availablePages = [...nav, ...staffNav, ...adminNav, ...filesNav].filter(canAccessItem)
  const initialPage = canVisitPage('Dashboard')
    ? 'Dashboard'
    : canVisitPage('Training Dashboard')
      ? 'Training Dashboard'
      : canVisitPage('User and Roles')
        ? 'User and Roles'
        : availablePages[0]?.title ?? 'Notifications'
  const roleLabel = access.roles
    .map((role) => role.split('_').map((word) => word[0] + word.slice(1).toLowerCase()).join(' '))
    .join(', ')
  const [today, setToday] = useState(initialTime)
  useEffect(() => { setToday(Date.now()) }, [])
  const atDay = (days: number) => { const date = new Date(today); date.setUTCDate(date.getUTCDate() + days); return date }
  const [page, setPage] = useState(initialPage)
  const [workspace, setWorkspace] = useState<string | null>(null)
  const [mobile, setMobile] = useState(false)
  const [name, setName] = useState(access.user.name)
  const [email, setEmail] = useState(access.user.email)
  const [completed, setCompleted] = useState<Record<string, number[]>>({ foundations: [0, 1, 2, 3, 4], theology: [0, 1, 2, 3], scripture: [0, 1, 2, 3, 4, 5] })
  const [catalogue, setCatalogue] = useState(courses)
  const [courseId, setCourseId] = useState('foundations')
  const [lesson, setLesson] = useState(0)
  const [courseModule, setCourseModule] = useState(0)
  const [courseTab, setCourseTab] = useState('Overview')
  const [courseSlide, setCourseSlide] = useState(0)
  const [courseAnswers, setCourseAnswers] = useState<Record<number, number>>({})
  const [courseQuizSubmitted, setCourseQuizSubmitted] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [discussions, setDiscussions] = useState(discussionSeed)
  const [questions, setQuestions] = useState(questionSeed)
  const [submissions, setSubmissions] = useState<Record<string, string>>({})
  const [read, setRead] = useState<number[]>([])
  const [notice, notify] = useState('')
  const [modal, setModal] = useState<{ kind: string; index?: number } | null>(null)
  const [customEvents, setCustomEvents] = useState<{ title: string; date: Date; type: string }[]>([])
  const events = [{ title: 'Live Study: Responding with Grace', date: atDay(4), type: 'Live session' }, ...customEvents]
  const [staffNotes, setStaffNotes] = useState<Record<string, string[]>>({})
  const [workspaceSettings, setWorkspaceSettings] = useState({
    courseNotifications: true,
    weeklyReports: true,
    maintenanceAlerts: true,
    publicRegistration: true,
    twoFactor: false,
  })
  const close = () => setModal(null)
  const go = (next: string) => {
    if (!canVisitPage(next)) {
      notify('Your assigned role does not allow access to that area.')
      return
    }
    setPage(next)
    setWorkspace(null)
    setSearch('')
    setFilter('All')
    setMobile(false)
    window.scrollTo(0, 0)
  }
  const logout = async () => {
    try {
      await api('/auth/learner/logout', { method: 'POST' })
      navigate('/', { replace: true })
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Could not sign out.')
    }
  }
  const course = catalogue.find(item => item.id === courseId) ?? catalogue[0]
  const enrolled = catalogue.filter(item => item.id in completed)
  const count = (item: Course) => completed[item.id]?.length ?? 0
  const percent = (item: Course) => Math.round(count(item) / item.total * 100)
  const finished = enrolled.filter(item => percent(item) === 100).length
  const overall = enrolled.length ? Math.round(enrolled.reduce((sum, item) => sum + percent(item), 0) / enrolled.length) : 0
  const pending = assessmentSeed.filter(item => !(item.id in submissions))
  const nextCourse = enrolled.find(item => percent(item) < 100) ?? enrolled[0]
  const initials = name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
  const notices = [
    'Welcome to the Pro TRUTH learning portal.',
    ...(hasPermission('assessment:read') ? [`Reminder: ${assessmentSeed[0].title} is due ${dateText(atDay(2))}.`] : []),
  ]
  useEffect(() => { if (!notice) return; const timeout = window.setTimeout(() => notify(''), 4000); return () => window.clearTimeout(timeout) }, [notice])
  function openCourse(item: Course) {
    setCourseId(item.id)
    const next = hasPermission('progress:read') ? item.lessons.findIndex((_, i) => !completed[item.id]?.includes(i)) : 0
    setLesson(Math.max(0, next))
    setCourseModule(0)
    setCourseTab('Overview')
    setCourseSlide(0)
    setCourseAnswers({})
    setCourseQuizSubmitted(false)
    go('Course Details')
  }
  function submit(event: FormEvent<HTMLFormElement>, action: (data: FormData) => void) { event.preventDefault(); action(new FormData(event.currentTarget)); close() }
  function courseCard(item: Course) {
    const inLearning = hasPermission('progress:read') && item.id in completed
    return <article key={item.id} className={`${panel} min-w-0 overflow-hidden`}>
      <div className={`relative h-28 overflow-hidden ${item.theme === 'gold' ? 'bg-[#24314a]' : item.theme === 'green' ? 'bg-[#293e37]' : 'bg-[#1f3a58]'}`}>
        <div className="absolute inset-0 opacity-[.85]"><Artwork theme={item.theme} /></div>
        <span className="absolute top-3 left-3 rounded-md bg-[#101d30] px-2.5 py-1 text-xs font-bold tracking-[.08em] text-[#f3dcaa]">{item.category}</span>
      </div>
      <div className="p-4">
        <h3 className="min-h-12 text-[17px] leading-6 font-bold">{item.title}</h3>
        <div className={`mt-1 flex flex-wrap items-center justify-between gap-1 text-sm ${muted}`}><span>{inLearning ? `${count(item)} of ${item.total} lessons` : `${item.level} · ${item.total} lessons`}</span>{inLearning && <strong className="text-[#294765]">{percent(item)}%</strong>}</div>
        {inLearning && <div className="mt-2"><Progress value={percent(item)} /></div>}
        <button onClick={() => openCourse(item)} className={`${link} mt-2`}>{!inLearning ? 'Explore course' : percent(item) === 100 ? 'Review course' : 'Resume course'} <Icon name="arrow" size={16} /></button>
      </div>
    </article>
  }
  function heading(title: string, description: string, action?: ReactNode) {
    return <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-3xl font-bold tracking-[-.035em]">{title}</h1><p className={`mt-1 text-sm ${muted}`}>{description}</p></div>{action}</div>
  }
  function section(title: string, subtitle: string, action?: ReactNode) {
    return <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4"><div><h2 className="text-xl font-bold tracking-[-.02em]">{title}</h2><p className={`mt-0.5 text-sm ${muted}`}>{subtitle}</p></div>{action}</div>
  }
  function searchBox(label: string) {
    return <label className="relative block w-full max-w-sm"><span className="sr-only">{label}</span><span className={`absolute top-3 left-3 ${muted}`}><Icon name="search" size={18} /></span><input value={search} onChange={event => setSearch(event.target.value)} placeholder={label} className={`${field} pl-10`} /></label>
  }
  const matches = (...values: string[]) => values.join(' ').toLowerCase().includes(search.trim().toLowerCase())
  const empty = (message: string) => <div className={`${panel} p-6 text-sm ${muted}`}>{message}</div>
  const row = (title: string, detail: string, action: ReactNode, icon: Glyph = 'file') => <div key={title} className="flex flex-wrap items-center gap-3 border-b border-[#e8ebf0] px-4 py-3 last:border-b-0"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#eef2f8] text-[#365579]"><Icon name={icon} size={18} /></span><div className="min-w-0 flex-1 basis-32"><h3 className="font-bold break-words">{title}</h3><p className={`text-sm ${muted}`}>{detail}</p></div>{action}</div>
  function dashboard() {
    const stats: { label: string; value: string | number; detail: string; icon: Glyph; color: string; target: string }[] = [
      { label: 'Enrolled Courses', value: enrolled.length, detail: `${enrolled.length - finished} in progress`, icon: 'book', color: 'bg-[#edf3fa] text-[#30547c]', target: 'My Learning' },
      { label: 'Overall Progress', value: `${overall}%`, detail: 'Across enrolled courses', icon: 'chart', color: 'bg-[#eaf4f1] text-[#236255]', target: 'My Learning' },
      { label: 'Pending Assessments', value: pending.length, detail: pending.length ? `Next due ${dateText(atDay(pending[0].days))}` : 'All caught up', icon: 'clipboard', color: 'bg-[#fbf2e2] text-[#785418]', target: 'Assessments' },
      { label: 'Completed Courses', value: finished, detail: 'Courses finished', icon: 'award', color: 'bg-[#f1edf8] text-[#5e4781]', target: 'My Learning' },
    ]
    return <>
      <div className="relative isolate mb-5 overflow-hidden rounded-2xl bg-[#14253f] px-6 py-7 text-white sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[54%] sm:block"><Artwork hero theme="gold" /><div className="absolute inset-0 bg-linear-to-r from-[#14253f] via-transparent to-transparent" /></div>
        <div className="max-w-[510px]">
          <p className="mb-2 flex items-center gap-2 text-xs font-bold tracking-[.18em] text-[#edcd8d]"><span className="h-px w-5 bg-[#edcd8d]" /> AUTHORIZED WORKSPACE</p>
          <h1 className="font-display text-[clamp(2rem,4vw,3rem)] leading-[1.13] tracking-[-.035em]">Welcome back, {name.split(' ')[0]}.</h1>
          <p className="mt-2.5 max-w-[390px] text-sm leading-6 text-[#e0e7f0] sm:text-[15px]">Deepen your understanding. Strengthen your faith.<br className="hidden sm:block" /> Continue your journey in apologetics and theology.</p>
          <button onClick={() => nextCourse ? openCourse(nextCourse) : go('Course Catalogue')} className="mt-5 inline-flex min-h-11 items-center gap-2.5 rounded-lg bg-[#ecc780] px-4 text-sm font-bold text-[#18243a] hover:bg-[#f6daa0]">{nextCourse ? 'Continue Learning' : 'Browse Courses'} <Icon name="arrow" size={18} /></button>
        </div>
      </div>
      <div className="mb-6 grid grid-cols-1 gap-3 min-[440px]:grid-cols-2 xl:grid-cols-4">
        {stats.filter(stat => canVisitPage(stat.target)).map(stat => <button key={stat.label} onClick={() => { go(stat.target); if (stat.label === 'Completed Courses') setFilter('Completed') }} className={`${panel} flex min-h-[114px] items-start gap-3 p-4 text-left hover:border-[#9eacc0]`}><span className={`grid size-10 shrink-0 place-items-center rounded-lg ${stat.color}`}><Icon name={stat.icon} size={19} /></span><span><span className={`block text-sm font-semibold ${muted}`}>{stat.label}</span><strong className="block text-[27px] leading-8 tracking-tight">{stat.value}</strong><span className={`block text-sm ${muted}`}>{stat.detail}</span></span></button>)}
      </div>
      <div className="grid gap-6 2xl:gap-7 lg:grid-cols-[minmax(0,2fr)_minmax(270px,1fr)]">
        {canVisitPage('My Learning') && <section>
          {section('Continue Learning', 'Pick up where you left off.', <button className={link} onClick={() => go('My Learning')}>My Learning <Icon name="arrow" size={16} /></button>)}
          <div className="grid gap-3 sm:grid-cols-2">{enrolled.filter(item => percent(item) < 100).slice(0, 2).map(courseCard)}</div>
          {enrolled.every(item => percent(item) === 100) && empty('No courses in progress. Explore the catalogue to find your next course.')}
        </section>}
        {canVisitPage('Calendar') && <section>
          {section('Upcoming', 'Stay on top of your schedule.', <button className={link} onClick={() => go('Calendar')}>Calendar <Icon name="arrow" size={16} /></button>)}
          <div className={`${panel} px-4`}>
            {[...(hasPermission('assessment:read') ? pending.map(item => ({ title: item.title, type: item.type, date: atDay(item.days), action: () => setModal({ kind: 'assessment', index: assessmentSeed.indexOf(item) }) })) : []), ...(hasPermission('event:read') ? events.map((item, index) => ({ ...item, action: () => setModal({ kind: 'eventDetail', index }) })) : [])].sort((a, b) => +a.date - +b.date).slice(0, 3).map(item => <button key={item.title} onClick={item.action} className="flex min-h-[73px] w-full items-center gap-3 border-b border-[#e8ebf0] py-2 text-left last:border-0 hover:text-[#365e8b]"><span className="flex w-11 shrink-0 flex-col items-center rounded-lg bg-[#f0f3f8] py-1 text-[#314c70]"><span className="text-xs font-bold uppercase">{dateText(item.date, { month: 'short' })}</span><strong className="text-lg leading-5">{item.date.getDate()}</strong></span><span className="min-w-0 flex-1"><strong className="block text-sm leading-5">{item.title}</strong><span className={`block text-sm ${muted}`}>{item.type}</span></span><Icon name="chevron" size={15} /></button>)}
          </div>
        </section>}
      </div>
    </>
  }
  function renderPage() {
    if (!canVisitPage(page)) {
      return <>{heading('Access restricted', 'Your account does not have permission to view this section.')}</>
    }
    if (page === 'Dashboard') return dashboard()
    if (page === 'Course Catalogue') return <LiveCourseCatalog />
    if (page === 'My Learning') {
      const mine = page === 'My Learning'
      const filters = mine ? ['All', 'In progress', 'Completed'] : ['All', ...new Set(catalogue.map(item => item.category))]
      const items = (mine ? enrolled : catalogue).filter(item => matches(item.title, item.category, item.instructor) && (filter === 'All' || (mine ? (filter === 'Completed' ? percent(item) === 100 : percent(item) < 100) : item.category === filter)))
      return <>{heading(page, mine ? 'Resume your courses or revisit completed learning.' : 'Explore courses in apologetics, theology and biblical studies.')}<div className="mb-5 flex flex-wrap gap-3">{searchBox('Search courses')}<label><span className="sr-only">Filter courses</span><select className={field} value={filter} onChange={event => setFilter(event.target.value)}>{filters.map(item => <option key={item}>{item}</option>)}</select></label></div>{items.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map(courseCard)}</div> : empty('No courses match your filters.')}</>
    }
    if (page === 'Course Details') {
      const inLearning = hasPermission('progress:read') && course.id in completed
      const lessonsPerModule = 3
      const courseModuleCount = Math.ceil(course.lessons.length / lessonsPerModule)
      const moduleStart = courseModule * lessonsPerModule
      const moduleLessons = course.lessons.slice(moduleStart, moduleStart + lessonsPerModule)
      const moduleTitle = moduleLessons[0] ?? course.title
      const moduleProgress = moduleLessons.length
        ? Math.round(moduleLessons.filter((_, index) => completed[course.id]?.includes(moduleStart + index)).length / moduleLessons.length * 100)
        : 0
      const courseTabs = ['Overview', 'Video', 'Reading', 'Slides', 'Quiz']
      const courseSlides = [
        { title: 'Understanding the central idea', subtitle: 'Module orientation', body: `This presentation introduces ${moduleTitle.toLowerCase()} and connects it to the wider study of ${course.category.toLowerCase()}.`, points: [`Clarify the meaning of ${moduleLessons[0]?.toLowerCase() ?? 'the topic'}.`, 'Consider the biblical and practical context.', 'Prepare to explain the lesson in your own words.'], reference: course.category },
        { title: 'Reading with care', subtitle: 'Practice and reflection', body: 'Good learning begins with patient attention. Read carefully, identify key claims, and distinguish a clear explanation from a conclusion you still need to test.', points: ['Look for the main claim.', 'Check the supporting reasons.', 'Write down questions before moving on.'], reference: 'Study and reflection' },
        { title: 'Responding with clarity', subtitle: 'Application', body: 'Use what you have studied to communicate clearly, listen respectfully, and remain willing to learn as you engage a difficult question.', points: ['Explain one key idea simply.', 'Give a fair account of the opposing view.', 'Apply the lesson to a real conversation.'], reference: 'From learning to practice' },
      ]
      const courseQuestions = [
        { question: `What is the best first step when beginning a lesson on ${moduleLessons[0]?.toLowerCase() ?? 'this topic'}?`, options: ['Ignore the context', 'Clarify the main idea and questions', 'Memorize isolated facts', 'Avoid reflection'], answer: 1, explanation: 'A clear starting point helps you identify the central idea and understand what the lesson is asking you to do.' },
        { question: 'How should you respond to a viewpoint you do not yet understand?', options: ['Repeat assumptions', 'Listen carefully and ask clarifying questions', 'Avoid the conversation', 'Dismiss the viewpoint'], answer: 1, explanation: 'Listening carefully and asking for clarification creates a fairer and more thoughtful discussion.' },
        { question: 'What shows a strong application of this course material?', options: ['Using it with humility and clarity', 'Speaking only in broad claims', 'Avoiding practical examples', 'Memorizing terms without explanation'], answer: 0, explanation: 'Strong application explains the idea clearly and uses it thoughtfully in a real setting.' },
      ]
      const courseScore = courseQuestions.reduce((total, question, index) => total + (courseAnswers[index] === question.answer ? 1 : 0), 0)
      const changeCourseModule = (index: number) => {
        setCourseModule(index)
        setCourseTab('Overview')
        setCourseSlide(0)
        setCourseAnswers({})
        setCourseQuizSubmitted(false)
        setLesson(index * lessonsPerModule)
      }
      return (
        <>
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className={`mb-1 text-xs font-bold tracking-[.16em] ${muted}`}>MY COURSES / {course.category}</p>
              <h1 className="text-3xl font-bold tracking-[-.035em]">{course.title}</h1>
              <p className={`mt-1 text-sm ${muted}`}>{course.instructor} · {course.total} lessons</p>
            </div>
            <button className={lightButton} onClick={() => go(inLearning ? 'My Learning' : 'Course Catalogue')}>Back to courses</button>
          </div>
          <div className="grid gap-5 xl:grid-cols-[285px_minmax(0,1fr)]">
            <aside className={`${panel} h-fit p-4`}>
              <p className="mb-3 px-2 text-[11px] font-bold tracking-[.16em] text-[#8792a3]">COURSE CONTENT</p>
              {Array.from({ length: courseModuleCount }, (_, index) => {
                const start = index * lessonsPerModule
                const lessons = course.lessons.slice(start, start + lessonsPerModule)
                const complete = lessons.every((_, lessonIndex) => completed[course.id]?.includes(start + lessonIndex))
                return (
                  <button key={lessons[0]} aria-current={courseModule === index ? 'step' : undefined} onClick={() => changeCourseModule(index)} className={`mb-1.5 flex w-full items-start gap-2.5 rounded-lg px-2.5 py-3 text-left ${courseModule === index ? 'bg-[#edf3fc] text-[#244b7d]' : 'text-[#536174] hover:bg-[#f2f5fa]'}`}>
                    <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${courseModule === index ? 'bg-[#dce8f8]' : 'bg-[#f0f2f6]'} text-sm font-bold`}>{complete ? <Icon name="check" size={16} /> : index + 1}</span>
                    <span className="min-w-0"><strong className="block text-sm leading-5">{lessons[0]}</strong><small className="mt-1 block text-xs text-[#8994a5]">{lessons.length} lessons · Module {index + 1}</small></span>
                  </button>
                )
              })}
              <p className="mt-6 mb-3 px-2 text-[11px] font-bold tracking-[.16em] text-[#8792a3]">COURSE RESOURCES</p>
              <button onClick={() => setCourseTab('Reading')} className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm text-[#536174] hover:bg-[#f2f5fa]"><span className="grid size-8 place-items-center rounded-lg bg-[#f0f2f6]"><Icon name="file" size={16} /></span><strong>Reading Materials</strong></button>
              <button onClick={() => setCourseTab('Quiz')} className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm text-[#536174] hover:bg-[#f2f5fa]"><span className="grid size-8 place-items-center rounded-lg bg-[#f0f2f6]"><Icon name="clipboard" size={16} /></span><strong>Assessments</strong></button>
            </aside>
            <div className="min-w-0">
              <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div><p className={`mb-1 text-xs ${muted}`}>{course.title} · Module {courseModule + 1}</p><h2 className="text-2xl font-bold">{moduleTitle}</h2></div>
                {inLearning && <button className={moduleProgress === 100 ? lightButton : button} onClick={() => {
                  setCompleted(previous => ({ ...previous, [course.id]: [...new Set([...(previous[course.id] ?? []), ...moduleLessons.map((_, index) => moduleStart + index)])] }))
                  notify('Module marked complete.')
                }}>{moduleProgress === 100 ? 'Completed' : 'Mark module complete'}</button>}
              </div>
              <div className={`${panel} mb-5 p-4`}>
                <div className="mb-2 flex justify-between text-sm"><strong>Overall Course Progress</strong><strong>{inLearning ? percent(course) : 0}%</strong></div>
                <Progress value={inLearning ? percent(course) : 0} />
              </div>
              <nav aria-label="Course content" className="mb-5 flex gap-6 overflow-x-auto border-b border-[#e3e7ed]">
                {courseTabs.map(tab => <button key={tab} onClick={() => setCourseTab(tab)} className={`border-b-2 px-1 py-3 text-sm font-semibold whitespace-nowrap ${courseTab === tab ? 'border-[#244b7d] text-[#244b7d]' : 'border-transparent text-[#7d899a]'}`}>{tab}</button>)}
              </nav>

              {courseTab === 'Overview' && (
                <>
                  <div className="mb-5 grid gap-3 sm:grid-cols-3">
                    {[{ value: moduleLessons.length, label: 'Lessons' }, { value: `${moduleLessons.length * 12} min`, label: 'Estimated Duration' }, { value: `${moduleProgress}%`, label: 'Module Completion' }].map(stat => <div key={stat.label} className={`${panel} p-4`}><strong className="block text-2xl text-[#244b7d]">{stat.value}</strong><small className={`text-xs ${muted}`}>{stat.label}</small></div>)}
                  </div>
                  <section className={`${panel} p-5`}>
                    <h2 className="text-lg font-bold text-[#1d3454]">About this Module</h2>
                    <p className={`mt-3 text-sm leading-7 ${muted}`}>{course.summary} This module guides you through {moduleLessons.join(', ').toLowerCase()}.</p>
                    <h3 className="mt-5 font-bold">Learning Objectives</h3>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[#59677b]"><li>Define the central ideas clearly.</li><li>Identify the biblical and practical context.</li><li>Explain the purpose of the lesson.</li><li>Apply the lesson in a thoughtful conversation.</li></ul>
                  </section>
                  <section className={`${panel} mt-5 p-5`}>
                    <h2 className="text-lg font-bold text-[#1d3454]">Module Lessons</h2>
                    {moduleLessons.map((title, index) => <div key={title} className="flex items-center justify-between border-b border-[#eff1f5] py-3 text-sm last:border-0"><button onClick={() => { setLesson(moduleStart + index); setCourseTab('Reading') }} className="text-left font-semibold text-[#526176] hover:text-[#244b7d]">▹ &nbsp; {moduleStart + index + 1}. {title}</button><span className={`text-xs ${muted}`}>Lesson {moduleStart + index + 1}</span></div>)}
                    <button className={`${button} mt-4`} onClick={() => setCourseTab('Video')}>Start Learning <Icon name="arrow" size={16} /></button>
                  </section>
                </>
              )}

              {courseTab === 'Video' && (
                <section className={`${panel} p-5`}>
                  <h2 className="text-lg font-bold">Video Lesson</h2>
                  <p className={`mt-2 text-sm ${muted}`}>Watch the instructional video for this module.</p>
                  <video className="mt-4 max-h-[460px] w-full rounded-xl bg-[#101827]" controls preload="metadata" src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4">Your browser does not support HTML video.</video>
                  <p className="mt-3 text-xs text-[#8490a0]">Sample demonstration video. Replace the source with your uploaded course video or video URL.</p>
                  <div className="mt-5 flex justify-between"><button className={lightButton} onClick={() => setCourseTab('Overview')}>Overview</button><button className={button} onClick={() => setCourseTab('Reading')}>Continue to Reading <Icon name="arrow" size={16} /></button></div>
                </section>
              )}

              {courseTab === 'Reading' && (
                <section className={`${panel} p-5 sm:p-7`}>
                  <p className={`text-xs font-bold tracking-[.12em] ${muted}`}>READING MATERIAL · MODULE {courseModule + 1}</p>
                  <h2 className="mt-3 text-2xl font-bold">{moduleTitle}</h2>
                  <p className={`mt-4 text-sm leading-7 ${muted}`}>{course.summary} In this lesson, you will consider <strong>{course.lessons[lesson] ?? course.lessons[moduleStart]}</strong> through the lens of {course.category.toLowerCase()}.</p>
                  <h3 className="mt-6 font-bold">1. The central idea</h3>
                  <p className={`mt-2 text-sm leading-7 ${muted}`}>Begin by identifying the question, the main claim, and the evidence or explanation offered. A careful summary should preserve the meaning of the source without adding conclusions that are not supported.</p>
                  <h3 className="mt-6 font-bold">2. Context and reflection</h3>
                  <p className={`mt-2 text-sm leading-7 ${muted}`}>Study the topic in context, compare it with related course material, and consider how it changes the way you understand the subject or communicate the faith.</p>
                  <blockquote className="my-6 border-l-3 border-[#d59d3e] bg-[#f8f9fc] px-5 py-4 text-sm leading-7 text-[#344761]">“Always be prepared to give an answer to everyone who asks you to give the reason for the hope that you have.”<br /><strong>— 1 Peter 3:15</strong></blockquote>
                  <h3 className="font-bold">3. Key concepts</h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[#59677b]"><li>Explain the central idea clearly.</li><li>Use evidence with care and fairness.</li><li>Respond to questions with humility.</li><li>Apply the lesson in a real situation.</li></ul>
                  <div className="mt-6 flex justify-between"><button className={lightButton} onClick={() => setCourseTab('Video')}>Video</button><button className={button} onClick={() => setCourseTab('Slides')}>View Presentation <Icon name="arrow" size={16} /></button></div>
                </section>
              )}

              {courseTab === 'Slides' && (
                <section className={`${panel} p-5`}>
                  <p className={`text-xs font-bold tracking-[.12em] ${muted}`}>PRESENTATION VIEWER</p>
                  <h2 className="mt-2 text-lg font-bold">Module Presentation</h2>
                  <div className="mt-4 flex min-h-[390px] flex-col justify-center rounded-xl bg-gradient-to-br from-[#172b4d] to-[#284b78] p-7 text-white sm:p-11">
                    <p className="text-xs font-bold tracking-[.18em] text-[#e5b65f]">PRO TRUTH ACADEMY · {courseSlide + 1} / {courseSlides.length}</p>
                    <h2 className="mt-4 text-3xl font-bold">{courseSlides[courseSlide].title}</h2>
                    <h3 className="mt-2 text-lg font-normal text-[#d9e3f0]">{courseSlides[courseSlide].subtitle}</h3>
                    <p className="mt-4 max-w-3xl text-sm leading-7 text-[#e0e8f2]">{courseSlides[courseSlide].body}</p>
                    <ul className="mt-3 space-y-2 text-sm text-[#f0f4fa]">{courseSlides[courseSlide].points.map(point => <li key={point}>• {point}</li>)}</ul>
                    <p className="mt-6 text-sm text-[#e5b65f]">{courseSlides[courseSlide].reference}</p>
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-3"><button className={lightButton} disabled={courseSlide === 0} onClick={() => setCourseSlide(index => index - 1)}>Previous</button><span className={`text-xs ${muted}`}>Slide {courseSlide + 1} of {courseSlides.length}</span><button className={button} disabled={courseSlide === courseSlides.length - 1} onClick={() => setCourseSlide(index => index + 1)}>Next <Icon name="arrow" size={16} /></button></div>
                  <div className="mt-5"><Progress value={((courseSlide + 1) / courseSlides.length) * 100} /></div>
                  <button className={`${button} mt-5`} onClick={() => setCourseTab('Quiz')}>Take Module Assessment</button>
                </section>
              )}

              {courseTab === 'Quiz' && (
                <section className={`${panel} p-5 sm:p-7`}>
                  <p className={`text-xs font-bold tracking-[.12em] ${muted}`}>MODULE ASSESSMENT</p>
                  <h2 className="mt-2 text-lg font-bold">Knowledge Check</h2>
                  <p className={`mt-2 text-sm ${muted}`}>Answer the following questions to evaluate your understanding of this module.</p>
                  {courseQuestions.map((question, questionIndex) => (
                    <div key={question.question} className="border-b border-[#edf0f4] py-5 last:border-0">
                      <h3 className="text-sm font-bold leading-6">{questionIndex + 1}. {question.question}</h3>
                      {question.options.map((option, optionIndex) => {
                        const selected = courseAnswers[questionIndex] === optionIndex
                        const correct = question.answer === optionIndex
                        const optionState = courseQuizSubmitted && correct ? 'border-[#31966a] bg-[#effaf4]' : courseQuizSubmitted && selected && !correct ? 'border-[#d96b6b] bg-[#fff2f2]' : 'border-[#e5e9ef] hover:bg-[#f5f8fc]'
                        return <label key={option} className={`mt-2 flex items-center gap-2.5 rounded-lg border px-3 py-3 text-sm ${optionState}`}><input type="radio" name={`course-question-${questionIndex}`} checked={selected} disabled={courseQuizSubmitted} onChange={() => setCourseAnswers(previous => ({ ...previous, [questionIndex]: optionIndex }))} />{option}{courseQuizSubmitted && correct ? ' ✓' : ''}</label>
                      })}
                      {courseQuizSubmitted && <p className="mt-2 text-xs leading-5 text-[#397d5d]">{courseAnswers[questionIndex] === question.answer ? 'Correct!' : 'Incorrect.'} {question.explanation}</p>}
                    </div>
                  ))}
                  {!courseQuizSubmitted
                    ? <button className={button} disabled={Object.keys(courseAnswers).length !== courseQuestions.length} onClick={() => setCourseQuizSubmitted(true)}>Submit Answers</button>
                    : <><div className="mt-2 rounded-xl bg-[#edf7f0] p-4 text-[#28734c]"><strong>Your Score: {courseScore} / {courseQuestions.length}</strong><p className="mt-1 text-sm">{Math.round(courseScore / courseQuestions.length * 100)}% correct answers.</p></div><button className={`${lightButton} mt-4`} onClick={() => { setCourseAnswers({}); setCourseQuizSubmitted(false) }}>Retake Assessment</button></>}
                </section>
              )}
            </div>
          </div>
        </>
      )
    }
    if (page === 'Question Bank') {
      const statuses = ['Under review', 'Answered', 'Research required']
      const filtered = questions.filter(item => filter === 'All' || filter === item.status)
      return <>{heading(page, 'Follow difficult questions as they are researched and answered.', hasPermission('question:create') && <button className={button} onClick={() => setModal({ kind: 'question' })}>Add question</button>)}<label className="mb-4 block max-w-xs"><span className="sr-only">Filter by status</span><select className={field} value={filter} onChange={event => setFilter(event.target.value)}>{['All', ...statuses].map(status => <option key={status}>{status}</option>)}</select></label>{filtered.length ? <div className={panel}>{filtered.map(item => row(item.title, item.status, hasPermission('question:update') ? <select aria-label={`Status for ${item.title}`} className={`${field} max-w-48`} value={item.status} onChange={event => setQuestions(questions.map(question => question === item ? { ...question, status: event.target.value } : question))}>{statuses.map(status => <option key={status}>{status}</option>)}</select> : <Pill>{item.status}</Pill>, 'help'))}</div> : empty('No questions with this status.')}</>
    }
    if (page === 'Assessments') return <><LiveAssessmentList />{hasPermission('assessment:submit') && <section className="mt-6"><h2 className="mb-3 text-xl font-bold">Assignment files</h2><FileUploadCenter roles={access.roles} /></section>}</>
    if (page === 'Resource Library') return <LiveResourceLibrary />
    if (page === 'Calendar' || page === 'Team Meetings') {
      const team = page === 'Team Meetings'
      const canReadEvents = hasPermission(team ? 'meeting:read' : 'event:read')
      const items = [...(canReadEvents ? events.map((item, index) => ({ ...item, action: () => setModal({ kind: 'eventDetail', index }) })) : []), ...(team || !hasPermission('assessment:read') ? [] : pending.map(item => ({ title: item.title, type: item.type, date: atDay(item.days), action: () => setModal({ kind: 'assessment', index: assessmentSeed.indexOf(item) }) })))].sort((a, b) => +a.date - +b.date)
      const canAddEvent = hasPermission(team ? 'meeting:create' : 'event:create')
      return <>{heading(page, team ? 'Coordinate meetings, practices and reviews.' : 'Keep track of live sessions and assessment deadlines.', canAddEvent && <button className={button} onClick={() => setModal({ kind: 'event' })}>Add event</button>)}<div className={panel}>{items.map(item => row(item.title, `${dateText(item.date, { weekday: 'long', month: 'long', day: 'numeric' })} · ${item.type}`, <button className={link} onClick={item.action}>View details <Icon name="chevron" size={16} /></button>, 'calendar'))}</div></>
    }
    if (page === 'Notifications') return <>{heading(page, 'Updates and reminders for your learning journey.', <button className={lightButton} onClick={() => setRead(notices.map((_, i) => i))}>Mark all as read</button>)}<div className={panel}>{notices.map((item, i) => row(item, read.includes(i) ? 'Read' : 'Unread', !read.includes(i) && <button className={link} onClick={() => setRead([...read, i])}>Mark as read</button>, 'bell'))}</div></>
    if (page === 'My Profile') return <>{heading(page, 'View your account and assigned access.')}<div className={`${panel} max-w-xl p-5`}><div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-full bg-[#e9eef6] font-bold">{initials}</span><div><h2 className="text-xl font-bold">{name}</h2><p className={`text-sm ${muted}`}>{email}</p><p className={`text-sm ${muted}`}>Assigned role: {roleLabel}</p></div></div>{hasPermission('progress:read') && <p className={`my-4 text-sm ${muted}`}>{enrolled.length} enrolled · {finished} completed · {overall}% overall progress</p>}</div></>
    if (page === 'Course Management') return <>{heading(page, 'Review, edit, publish, and remove courses in the learning catalogue.', hasPermission('course:create') && <button className={button} onClick={() => setModal({ kind: 'course' })}>Add course</button>)}<div className="grid gap-4 xl:grid-cols-2">{catalogue.map((item, itemIndex) => <article key={item.id} className={`${panel} overflow-hidden`}><div className={`h-2 ${item.theme === 'gold' ? 'bg-[#d69b36]' : item.theme === 'green' ? 'bg-[#47765f]' : 'bg-[#47789f]'}`} /><div className="p-5"><div className="flex items-start justify-between gap-3"><div><Pill>{item.category}</Pill><h2 className="mt-3 text-xl">{item.title}</h2><p className={`mt-1 text-sm ${muted}`}>{item.instructor} · {item.level} · {item.total} lessons</p></div><span className="rounded-full bg-[#edf3fa] px-3 py-1 text-xs font-bold text-[#294765]">Managed</span></div><p className={`mt-4 text-sm leading-6 ${muted}`}>{item.summary}</p><div className="mt-5 flex flex-wrap gap-2"><button className={lightButton} onClick={() => openCourse(item)}>View course</button>{hasPermission('course:update') && <><button className={lightButton} onClick={() => setModal({ kind: 'editCourse', index: itemIndex })}>Edit</button><button className="inline-flex min-h-11 items-center rounded-lg border border-[#e5bebe] bg-white px-4 text-sm font-bold text-[#a33a3a] hover:bg-[#fff5f5]" onClick={() => setModal({ kind: 'deleteCourse', index: itemIndex })}>Delete</button></>}</div></div></article>)}</div></>
    if (page === 'Curriculum Management') return <><div className="-mx-4 -mt-5 sm:-mx-7 sm:-mt-6 xl:-mx-9 xl:-mt-6"><CurriculumStudio /></div></>
    if (['Training Dashboard', 'Reports and Analytics', 'Training Evaluation'].includes(page)) {
      const memberReports = [
        { name: 'David Member', foundations: 100, theology: 40, scripture: 100, dialogue: 60 },
        { name: 'Sarah Member', foundations: 63, theology: 20, scripture: 80, dialogue: 40 },
        { name: name, foundations: percent(courses[0]), theology: percent(courses[1]), scripture: percent(courses[2]), dialogue: percent(courses[3]) },
      ]
      return <>{heading(page, 'Member course-material reading and viewing percentages.')}<div className="mb-5 grid gap-3 sm:grid-cols-3"><div className={`${panel} p-4`}><small className={muted}>Active members</small><strong className="block text-2xl">{memberReports.length}</strong></div><div className={`${panel} p-4`}><small className={muted}>Average progress</small><strong className="block text-2xl">{Math.round(memberReports.reduce((sum, member) => sum + (member.foundations + member.theology + member.scripture + member.dialogue) / 4, 0) / memberReports.length)}%</strong></div><div className={`${panel} p-4`}><small className={muted}>Courses tracked</small><strong className="block text-2xl">{catalogue.length}</strong></div></div><div className={`${panel} overflow-x-auto`}><table className="w-full min-w-[760px] border-collapse text-sm"><thead className="bg-[#eef3f8] text-left"><tr>{['Member', ...catalogue.map(course => course.title), 'Overall'].map(header => <th key={header} className="px-4 py-3">{header}</th>)}</tr></thead><tbody>{memberReports.map(member => { const values = [member.foundations, member.theology, member.scripture, member.dialogue]; const overallMember = Math.round(values.reduce((sum, value) => sum + value, 0) / values.length); return <tr key={member.name} className="border-t border-[#e5e9ef]"><td className="px-4 py-3 font-bold">{member.name}</td>{values.map((value, index) => <td key={catalogue[index].id} className="px-4 py-3"><div className="mb-1 flex justify-between"><span>{value}%</span></div><Progress value={value} /></td>)}<td className="px-4 py-3 font-bold text-[#244b7d]">{overallMember}%</td></tr> })}</tbody></table></div></>
    }
    if (page === 'Files & Uploads') return <>{heading(page, 'Upload role-approved files and access files shared with your role.')}<FileUploadCenter roles={access.roles} /></>
    if (page === 'Assessment Management') return <>{heading(page, 'Review assessment submissions made in this demo session.')}<div className={panel}>{assessmentSeed.map((item, index) => row(item.title, item.id in submissions ? `Submitted by ${name}` : 'No submission yet', item.id in submissions && <button className={link} onClick={() => setModal({ kind: 'assessment', index })}>Review submission</button>, 'clipboard'))}</div></>
    if (page === 'User and Roles') return <>{heading(page, 'Assign client roles and control account access.')}<RoleManagement /></>
    if (page === 'Member Management') return <>{heading(page, 'Review learner account information available to your permissions.')}<div className={panel}>{row(name, `${email} · ${roleLabel}`, <button className={link} onClick={() => go('My Profile')}>View profile</button>, 'user')}</div></>
    if (page === 'Settings') {
      const settings = [
        { key: 'courseNotifications' as const, title: 'Course notifications', detail: 'Notify assigned users about new lessons, deadlines, and course updates.' },
        { key: 'weeklyReports' as const, title: 'Weekly progress reports', detail: 'Send a weekly summary of member course and material progress.' },
        { key: 'maintenanceAlerts' as const, title: 'Maintenance alerts', detail: 'Notify administrators and sub-administrators before planned maintenance.' },
        { key: 'publicRegistration' as const, title: 'Public learner registration', detail: 'Allow new members to create learner accounts.' },
        { key: 'twoFactor' as const, title: 'Two-factor authentication', detail: 'Require stronger account verification for privileged staff.' },
      ]
      return <>{heading(page, 'Control workspace notifications, access, security, and learner registration.', <button className={button} onClick={() => notify('Workspace settings saved.')}>Save settings</button>)}<div className={panel}>{settings.map(setting => <div key={setting.key} className="flex items-center justify-between gap-4 border-b border-[#e8ebf0] px-5 py-4 last:border-0"><div><h3 className="font-bold">{setting.title}</h3><p className={`mt-1 text-sm ${muted}`}>{setting.detail}</p></div><button role="switch" aria-checked={workspaceSettings[setting.key]} onClick={() => setWorkspaceSettings(previous => ({ ...previous, [setting.key]: !previous[setting.key] }))} className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${workspaceSettings[setting.key] ? 'bg-[#2f729f]' : 'bg-[#cbd3df]'}`}><span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-transform ${workspaceSettings[setting.key] ? 'left-6' : 'left-1'}`} /></button></div>)}</div><div className={`${panel} mt-5 p-5`}><p className="font-bold">Assigned roles</p><p className={`mt-2 text-sm ${muted}`}>{roleLabel}</p><p className="mt-4 font-bold">Granted permissions</p><ul className={`mt-2 list-inside list-disc text-sm ${muted}`}>{access.permissions.map(permission => <li key={permission}>{permission}</li>)}</ul></div></>
    }
    return <>{heading(page, 'Capture curriculum ideas and review notes in this demo.', <button className={button} onClick={() => setModal({ kind: 'note' })}>Add curriculum note</button>)}{staffNotes[page]?.length ? <div className={panel}>{staffNotes[page].map((note, index) => row(note, `Draft note ${index + 1}`, null))}</div> : empty('No curriculum notes yet.')}</>
  }
  function renderModal() {
    if (!modal) return null
    const index = modal.index ?? 0
    if (modal.kind === 'deleteCourse') {
      const item = catalogue[index]
      return <Dialog title="Delete course?" close={close}><p className="leading-7">This removes <strong>{item.title}</strong> from the catalogue and its local course progress. This action cannot be undone.</p><div className="mt-5 flex flex-wrap gap-2"><button className={lightButton} onClick={close}>Cancel</button><button className="inline-flex min-h-11 items-center rounded-lg bg-[#a33a3a] px-4 text-sm font-bold text-white hover:bg-[#842d2d]" onClick={() => { setCatalogue(previous => previous.filter(course => course.id !== item.id)); setCompleted(previous => { const next = { ...previous }; delete next[item.id]; return next }); close(); notify('Course deleted.'); }}>Delete course</button></div></Dialog>
    }
    if (modal.kind === 'deleteEvent') {
      const item = events[index]
      return <Dialog title="Delete service event?" close={close}><p className="leading-7">This removes <strong>{item.title}</strong> from the delivered calendar/services list.</p><div className="mt-5 flex flex-wrap gap-2"><button className={lightButton} onClick={close}>Cancel</button><button className="inline-flex min-h-11 items-center rounded-lg bg-[#a33a3a] px-4 text-sm font-bold text-white" onClick={() => { setCustomEvents(previous => previous.filter(event => event.title !== item.title)); close(); notify('Service event deleted.'); }}>Delete event</button></div></Dialog>
    }
    if (modal.kind === 'account') return <Dialog title="Your account" close={close}><p className="font-semibold">{name}</p><p className={`mt-1 text-sm ${muted}`}>{email}</p><p className={`mt-3 text-sm ${muted}`}>Assigned roles: {roleLabel}</p><button className={`${lightButton} mt-4`} onClick={() => { close(); go('My Profile') }}>My profile</button><button className={`${lightButton} mt-2 w-full`} onClick={() => { close(); navigate('/change-password') }}>Change password</button><button className={`${lightButton} mt-2 w-full`} onClick={() => void logout()}>Sign out</button></Dialog>
    if (modal.kind === 'thread') {
      const item = discussions[index]
      return <Dialog title={item.title} close={close}><p className={`text-sm ${muted}`}>{item.author}</p><p className="my-3">{item.body}</p><div className="mb-4 space-y-2">{item.replies.map((reply, i) => <p key={i} className="rounded-lg bg-[#f0f3f8] p-3 text-sm">{reply}</p>)}</div>{hasPermission('discussion:create') && <form className="grid gap-3" onSubmit={event => { event.preventDefault(); const data = new FormData(event.currentTarget); setDiscussions(discussions.map((entry, i) => i === index ? { ...entry, replies: [...entry.replies, `${name}: ${String(data.get('reply')).trim()}`] } : entry)); event.currentTarget.reset(); notify('Reply posted.') }}><label className="grid gap-2 text-sm font-bold">Your reply<textarea name="reply" className={field} rows={3} required /></label><button className={`${button} justify-self-start`}>Post reply</button></form>}</Dialog>
    }
    if (modal.kind === 'assessment') {
      const item = assessmentSeed[index]
      const answer = submissions[item.id]
      const options = ['Ask what they mean and listen carefully.', 'Change the subject.', 'Start by telling them why they are wrong.']
      return <Dialog title={item.title} close={close}><p className={`mb-4 text-sm ${muted}`}>{item.type} · Due {dateText(atDay(item.days))}</p><p className="mb-3 font-semibold">{item.prompt}</p>{answer ? <div className="rounded-lg bg-[#f0f3f8] p-3"><Pill>Submitted</Pill><p className="mt-2">{answer}</p><p className={`mt-2 text-sm ${muted}`}>{item.type === 'Quiz' ? (answer === options[0] ? 'Correct. Listening first helps you understand the real question.' : 'Not quite. Try listening first to understand the real question.') : 'Recorded in this demo session; no grade has been assigned.'}</p></div> : <form className="grid gap-3" onSubmit={event => submit(event, data => { setSubmissions({ ...submissions, [item.id]: String(data.get('answer')) }); notify('Assessment submitted for this session.') })}>{item.type === 'Quiz' ? options.map(option => <label key={option} className="flex min-h-11 items-center gap-2 rounded-lg border border-[#dce1e9] px-3 text-sm"><input required type="radio" name="answer" value={option} />{option}</label>) : <label className="grid gap-2 text-sm font-bold">Your response<textarea className={field} rows={5} name="answer" required /></label>}<button className={`${button} justify-self-start`}>Submit assessment</button></form>}</Dialog>
    }
    if (modal.kind === 'resource') {
      const item = resources[index]
      return <Dialog title={item.title} close={close}><p className={`mb-3 text-sm ${muted}`}>{item.author} · {item.type}</p><p className="leading-7">{item.body}</p><a className={`${lightButton} mt-4`} download={`${item.title}.txt`} href={`data:text/plain;charset=utf-8,${encodeURIComponent(`${item.title}\n${item.author}\n\n${item.body}`)}`}>Download text</a></Dialog>
    }
    if (modal.kind === 'eventDetail') {
      const item = events[index]
      const isCustom = customEvents.some(event => event.title === item.title)
      return <Dialog title={item.title} close={close}><p>{dateText(item.date, { weekday: 'long', month: 'long', day: 'numeric' })}</p><p className={`mt-2 text-sm ${muted}`}>{item.type} · Demo calendar event</p>{isCustom && <div className="mt-5 flex flex-wrap gap-2"><button className={lightButton} onClick={() => setModal({ kind: 'editEvent', index })}>Edit service</button><button className="inline-flex min-h-11 items-center rounded-lg border border-[#e5bebe] px-4 text-sm font-bold text-[#a33a3a]" onClick={() => setModal({ kind: 'deleteEvent', index })}>Delete service</button></div>}</Dialog>
    }
    const forms: Record<string, { title: string; fields: { label: string; key: string; type?: string; value?: string }[]; action: (data: FormData) => void }> = {
      profile: { title: 'Edit profile', fields: [{ label: 'Full name', key: 'name', value: name }, { label: 'Email', key: 'email', type: 'email', value: email }], action: data => { setName(String(data.get('name')).trim() || name); setEmail(String(data.get('email'))); notify('Profile updated for this session.') } },
      editCourse: (() => {
        const item = catalogue[index]
        return {
          title: 'Edit course',
          fields: [
            { label: 'Course title', key: 'title', value: item.title },
            { label: 'Category', key: 'category', value: item.category },
            { label: 'Instructor', key: 'instructor', value: item.instructor },
            { label: 'Description', key: 'summary', type: 'textarea', value: item.summary },
          ],
          action: (data: FormData) => {
            setCatalogue(previous => previous.map(course => course.id === item.id ? {
              ...course,
              title: String(data.get('title')).trim() || course.title,
              category: String(data.get('category')).trim().toUpperCase() || course.category,
              instructor: String(data.get('instructor')).trim() || course.instructor,
              summary: String(data.get('summary')).trim() || course.summary,
            } : course))
            notify('Course updated.')
          },
        }
      })(),
      editEvent: (() => {
        const item = events[index]
        return {
          title: 'Edit service event',
          fields: [
            { label: 'Event title', key: 'title', value: item.title },
            { label: 'Date', key: 'date', type: 'date', value: item.date.toISOString().slice(0, 10) },
            { label: 'Service type', key: 'type', value: item.type },
          ],
          action: (data: FormData) => {
            setCustomEvents(previous => previous.map(event => event.title === item.title ? {
              title: String(data.get('title')).trim() || event.title,
              date: new Date(`${data.get('date')}T12:00:00Z`),
              type: String(data.get('type')).trim() || event.type,
            } : event))
            notify('Service event updated.')
          },
        }
      })(),
      discussion: { title: 'New discussion', fields: [{ label: 'Title', key: 'title' }, { label: 'Discussion', key: 'body', type: 'textarea' }], action: data => { setDiscussions([{ title: String(data.get('title')), body: String(data.get('body')), author: name, replies: [] }, ...discussions]); notify('Discussion posted.') } },
      question: { title: 'Add a question', fields: [{ label: 'Question', key: 'title' }], action: data => { setQuestions([...questions, { title: String(data.get('title')), status: 'Under review' }]); setFilter('All'); notify('Question added.') } },
      event: { title: 'Add calendar event', fields: [{ label: 'Event title', key: 'title' }, { label: 'Date', key: 'date', type: 'date' }, { label: 'Event type', key: 'type', value: 'Meeting' }], action: data => { setCustomEvents([...customEvents, { title: String(data.get('title')), date: new Date(`${data.get('date')}T12:00:00Z`), type: String(data.get('type')) }]); notify('Event added.') } },
      course: { title: 'Add demo course', fields: [{ label: 'Course title', key: 'title' }, { label: 'Category', key: 'category' }, { label: 'Description', key: 'summary', type: 'textarea' }, { label: 'First lesson title', key: 'lesson' }], action: data => { setCatalogue([...catalogue, { id: `demo-${Date.now()}`, title: String(data.get('title')), category: String(data.get('category')).toUpperCase(), level: 'Beginner', total: 1, instructor: name, theme: 'green', summary: String(data.get('summary')), lessons: [String(data.get('lesson'))] }]); notify('Demo course added to the catalogue.') } },
      note: { title: 'Add curriculum note', fields: [{ label: 'Note', key: 'note', type: 'textarea' }], action: data => { setStaffNotes({ ...staffNotes, [page]: [...(staffNotes[page] ?? []), String(data.get('note'))] }); notify('Curriculum note added.') } },
    }
    const form = forms[modal.kind]
    return <Dialog title={form.title} close={close}><form className="grid gap-4" onSubmit={event => submit(event, form.action)}>{form.fields.map(item => <label key={item.key} className="grid gap-2 text-sm font-bold">{item.label}{item.type === 'textarea' ? <textarea className={field} name={item.key} defaultValue={item.value} rows={4} required /> : <input className={field} name={item.key} type={item.type ?? 'text'} defaultValue={item.value} required />}</label>)}<button className={`${button} justify-self-start`}>Save</button></form></Dialog>
  }

  function navButton(title: string, icon: Glyph) {
    const active = !workspace && (page === title || (page === 'Course Details' && title === (course.id in completed ? 'My Learning' : 'Course Catalogue')))
    return <div key={title}><button aria-current={active ? 'page' : undefined} onClick={() => go(title)} className={`relative flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm ${active ? 'bg-[#283953] font-bold text-[#f6d898] before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-r before:bg-[#e8c078]' : 'text-[#d4dfed] hover:bg-[#23344e] hover:text-white'}`}><Icon name={icon} size={18} />{title}</button>
      {(workspaceLocations[title] ?? []).map(name => <button key={name} aria-current={workspace === name ? 'page' : undefined}
        onClick={() => { go(title); setWorkspace(name) }}
        className={`ml-6 flex min-h-10 w-[calc(100%-1.5rem)] items-center gap-2 rounded-lg px-2 text-left text-xs ${workspace === name ? 'bg-[#283953] font-bold text-[#f6d898]' : 'text-[#bdcde0] hover:bg-[#23344e] hover:text-white'}`}>
        <span aria-hidden="true" className="h-3 w-2 shrink-0 border-b border-l border-[#72849d]" />{name}
      </button>)}
    </div>
  }
  return <div className="lms-app-shell min-h-dvh bg-[#f3f7fb] text-[#142239]">
    {mobile && <button aria-label="Close navigation" onClick={() => setMobile(false)} className="fixed inset-0 z-20 bg-[#0c1728]/60 lg:hidden" />}
    <aside id="site-navigation" className={`fixed inset-y-0 left-0 z-30 flex w-[238px] flex-col bg-[#101e34] text-white ${mobile ? 'visible' : 'invisible lg:visible'}`}>
      <button onClick={() => go('Dashboard')} className="mx-4 flex min-h-[78px] items-center gap-3 border-b border-[#304057] px-2 text-left"><span className="grid size-10 place-items-center rounded-[10px] border border-[#ebc984]/45 bg-[#26344a] text-[#f0cc82]"><Icon name="logo" size={23} /></span><span><strong className="block font-display text-[23px] leading-6 tracking-[.015em]">Pro TRUTH</strong><span className="text-xs font-bold tracking-[.1em] text-[#b9c6d8]">LEARNING PLATFORM</span></span></button>
      <nav aria-label="Workspace navigation" className="min-h-0 flex-1 overflow-y-auto px-4 py-5">{nav.some(canAccessItem) && <><p className="mb-2 px-3 text-xs font-bold tracking-[.13em] text-[#a8b9d0]">LEARNING</p><div className="space-y-0.5">{nav.filter(canAccessItem).map(item => navButton(item.title, item.icon))}</div></>}{staffNav.some(canAccessItem) && <><p className="mt-5 mb-2 px-3 text-xs font-bold tracking-[.13em] text-[#a8b9d0]">TRAINING MANAGEMENT</p>{staffNav.filter(canAccessItem).map(item => navButton(item.title, item.icon))}</>}{filesNav.some(canAccessItem) && <><p className="mt-5 mb-2 px-3 text-xs font-bold tracking-[.13em] text-[#a8b9d0]">FILES</p>{filesNav.filter(canAccessItem).map(item => navButton(item.title, item.icon))}</>}{adminNav.some(canAccessItem) && <><p className="mt-5 mb-2 px-3 text-xs font-bold tracking-[.13em] text-[#a8b9d0]">ADMINISTRATION</p>{adminNav.filter(canAccessItem).map(item => navButton(item.title, item.icon))}</>}</nav>
      <div className="mx-4 border-t border-[#304057] py-3"><button aria-label="Open account menu" onClick={() => setModal({ kind: 'account' })} className="flex min-h-[54px] w-full items-center gap-2.5 rounded-lg px-2 text-left hover:bg-[#23344e]"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#2a3950] text-[#edc982]"><Icon name="shield" size={17} /></span><span className="min-w-0 flex-1"><span className="block text-xs text-[#becbdb]">SIGNED IN</span><strong className="block truncate text-sm">{roleLabel}</strong></span><Icon name="down" size={15} /></button></div>
    </aside>
    <div className="min-w-0 lg:ml-[238px]">
      <header className="border-b border-[#e4e8ef] bg-white"><div className="mx-auto flex min-h-[68px] max-w-[1570px] items-center justify-between gap-2 px-4 sm:px-7 xl:px-9"><div className="flex min-w-0 items-center gap-2 text-sm"><button aria-label="Open navigation" aria-expanded={mobile} aria-controls="site-navigation" onClick={() => setMobile(true)} className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-[#edf2f8] lg:hidden"><Icon name="menu" /></button><span className={`hidden sm:inline ${muted}`}>{staffNav.some(item => item.title === page) ? 'Training Workspace' : adminNav.some(item => item.title === page) ? 'Administration' : filesNav.some(item => item.title === page) ? 'File Workspace' : 'Member Portal'}</span><span className={`hidden sm:inline ${muted}`}><Icon name="chevron" size={13} /></span><span aria-current="page" className="font-bold">{page}</span></div><div className="flex shrink-0 items-center gap-1 sm:gap-3"><span className={`hidden items-center gap-2 text-sm md:flex ${muted}`}><Icon name="calendar" size={17} />{dateText(atDay(0), { weekday: 'short', month: 'short', day: 'numeric' })}</span><button aria-label={`Notifications, ${notices.length - read.length} unread`} onClick={() => go('Notifications')} className="relative grid size-11 place-items-center rounded-lg hover:bg-[#edf2f8]"><Icon name="bell" size={20} />{read.length < notices.length && <span className="absolute top-2.5 right-2.5 size-2 rounded-full border border-white bg-[#a66b27]" />}</button><div className="h-7 w-px bg-[#e4e8ef]" /><button aria-label="Open account menu" onClick={() => setModal({ kind: 'account' })} className="flex min-h-11 items-center gap-2 rounded-lg px-1.5 text-left hover:bg-[#edf2f8]"><span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-[#e9eef7] text-xs font-bold text-[#294765]">{initials}</span><span className="hidden max-w-[135px] truncate text-sm font-bold sm:block">{name}</span><Icon name="down" size={14} /></button></div></div></header>
      <main className="mx-auto max-w-[1570px] px-4 pt-5 pb-8 sm:px-7 xl:px-9 xl:pt-6">{workspace ? <WorkspaceStructure key={workspace} title={workspace} /> : <PageSections key={page} page={page}>{renderPage()}</PageSections>}<footer className={`mt-7 border-t border-[#e3e7ef] pt-4 text-sm ${muted}`}>Pro TRUTH LMS · Access is determined by your assigned roles.</footer></main>
    </div>
    <StudyAssistant context={page === 'Course Details' ? { course: course.title, summary: course.summary, lesson: hasPermission('progress:read') && course.id in completed ? course.lessons[lesson] : undefined } : undefined} />
    {renderModal()}
    {notice && <div role="status" className="fixed right-4 bottom-4 z-40 max-w-[calc(100%-2rem)] rounded-lg bg-[#152943] px-4 py-3 text-sm font-semibold text-white shadow-lg">{notice}</div>}
  </div>
}
