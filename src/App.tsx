import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  Bell,
  BookOpen,
  CalendarClock,
  Home,
  LayoutDashboard,
  MapPin,
  Menu,
  Settings,
  Sparkles,
  Users,
  Wind,
  X,
} from 'lucide-react';
import type {
  CommunityAction,
  CommunityDashboardResponse,
  CommunityRole,
  DailyPlanResponse,
  HouseholdPreferences,
  IndoorChecklistItem,
  LocationResult,
  ModelForecastData,
  StationObservationData,
} from '../shared/types';
import { LocationSearchDialog } from './components/LocationSearchDialog';
import { OnboardingDialog } from './components/OnboardingDialog';
import { usePageTransition } from './hooks/useGsapAnimations';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { AirIntelligencePage } from './pages/AirIntelligencePage';
import { CommunityPage } from './pages/CommunityPage';
import { DailyPlanPage } from './pages/DailyPlanPage';
import { IndoorAirPage } from './pages/IndoorAirPage';
import { OverviewPage, type NavTab } from './pages/OverviewPage';
import { SettingsPage } from './pages/SettingsPage';
import { SourcesPage } from './pages/SourcesPage';
import {
  createCommunityActionApi,
  fetchAirQualityApi,
  fetchCommunityDashboardApi,
  fetchHouseholdPreferencesApi,
  fetchIndoorChecklistApi,
  generateDailyPlanApi,
  resetHouseholdPreferencesApi,
  saveHouseholdPreferencesApi,
  toggleIndoorChecklistApi,
  updateCommunityActionApi,
} from './services/api';

const DEFAULT_LOCATION: LocationResult = {
  id: '1273294',
  name: 'New Delhi',
  admin1: 'Delhi',
  country: 'India',
  countryCode: 'IN',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
};

const DEFAULT_PREFS: HouseholdPreferences = {
  id: 'default-household',
  city: 'New Delhi',
  location: DEFAULT_LOCATION,
  householdType: 'family',
  wakeTime: '06:30',
  schoolOrWorkStart: '08:00',
  schoolOrWorkEnd: '15:30',
  commuteMode: 'public_transit',
  commuteTime: '07:30',
  exercisePreference: 'morning_outdoor',
  considerations: {
    schoolChildren: true,
    olderAdults: true,
    outdoorWorkers: false,
  },
  updatedAt: new Date().toISOString(),
};

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'air', label: 'Air Intelligence', icon: Activity },
  { id: 'planner', label: 'My Daily Plan', icon: CalendarClock },
  { id: 'indoor', label: 'Indoor Air', icon: Home },
  { id: 'community', label: 'Community Actions', icon: Users },
  { id: 'ai', label: 'AirCircle AI', icon: Sparkles },
  { id: 'sources', label: 'Sources & Methodology', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const mainRef = useRef<HTMLElement>(null);
  usePageTransition(mainRef, activeTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const [isDemo, setIsDemo] = useState(false);
  const [role, setRole] = useState<CommunityRole>('member');
  const [location, setLocation] = useState<LocationResult>(DEFAULT_LOCATION);
  const [forecast, setForecast] = useState<ModelForecastData | null>(null);
  const [observations, setObservations] = useState<StationObservationData | null>(null);
  const [preferences, setPreferences] = useState<HouseholdPreferences>(DEFAULT_PREFS);
  const [plan, setPlan] = useState<DailyPlanResponse | null>(null);
  const [checklist, setChecklist] = useState<IndoorChecklistItem[]>([]);
  const [community, setCommunity] = useState<CommunityDashboardResponse | null>(null);

  const [loadingAir, setLoadingAir] = useState(false);
  const [savingPlan, setSavingPlan] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const loadEnvironmentalAndPlan = useCallback(
    async (loc: LocationResult, demoFlag: boolean, prefs: HouseholdPreferences) => {
      setLoadingAir(true);
      setBannerError(null);
      try {
        const air = await fetchAirQualityApi(loc, demoFlag);
        setForecast(air.forecast);
        setObservations(air.observations);
        const generated = await generateDailyPlanApi({
          preferences: { ...prefs, city: loc.name, location: loc },
          forecast: air.forecast,
          observations: air.observations,
        });
        setPlan(generated);
      } catch (err) {
        setBannerError(
          err instanceof Error
            ? `${err.message} You can switch to Delhi Demo Mode in Settings.`
            : 'Unable to fetch air-quality data.'
        );
      } finally {
        setLoadingAir(false);
      }
    },
    []
  );

  useEffect(() => {
    document.title = `${NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Overview'} | AirCircle`;
  }, [activeTab]);

  useEffect(() => {
    let mounted = true;
    async function init() {
      try {
        const [prefs, items, comm] = await Promise.all([
          fetchHouseholdPreferencesApi(),
          fetchIndoorChecklistApi(),
          fetchCommunityDashboardApi(),
        ]);
        if (!mounted) return;
        setPreferences(prefs);
        setChecklist(items);
        setCommunity(comm);
        const initialLoc = prefs.location ?? DEFAULT_LOCATION;
        setLocation(initialLoc);
        await loadEnvironmentalAndPlan(initialLoc, false, prefs);
      } catch {
        // Fallback gracefully if initial load fails
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, [loadEnvironmentalAndPlan]);

  async function handleSelectLocation(newLoc: LocationResult) {
    setLocation(newLoc);
    const updatedPrefs = { ...preferences, city: newLoc.name, location: newLoc };
    setPreferences(updatedPrefs);
    await loadEnvironmentalAndPlan(newLoc, isDemo, updatedPrefs);
  }

  async function handleToggleDemo(demoFlag: boolean) {
    setIsDemo(demoFlag);
    const targetLoc = demoFlag ? DEFAULT_LOCATION : location;
    if (demoFlag) setLocation(DEFAULT_LOCATION);
    await loadEnvironmentalAndPlan(targetLoc, demoFlag, preferences);
  }

  async function handleSaveAndGeneratePlan(
    nextPrefs: Omit<HouseholdPreferences, 'id' | 'updatedAt'>
  ) {
    setSavingPlan(true);
    try {
      const saved = await saveHouseholdPreferencesApi(nextPrefs);
      setPreferences(saved);
      const generated = await generateDailyPlanApi({
        preferences: saved,
        forecast,
        observations,
      });
      setPlan(generated);
    } finally {
      setSavingPlan(false);
    }
  }

  async function handleToggleChecklist(id: string, completed: boolean) {
    const updated = await toggleIndoorChecklistApi(id, completed);
    setChecklist(updated);
  }

  async function handleActionOperate(
    id: string,
    op: 'join' | 'leave' | 'complete' | 'uncomplete' | 'close'
  ) {
    await updateCommunityActionApi(id, op, role);
    const refreshed = await fetchCommunityDashboardApi();
    setCommunity(refreshed);
  }

  async function handleCreateAction(payload: {
    communityId: string;
    title: string;
    description: string;
    category: CommunityAction['category'];
  }) {
    await createCommunityActionApi(payload, role);
    const refreshed = await fetchCommunityDashboardApi();
    setCommunity(refreshed);
  }

  async function handleResetHousehold() {
    const reset = await resetHouseholdPreferencesApi();
    setPreferences(reset);
    await loadEnvironmentalAndPlan(location, isDemo, reset);
  }

  return (
    <div className="min-h-screen bg-[#F6F9F9] text-[#0F292E]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[#0D4F56] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="rounded-lg p-2 text-[#0F292E] hover:bg-slate-100 lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className="flex items-center gap-2.5 text-left"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D4F56] text-white">
                <Wind className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <span className="block text-base font-bold tracking-tight text-[#0F292E]">
                  AirCircle
                </span>
                <span className="hidden text-[11px] text-[#526D73] sm:block">
                  Community Clean-Air Action Planner
                </span>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setLocationDialogOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F6F9F9] px-3 py-1.5 text-xs font-semibold text-[#0F292E] hover:border-[#0F6B73]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#0F6B73]" aria-hidden="true" />
              <span>{location.name}</span>
            </button>

            <button
              type="button"
              onClick={() => handleToggleDemo(!isDemo)}
              className={`hidden rounded-full px-3 py-1 text-xs font-semibold sm:inline-flex ${
                isDemo
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-[#DDF3EB] text-[#0D4F56]'
              }`}
            >
              {isDemo ? 'Demo Mode: ON' : 'Live Mode'}
            </button>

            <button
              type="button"
              onClick={() => setOnboardingOpen(true)}
              aria-label="Open AirCircle guide and notifications"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#526D73] hover:bg-slate-50"
            >
              <Bell className="h-3.5 w-3.5 text-[#0F6B73]" aria-hidden="true" />
              <span className="hidden md:inline">Guest Mode</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
        {/* Desktop Sidebar */}
        <nav aria-label="Main navigation" className="hidden w-60 shrink-0 lg:block">
          <ul className="sticky top-20 space-y-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => setActiveTab(id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      active
                        ? 'bg-[#0D4F56] text-white shadow-sm'
                        : 'text-[#526D73] hover:bg-white hover:text-[#0F292E]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="fixed inset-x-0 top-[61px] z-40 border-b border-slate-200 bg-white p-4 shadow-lg lg:hidden"
          >
            <ul className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab(id);
                        setMobileMenuOpen(false);
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold ${
                        active
                          ? 'bg-[#0D4F56] text-white'
                          : 'bg-[#F6F9F9] text-[#0F292E]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        {/* Main Content */}
        <main ref={mainRef} id="main-content" className="min-w-0 flex-1 space-y-4">
          {isDemo && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-950"
            >
              <span>
                <strong>Demonstration Mode Active:</strong> Showing illustrative Delhi household & school fixtures (not live monitoring readings).
              </span>
              <button
                type="button"
                onClick={() => handleToggleDemo(false)}
                className="font-semibold underline hover:text-amber-800"
              >
                Switch to Live Open-Meteo
              </button>
            </div>
          )}

          {bannerError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-900"
            >
              <span>{bannerError}</span>
              <button
                type="button"
                onClick={() => handleToggleDemo(true)}
                className="font-semibold underline"
              >
                Enable Demo Mode
              </button>
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewPage
              location={location}
              forecast={forecast}
              observations={observations}
              plan={plan}
              checklist={checklist}
              community={community}
              preferences={preferences}
              isDemo={isDemo}
              loadingAir={loadingAir}
              onNavigate={setActiveTab}
              onOpenLocationSearch={() => setLocationDialogOpen(true)}
            />
          )}

          {activeTab === 'air' && (
            <AirIntelligencePage
              location={location}
              forecast={forecast}
              observations={observations}
              loading={loadingAir}
              onRefresh={() => loadEnvironmentalAndPlan(location, isDemo, preferences)}
              onOpenLocationSearch={() => setLocationDialogOpen(true)}
            />
          )}

          {activeTab === 'planner' && (
            <DailyPlanPage
              location={location}
              preferences={preferences}
              plan={plan}
              saving={savingPlan}
              onSaveAndGenerate={handleSaveAndGeneratePlan}
            />
          )}

          {activeTab === 'indoor' && (
            <IndoorAirPage
              items={checklist}
              forecast={forecast}
              observations={observations}
              onToggleItem={handleToggleChecklist}
            />
          )}

          {activeTab === 'community' && (
            <CommunityPage
              dashboard={community}
              role={role}
              location={location}
              forecast={forecast}
              observations={observations}
              onRoleChange={setRole}
              onActionOperate={handleActionOperate}
              onCreateAction={handleCreateAction}
            />
          )}

          {activeTab === 'ai' && (
            <AiAssistantPage
              location={location}
              forecast={forecast}
              observations={observations}
            />
          )}

          {activeTab === 'sources' && (
            <SourcesPage forecast={forecast} observations={observations} />
          )}

          {activeTab === 'settings' && (
            <SettingsPage
              isDemo={isDemo}
              role={role}
              onToggleDemo={handleToggleDemo}
              onRoleChange={setRole}
              onResetHousehold={handleResetHousehold}
              onOpenOnboarding={() => setOnboardingOpen(true)}
            />
          )}
        </main>
      </div>

      <LocationSearchDialog
        open={locationDialogOpen}
        onClose={() => setLocationDialogOpen(false)}
        onSelect={handleSelectLocation}
      />

      <OnboardingDialog
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        onStartLive={() => handleToggleDemo(false)}
        onStartDemo={() => handleToggleDemo(true)}
      />
    </div>
  );
}

export default App;
