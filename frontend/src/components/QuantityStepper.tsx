interface Props {
  value: number
  onChange: (value: number) => void
  min?: number
  max: number
  size?: "sm" | "md"
}

export default function QuantityStepper({ value, onChange, min = 1, max, size = "md" }: Props) {
  const box = size === "sm" ? "h-8 w-8 text-base" : "h-10 w-10 text-lg"
  const button = `${box} flex items-center justify-center rounded-lg font-bold text-stone-700 hover:bg-white disabled:opacity-30`

  return (
    <div className="flex items-center rounded-xl bg-stone-100 p-0.5">
      <button className={button} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease">
        −
      </button>
      <span className="w-7 text-center font-semibold tabular-nums">{value}</span>
      <button className={button} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase">
        +
      </button>
    </div>
  )
}
