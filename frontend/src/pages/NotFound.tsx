import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-screen max-w-xl place-content-center px-6 text-center">
      <h1 className="text-4xl font-bold">Page not found</h1>
      <Link className="mt-4 underline" to="/">Return home</Link>
    </main>
  )
}
