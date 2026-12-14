import { useState } from 'react';
import { Bell, CheckCircle2, Circle, Home, Info } from 'lucide-react';
import type { IndoorChecklistItem, ModelForecastData, StationObservationData } from '../../shared/types';
import { SmoothScrollHero } from '../components/ui/smooth-scroll-hero';
import { assessAirState } from '../utils/airState';

interface IndoorAirPageProps {
  items: IndoorChecklistItem[];
  forecast: ModelForecastData | null;
  observations: StationObservationData | null;
  onToggleItem: (id: string, completed: boolean) => Promise<void>;
}

export function IndoorAirPage({
  items,
  forecast,
  observations,
  onToggleItem,
}: IndoorAirPageProps) {
  const [filter, setFilter] = useState<'all' | IndoorChecklistItem['category']>('all');
  const airState = assessAirState(forecast, observations);

  const filtered = filter === 'all' ? items : items.filter((i) => i.category === filter);
  const completedCount = items.filter((i) => i.completed).length;
  const pct = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <SmoothScrollHero
        isElevated={airState.isElevated}
        airBasis={airState.basis}
        items={items}
        completedCount={completedCount}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0F292E]">Indoor Air Assistant</h2>
          <p className="text-sm text-[#526D73]">
            Practical household steps grounded in India's National Centre for Disease Control (NCDC) public-health guidance.
          </p>
        </div>
        <div className="rounded-xl bg-white px-4 py-2 text-right shadow-sm border border-slate-200">
          <p className="text-xs text-[#526D73]">Today's Household Progress</p>
          <p className="text-lg font-bold text-[#0D4F56]">
            {completedCount} / {items.length} ({pct}%)
          </p>
        </div>
      </div>

      {/* Ventilation Guidance Banner */}
      <section data-animate="hero" className="rounded-2xl border border-teal-900/10 bg-[#E6F4F4]/70 p-5">
        <div className="flex items-start gap-3">
          <Home className="mt-0.5 h-5 w-5 shrink-0 text-[#0D4F56]" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-semibold text-[#0F292E]">
              Ventilation Guidance Based on Current Outdoor Conditions
            </h3>
            <p className="mt-1 text-sm text-[#0F292E]">
              {airState.isElevated
                ? 'Outdoor pollution is currently elevated. Avoid opening windows for cross-ventilation during morning and evening peaks; use kitchen exhaust while cooking.'
                : 'Outdoor conditions appear lower right now, but still avoid opening windows during peak local traffic hours.'}
            </p>
            <p className="mt-1 text-xs text-[#526D73]">Basis: {airState.basis}</p>
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter indoor air actions">
        {(['all', 'smoke', 'cooking', 'cleaning', 'ventilation'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
              filter === cat
                ? 'bg-[#0D4F56] text-white'
                : 'border border-slate-200 bg-white text-[#0F292E] hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Checklist */}
      <div className="space-y-3">
        {filtered.map((item) => (
          <div
            data-animate="card"
            key={item.id}
            className={`flex items-start gap-4 rounded-2xl border p-5 transition ${
              item.completed
                ? 'border-emerald-200 bg-emerald-50/40'
                : 'border-slate-200 bg-white shadow-sm'
            }`}
          >
            <button
              type="button"
              onClick={() => onToggleItem(item.id, !item.completed)}
              aria-pressed={item.completed}
              aria-label={`Mark "${item.title}" as ${item.completed ? 'incomplete' : 'completed'}`}
              className="mt-0.5 shrink-0 text-[#0D4F56] hover:text-[#1E8E6E]"
            >
              {item.completed ? (
                <CheckCircle2 className="h-6 w-6 text-[#1E8E6E]" aria-hidden="true" />
              ) : (
                <Circle className="h-6 w-6 text-slate-400" aria-hidden="true" />
              )}
            </button>
            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4
                  className={`text-sm font-semibold ${
                    item.completed ? 'text-slate-500 line-through' : 'text-[#0F292E]'
                  }`}
                >
                  {item.title}
                </h4>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                  <Bell className="h-3 w-3" aria-hidden="true" />
                  {item.reminderLabel}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#526D73]">{item.description}</p>
              <p className="mt-2 text-[11px] font-medium text-[#0F6B73]">
                Reference: {item.sourceReference}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Honest Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-4 text-xs text-[#526D73]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F6B73]" aria-hidden="true" />
        <p>
          These household practices help reduce avoidable indoor smoke and dust exposure, but they do not completely eliminate pollution exposure or act as medical treatment. Consult healthcare professionals for respiratory symptoms.
        </p>
      </div>
    </div>
  );
}
