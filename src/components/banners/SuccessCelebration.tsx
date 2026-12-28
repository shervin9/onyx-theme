import React from 'react'

const COLORS = ['var(--brand)', 'var(--deal)', '#22c55e', '#38bdf8', '#facc15']

/** تیک متحرک با چند ذرهٔ کاغذرنگی؛ فقط SVG و CSS، یک‌بار اجرا می‌شود. */
export const SuccessCelebration = () => (
  <div aria-hidden className="fx-success relative mx-auto grid size-20 place-items-center">
    {Array.from({ length: 14 }, (_, i) => (
      <span
        className="fx-confetti"
        key={i}
        style={
          {
            '--a': `${(360 / 14) * i}deg`,
            '--c': COLORS[i % COLORS.length],
            '--dist': `${46 + (i % 3) * 12}px`,
            '--i': i,
          } as React.CSSProperties
        }
      />
    ))}
    <svg className="size-20" fill="none" viewBox="0 0 80 80">
      <circle
        className="fx-check-circle"
        cx="40"
        cy="40"
        r="36"
        stroke="currentColor"
        strokeWidth="5"
      />
      <path
        className="fx-check-mark"
        d="M25 41.5 35.5 52 56 30"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="6"
      />
    </svg>
  </div>
)
