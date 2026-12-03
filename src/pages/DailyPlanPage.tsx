import { useId, useState } from 'react';
import { CalendarClock, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import IntroAnimation from '../components/ui/scroll-morph-hero';
import { DotMap } from '../components/ui/travel-connect-signin-1';
import type {
  DailyPlanResponse,
  HouseholdPreferences,
  LocationResult,
} from '../../shared/types';

interface DailyPlanPageProps {
  location: LocationResult;
  preferences: HouseholdPreferences;
  plan: DailyPlanResponse | null;
  saving: boolean;
  onSaveAndGenerate: (prefs: Omit<HouseholdPreferences, 'id' | 'updatedAt'>) => Promise<void>;
}

export function DailyPlanPage({
  location,
  preferences,
  plan,
  saving,
  onSaveAndGenerate,
}: DailyPlanPageProps) {
  const [form, setForm] = useState<Omit<HouseholdPreferences, 'id' | 'updatedAt'>>({
    city: preferences.city || location.name,
    location,
    householdType: preferences.householdType,
    wakeTime: preferences.wakeTime,
    schoolOrWorkStart: preferences.schoolOrWorkStart,
    schoolOrWorkEnd: preferences.schoolOrWorkEnd,
    commuteMode: preferences.commuteMode,
    commuteTime: preferences.commuteTime,
    exercisePreference: preferences.exercisePreference,
    considerations: { ...preferences.considerations },
  });
  const [savedNotice, setSavedNotice] = useState(false);
  const [isBtnHovered, setIsBtnHovered] = useState(false);

  const idPrefix = useId();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSavedNotice(false);
    await onSaveAndGenerate({ ...form, city: location.name, location });
    setSavedNotice(true);
  }

  return (
    <div className="space-y-6">
      <div className="relative h-[560px] w-full overflow-hidden rounded-2xl border border-slate-200 shadow-sm sm:h-[640px]">
        <IntroAnimation />
      </div>

      <div>
        <h2 className="text-xl font-bold text-[#0F292E]">My Daily Routine Planner</h2>
        <p className="text-sm text-[#526D73]">
          Configure your household schedule (privacy-conscious, no medical diagnosis required) to generate personalized clean-air actions.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Household Onboarding / Routine Split Card (DotMap + Form) */}
        <motion.div
          data-animate="card"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="flex overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg lg:col-span-6"
        >
          {/* Left Animated DotMap Panel */}
          <div className="relative hidden w-2/5 overflow-hidden border-r border-slate-100 bg-gradient-to-br from-[#E6F4F4] to-[#DDF3EB] sm:block">
            <DotMap />
            <div className="relative z-10 flex h-full flex-col items-center justify-center p-5 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#0D4F56] to-[#1E8E6E] shadow-lg shadow-teal-900/15">
                <CalendarClock className="h-6 w-6 text-white" aria-hidden="true" />
              </div>
              <h3 className="bg-gradient-to-r from-[#0D4F56] to-[#1E8E6E] bg-clip-text text-xl font-bold text-transparent">
                Household Routine
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#526D73]">
                Tailor daily clean-air recommendations for {location.name} without collecting medical records.
              </p>
            </div>
          </div>

          {/* Right Form Panel */}
          <form onSubmit={handleSubmit} className="w-full space-y-4 p-6 sm:w-3/5">
            <div className="flex items-center gap-2 sm:hidden">
              <CalendarClock className="h-5 w-5 text-[#0F6B73]" aria-hidden="true" />
              <h3 className="text-base font-semibold text-[#0F292E]">
                Household Routine ({location.name})
              </h3>
            </div>

          <div>
            <label htmlFor={`${idPrefix}-type`} className="block text-xs font-semibold text-[#526D73]">
              Household Type
            </label>
            <select
              id={`${idPrefix}-type`}
              value={form.householdType}
              onChange={(e) =>
                setForm({ ...form, householdType: e.target.value as HouseholdPreferences['householdType'] })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0F292E]"
            >
              <option value="family">Family with children</option>
              <option value="multi_generational">Multi-generational household</option>
              <option value="couple">Couple</option>
              <option value="individual">Individual</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor={`${idPrefix}-wake`} className="block text-xs font-semibold text-[#526D73]">
                Typical Wake Time
              </label>
              <input
                id={`${idPrefix}-wake`}
                type="time"
                value={form.wakeTime}
                onChange={(e) => setForm({ ...form, wakeTime: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor={`${idPrefix}-commute-time`} className="block text-xs font-semibold text-[#526D73]">
                Commute Time
              </label>
              <input
                id={`${idPrefix}-commute-time`}
                type="time"
                value={form.commuteTime}
                onChange={(e) => setForm({ ...form, commuteTime: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor={`${idPrefix}-start`} className="block text-xs font-semibold text-[#526D73]">
                School / Work Start
              </label>
              <input
                id={`${idPrefix}-start`}
                type="time"
                value={form.schoolOrWorkStart}
                onChange={(e) => setForm({ ...form, schoolOrWorkStart: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor={`${idPrefix}-end`} className="block text-xs font-semibold text-[#526D73]">
                School / Work End
              </label>
              <input
                id={`${idPrefix}-end`}
                type="time"
                value={form.schoolOrWorkEnd}
                onChange={(e) => setForm({ ...form, schoolOrWorkEnd: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor={`${idPrefix}-commute-mode`} className="block text-xs font-semibold text-[#526D73]">
              Primary Commute Mode
            </label>
            <select
              id={`${idPrefix}-commute-mode`}
              value={form.commuteMode}
              onChange={(e) =>
                setForm({ ...form, commuteMode: e.target.value as HouseholdPreferences['commuteMode'] })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="public_transit">Public Transit / Metro / Bus</option>
              <option value="two_wheeler">Two-Wheeler</option>
              <option value="walk_cycle">Walking / Cycling</option>
              <option value="car">Car / Carpool</option>
              <option value="work_from_home">Work from Home</option>
            </select>
          </div>

          <div>
            <label htmlFor={`${idPrefix}-exercise`} className="block text-xs font-semibold text-[#526D73]">
              Outdoor Exercise Preference
            </label>
            <select
              id={`${idPrefix}-exercise`}
              value={form.exercisePreference}
              onChange={(e) =>
                setForm({
                  ...form,
                  exercisePreference: e.target.value as HouseholdPreferences['exercisePreference'],
                })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="morning_outdoor">Morning outdoor walk / run</option>
              <option value="evening_outdoor">Evening outdoor walk / sport</option>
              <option value="indoor_flexible">Flexible / indoor exercise</option>
              <option value="none">No regular outdoor exercise</option>
            </select>
          </div>

          <fieldset className="space-y-2 rounded-xl bg-[#F6F9F9] p-3.5">
            <legend className="text-xs font-semibold text-[#526D73]">
              Optional Household Considerations
            </legend>
            <label className="flex items-center gap-2 text-sm text-[#0F292E]">
              <input
                type="checkbox"
                checked={form.considerations.schoolChildren}
                onChange={(e) =>
                  setForm({
                    ...form,
                    considerations: { ...form.considerations, schoolChildren: e.target.checked },
                  })
                }
                className="h-4 w-4 rounded accent-[#0D4F56]"
              />
              School-going children
            </label>
            <label className="flex items-center gap-2 text-sm text-[#0F292E]">
              <input
                type="checkbox"
                checked={form.considerations.olderAdults}
                onChange={(e) =>
                  setForm({
                    ...form,
                    considerations: { ...form.considerations, olderAdults: e.target.checked },
                  })
                }
                className="h-4 w-4 rounded accent-[#0D4F56]"
              />
              Older adults in household
            </label>
            <label className="flex items-center gap-2 text-sm text-[#0F292E]">
              <input
                type="checkbox"
                checked={form.considerations.outdoorWorkers}
                onChange={(e) =>
                  setForm({
                    ...form,
                    considerations: { ...form.considerations, outdoorWorkers: e.target.checked },
                  })
                }
                className="h-4 w-4 rounded accent-[#0D4F56]"
              />
              Regular outdoor workers
            </label>
          </fieldset>

          <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onHoverStart={() => setIsBtnHovered(true)}
            onHoverEnd={() => setIsBtnHovered(false)}
          >
            <button
              type="submit"
              disabled={saving}
              className={`relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#0D4F56] via-[#0F6B73] to-[#1E8E6E] px-4 py-2.5 text-sm font-semibold text-white transition-all duration-300 disabled:opacity-60 ${
                isBtnHovered ? 'shadow-lg shadow-teal-900/20' : ''
              }`}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? 'Generating Plan...' : 'Save Routine & Generate Plan'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              {isBtnHovered && (
                <motion.span
                  initial={{ left: '-100%' }}
                  animate={{ left: '100%' }}
                  transition={{ duration: 0.9, ease: 'easeInOut' }}
                  className="pointer-events-none absolute bottom-0 top-0 w-20 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  style={{ filter: 'blur(6px)' }}
                />
              )}
            </button>
          </motion.div>

          {savedNotice && (
            <p role="status" className="flex items-center gap-1.5 text-xs font-medium text-[#1E8E6E]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Preferences saved and daily plan updated.
            </p>
          )}
          </form>
        </motion.div>

        {/* Generated Plan */}
        <div className="space-y-4 lg:col-span-6">
          {plan ? (
            <>
              <div className="rounded-2xl border border-teal-900/10 bg-[#E6F4F4]/60 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#0D4F56]">
                    Daily Plan Summary
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#0F6B73]">
                    {plan.usedFallback ? 'Deterministic Safety Engine' : 'Gemini-Assisted Explanation'}
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-[#0F292E]">{plan.summary}</p>
                <p className="mt-1 text-xs text-[#526D73]">{plan.aiStatusMessage}</p>
              </div>

              <div className="space-y-3">
                {plan.recommendations.map((rec) => (
                  <article
                    data-animate="card"
                    key={rec.id}
                    className="air-card rounded-2xl p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-md bg-[#E6F4F4] px-2.5 py-0.5 text-xs font-semibold uppercase text-[#0D4F56]">
                        {rec.period}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          rec.priority === 'high'
                            ? 'bg-orange-100 text-orange-900'
                            : rec.priority === 'medium'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-emerald-100 text-emerald-900'
                        }`}
                      >
                        {rec.priority.toUpperCase()} PRIORITY
                      </span>
                    </div>
                    <h4 className="mt-2 text-base font-semibold text-[#0F292E]">{rec.title}</h4>
                    <p className="mt-1 text-sm text-[#0F292E]">{rec.recommendedAction}</p>
                    <p className="mt-2 rounded-lg bg-[#F6F9F9] px-3 py-2 text-xs text-[#526D73]">
                      <strong className="text-[#0F292E]">Why:</strong> {rec.reason}
                    </p>
                    <dl className="mt-3 grid gap-1 text-[11px] text-[#526D73] sm:grid-cols-2">
                      <div>
                        <dt className="inline font-semibold">Audience: </dt>
                        <dd className="inline">{rec.audience}</dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold">Window: </dt>
                        <dd className="inline">{rec.validityPeriod}</dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="inline font-semibold">Data Basis: </dt>
                        <dd className="inline">{rec.dataBasis}</dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="inline font-semibold">Source: </dt>
                        <dd className="inline">{rec.supportingSource}</dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>

              <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-[#526D73]">
                {plan.disclaimer}
              </p>
            </>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Save your routine on the left to generate your tailored daily clean-air plan.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
