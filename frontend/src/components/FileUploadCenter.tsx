import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { api } from '../api/client'

type UploadOption = { endpoint: string; label: string }
type UploadedFile = {
  id: number
  label: string
  purpose: 'MEMBER_SUBMISSION' | 'CURRICULUM' | 'TEACHING_RESOURCE'
  originalName: string
  mimeType: string
  size: number
  createdAt: string
  ownerName: string
  isOwner: boolean
}

const panel = 'rounded-xl border border-[#e5e7ec] bg-white'
const field = 'min-h-11 w-full rounded-lg border border-[#cbd2de] bg-white px-3 py-2 text-sm text-[#16243b]'
const button = 'inline-flex min-h-10 items-center justify-center rounded-lg bg-[#172944] px-4 py-2 text-sm font-semibold text-white hover:bg-[#294567] disabled:cursor-not-allowed disabled:opacity-60'
const lightButton = 'inline-flex min-h-10 items-center justify-center rounded-lg border border-[#dce1e9] bg-white px-4 py-2 text-sm font-semibold text-[#182b47] hover:bg-[#f2f5fa] disabled:cursor-not-allowed disabled:opacity-60'

function optionsForRoles(roles: string[]): UploadOption[] {
  const hasFullAccess = roles.includes('ADMINISTRATOR') || roles.includes('SUB_ADMIN')
  return [
    ...(hasFullAccess || roles.includes('MEMBER') ? [{ endpoint: '/uploads/member', label: 'Assignment file' }] : []),
    ...(hasFullAccess || roles.includes('CURRICULUM_DESIGNER') ? [{ endpoint: '/uploads/curriculum', label: 'Curriculum material' }] : []),
    ...(hasFullAccess || roles.includes('FACILITATOR') ? [{ endpoint: '/uploads/teaching', label: 'Teaching resource' }] : []),
  ]
}

function purposeLabel(purpose: UploadedFile['purpose']): string {
  if (purpose === 'MEMBER_SUBMISSION') return 'Member submission'
  if (purpose === 'CURRICULUM') return 'Curriculum'
  return 'Teaching resource'
}

function formatSize(bytes: number): string {
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export default function FileUploadCenter({ roles }: { roles: string[] }) {
  const options = useMemo(() => optionsForRoles(roles), [roles])
  const [selectedEndpoint, setSelectedEndpoint] = useState(options[0]?.endpoint ?? '')
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [downloadUrls, setDownloadUrls] = useState<Record<number, string>>({})
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!options.some(option => option.endpoint === selectedEndpoint)) {
      setSelectedEndpoint(options[0]?.endpoint ?? '')
    }
  }, [options, selectedEndpoint])

  async function loadFiles() {
    try {
      const result = await api<{ files: UploadedFile[] }>('/uploads')
      setFiles(result.files)
      setError('')
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : 'Could not load files.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void loadFiles() }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const file = formData.get('file')
    if (!(file instanceof File) || !selectedEndpoint) {
      setError('Choose a file and an upload purpose.')
      return
    }

    const uploadData = new FormData()
    uploadData.append('file', file)
    uploadData.append('label', String(formData.get('label') ?? ''))
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await api(selectedEndpoint, { method: 'POST', body: uploadData })
      form.reset()
      setMessage('File uploaded successfully.')
      await loadFiles()
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : 'File upload failed.')
    } finally {
      setBusy(false)
    }
  }

  async function getDownloadUrl(file: UploadedFile) {
    setError('')
    try {
      const result = await api<{ url: string; expiresIn: number }>(`/uploads/${file.id}/download`)
      setDownloadUrls(previous => ({ ...previous, [file.id]: result.url }))
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : 'Could not create a secure download link.')
    }
  }

  async function deleteFile(file: UploadedFile) {
    setError('')
    setMessage('')
    try {
      await api(`/uploads/${file.id}`, { method: 'DELETE' })
      setFiles(previous => previous.filter(item => item.id !== file.id))
      setDownloadUrls(previous => {
        const next = { ...previous }
        delete next[file.id]
        return next
      })
      setMessage('File deleted.')
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : 'Could not delete the file.')
    }
  }

  return (
    <div className="grid gap-5">
      {options.length > 0 && (
        <form onSubmit={submit} className={`${panel} grid gap-4 p-4 sm:p-5`}>
          <div>
            <h2 className="font-bold">Upload a file</h2>
            <p className="mt-1 text-sm text-[#536077]">PDF, JPEG, PNG, or WebP · maximum 5 MB. Files are stored privately.</p>
          </div>
          {options.length > 1 && (
            <label className="grid gap-2 text-sm font-semibold">
              File purpose
              <select className={field} value={selectedEndpoint} onChange={event => setSelectedEndpoint(event.target.value)}>
                {options.map(option => <option key={option.endpoint} value={option.endpoint}>{option.label}</option>)}
              </select>
            </label>
          )}
          <label className="grid gap-2 text-sm font-semibold">
            Title
            <input name="label" className={field} required maxLength={120} />
          </label>
          <label className="grid gap-2 text-sm font-semibold">
            File
            <input name="file" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" className="block min-h-11 w-full rounded-lg border border-[#cbd2de] bg-white px-3 py-2 text-sm" required />
          </label>
          <button type="submit" className={`${button} justify-self-start`} disabled={busy || !selectedEndpoint}>
            {busy ? 'Uploading…' : 'Upload file'}
          </button>
        </form>
      )}

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {message && <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{message}</p>}

      <section className={`${panel} overflow-hidden`}>
        <div className="border-b border-[#e8ebf0] px-4 py-3">
          <h2 className="font-bold">Available files</h2>
          <p className="text-sm text-[#536077]">Your files and shared learning materials you are authorized to access. Secure download links expire after 5 minutes.</p>
        </div>
        {loading ? (
          <p role="status" className="p-4 text-sm text-[#536077]">Loading files…</p>
        ) : files.length === 0 ? (
          <p className="p-4 text-sm text-[#536077]">No files available yet.</p>
        ) : (
          <ul className="divide-y divide-[#e8ebf0]">
            {files.map(file => (
              <li key={file.id} className="flex flex-wrap items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold">{file.label}</p>
                  <p className="mt-1 break-words text-sm text-[#536077]">
                    {file.originalName} · {purposeLabel(file.purpose)} · {formatSize(file.size)}
                  </p>
                  {!file.isOwner && <p className="text-xs text-[#68758a]">Uploaded by {file.ownerName}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {downloadUrls[file.id] && <a className={lightButton} href={downloadUrls[file.id]} target="_blank" rel="noopener noreferrer">Open file</a>}
                  <button className={lightButton} type="button" onClick={() => void getDownloadUrl(file)}>{downloadUrls[file.id] ? 'Refresh link' : 'Secure download'}</button>
                  {(file.isOwner || roles.includes('ADMINISTRATOR') || roles.includes('SUB_ADMIN')) && <button className={lightButton} type="button" onClick={() => void deleteFile(file)}>Delete</button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
