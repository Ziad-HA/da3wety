type IconProps = { className?: string }

export function LogoMark({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".55" />
      <g fill="none" stroke="currentColor" strokeWidth="1.35">
        <ellipse cx="24" cy="15.5" rx="5.2" ry="8" />
        <ellipse cx="31.4" cy="20" rx="5.2" ry="8" transform="rotate(60 31.4 20)" />
        <ellipse cx="31.4" cy="28" rx="5.2" ry="8" transform="rotate(120 31.4 28)" />
        <ellipse cx="24" cy="32.5" rx="5.2" ry="8" />
        <ellipse cx="16.6" cy="28" rx="5.2" ry="8" transform="rotate(60 16.6 28)" />
        <ellipse cx="16.6" cy="20" rx="5.2" ry="8" transform="rotate(120 16.6 20)" />
      </g>
      <circle cx="24" cy="24" r="3" fill="#C6A15B" />
    </svg>
  )
}

export function Chevron({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function IconPen({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 20l1.2-4.2L16.4 4.6a1.6 1.6 0 0 1 2.2 0l.8.8a1.6 1.6 0 0 1 0 2.2L8.2 18.8z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M13.8 6.2l4 4" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

export function IconLink({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10 13a5 5 0 0 0 7.1.1l1.4-1.5a5 5 0 0 0-7.1-7.1L10 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M14 11a5 5 0 0 0-7.1-.1L5.5 12.4a5 5 0 0 0 7.1 7.1L14 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function IconStory({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="7" y="3" width="10" height="18" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 18.5h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function IconWallet({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="6" width="18" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3 10h18" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="16.5" cy="14.5" r="1" fill="currentColor" />
    </svg>
  )
}

export function IconCard({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5.5" width="18" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3 9.5h18" stroke="currentColor" strokeWidth="1.6" />
      <path d="M6.5 14.5h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function IconBank({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 10h16M6 10v7M12 10v7M18 10v7M4 17h16M12 4l8 6H4z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

export function WhatsAppIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12.04 3C7.31 3 3.5 6.76 3.5 11.42c0 1.48.4 2.92 1.15 4.19L3.4 21l5.55-1.2a8.7 8.7 0 0 0 3.09.56h.01c4.73 0 8.54-3.76 8.54-8.42C20.59 6.76 16.77 3 12.04 3zm4.96 11.9c-.21.58-1.2 1.1-1.67 1.16-.43.06-.97.09-1.57-.1-.36-.11-.83-.27-1.43-.53-2.52-1.09-4.16-3.63-4.29-3.8-.12-.17-1.02-1.36-1.02-2.59s.64-1.84.87-2.09c.21-.23.47-.29.63-.29h.45c.14 0 .34-.05.53.4.21.5.71 1.73.77 1.86.06.12.1.27.02.43-.08.17-.12.27-.24.41-.12.14-.25.32-.36.43-.12.12-.24.24-.1.47.14.23.62 1.02 1.33 1.65.92.82 1.69 1.08 1.93 1.2.24.12.38.1.52-.06.14-.17.6-.7.76-.94.16-.23.32-.2.53-.12.21.08 1.35.64 1.58.75.23.12.39.17.45.27.06.1.06.58-.15 1.16z"
      />
    </svg>
  )
}

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const

export function IconHeart({ className, filled }: IconProps & { filled?: boolean }) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path {...line} fill={filled ? "currentColor" : "none"} d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z" /></svg>
}
export function IconCheck({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path {...line} d="m5 12.5 4.5 4.5L19 7.5" /></svg>
}
export function IconUserCard({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><rect {...line} x="3" y="5" width="18" height="14" rx="2.5" /><circle {...line} cx="9" cy="11" r="2" /><path {...line} d="M6 16c.5-1.6 1.6-2.3 3-2.3s2.5.7 3 2.3M14.5 10H18M14.5 14H18" /></svg>
}
export function IconReplies({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path {...line} d="M4 20V10M10 20V4M16 20v-7M21 20H3" /></svg>
}
export function IconPin({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path {...line} d="M12 21s-6.5-5.7-6.5-11a6.5 6.5 0 0 1 13 0c0 5.3-6.5 11-6.5 11Z" /><circle {...line} cx="12" cy="10" r="2.3" /></svg>
}
export function IconMusic({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path {...line} d="M9 18V5l10-2v13" /><circle {...line} cx="6.5" cy="18" r="2.5" /><circle {...line} cx="16.5" cy="16" r="2.5" /></svg>
}
export function IconCamera({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path {...line} d="M4 8h3l1.5-2.5h7L17 8h3v11H4Z" /><circle {...line} cx="12" cy="13" r="3.2" /></svg>
}
