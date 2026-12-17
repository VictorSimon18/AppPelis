import { todayISO } from '../lib/date'

interface Props {
  /** null significa «no me acuerdo». */
  value: string | null
  onChange: (value: string | null) => void
}

export function DateField({ value, onChange }: Props) {
  return (
    <div>
      {value !== null && (
        <label className="field">
          <span>Fecha en que la vimos</span>
          <input type="date" value={value} onChange={(event) => onChange(event.target.value)} required />
        </label>
      )}
      <label className="check">
        <input
          type="checkbox"
          checked={value === null}
          onChange={(event) => onChange(event.target.checked ? null : todayISO())}
        />
        No me acuerdo de cuándo la vimos
      </label>
    </div>
  )
}
