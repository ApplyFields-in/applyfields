'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';

export interface ComboboxOption {
  value: string;
  label?: string;
  keywords?: string;
  group?: string;
}

interface SearchableComboboxProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: ComboboxOption[];
  placeholder?: string;
  emptyText?: string;
  allowCustom?: boolean;
  className?: string;
}

/**
 * Accessible searchable dropdown that supports picking from preset options or typing a custom value.
 */
export function SearchableCombobox({
  id,
  value,
  onChange,
  options,
  placeholder = 'Search or select...',
  emptyText = 'No matching options found.',
  allowCustom = true,
  className = '',
}: SearchableComboboxProps) {
  const autoId = useId();
  const inputId = id || autoId;
  const containerRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options.slice(0, 50);

    const normalizedQ = q.replace(/[.\s/-]+/g, '');
    const scored: { opt: ComboboxOption; rank: number }[] = [];

    for (const opt of options) {
      const label = (opt.label || opt.value).toLowerCase();
      const val = opt.value.toLowerCase();
      const kw = (opt.keywords || '').toLowerCase();
      const normVal = val.replace(/[.\s/-]+/g, '');
      const normKw = kw.replace(/[.\s/-]+/g, '');

      if (val.startsWith(q) || normVal.startsWith(normalizedQ)) {
        scored.push({ opt, rank: 0 });
      } else if (label.includes(q) || val.includes(q) || normVal.includes(normalizedQ)) {
        scored.push({ opt, rank: 1 });
      } else if (kw.includes(q) || normKw.includes(normalizedQ)) {
        scored.push({ opt, rank: 2 });
      }
    }

    scored.sort((a, b) => a.rank - b.rank);
    return scored.slice(0, 40).map((s) => s.opt);
  }, [options, query]);

  const handleSelect = (selectedValue: string) => {
    onChange(selectedValue);
    setQuery(selectedValue);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setOpen(true);
      return;
    }
    if (!open) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, Math.max(0, filtered.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      if (filtered[activeIndex]) {
        e.preventDefault();
        handleSelect(filtered[activeIndex].value);
      } else if (allowCustom && query.trim()) {
        e.preventDefault();
        handleSelect(query.trim());
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const exactMatch = options.some(
    (o) => o.value.toLowerCase() === query.trim().toLowerCase(),
  );

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3 size-4 text-slate-400" />
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          value={query}
          onFocus={() => {
            setOpen(true);
            setActiveIndex(0);
          }}
          onChange={(e) => {
            const nextVal = e.target.value;
            setQuery(nextVal);
            if (allowCustom) onChange(nextVal);
            setOpen(true);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white pl-9 pr-14 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all"
        />
        <div className="absolute right-2 flex items-center gap-0.5">
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                onChange('');
                setOpen(true);
              }}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              aria-label="Clear input"
            >
              <X className="size-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            aria-label="Toggle options"
            tabIndex={-1}
          >
            <ChevronDown className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {open && (
        <div className="absolute left-0 right-0 z-30 mt-1.5 max-h-56 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
          {filtered.length > 0 ? (
            <ul role="listbox" className="space-y-0.5">
              {filtered.map((opt, idx) => {
                const isSelected = value.toLowerCase() === opt.value.toLowerCase();
                const isHighlighted = idx === activeIndex;
                return (
                  <li key={`${opt.value}-${idx}`}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelect(opt.value);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors ${
                        isSelected
                          ? 'bg-blue-50 text-[#0E7BF4] font-bold'
                          : isHighlighted
                            ? 'bg-slate-100 text-slate-900 font-medium'
                            : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="truncate">
                        {opt.label || opt.value}
                        {opt.group && (
                          <span className="ml-1.5 text-[10px] font-normal text-slate-400">
                            · {opt.group}
                          </span>
                        )}
                      </span>
                      {isSelected && <Check className="size-3.5 shrink-0 text-[#0E7BF4]" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-3 py-2.5 text-xs text-slate-500">
              {emptyText}
            </div>
          )}

          {allowCustom && query.trim() && !exactMatch && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                handleSelect(query.trim());
              }}
              className="mt-1 w-full px-3 py-2 rounded-xl border-t border-slate-100 text-left text-xs font-semibold text-[#0E7BF4] hover:bg-blue-50/70 transition-colors"
            >
              Use &ldquo;{query.trim()}&rdquo;
            </button>
          )}
        </div>
      )}
    </div>
  );
}
