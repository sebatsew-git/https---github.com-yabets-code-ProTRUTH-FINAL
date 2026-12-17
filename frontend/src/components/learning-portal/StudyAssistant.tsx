'use client'

import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'

type Message = { role: 'user' | 'assistant'; text: string }
type Context = { course: string; summary: string; lesson?: string }

function Spark({ size = 20 }: { size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d="M11 3l2.1 5.9L19 11l-5.9 2.1L11 19l-2.1-5.9L3 11l5.9-2.1L11 3ZM19 15v5m-2.5-2.5h5" /></svg>
}

const suggestions = [
  { label: 'Explain a concept', general: 'What is Christian apologetics? Explain it in plain language with an example.', focused: 'Explain the key concept in this topic in plain language with a practical example.' },
  { label: 'Give me practice questions', general: 'Give me three beginner practice questions on Christian theology, one at a time.', focused: 'Quiz me on this topic with three practice questions. Ask one at a time and wait for my answer.' },
  { label: 'Make a study plan', general: 'Make a 20-minute study plan for learning to read Scripture in context.', focused: 'Make a 20-minute study plan for this topic with a reflection exercise.' },
]

export default function StudyAssistant({ context }: { context?: Context }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const feed = useRef<HTMLDivElement>(null)
  const request = useRef<AbortController | null>(null)
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const topic = context?.lesson ?? context?.course

  useEffect(() => () => request.current?.abort(), [])
  useEffect(() => { if (open && feed.current) feed.current.scrollTop = feed.current.scrollHeight }, [open, messages, busy, error])

  async function ask(question: string) {
    if (!question.trim() || request.current) return
    const next: Message[] = [...messages, { role: 'user', text: question.trim() }]
    const controller = new AbortController()
    request.current = controller
    setMessages(next)
    setDraft('')
    setError('')
    setBusy(true)
    try {
      const history = next.slice(-9)
      if (history[0]?.role === 'assistant') history.shift()
      const response = await fetch('/api/study-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.map(message => ({ ...message, text: message.text.slice(0, 3000) })), context: context && { course: context.course.slice(0, 180), summary: context.summary.slice(0, 750), lesson: context.lesson?.slice(0, 180) } }),
        signal: controller.signal,
      })
      const result = await response.json().catch(() => null)
      if (!response.ok || typeof result?.reply !== 'string') {
        setError(typeof result?.error === 'string' ? result.error : 'The assistant is unavailable right now. Please try again.')
        setMessages(messages)
        setDraft(question)
        return
      }
      const answer: Message = { role: 'assistant', text: result.reply }
      setMessages([...next, answer].slice(-30))
    } catch {
      if (!controller.signal.aborted) {
        setError('Could not reach the assistant. Check your connection and try again.')
        setMessages(messages)
        setDraft(question)
      }
    } finally {
      if (request.current === controller) {
        request.current = null
        setBusy(false)
      }
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void ask(draft)
  }
  function clear() {
    request.current?.abort()
    request.current = null
    setBusy(false)
    setMessages([])
    setDraft('')
    setError('')
    input.current?.focus()
  }
  return <>
    <button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => { dialog.current?.showModal(); setOpen(true) }} className="fixed right-4 bottom-4 z-30 inline-flex min-h-12 items-center gap-2 rounded-full border border-[#344962] bg-[#14253f] px-4 text-sm font-bold text-white shadow-[0_6px_22px_#14253f40] hover:bg-[#294567] sm:right-7 sm:bottom-6"><span className="text-[#edcd8d]"><Spark /></span> AI Study Assistant</button>
    <dialog ref={dialog} onClose={() => setOpen(false)} aria-labelledby="study-assistant-title" className="fixed inset-auto right-0 bottom-0 m-0 h-[min(700px,92dvh)] w-full max-w-none overflow-hidden rounded-t-2xl border border-[#dce1e9] bg-white p-0 text-[#142239] shadow-2xl backdrop:bg-[#0a1729]/50 sm:right-6 sm:bottom-6 sm:h-[min(700px,calc(100dvh-3rem))] sm:w-[440px] sm:rounded-2xl">
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex shrink-0 items-center gap-3 bg-[#14253f] px-4 py-3 text-white">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#edcd8d]/40 bg-[#263853] text-[#edcd8d]"><Spark /></span>
          <div className="min-w-0 flex-1"><h2 id="study-assistant-title" className="font-display text-xl font-bold">AI Study Assistant</h2><p className="text-sm text-[#d9e3ef]">Powered by Gemini</p></div>
          <button type="button" aria-label="Close study assistant" onClick={() => dialog.current?.close()} className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-[#294567]"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg></button>
        </header>
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#e4e8ef] bg-[#f7f8fb] px-4">
          <p className="min-w-0 py-2 text-sm text-[#465773] wrap-break-word">{topic ? <>Studying: <strong>{topic}</strong></> : 'General study chat'}</p>
          <button type="button" onClick={clear} className="min-h-11 shrink-0 rounded-lg px-2 text-sm font-bold text-[#294765] hover:bg-[#e9eef6]">New chat</button>
        </div>
        <div ref={feed} role="log" aria-label="Study conversation" className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          {messages.length === 0 && <>
            <div className="rounded-xl border border-[#e4e9f0] bg-[#f3f6fa] p-4"><p className="font-bold">{topic ? 'What would you like to review?' : 'What are you studying today?'}</p><p className="mt-1 text-sm leading-6 text-[#536077]">Ask for a simpler explanation, practise with a short quiz, or plan your next study session.</p></div>
            <div className="mt-3 flex flex-wrap gap-2">{suggestions.map(suggestion => <button key={suggestion.label} type="button" onClick={() => void ask(context ? suggestion.focused : suggestion.general)} className="min-h-11 rounded-lg border border-[#d8dfe9] px-3 text-left text-sm font-bold text-[#294765] hover:bg-[#edf2f8]">{suggestion.label}</button>)}</div>
          </>}
          {messages.map((message, index) => <div key={index} className={`mb-3 w-fit max-w-[95%] rounded-xl px-3 py-2.5 ${message.role === 'user' ? 'ml-auto bg-[#233c5d] text-white' : 'bg-[#eef2f8] text-[#142239]'}`}><p className="mb-1 text-sm font-bold">{message.role === 'user' ? 'You' : 'Study Assistant'}</p><p className="text-sm leading-6 wrap-break-word whitespace-pre-wrap">{message.text}</p></div>)}
          {busy && <p className="text-sm text-[#536077]">Preparing a reply…</p>}
        </div>
        <form onSubmit={submit} className="shrink-0 border-t border-[#e4e8ef] px-4 pt-3 pb-4">
          {error && <p role="alert" className="mb-2 rounded-lg bg-[#fbefe9] px-3 py-2 text-sm text-[#823b24]">{error}</p>}
          <label htmlFor="study-question" className="sr-only">Your study question</label>
          <div className="flex items-end gap-2">
            <textarea id="study-question" ref={input} rows={2} maxLength={1500} value={draft} onChange={event => setDraft(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form?.requestSubmit() } }} disabled={busy} placeholder="Ask a study question…" className="min-h-12 min-w-0 flex-1 resize-y rounded-lg border border-[#cbd2de] bg-white px-3 py-2 text-sm placeholder:text-[#536077]" />
            <button type="submit" disabled={busy || !draft.trim()} className="min-h-11 rounded-lg bg-[#172944] px-4 text-sm font-bold text-white hover:bg-[#294567] disabled:bg-[#e5eaf2] disabled:text-[#536077]">Send</button>
          </div>
          <p className="mt-2 text-sm leading-5 text-[#536077]">Messages go to Gemini. Keep personal details out and verify important answers with course materials.</p>
        </form>
      </div>
    </dialog>
  </>
}
