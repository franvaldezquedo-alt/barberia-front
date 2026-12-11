import { Scissors } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Logo({ to }: { to: string }) {
  return (
    <Link to={to} className="flex items-center gap-2.5">
      <span className="grid size-10 place-items-center rounded-xl bg-marca text-white">
        <Scissors className="size-5" aria-hidden />
      </span>
      <span className="text-xl font-extrabold tracking-tight">La Silla</span>
    </Link>
  )
}
