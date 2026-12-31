const base = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const
export const Heart = ({ filled = false }: { filled?: boolean }) => (
  <svg {...base} fill={filled ? 'currentColor' : 'none'}><path d="M12 20.3S3.6 15.4 3.6 9.3A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.4 2.6c0 6.1-8.4 11-8.4 11Z" /></svg>
)
export const Plus = () => <svg {...base}><path d="M12 5v14M5 12h14" /></svg>
export const Minus = () => <svg {...base}><path d="M5 12h14" /></svg>
export const Close = () => <svg {...base}><path d="m6 6 12 12M18 6 6 18" /></svg>
export const Check = () => <svg {...base} strokeWidth={2.4}><path d="m5 12.5 4.6 4.6L19 7.5" /></svg>
export const Rotate = () => <svg {...base}><path d="M3.5 12c0-2.5 3.8-4.5 8.5-4.5s8.500 2 8.500 4.500-3.800 4.500-8.500 4.500" /><path d="m14.500 13.700-3 2.800 3 2.800" /></svg>
export const Search = () => <svg {...base}><circle cx="11" cy="11" r="6.500" /><path d="m16 16 4.500 4.500" /></svg>
