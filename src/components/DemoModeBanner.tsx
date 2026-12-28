import { Link } from 'react-router-dom'

/** Bandeau du mode démo : rappelle que rien n'est enregistré. */
export default function DemoModeBanner() {
  return (
    <section aria-label="Mode démo" className="pop-demo">
      <div className="pop-demo-row">
        <p>
          <span className="font-black">Mode démo&nbsp;:</span> des séances d’exemple
          pour tester. Rien n’est enregistré.
        </p>
        <Link to="/auth?inscription" className="pop-btn pop-btn-primary pop-btn-sm">
          Créer mon carnet (14 jours offerts)
        </Link>
      </div>
    </section>
  )
}
