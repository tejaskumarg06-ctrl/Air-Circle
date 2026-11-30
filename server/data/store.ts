import fs from 'node:fs';
import path from 'node:path';
import type {
  Community,
  CommunityAction,
  CommunityDashboardResponse,
  CommunityRole,
  HouseholdPreferences,
  IndoorChecklistItem,
} from '../../shared/types.js';
import {
  DEFAULT_HOUSEHOLD_PREFERENCES,
  DEFAULT_INDOOR_CHECKLIST,
  DEMO_COMMUNITIES,
  DEMO_COMMUNITY_ACTIONS,
} from './demoFixtures.js';

interface PersistedState {
  household: HouseholdPreferences;
  indoorChecklist: IndoorChecklistItem[];
  communities: Community[];
  actions: CommunityAction[];
}

function getStorePath(): string {
  const dir = process.env.AIRCIRCLE_DATA_DIR?.trim() || path.resolve(process.cwd(), 'server/data');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return path.join(dir, 'runtime-store.json');
}

function createInitialState(): PersistedState {
  return {
    household: { ...DEFAULT_HOUSEHOLD_PREFERENCES },
    indoorChecklist: DEFAULT_INDOOR_CHECKLIST.map((item) => ({ ...item })),
    communities: DEMO_COMMUNITIES.map((c) => ({ ...c })),
    actions: DEMO_COMMUNITY_ACTIONS.map((a) => ({ ...a })),
  };
}

function readState(): PersistedState {
  const filePath = getStorePath();
  if (!fs.existsSync(filePath)) {
    const initial = createInitialState();
    fs.writeFileSync(filePath, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as PersistedState;
  } catch {
    const fallback = createInitialState();
    fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

function writeState(state: PersistedState): void {
  const filePath = getStorePath();
  fs.writeFileSync(filePath, JSON.stringify(state, null, 2), 'utf-8');
}

export function getHouseholdPreferences(): HouseholdPreferences {
  return readState().household;
}

export function saveHouseholdPreferences(
  prefs: Omit<HouseholdPreferences, 'id' | 'updatedAt'>
): HouseholdPreferences {
  const state = readState();
  const updated: HouseholdPreferences = {
    ...prefs,
    id: state.household.id || 'default-household',
    updatedAt: new Date().toISOString(),
  };
  state.household = updated;
  writeState(state);
  return updated;
}

export function resetHouseholdPreferences(): HouseholdPreferences {
  const state = readState();
  state.household = { ...DEFAULT_HOUSEHOLD_PREFERENCES, updatedAt: new Date().toISOString() };
  writeState(state);
  return state.household;
}

export function getIndoorChecklist(): IndoorChecklistItem[] {
  return readState().indoorChecklist;
}

export function toggleIndoorChecklistItem(id: string, completed: boolean): IndoorChecklistItem[] {
  const state = readState();
  state.indoorChecklist = state.indoorChecklist.map((item) =>
    item.id === id ? { ...item, completed } : item
  );
  writeState(state);
  return state.indoorChecklist;
}

export function getCommunityDashboard(): CommunityDashboardResponse {
  const state = readState();
  const totalParticipants = state.actions.reduce((sum, a) => sum + a.participantsCount, 0);
  const totalCompleted = state.actions.reduce((sum, a) => sum + a.completedCount, 0);

  return {
    communities: state.communities,
    actions: state.actions,
    participationTrends: [
      { label: 'Schools', participants: sumByType(state, 'school', 'participantsCount'), completed: sumByType(state, 'school', 'completedCount') },
      { label: 'Apartments', participants: sumByType(state, 'apartment', 'participantsCount'), completed: sumByType(state, 'apartment', 'completedCount') },
      { label: 'Families', participants: sumByType(state, 'family', 'participantsCount'), completed: sumByType(state, 'family', 'completedCount') },
      { label: 'Total', participants: totalParticipants, completed: totalCompleted },
    ],
    isDemo: state.communities.every((c) => c.isDemo),
    persistenceMode: 'local_file',
  };
}

function sumByType(
  state: PersistedState,
  type: Community['type'],
  field: 'participantsCount' | 'completedCount'
): number {
  const ids = new Set(state.communities.filter((c) => c.type === type).map((c) => c.id));
  return state.actions
    .filter((a) => ids.has(a.communityId))
    .reduce((sum, a) => sum + a[field], 0);
}

export function canPerformAdminAction(role: CommunityRole): boolean {
  return role === 'admin' || role === 'school_coordinator';
}

export function createCommunity(
  input: Pick<Community, 'name' | 'type' | 'city' | 'description'>,
  role: CommunityRole
): { ok: true; community: Community } | { ok: false; error: string; status: number } {
  if (!canPerformAdminAction(role)) {
    return {
      ok: false,
      error: 'Authorization required: only a Community Administrator or School Coordinator can create communities.',
      status: 403,
    };
  }

  const state = readState();
  const community: Community = {
    id: `comm-${Date.now()}`,
    name: input.name,
    type: input.type,
    city: input.city,
    description: input.description,
    memberCount: 1,
    isDemo: false,
    createdAt: new Date().toISOString(),
  };
  state.communities.unshift(community);
  writeState(state);
  return { ok: true, community };
}

export function createCommunityAction(
  input: Pick<CommunityAction, 'communityId' | 'title' | 'description' | 'category'>,
  role: CommunityRole
): { ok: true; action: CommunityAction } | { ok: false; error: string; status: number } {
  if (!canPerformAdminAction(role)) {
    return {
      ok: false,
      error: 'Authorization required: only a Community Administrator or School Coordinator can launch community actions.',
      status: 403,
    };
  }

  const state = readState();
  const exists = state.communities.some((c) => c.id === input.communityId);
  if (!exists) {
    return { ok: false, error: 'Target community not found.', status: 404 };
  }

  const action: CommunityAction = {
    id: `act-${Date.now()}`,
    communityId: input.communityId,
    title: input.title,
    description: input.description,
    category: input.category,
    participantsCount: 1,
    completedCount: 0,
    joinedByUser: true,
    completedByUser: false,
    status: 'active',
    isDemo: false,
    createdAt: new Date().toISOString(),
  };
  state.actions.unshift(action);
  writeState(state);
  return { ok: true, action };
}

export function updateCommunityActionMembership(
  id: string,
  operation: 'join' | 'leave' | 'complete' | 'uncomplete' | 'close',
  role: CommunityRole
): { ok: true; action: CommunityAction } | { ok: false; error: string; status: number } {
  const state = readState();
  const idx = state.actions.findIndex((a) => a.id === id);
  if (idx === -1) {
    return { ok: false, error: 'Community action not found.', status: 404 };
  }

  if (operation === 'close' && !canPerformAdminAction(role)) {
    return {
      ok: false,
      error: 'Authorization required: only administrators or school coordinators can close a campaign.',
      status: 403,
    };
  }

  const current = { ...state.actions[idx] };
  if (operation === 'join' && !current.joinedByUser) {
    current.joinedByUser = true;
    current.participantsCount += 1;
  } else if (operation === 'leave' && current.joinedByUser) {
    current.joinedByUser = false;
    current.participantsCount = Math.max(0, current.participantsCount - 1);
    if (current.completedByUser) {
      current.completedByUser = false;
      current.completedCount = Math.max(0, current.completedCount - 1);
    }
  } else if (operation === 'complete' && !current.completedByUser) {
    if (!current.joinedByUser) {
      current.joinedByUser = true;
      current.participantsCount += 1;
    }
    current.completedByUser = true;
    current.completedCount += 1;
  } else if (operation === 'uncomplete' && current.completedByUser) {
    current.completedByUser = false;
    current.completedCount = Math.max(0, current.completedCount - 1);
  } else if (operation === 'close') {
    current.status = 'completed';
  }

  state.actions[idx] = current;
  writeState(state);
  return { ok: true, action: current };
}
