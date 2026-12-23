import { useEffect, useState } from 'react'
import { api } from '../api/client'

type ManagedUser = {
  id: number
  name: string
  email: string
  status: 'ACTIVE' | 'INACTIVE'
  mustChangePassword: boolean
  roles: string[]
}

type UserListResponse = {
  users: ManagedUser[]
  assignableRoles: string[]
  isMainAdmin: boolean
  mainAdminEmail: string
}

const panel = 'rounded-xl border border-[#e5e7ec] bg-white'
const button = 'inline-flex min-h-10 items-center justify-center rounded-lg bg-[#172944] px-4 py-2 text-sm font-semibold text-white hover:bg-[#294567] disabled:cursor-not-allowed disabled:opacity-50'
const lightButton = 'inline-flex min-h-10 items-center justify-center rounded-lg border border-[#dce1e9] bg-white px-3 py-2 text-sm font-semibold text-[#182b47] hover:bg-[#f2f5fa] disabled:cursor-not-allowed disabled:opacity-50'

function roleLabel(role: string): string {
  return role.split('_').map(word => word[0] + word.slice(1).toLowerCase()).join(' ')
}

export default function RoleManagement() {
  const [users, setUsers] = useState<ManagedUser[]>([])
  const [assignableRoles, setAssignableRoles] = useState<string[]>([])
  const [selectedRoles, setSelectedRoles] = useState<Record<number, string[]>>({})
  const [isMainAdmin, setIsMainAdmin] = useState(false)
  const [mainAdminEmail, setMainAdminEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState<number | null>(null)
  const [temporaryPasswords, setTemporaryPasswords] = useState<Record<number, string>>({})
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function loadUsers() {
    try {
      const result = await api<UserListResponse>('/role-management/users')
      setUsers(result.users)
      setAssignableRoles(result.assignableRoles)
      setIsMainAdmin(result.isMainAdmin)
      setMainAdminEmail(result.mainAdminEmail)
      setSelectedRoles(Object.fromEntries(result.users.map(user => [user.id, user.roles.filter(role => result.assignableRoles.includes(role))])))
      setError('')
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : 'Could not load client accounts.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void loadUsers() }, [])

  function updateSelection(user: ManagedUser, role: string, checked: boolean) {
    setSelectedRoles(previous => {
      const selected = previous[user.id] ?? []
      if (role === 'SUB_ADMIN') {
        return { ...previous, [user.id]: checked ? ['SUB_ADMIN'] : [] }
      }

      const withoutSubAdmin = selected.filter(item => item !== 'SUB_ADMIN')
      const next = checked
        ? [...withoutSubAdmin, role]
        : withoutSubAdmin.filter(item => item !== role)
      return { ...previous, [user.id]: next }
    })
  }

  async function saveRoles(user: ManagedUser) {
    setSavingId(user.id)
    setError('')
    setMessage('')
    try {
      const result = await api<{ user: ManagedUser }>(`/role-management/users/${user.id}/roles`, {
        method: 'PUT',
        body: JSON.stringify({ roles: selectedRoles[user.id] ?? [] }),
      })
      setUsers(previous => previous.map(item => item.id === user.id ? result.user : item))
      setSelectedRoles(previous => ({ ...previous, [user.id]: result.user.roles.filter(role => assignableRoles.includes(role)) }))
      setMessage(`Roles updated for ${user.name}.`)
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : 'Could not update roles.')
    } finally {
      setSavingId(null)
    }
  }

  async function toggleStatus(user: ManagedUser) {
    const status = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    setSavingId(user.id)
    setError('')
    setMessage('')
    try {
      await api(`/role-management/users/${user.id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      })
      setUsers(previous => previous.map(item => item.id === user.id ? { ...item, status } : item))
      setMessage(`${user.name} is now ${status.toLowerCase()}.`)
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : 'Could not update account status.')
    } finally {
      setSavingId(null)
    }
  }

  async function issueTemporaryPassword(user: ManagedUser) {
    setSavingId(user.id)
    setError('')
    setMessage('')
    setTemporaryPasswords(previous => {
      const next = { ...previous }
      delete next[user.id]
      return next
    })
    try {
      const result = await api<{ temporaryPassword: string }>(`/role-management/users/${user.id}/temporary-password`, {
        method: 'POST',
      })
      setTemporaryPasswords(previous => ({ ...previous, [user.id]: result.temporaryPassword }))
      setUsers(previous => previous.map(item => item.id === user.id ? { ...item, mustChangePassword: true } : item))
      setMessage(`A one-time temporary password was issued for ${user.name}.`)
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : 'Could not issue a temporary password.')
    } finally {
      setSavingId(null)
    }
  }

  if (loading) return <p role="status" className="rounded-xl border border-[#e5e7ec] bg-white p-5 text-sm text-[#536077]">Loading client accounts…</p>

  return (
    <div className="grid gap-4">
      <section className={`${panel} p-4 sm:p-5`}>
        <h2 className="font-bold">Client access and roles</h2>
        <p className="mt-1 text-sm text-[#536077]">
          Assign up to three roles per client. The sub-administrator role is exclusive, limited to one account, and only the main administrator can appoint or replace it. The main administrator account cannot be changed here.
        </p>
        <p className="mt-2 text-sm font-semibold text-[#294765]">Main administrator: {mainAdminEmail}</p>
      </section>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {message && <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{message}</p>}

      {users.length === 0 ? (
        <p className={`${panel} p-5 text-sm text-[#536077]`}>No client accounts are registered yet.</p>
      ) : users.map(user => {
        const isMainAccount = user.email.toLowerCase() === mainAdminEmail.toLowerCase()
          || user.roles.includes('ADMINISTRATOR')
        const isSubAdmin = user.roles.includes('SUB_ADMIN')
        const isProtected = isMainAccount || (isSubAdmin && !isMainAdmin)
        const selected = selectedRoles[user.id] ?? []
        const regularRoleCount = selected.filter(role => role !== 'SUB_ADMIN').length

        return (
          <section key={user.id} className={`${panel} p-4 sm:p-5`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="break-words font-bold">{user.name}</h3>
                <p className="break-all text-sm text-[#536077]">{user.email}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {user.roles.length
                    ? user.roles.map(role => <span key={role} className="rounded-md bg-[#edf2f8] px-2.5 py-1 text-xs font-bold text-[#294765]">{roleLabel(role)}</span>)
                    : <span className="text-xs text-[#68758a]">No roles assigned</span>}
                  <span className={`rounded-md px-2.5 py-1 text-xs font-bold ${user.status === 'ACTIVE' ? 'bg-green-50 text-green-800' : 'bg-[#f1f2f5] text-[#596273]'}`}>{roleLabel(user.status)}</span>
                  {user.mustChangePassword && <span className="rounded-md bg-[#fff4dc] px-2.5 py-1 text-xs font-bold text-[#82520e]">Password change required</span>}
                  {isMainAccount && <span className="rounded-md bg-[#fff4dc] px-2.5 py-1 text-xs font-bold text-[#82520e]">Protected main account</span>}
                  {isSubAdmin && <span className="rounded-md bg-[#fff4dc] px-2.5 py-1 text-xs font-bold text-[#82520e]">Sub-administrator</span>}
                </div>
              </div>
              {!isMainAccount && (
                <button className={lightButton} type="button" disabled={savingId === user.id || isProtected} onClick={() => void toggleStatus(user)}>
                  {user.status === 'ACTIVE' ? 'Deactivate account' : 'Activate account'}
                </button>
              )}
            </div>

            {isProtected ? (
              <p className="mt-4 text-sm text-[#536077]">
                {isMainAccount ? 'The main administrator’s access is reserved and cannot be changed.' : 'Only the main administrator can change this account.'}
              </p>
            ) : (
              <>
              <div className="mt-4 rounded-lg border border-[#e5e7ec] bg-[#f8fafc] p-3">
                <p className="text-sm font-semibold">Client sign-in</p>
                <p className="mt-1 text-xs leading-5 text-[#536077]">
                  Issue a unique temporary password. The client must change it before using the learning portal.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button className={lightButton} type="button" disabled={savingId === user.id || user.status !== 'ACTIVE'} onClick={() => void issueTemporaryPassword(user)}>
                    {savingId === user.id ? 'Issuing…' : user.mustChangePassword ? 'Issue new temporary password' : 'Issue temporary password'}
                  </button>
                  {temporaryPasswords[user.id] && (
                    <code className="select-all rounded-md border border-[#dce1e9] bg-white px-3 py-2 text-sm font-bold tracking-wide text-[#182b47]">
                      {temporaryPasswords[user.id]}
                    </code>
                  )}
                </div>
                {temporaryPasswords[user.id] && <p className="mt-2 text-xs text-[#82520e]">Shown only in this screen. Share it directly with the client; issuing another password will invalidate this one.</p>}
              </div>
                <fieldset className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  <legend className="mb-2 text-sm font-semibold">Assignable roles · {isMainAdmin ? 'including the sub-administrator seat' : 'up to 3 per client'}</legend>
                  {assignableRoles.map(role => {
                    const checked = selected.includes(role)
                    const standardLimitReached = role !== 'SUB_ADMIN' && regularRoleCount >= 3 && !checked
                    const disabled = !isMainAdmin && role === 'SUB_ADMIN'
                    return (
                      <label key={role} className={`flex min-h-11 items-center gap-2 rounded-lg border border-[#e5e7ec] px-3 text-sm ${disabled ? 'opacity-50' : ''}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={disabled || standardLimitReached || savingId === user.id}
                          onChange={event => updateSelection(user, role, event.target.checked)}
                        />
                        {roleLabel(role)}
                      </label>
                    )
                  })}
                </fieldset>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-[#536077]">{selected.includes('SUB_ADMIN') ? 'Sub-administrator has full platform permissions and no additional roles.' : `${regularRoleCount} of 3 roles selected.`}</p>
                  <button className={button} type="button" disabled={savingId === user.id} onClick={() => void saveRoles(user)}>
                    {savingId === user.id ? 'Saving…' : 'Save access'}
                  </button>
                </div>
              </>
            )}
          </section>
        )
      })}
    </div>
  )
}
