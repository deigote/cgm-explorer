export function PageSize({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="page-size">
      {label}
      <input
        key={value}
        type="text"
        inputMode="numeric"
        list={`${id}-choices`}
        defaultValue={String(value)}
        aria-label={label}
        onBlur={(e) => {
          const n = Number(e.currentTarget.value);
          if (Number.isInteger(n) && n >= 1 && n <= 100) onChange(n);
          else e.currentTarget.value = String(value);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
      <datalist id={`${id}-choices`}>
        <option value="5" />
        <option value="10" />
        <option value="15" />
      </datalist>
    </label>
  );
}
