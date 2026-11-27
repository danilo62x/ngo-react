interface Props {
  value: number // 0..100
  color?: 'brand' | 'success' | 'warning'
  height?: 'sm' | 'md'
}

const FILL = {
  brand: 'bg-brand-500',
  success: 'bg-success-500',
  warning: 'bg-warning-500',
}

/** Generic 0..100 progress bar (budget / project completion). */
export default function ProgressBar({ value, color = 'brand', height = 'md' }: Props) {
  const pct = Math.min(100, Math.max(0, value))
  return (
    <div className={`w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800 ${height === 'sm' ? 'h-1.5' : 'h-2'}`}>
      <div className={`h-full rounded-full transition-all ${FILL[color]}`} style={{ width: `${pct}%` }} />
    </div>
  )
}
