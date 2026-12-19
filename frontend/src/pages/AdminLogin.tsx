import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { api } from '../api/client'

export default function Login() {
  const navigate = useNavigate()
  const [error, setError] = useState('')

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4">
      <form
        className="grid w-full gap-4 rounded-2xl border border-[#dce1e9] bg-white p-6 shadow"
        onSubmit={async (event: FormEvent<HTMLFormElement>) => {
          event.preventDefault()
          setError('')
          try {
            await api('/auth/login', {
              method: 'POST',
              body: JSON.stringify({
                email: new FormData(event.currentTarget).get('email'),
                password: new FormData(event.currentTarget).get('password'),
              }),
            })
            navigate('/admin')
          } catch (requestError: unknown) {
            setError(requestError instanceof Error ? requestError.message : 'Sign in failed.')
          }
        }}
      >
        <h1 className="text-2xl font-bold">Admin login</h1>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <label className="grid gap-2 text-sm font-bold">Email<input name="email" type="email" required className="min-h-11 rounded-lg border px-3" /></label>
        <label className="grid gap-2 text-sm font-bold">Password<input name="password" type="password" required className="min-h-11 rounded-lg border px-3" /></label>
        <button className="min-h-11 rounded-lg bg-[#172944] font-bold text-white">Sign in</button>
        <Link to="/login" className="text-center text-sm font-semibold text-[#294765] underline">Learner login</Link>
      </form>
    </main>
  )
}
