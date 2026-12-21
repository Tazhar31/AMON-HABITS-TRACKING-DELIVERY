import { Target, Layers3, ShieldCheck } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'

export default function About() {
  const { openOnboarding } = useOutletContext()
  return (
    <div>
      <section className="page-heading"><div><p className="panel-eyebrow">About Amon</p><h1 className="text-3xl font-semibold tracking-tight">A calmer way to build consistency.</h1></div></section>
      <section className="about-grid">
        <div className="about-feature"><Target size={20} /><h2>Focused progress</h2><p>Amon turns daily intentions into clear, measurable routines without adding noise to your day.</p></div>
        <div className="about-feature"><Layers3 size={20} /><h2>Built for rhythm</h2><p>Weekly patterns and completion history help you understand consistency over perfection.</p></div>
        <div className="about-feature"><ShieldCheck size={20} /><h2>Private by design</h2><p>Your habit data stays in this browser using local storage. No account or remote database is required.</p></div>
      </section>
      <section className="panel mt-4 max-w-3xl"><p className="panel-eyebrow">How to use it</p><div className="mt-5 space-y-5 text-sm leading-7 text-slate-400"><p><strong className="text-slate-200">1. Create.</strong> Add a routine and choose the weekdays that suit your week.</p><p><strong className="text-slate-200">2. Check in.</strong> Mark a scheduled habit complete from the dashboard or its detail page.</p><p><strong className="text-slate-200">3. Reflect.</strong> Review schedule-aware streaks, history, heatmaps, and weekly or monthly reports.</p><p><strong className="text-slate-200">4. Adjust.</strong> Pause or archive routines that no longer fit, then resume or restore them later.</p></div></section>
      <section className="panel mt-4 max-w-3xl">
        <p className="panel-eyebrow">Need a refresher?</p>
        <h2 className="panel-title mt-1">Review the Amon workflow</h2>
        <p className="mt-2 text-xs leading-5 text-slate-400">A short guide to scheduling habits, checking in, and reading your consistency reports.</p>
        <button type="button" className="secondary-button mt-4" onClick={openOnboarding}>Open getting started guide</button>
      </section>
    </div>
  )
}
