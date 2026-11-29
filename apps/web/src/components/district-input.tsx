'use client';

import { INDIA_DISTRICTS } from '@/lib/india-districts';

/**
 * District field for a chosen state. A native <datalist> gives filter-as-you-type suggestions
 * while still accepting free text, so a missing/new district or a state without a list still works.
 */
export function DistrictInput({
  stateCode,
  value,
  onChange,
  id,
  className,
  placeholder,
  'aria-invalid': ariaInvalid,
}: {
  stateCode: string;
  value: string;
  onChange: (v: string) => void;
  id?: string;
  className?: string;
  placeholder?: string;
  'aria-invalid'?: boolean;
}) {
  const list = INDIA_DISTRICTS[stateCode] ?? [];
  const listId = `districts-${stateCode || 'none'}`;
  return (
    <>
      <input
        id={id}
        type="text"
        list={list.length ? listId : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? (stateCode ? 'Choose or type your district' : 'Select a state first')}
        className={className}
        aria-invalid={ariaInvalid}
        autoComplete="off"
      />
      {list.length > 0 && (
        <datalist id={listId}>
          {list.map((d) => (
            <option key={d} value={d} />
          ))}
        </datalist>
      )}
    </>
  );
}
