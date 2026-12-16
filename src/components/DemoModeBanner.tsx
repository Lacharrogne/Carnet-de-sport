import { Link } from 'react-router-dom'

export default function DemoModeBanner() {
  return (
    <section className="border-b-2 border-slate-900 bg-amber-300 px-6 py-4 text-slate-900">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-black">
            Mode démo
          </p>

          <p className="text-sm text-slate-800">
            Tu peux tester l’application, mais tes modifications ne seront pas sauvegardées.
          </p>
        </div>

        <Link
          to="/auth"
          className="rounded-full bg-azur-400 px-5 py-3 text-center text-sm font-black text-white shadow-sm transition hover:bg-azur-500"
        >
          Se connecter pour sauvegarder
        </Link>
      </div>
    </section>
  )
}