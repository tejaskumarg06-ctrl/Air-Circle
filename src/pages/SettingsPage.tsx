import { RotateCcw, Shield, Sliders } from 'lucide-react';
import type { CommunityRole } from '../../shared/types';

interface SettingsPageProps {
  isDemo: boolean;
  role: CommunityRole;
  onToggleDemo: (demo: boolean) => void;
  onRoleChange: (role: CommunityRole) => void;
  onResetHousehold: () => Promise<void>;
  onOpenOnboarding: () => void;
}

export function SettingsPage({
  isDemo,
  role,
  onToggleDemo,
  onRoleChange,
  onResetHousehold,
  onOpenOnboarding,
}: SettingsPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#0F292E]">Settings & Privacy</h2>
        <p className="text-sm text-[#526D73]">
          Control data mode, community role, and household preferences. AirCircle minimizes personal data collection.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-[#0F6B73]" aria-hidden="true" />
            <h3 className="text-base font-semibold text-[#0F292E]">Data Source Mode</h3>
          </div>
          <p className="text-xs text-[#526D73]">
            Switch between live Open-Meteo environmental queries and the offline-capable Delhi household & school demonstration scenario.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onToggleDemo(false)}
              className={`flex-1 rounded-xl px-4 py-2.5 text-xs font-semibold ${
                !isDemo
                  ? 'bg-[#0D4F56] text-white'
                  : 'border border-slate-200 bg-white text-[#0F292E]'
              }`}
            >
              Live Open-Meteo Mode
            </button>
            <button
              type="button"
              onClick={() => onToggleDemo(true)}
              className={`flex-1 rounded-xl px-4 py-2.5 text-xs font-semibold ${
                isDemo
                  ? 'bg-amber-600 text-white'
                  : 'border border-slate-200 bg-white text-[#0F292E]'
              }`}
            >
              Delhi Demo Mode
            </button>
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-[#0F6B73]" aria-hidden="true" />
            <h3 className="text-base font-semibold text-[#0F292E]">Guest Session & Role</h3>
          </div>
          <p className="text-xs text-[#526D73]">
            Guest mode is active (no fake authenticated accounts). Choose your demonstration role for community action permissions:
          </p>
          <select
            aria-label="Community Role"
            value={role}
            onChange={(e) => onRoleChange(e.target.value as CommunityRole)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0F292E]"
          >
            <option value="member">Community Member</option>
            <option value="school_coordinator">School Coordinator (can launch school actions)</option>
            <option value="admin">Community Administrator (can launch/close actions)</option>
          </select>
        </section>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h3 className="text-base font-semibold text-[#0F292E]">Household Preferences & Onboarding</h3>
          <p className="text-xs text-[#526D73]">
            Your schedule preferences are stored locally without exact home addresses, child names, or medical diagnoses.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-[#0F292E] hover:bg-slate-50"
          >
            Re-run Onboarding Guide
          </button>
          <button
            type="button"
            onClick={onResetHousehold}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-900 hover:bg-rose-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Preferences
          </button>
        </div>
      </section>
    </div>
  );
}
