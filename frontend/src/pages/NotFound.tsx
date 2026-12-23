import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-content-center bg-[#07182d] px-6 text-center text-white">
      <h1 className="text-4xl font-bold">Page not found</h1>
      <Link className="mt-4 underline" to="/">Return home</Link>
    </main>
  )
}
