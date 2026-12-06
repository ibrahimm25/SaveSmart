import { ArrowDownRight, ArrowRight, BadgeCheck, MapPin, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getItems, getOffersForItem } from '../services/catalog';
import type { Category } from '../types';
import { ProductSearch } from './ProductSearch';

const categories: Array<{ value: Category; title: string; description: string; icon: string; color: string }> = [
  { value: 'groceries', title: 'Groceries', description: 'Everyday staples, organic and more', icon: '🥑', color: 'bg-[#e9f2df]' },
  { value: 'gas', title: 'Gas', description: 'Regular, midgrade, premium and diesel', icon: '⛽', color: 'bg-[#f9edd8]' },
  { value: 'haircuts', title: 'Haircuts', description: 'Barbers, salons and family cuts', icon: '✂️', color: 'bg-[#eee6f5]' },
  { value: 'food', title: 'Restaurants & food', description: 'Compare ready-to-eat favorites', icon: '🍽️', color: 'bg-[#f7e8df]' },
];

const categoryFirstItem: Record<Category, string> = {
  groceries: 'grocery-eggs',
  gas: 'gas-regular',
  haircuts: 'hair-men',
  food: 'food-breakfast-taco',
};

export function HomePage() {
  const navigate = useNavigate();
  const deals = getItems().flatMap((item) => getOffersForItem(item.id).slice(0, 1).map((offer) => ({ item, offer })))
    .sort((a, b) => a.offer.report.price - b.offer.report.price)
    .slice(0, 3);

  return (
    <main>
      <section className="hero-grid overflow-visible border-b border-forest/5">
        <div className="page-width grid min-h-[420px] items-center gap-10 py-16 md:grid-cols-[1.05fr_.95fr] md:py-20">
          <div className="relative z-10">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-leaf/15 bg-white/80 px-3 py-1.5 text-[11px] font-semibold text-leaf">
              <Sparkles className="h-3.5 w-3.5" aria-hidden /> Good deals, right around you
            </div>
            <h1 className="max-w-[600px] text-[clamp(2.6rem,6vw,4.35rem)] font-semibold leading-[1.03] tracking-[-.065em] text-forest">
              Everyday prices.<br /><span className="text-leaf">A little smarter.</span>
            </h1>
            <p className="mt-5 max-w-[500px] text-[15px] leading-7 text-forest/60">
              From tonight’s dinner to your next haircut, see what things really cost around Austin.
            </p>
            <div className="relative z-20 mt-7">
              <ProductSearch variant="hero" placeholder="What are you looking for today?" />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-forest/45">
              <span className="font-semibold text-forest/55">Try</span>
              {['eggs', 'regular gas', "men's haircut", 'breakfast taco'].map((term) => (
                <span key={term} className="rounded-full bg-forest/[.045] px-2.5 py-1">{term}</span>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[430px]">
            <div className="absolute -right-4 -top-5 h-24 w-24 rounded-full bg-lime/70 blur-2xl" />
            <div className="absolute -bottom-5 -left-2 h-28 w-28 rounded-full bg-[#bddcc5]/70 blur-2xl" />
            <div className="relative rounded-[30px] border border-white/80 bg-white/75 p-5 shadow-soft backdrop-blur md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[.15em] text-forest/40">Your neighborhood</p>
                  <p className="mt-1 flex items-center gap-1.5 text-[15px] font-semibold text-forest"><MapPin className="h-4 w-4 text-leaf" /> Austin, Texas</p>
                </div>
                <span className="rounded-full bg-[#e8f4eb] px-2.5 py-1 text-[10px] font-bold text-leaf">DEMO DATA</span>
              </div>
              <div className="my-5 h-px bg-forest/[.08]" />
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-2xl bg-paper p-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lg">🥚</span>
                    <span><span className="block text-xs font-semibold text-forest">Eggs nearby</span><span className="mt-0.5 block text-[10px] text-forest/45">2 stores reporting</span></span>
                  </div>
                  <span className="text-sm font-bold text-leaf">from $3.19</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-paper p-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lg">⛽</span>
                    <span><span className="block text-xs font-semibold text-forest">Regular gas</span><span className="mt-0.5 block text-[10px] text-forest/45">Updated today</span></span>
                  </div>
                  <span className="text-sm font-bold text-leaf">from $2.89</span>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-2 text-[11px] text-forest/50">
                <BadgeCheck className="h-4 w-4 text-leaf" /> Prices shared by your community
              </div>
            </div>
            <div className="absolute -bottom-5 -right-4 hidden items-center gap-2 rounded-2xl border border-forest/5 bg-white px-4 py-3 shadow-soft sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime/60 text-forest"><ArrowDownRight className="h-4 w-4" /></span>
              <span><span className="block text-[10px] text-forest/45">Small wins add up</span><span className="text-xs font-bold text-forest">Spend well, every day</span></span>
            </div>
          </div>
        </div>
      </section>

      <section className="page-width py-12 md:py-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-leaf">Start exploring</p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-[-.04em] text-forest">What are we comparing?</h2>
          </div>
          <span className="hidden text-xs text-forest/45 sm:block">Search across everyday essentials</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <button
              key={category.value}
              onClick={() => navigate(`/results/${categoryFirstItem[category.value]}`)}
              className="group rounded-[20px] border border-forest/[.07] bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-leaf/25 hover:shadow-soft"
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-[14px] text-xl ${category.color}`}>{category.icon}</div>
              <div className="mt-4 flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-forest">{category.title}</span>
                <ArrowRight className="h-4 w-4 text-forest/25 transition group-hover:translate-x-1 group-hover:text-leaf" />
              </div>
              <p className="mt-1.5 text-[11px] leading-5 text-forest/50">{category.description}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="page-width pb-16">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-leaf">Austin finds</p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-[-.04em] text-forest">Worth a closer look</h2>
          </div>
          <button onClick={() => navigate(`/results/${deals[0]?.item.id ?? categoryFirstItem.groceries}`)} className="text-xs font-semibold text-leaf hover:text-forest">Browse prices →</button>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {deals.map(({ item, offer }) => (
            <button key={item.id} onClick={() => navigate(`/results/${item.id}`)} className="flex items-center justify-between rounded-2xl border border-forest/[.07] bg-white p-4 text-left transition hover:border-leaf/25 hover:shadow-soft">
              <span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-forest/40">{categoryLabels[item.category]}</span>
                <span className="mt-1 block text-sm font-semibold text-forest">{item.name}</span>
                <span className="mt-1 block text-[11px] text-forest/45">{offer.store.name}</span>
              </span>
              <span className="text-lg font-bold tracking-tight text-leaf">${offer.report.price.toFixed(2)}</span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

const categoryLabels = {
  groceries: 'Groceries',
  gas: 'Gas',
  haircuts: 'Haircuts',
  food: 'Restaurants / food',
} satisfies Record<Category, string>;

