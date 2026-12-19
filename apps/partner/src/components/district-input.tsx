'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin, Search, X } from 'lucide-react';
import { INDIA_DISTRICTS } from '@/lib/india-districts';

/**
 * Searchable district selector for a chosen Indian state/UT.
 * Displays a filterable list of official districts while still allowing
 * free-text entry if a newly formed or unlisted district is typed.
 */
export function DistrictInput({
  stateCode,
  value,
  onChange,
  id,
  className,
  placeholder,
  required,
}: {
  stateCode: string;
  value: string;
  onChange: (v: string) => void;
  id?: string;
  className?: string;
  placeholder?: string;
  required?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const normalizedCode = (stateCode || '').trim().toUpperCase();
  const allDistricts = useMemo(() => INDIA_DISTRICTS[normalizedCode] ?? [], [normalizedCode]);

  const filtered = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return allDistricts;
    return allDistricts.filter((d) => d.toLowerCase().includes(q));
  }, [allDistricts, value]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          required={required}
          value={value}
          onFocus={() => {
            if (allDistricts.length > 0) setOpen(true);
          }}
          onChange={(e) => {
            onChange(e.target.value);
            if (allDistricts.length > 0) setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
            if (e.key === 'Enter' && open && filtered.length > 0) {
              e.preventDefault();
              onChange(filtered[0]);
              setOpen(false);
            }
          }}
          placeholder={
            placeholder ??
            (normalizedCode
              ? allDistricts.length > 0
                ? `Select or type district (${allDistricts.length})`
                : 'Type your district'
              : 'Select a state first')
          }
          className={`${className ?? ''} pr-14`}
          autoComplete="off"
        />

        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange('');
                if (allDistricts.length > 0) setOpen(true);
              }}
              aria-label="Clear district"
              className="rounded-lg p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          {allDistricts.length > 0 && (
            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              aria-label="Toggle district list"
              className="rounded-lg p-1 text-slate-400 hover:text-[#18181b] hover:bg-zinc-100 transition-colors"
            >
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-150 ${open ? 'rotate-180 text-[#18181b]' : ''}`}
              />
            </button>
          )}
        </div>
      </div>

      {open && allDistricts.length > 0 && (
        <div className="absolute left-0 right-0 z-40 mt-1.5 rounded-2xl border border-[#c4d2e3] bg-white shadow-xl overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-[#F8FBFF] px-3 py-2 text-[11px] font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Search className="h-3 w-3 text-[#18181b]" />
              {filtered.length} of {allDistricts.length} districts
            </span>
            <span className="text-[10px] text-slate-400">Type to filter</span>
          </div>

          <ul role="listbox" className="max-h-56 overflow-y-auto p-1.5 space-y-0.5">
            {filtered.length > 0 ? (
              filtered.map((d) => {
                const isSelected = d.toLowerCase() === value.trim().toLowerCase();
                return (
                  <li key={d}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onChange(d);
                        setOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors ${
                        isSelected
                          ? 'bg-[#f4f4f5] text-[#18181b] font-bold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 truncate">
                        <MapPin className={`h-3.5 w-3.5 shrink-0 ${isSelected ? 'text-[#18181b]' : 'text-slate-400'}`} />
                        <span className="truncate">{d}</span>
                      </span>
                      {isSelected && <Check className="h-3.5 w-3.5 text-[#18181b] shrink-0" />}
                    </button>
                  </li>
                );
              })
            ) : (
              <li className="px-3 py-3 text-xs text-slate-500 text-center">
                No matching district. Keep typing to use{' '}
                <strong className="text-slate-800">&ldquo;{value.trim()}&rdquo;</strong>.
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
