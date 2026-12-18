type Props = { tone?: 'light' | 'dark'; showText?: boolean; size?: number }

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="13" className="fill-white" />
      <path d="M15 14 L33 34" className="stroke-brand-600" strokeWidth="5.5" strokeLinecap="round" fill="none" />
      <path d="M15 34 L33 14" className="stroke-saffron-500" strokeWidth="5.5" strokeLinecap="round" fill="none" />
      <path d="M24 14 H33 V23" className="stroke-saffron-500" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  )
}

export default function Logo({ tone = 'light', showText = true, size = 36 }: Props) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark size={size} />
      {showText && (
        <span className={`text-xl font-extrabold tracking-tight ${tone === 'light' ? 'text-white' : 'text-ink'}`}>
          Rozgaar<span className={tone === 'light' ? 'text-saffron-100' : 'text-saffron-500'}>X</span>
        </span>
      )}
    </span>
  )
}