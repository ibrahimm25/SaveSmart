import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { categoryLabels, getAutocompleteGroups } from '../services/catalog';
import type { Category, Item } from '../types';

const categoryStyles: Record<Category, { icon: string; tone: string }> = {
  groceries: { icon: '🥑', tone: 'bg-emerald-50 text-emerald-800' },
  gas: { icon: '⛽', tone: 'bg-amber-50 text-amber-800' },
  haircuts: { icon: '✂️', tone: 'bg-violet-50 text-violet-800' },
  food: { icon: '🍽️', tone: 'bg-orange-50 text-orange-800' },
};

interface ProductSearchProps {
  variant?: 'nav' | 'hero';
  placeholder?: string;
}

export function ProductSearch({ variant = 'nav', placeholder = 'Search milk, gas, haircuts...' }: ProductSearchProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const groups = query.trim().length ? getAutocompleteGroups(query) : [];
  const hasSuggestions = open && query.trim().length > 0;
  const hero = variant === 'hero';

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (wrapper.current && !wrapper.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  const selectItem = (item: Item) => {
    setOpen(false);
    setQuery(item.name);
    navigate(`/results/${item.id}`);
  };

  return (
    <div className={`relative w-full ${hero ? 'max-w-[680px]' : 'max-w-[420px]'}`} ref={wrapper}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (groups[0]?.items[0]) selectItem(groups[0].items[0]);
          else setOpen(true);
        }}
        className={`flex items-center gap-3 rounded-2xl border bg-white transition focus-within:border-leaf focus-within:ring-4 focus-within:ring-leaf/10 ${
          hero ? 'h-[68px] border-forest/10 px-5 shadow-soft' : 'h-11 border-forest/10 px-3'
        }`}
      >
        <Search className={`shrink-0 text-leaf ${hero ? 'h-5 w-5' : 'h-[17px] w-[17px]'}`} aria-hidden />
        <input
          aria-label="Search products and services"
          aria-expanded={hasSuggestions}
          aria-controls="search-suggestions"
          role="combobox"
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          className={`min-w-0 flex-1 border-0 bg-transparent text-forest outline-none placeholder:text-forest/40 ${
            hero ? 'text-[15px]' : 'text-[13px]'
          }`}
        />
        {hero ? (
          <button type="submit" className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-white transition hover:bg-leaf">
            Search <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        ) : null}
      </form>

      {hasSuggestions ? (
        <div
          id="search-suggestions"
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+9px)] z-50 max-h-[440px] overflow-y-auto rounded-2xl border border-forest/10 bg-white p-2 shadow-[0_20px_60px_rgba(20,47,34,.18)] suggestion-scroll"
        >
          {groups.length ? groups.map((group) => (
            <section key={group.category} aria-label={categoryLabels[group.category]} className="pb-1 last:pb-0">
              <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[.15em] text-forest/45">{group.label}</p>
              {group.items.map((item) => {
                const style = categoryStyles[item.category];
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected="false"
                    onClick={() => selectItem(item)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-paper"
                  >
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm ${style.tone}`}>{style.icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-forest">{item.name}</span>
                      <span className="block truncate text-[11px] text-forest/45">Price per {item.unit}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-forest/35" aria-hidden />
                  </button>
                );
              })}
            </section>
          )) : (
            <p className="px-4 py-6 text-center text-sm text-forest/55">No matches yet. Try another item.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
