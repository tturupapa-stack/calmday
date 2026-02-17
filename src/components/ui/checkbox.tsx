'use client';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}

export function Checkbox({ checked, onChange, label, disabled }: CheckboxProps) {
  return (
    <label className="flex cursor-pointer items-center gap-2">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`flex h-5 w-5 items-center justify-center rounded border-2 transition-colors ${
          checked
            ? 'border-stone-900 bg-stone-900 text-white'
            : 'border-stone-300 bg-white hover:border-stone-400'
        } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
      >
        {checked && (
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>
      {label && <span className="text-sm text-stone-700">{label}</span>}
    </label>
  );
}
