import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  Check,
  Copy,
  GraduationCap,
  Home,
  Plus,
  Users,
} from 'lucide-react';
import { CommunityTextParallax } from '../components/ui/text-parallax-content';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  CommunityAction,
  CommunityDashboardResponse,
  CommunityRole,
  CommunityType,
  LocationResult,
  ModelForecastData,
  StationObservationData,
} from '../../shared/types';
import { assessAirState } from '../utils/airState';

interface CommunityPageProps {
  dashboard: CommunityDashboardResponse | null;
  role: CommunityRole;
  location: LocationResult;
  forecast: ModelForecastData | null;
  observations: StationObservationData | null;
  onRoleChange: (role: CommunityRole) => void;
  onActionOperate: (
    id: string,
    op: 'join' | 'leave' | 'complete' | 'uncomplete' | 'close'
  ) => Promise<void>;
  onCreateAction: (payload: {
    communityId: string;
    title: string;
    description: string;
    category: CommunityAction['category'];
  }) => Promise<void>;
}

export function CommunityPage({
  dashboard,
  role,
  location,
  forecast,
  observations,
  onRoleChange,
  onActionOperate,
  onCreateAction,
}: CommunityPageProps) {
  const [selectedType, setSelectedType] = useState<'all' | CommunityType>('all');
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<CommunityAction['category']>('no_idling');
  const [newCommId, setNewCommId] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const communities = dashboard?.communities ?? [];
  const filteredCommunities =
    selectedType === 'all'
      ? communities
      : communities.filter((c) => c.type === selectedType);

  const visibleCommIds = new Set(filteredCommunities.map((c) => c.id));
  const actions = (dashboard?.actions ?? []).filter((a) =>
    visibleCommIds.has(a.communityId)
  );

  const totalMembers = communities.reduce((s, c) => s + c.memberCount, 0);
  const totalParticipants = (dashboard?.actions ?? []).reduce(
    (s, a) => s + a.participantsCount,
    0
  );
  const totalCompleted = (dashboard?.actions ?? []).reduce(
    (s, a) => s + a.completedCount,
    0
  );

  const airState = assessAirState(forecast, observations);
  const schoolMessage = `AirCircle School Update (${location.name}): Based on ${airState.basis}, ${
    airState.isElevated
      ? "today's environmental conditions require additional attention. Please review local air-quality updates before strenuous outdoor activities. The school is arranging suitable indoor alternatives for PT and assembly."
      : 'air quality is currently within lower-risk ranges, though we continue to maintain our no-idling drop-off zone at school gates.'
  }`;

  const canAdmin = role === 'admin' || role === 'school_coordinator';
  const appleSpring = { type: 'spring' as const, stiffness: 520, damping: 28, mass: 0.75 };

  async function handleCopySchoolMessage() {
    try {
      await navigator.clipboard.writeText(schoolMessage);
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2500);
    } catch {
      // Clipboard may be unavailable in some headless contexts
    }
  }

  async function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const targetComm = newCommId || communities[0]?.id;
    if (!targetComm || newTitle.trim().length < 3 || newDesc.trim().length < 5) {
      setFormError('Please provide a valid title (3+ chars) and description (5+ chars).');
      return;
    }
    try {
      await onCreateAction({
        communityId: targetComm,
        title: newTitle.trim(),
        description: newDesc.trim(),
        category: newCategory,
      });
      setNewTitle('');
      setNewDesc('');
      setShowNewForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to create action.');
    }
  }

  return (
    <div className="space-y-6">
      <CommunityTextParallax
        locationName={location.name}
        dashboard={dashboard}
        onSelectType={(type) => setSelectedType(type)}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-[#0F292E]">Community Air Action Board</h2>
            {dashboard?.isDemo && (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                Demo Community Fixtures
              </span>
            )}
          </div>
          <p className="text-sm text-[#526D73]">
            Connect families, schools, and apartment communities for coordinated clean-air action.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="role-select" className="text-xs font-semibold text-[#526D73]">
            Role:
          </label>
          <select
            id="role-select"
            value={role}
            onChange={(e) => onRoleChange(e.target.value as CommunityRole)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F292E]"
          >
            <option value="member">Community Member</option>
            <option value="school_coordinator">School Coordinator</option>
            <option value="admin">Community Administrator</option>
          </select>
        </div>
      </div>

      {/* Participation Metrics */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-[#526D73]">Registered Members</p>
          <p className="mt-1 text-2xl font-bold text-[#0F292E]">{totalMembers}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-[#526D73]">Action Participants</p>
          <p className="mt-1 text-2xl font-bold text-[#0D4F56]">{totalParticipants}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-[#526D73]">Completed Actions</p>
          <p className="mt-1 text-2xl font-bold text-[#1E8E6E]">{totalCompleted}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-[#526D73]">Active Campaigns</p>
          <p className="mt-1 text-2xl font-bold text-[#3A6B88]">
            {(dashboard?.actions ?? []).filter((a) => a.status === 'active').length}
          </p>
        </div>
      </div>

      {/* Community Type Tabs + Launch Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by community type">
          {(
            [
              { id: 'all', label: 'All Communities', icon: Users },
              { id: 'school', label: 'Schools', icon: GraduationCap },
              { id: 'apartment', label: 'Apartments', icon: Building2 },
              { id: 'family', label: 'Families', icon: Home },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <motion.button
              key={id}
              type="button"
              whileHover={{ scale: 1.04, y: -1 }}
              whileTap={{ scale: 0.93 }}
              transition={appleSpring}
              onClick={() => setSelectedType(id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold backdrop-blur-md transition-colors ${
                selectedType === id
                  ? 'bg-[#0D4F56] text-white shadow-sm'
                  : 'border border-slate-200/80 bg-white/90 text-[#0F292E] shadow-xs hover:bg-slate-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </motion.button>
          ))}
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.03, y: -1 }}
          whileTap={{ scale: 0.94 }}
          transition={appleSpring}
          onClick={() => setShowNewForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0D4F56] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0F6B73]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Launch Community Action
        </motion.button>
      </div>

      {showNewForm && (
        <form
          onSubmit={handleCreateSubmit}
          className="space-y-3 rounded-2xl border border-teal-900/15 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#0F292E]">
              Create Community Clean-Air Campaign
            </h3>
            {!canAdmin && (
              <span className="text-xs font-medium text-amber-800">
                Switch role to School Coordinator or Community Administrator to publish.
              </span>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="new-comm" className="block text-xs font-semibold text-[#526D73]">
                Community
              </label>
              <select
                id="new-comm"
                value={newCommId || communities[0]?.id || ''}
                onChange={(e) => setNewCommId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                {communities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="new-cat" className="block text-xs font-semibold text-[#526D73]">
                Category
              </label>
              <select
                id="new-cat"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as CommunityAction['category'])}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="no_idling">No-Idling Campaign</option>
                <option value="carpool">Shared Carpool</option>
                <option value="waste_prevention">Waste-Burning Prevention</option>
                <option value="indoor_activity">Indoor Activity Protocol</option>
                <option value="awareness">Air-Quality Awareness</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="new-title" className="block text-xs font-semibold text-[#526D73]">
              Action Title
            </label>
            <input
              id="new-title"
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Basement No-Idling Pledge"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="new-desc" className="block text-xs font-semibold text-[#526D73]">
              Description
            </label>
            <textarea
              id="new-desc"
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Describe how members can participate..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          {formError && (
            <p role="alert" className="text-xs font-medium text-red-700">
              {formError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.94 }}
              transition={appleSpring}
              onClick={() => setShowNewForm(false)}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </motion.button>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.94 }}
              transition={appleSpring}
              className="rounded-full bg-[#0D4F56] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0F6B73]"
            >
              Publish Action
            </motion.button>
          </div>
        </form>
      )}

      {/* Action Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {actions.map((action) => {
          const comm = communities.find((c) => c.id === action.communityId);
          return (
            <article
              data-animate="card"
              key={action.id}
              className="air-card air-card-interactive flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-md bg-[#E6F4F4] px-2.5 py-0.5 text-[11px] font-semibold text-[#0D4F56]">
                    {comm?.name ?? 'Community'}
                  </span>
                  <span className="text-[11px] font-medium text-[#526D73]">
                    {action.isDemo ? 'Demo Fixture' : 'Saved Record'}
                  </span>
                </div>
                <h3 className="mt-2.5 text-base font-semibold text-[#0F292E]">{action.title}</h3>
                <p className="mt-1 text-xs text-[#526D73]">{action.description}</p>
              </div>

              <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between text-xs text-[#526D73]">
                  <span>{action.participantsCount} participants</span>
                  <span>{action.completedCount} completed</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04, y: -1 }}
                    whileTap={{ scale: 0.93 }}
                    transition={appleSpring}
                    onClick={() =>
                      onActionOperate(action.id, action.joinedByUser ? 'leave' : 'join')
                    }
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                      action.joinedByUser
                        ? 'border border-[#0F6B73] bg-[#E6F4F4] text-[#0D4F56]'
                        : 'bg-[#0D4F56] text-white shadow-sm hover:bg-[#0F6B73]'
                    }`}
                  >
                    {action.joinedByUser ? 'Joined ✓' : 'Join Action'}
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04, y: -1 }}
                    whileTap={{ scale: 0.93 }}
                    transition={appleSpring}
                    onClick={() =>
                      onActionOperate(
                        action.id,
                        action.completedByUser ? 'uncomplete' : 'complete'
                      )
                    }
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                      action.completedByUser
                        ? 'bg-[#1E8E6E] text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-[#0F292E] hover:bg-slate-50'
                    }`}
                  >
                    {action.completedByUser ? 'Completed ✓' : 'Mark Completed'}
                  </motion.button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* School Parent Notification Generator + Participation Chart */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#0F292E]">
              School Parent Notification Generator
            </h3>
            <GraduationCap className="h-5 w-5 text-[#0F6B73]" aria-hidden="true" />
          </div>
          <p className="mt-1 text-xs text-[#526D73]">
            Generated from current verified data for {location.name}. Review before sharing with parents.
          </p>
          <blockquote className="mt-3 rounded-xl border border-slate-200 bg-[#F6F9F9] p-4 text-sm text-[#0F292E]">
            {schoolMessage}
          </blockquote>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.94 }}
            transition={appleSpring}
            onClick={handleCopySchoolMessage}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0F292E] shadow-xs hover:bg-slate-50"
          >
            {copiedNotice ? (
              <>
                <Check className="h-4 w-4 text-[#1E8E6E]" aria-hidden="true" />
                Copied to Clipboard
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[#0F6B73]" aria-hidden="true" />
                Copy Parent Notice
              </>
            )}
          </motion.button>
        </section>

        <figure className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-[#0F292E]">
            Participation by Community Type
          </h3>
          <figcaption className="text-xs text-[#526D73]">
            Counts reflect actual saved actions and demo fixtures.
          </figcaption>
          <div className="mt-3 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboard?.participationTrends ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#526D73' }} />
                <YAxis tick={{ fontSize: 11, fill: '#526D73' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="participants" name="Participants" fill="#0D4F56" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" name="Completed" fill="#1E8E6E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </figure>
      </div>
    </div>
  );
}
