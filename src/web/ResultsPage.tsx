import { ArrowLeft, BadgeCheck, Clock3, MapPin, Store as StoreIcon } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getItemById, getOffersForItem, categoryLabels } from '../services/catalog';
import type { Category } from '../types';

const categoryIcon: Record<Category, string> = {
  groceries: '🥑',
  gas: '⛽',
  haircuts: '✂️',
  food: '🍽️',
};

export function ResultsPage() {
  const { itemId = '' } = useParams();
  const navigate = useNavigate();
  const item = getItemById(itemId);
  const offers = item ? getOffersForItem(item.id) : [];

  if (!item) {
    return (
      <main className="page-width py-20">
        <button onClick={() => navigate('/')} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-leaf"><ArrowLeft className="h-4 w-4" />Back to search</button>
        <section className="rounded-3xl border border-forest/[.07] bg-white px-6 py-16 text-center">
          <div className="text-4xl">🔎</div>
          <h1 className="mt-4 text-2xl font-semibold text-forest">We couldn’t find that item</h1>
          <p className="mt-2 text-sm text-forest/55">Try a different search from the bar above.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="page-width min-h-[calc(100vh-74px)] py-8 md:py-12">
      <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-forest/50 transition hover:text-leaf"><ArrowLeft className="h-4 w-4" />Back to discover</Link>
      <div className="mt-7 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.15em] text-leaf">
            <span>{categoryIcon[item.category]}</span>{categoryLabels[item.category]} · Austin, TX
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-.05em] text-forest md:text-4xl">{item.name}</h1>
          <p className="mt-2 text-sm text-forest/55">Compare {offers.length} local {offers.length === 1 ? 'option' : 'options'} · price per {item.unit}</p>
        </div>
        <div className="rounded-2xl border border-leaf/10 bg-[#edf4eb] px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-forest/45">Best listed price</p>
          <p className="mt-0.5 text-xl font-bold tracking-tight text-leaf">{offers[0] ? `$${offers[0].report.price.toFixed(2)}` : '—'}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_300px]">
        <section aria-label="Price results" className="space-y-3">
          {offers.length ? offers.map(({ store, report }, index) => (
            <article key={report.id} className="rounded-[20px] border border-forest/[.07] bg-white p-4 transition hover:border-leaf/20 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-[220px] flex-1 items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-paper text-lg">
                    {store.storeType === 'salon_barber' ? '✂️' : store.storeType === 'restaurant' ? '🍽️' : store.storeType === 'gas_station' ? '⛽' : '🛒'}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-sm font-semibold text-forest">{store.name}</h2>
                      {index === 0 ? <span className="rounded-full bg-[#e8f4eb] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-leaf">Best price</span> : null}
                    </div>
                    <p className="mt-1 flex items-center gap-1 truncate text-[11px] text-forest/45"><MapPin className="h-3 w-3 shrink-0" />{store.address}</p>
                  </div>
                </div>
                <div className="flex items-center gap-5">
                  <div className="text-right">
                    <p className="text-xl font-bold tracking-tight text-forest">${report.price.toFixed(2)}</p>
                    <p className="text-[10px] text-forest/45">per {item.unit}</p>
                  </div>
                  <button className="hidden rounded-xl border border-forest/10 px-3 py-2 text-xs font-semibold text-forest/70 transition hover:border-leaf/30 hover:text-leaf sm:block">
                    View store
                  </button>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-forest/[.06] pt-3 text-[10px] text-forest/45">
                <span className="inline-flex items-center gap-1"><BadgeCheck className="h-3.5 w-3.5 text-leaf" />Community reported</span>
                <span className="inline-flex items-center gap-1"><Clock3 className="h-3 w-3" />Updated {new Date(report.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>
                <span className="inline-flex items-center gap-1"><StoreIcon className="h-3 w-3" />{store.storeType.replace('_', ' ')}</span>
              </div>
            </article>
          )) : (
            <div className="rounded-3xl border border-forest/[.07] bg-white px-6 py-14 text-center">
              <div className="text-4xl">{categoryIcon[item.category]}</div>
              <h2 className="mt-4 text-xl font-semibold text-forest">No prices reported yet</h2>
              <p className="mt-2 text-sm text-forest/55">We don’t have a local price for this item yet. Check back soon.</p>
            </div>
          )}
        </section>

        <aside className="h-fit rounded-[22px] bg-forest p-5 text-white">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-lg">{categoryIcon[item.category]}</div>
          <h2 className="mt-4 text-lg font-semibold">Compare before you go</h2>
          <p className="mt-2 text-xs leading-5 text-white/60">Prices are shared by the SaveSmart community. Check with the business before making a special trip.</p>
          <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 text-[10px] text-white/55">
            <BadgeCheck className="h-4 w-4 text-lime" /> Community price reports
          </div>
        </aside>
      </div>
    </main>
  );
}
