interface Props<T extends string> {
  legend: string
  name: string
  value: T
  options: [value: T, label: string][]
  onChange: (value: T) => void
}

/** Grupo de opciones excluyentes: radios nativos con aspecto de botones. */
export function Segmented<T extends string>({ legend, name, value, options, onChange }: Props<T>) {
  return (
    <fieldset className="segmented">
      <legend className="visually-hidden">{legend}</legend>
      {options.map(([option, label]) => (
        <label key={option}>
          <input
            type="radio"
            name={name}
            checked={value === option}
            onChange={() => onChange(option)}
          />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  )
}
