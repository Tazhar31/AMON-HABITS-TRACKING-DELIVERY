import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react'
import { useDialogBehavior } from '../../hooks/useDialogBehavior'

const steps = [
  { title: 'Create a habit', description: 'Start with one clear routine that matters to you. Choose a category and add an optional progress target.' },
  { title: 'Choose your days', description: 'Set the weekdays that fit your rhythm. Your weekly frequency always follows the days you select.' },
  { title: 'Check in as you go', description: 'Mark a scheduled habit complete from the dashboard or its detail page. Your history stays on this device.' },
  { title: 'Review consistency', description: 'Use the heatmap, schedule-aware streaks, and completion history to see the patterns behind your progress.' },
  { title: 'Understand your progress', description: 'Compare weekly and monthly reports, then adjust your routines when your schedule changes.' },
]

export default function OnboardingGuide({ onClose }) {
  const [activeStep, setActiveStep] = useState(0)
  const closeRef = useRef(null)
  const { closing, close, dialogRef } = useDialogBehavior(onClose, closeRef)
  const step = steps[activeStep]
  const lastStep = activeStep === steps.length - 1

  return (
    <div
      className={`modal-backdrop ${closing ? 'modal-closing' : ''}`}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <section
        ref={dialogRef}
        className={`modal onboarding-modal ${closing ? 'modal-panel-closing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
        tabIndex={-1}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="panel-eyebrow">Getting started · {String(activeStep + 1).padStart(2, '0')} / {steps.length}</p>
            <h2 className="mt-1 text-xl font-semibold" id="onboarding-title">{step.title}</h2>
          </div>
          <button ref={closeRef} type="button" className="icon-button" onClick={close} aria-label="Skip getting started">
            <X size={18} />
          </button>
        </div>
        <div className="onboarding-progress" aria-label={`Step ${activeStep + 1} of ${steps.length}`}>
          {steps.map((item, index) => (
            <span key={item.title} className={index <= activeStep ? 'onboarding-progress-active' : ''} />
          ))}
        </div>
        <p className="onboarding-description">{step.description}</p>
        <div className="mt-7 flex items-center justify-between gap-3">
          <button type="button" className="text-button onboarding-skip" onClick={close}>Skip guide</button>
          <div className="flex gap-2">
            {activeStep > 0 && (
              <button type="button" className="secondary-button" onClick={() => setActiveStep((current) => current - 1)}>
                <ArrowLeft size={15} />Back
              </button>
            )}
            {lastStep ? (
              <button type="button" className="primary-button" onClick={close}><Check size={15} />Finish</button>
            ) : (
              <button type="button" className="primary-button" onClick={() => setActiveStep((current) => current + 1)}>
                Continue<ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
