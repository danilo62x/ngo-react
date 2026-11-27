import IconBase from '@/components/ui/IconBase'

interface Props {
  value: string | number
  label: string
  icon: string
}

/** Big number + label, used on the public site impact section. */
export default function ImpactStat({ value, label, icon }: Props) {
  return (
    <div className="flex flex-col items-center text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
        <IconBase name={icon} size={26} />
      </span>
      <span className="mt-4 text-3xl font-bold text-heading sm:text-4xl">{value}</span>
      <span className="mt-1 text-sm text-muted">{label}</span>
    </div>
  )
}
