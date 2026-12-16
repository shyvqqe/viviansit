import { ArrowDown, ArrowUpRight, RotateCcw, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConnectModal } from './components/ConnectModal';
import { HeaderBar } from './components/HeaderBar';
import { VivianViewport } from './components/VivianViewport';
import { WorkspacePreview } from './components/WorkspacePreview';
import {
  CommandCategoryId,
  LocaleCode,
  STUDIO_FINISHES,
  StudioFinishId,
  UI_COPY,
  VIVIAN_COMMAND_GROUPS,
  VIVIAN_COMMANDS,
  VIVIAN_FEATURES,
  VIVIAN_INVITE_URL,
  VIVIAN_SYSTEM_LAYERS,
  VivianModuleId,
  WorkspaceTabId,
  computeScrollStage,
} from './three/vivianLogic';

export default function App() {
  const [ready, setReady] = useState(false);
  const [locale, setLocale] = useState<LocaleCode>('ru');
  const [finishId, setFinishId] = useState<StudioFinishId>('quartz');
  const [selectedLayerId, setSelectedLayerId] = useState<VivianModuleId | null>('client');
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTabId>('music');
  const [explodeOverride, setExplodeOverride] = useState<number | null>(null);
  const [boostActive, setBoostActive] = useState(false);
  const [resetViewSeq, setResetViewSeq] = useState(0);
  const [connectOpen, setConnectOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [commandCategory, setCommandCategory] = useState<CommandCategoryId | 'all'>('all');
  const [selectedCommandId, setSelectedCommandId] = useState<string>('play');
  const [activeSection, setActiveSection] = useState<
    'hero' | 'modules' | 'architecture' | 'commands'
  >('hero');

  const scrollProgressRef = useRef(0);
  const boostTimerRef = useRef<number | null>(null);
  const t = UI_COPY[locale];
  const currentFinish = STUDIO_FINISHES[finishId];

  useEffect(() => {
    document.body.dataset.state = ready ? 'ready' : 'initializing';
    return () => {
      delete document.body.dataset.state;
    };
  }, [ready]);

  useEffect(() => {
    document.body.dataset.section = activeSection;
  }, [activeSection]);

  useEffect(() => {
    const updateScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const norm = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      scrollProgressRef.current = norm;
      const stage = computeScrollStage(norm, window.innerWidth < 768);
      setActiveSection((prev) => (prev === stage.section ? prev : stage.section));
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConnectOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (boostTimerRef.current !== null) {
        window.clearTimeout(boostTimerRef.current);
      }
    };
  }, []);

  const triggerBoost = useCallback(() => {
    setBoostActive(true);
    if (boostTimerRef.current !== null) {
      window.clearTimeout(boostTimerRef.current);
    }
    boostTimerRef.current = window.setTimeout(() => {
      setBoostActive(false);
    }, 2200);
  }, []);

  const handleSelectLayer = useCallback(
    (layerId: VivianModuleId | null) => {
      setSelectedLayerId(layerId);
      if (layerId) triggerBoost();
    },
    [triggerBoost],
  );

  const navigateToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const filteredCommandGroups = useMemo(() => {
    const q = commandQuery.trim().toLowerCase();
    return VIVIAN_COMMAND_GROUPS.filter(
      (grp) => commandCategory === 'all' || grp.id === commandCategory,
    )
      .map((grp) => {
        const items = VIVIAN_COMMANDS.filter((c) => {
          if (c.categoryId !== grp.id) return false;
          if (!q) return true;
          return (
            c.command.toLowerCase().includes(q) ||
            c.title[locale].toLowerCase().includes(q) ||
            c.category[locale].toLowerCase().includes(q) ||
            c.description[locale].toLowerCase().includes(q) ||
            grp.platformsNote[locale].toLowerCase().includes(q)
          );
        });
        return { group: grp, items };
      })
      .filter((entry) => entry.items.length > 0);
  }, [commandQuery, commandCategory, locale]);

  const activeCommandSpec = useMemo(
    () => VIVIAN_COMMANDS.find((c) => c.id === selectedCommandId) ?? VIVIAN_COMMANDS[0],
    [selectedCommandId],
  );

  const effectiveExplode =
    explodeOverride !== null
      ? explodeOverride
      : activeSection === 'architecture'
        ? 1.0
        : 0;

  const activeLayerSpec =
    VIVIAN_SYSTEM_LAYERS.find((l) => l.id === selectedLayerId) ?? VIVIAN_SYSTEM_LAYERS[0];

  return (
    <div
      className="relative min-h-screen text-[#f3f5f7] selection:bg-[#b8ea57] selection:text-[#151814]"
      style={{ backgroundColor: currentFinish.swatchHex }}
    >
      {/* Persistent Apple-style 3D WebGL stage */}
      <VivianViewport
        scrollProgressRef={scrollProgressRef}
        explodeOverride={explodeOverride}
        finishId={finishId}
        selectedModuleId={selectedLayerId}
        displayTab={workspaceTab}
        locale={locale}
        boostActive={boostActive}
        resetViewSeq={resetViewSeq}
        onSelectModule={handleSelectLayer}
        onReady={() => setReady(true)}
      />

      {/* Strict 3-zone Apple Top Bar */}
      <HeaderBar
        locale={locale}
        activeSection={activeSection}
        onChangeLocale={setLocale}
        onNavigateSection={navigateToSection}
        onOpenConnect={() => setConnectOpen(true)}
      />

      {/* Scrollable editorial layer */}
      <main className="relative z-10 pointer-events-none">
        {/* SECTION 1: HERO */}
        <section
          id="hero"
          className="mx-auto flex min-h-screen max-w-[1360px] flex-col justify-between px-6 pt-24 pb-8 md:px-10"
        >
          <div className="grid flex-1 grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="pointer-events-auto lg:col-span-6 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-semibold tracking-wide text-[#a6adb8]">
                  {t.eyebrow}
                </p>

                <div
                  role="group"
                  aria-label="Выбор языка"
                  className="flex sm:hidden items-center gap-1.5 text-xs font-semibold text-[#9ca3af]"
                >
                  {(['ru', 'en', 'cs'] as LocaleCode[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLocale(code)}
                      aria-pressed={locale === code}
                      className={`px-1.5 py-0.5 uppercase transition-colors ${
                        locale === code
                          ? 'text-[#f3f5f7] underline underline-offset-4'
                          : 'hover:text-[#f3f5f7]'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>

              <h1 className="font-display text-3xl font-bold leading-[1.08] tracking-tight text-[#f3f5f7] sm:text-4xl lg:text-[2.85rem] text-balance">
                <span>{t.heroLine1} </span>
                <span className="text-[#b8ea57]">{t.heroLine2}</span>
              </h1>

              <p className="max-w-lg text-base leading-relaxed text-[#c4cad3] md:text-lg">
                {t.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1 sm:gap-3">
                <a
                  href={VIVIAN_INVITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#f3f5f7] border border-white/20 px-4 py-2.5 text-xs font-semibold text-[#151814] transition-colors hover:bg-[#b8ea57] whitespace-nowrap sm:px-5 sm:py-3 sm:text-sm"
                >
                  <span>{t.ctaAdd}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <button
                  type="button"
                  onClick={() => navigateToSection('modules')}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#25282f] px-4 py-2.5 text-xs font-semibold text-[#f3f5f7] transition-colors hover:bg-[#2f333c] whitespace-nowrap sm:px-5 sm:py-3 sm:text-sm"
                >
                  <span>{t.ctaModules}</span>
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>

              {/* Open mobile window for centered 3D hardware display */}
              <div className="h-[310px] sm:h-[320px] lg:hidden" aria-hidden="true" />

              <div className="max-w-md pt-1">
                <WorkspacePreview
                  locale={locale}
                  activeTab={workspaceTab}
                  onSelectTab={(tabId, layerId) => {
                    setWorkspaceTab(tabId);
                    handleSelectLayer(layerId);
                  }}
                />
              </div>
            </div>

            <div className="hidden lg:block lg:col-span-6 lg:min-h-[480px]" />
          </div>

          <div className="pointer-events-auto mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4 text-xs font-medium text-[#9ca3af]">
            <div className="flex flex-wrap items-center gap-5">
              {VIVIAN_FEATURES.map((feat) => (
                <button
                  key={feat.id}
                  type="button"
                  onClick={() => {
                    handleSelectLayer(feat.layerId);
                    navigateToSection('modules');
                  }}
                  className="transition-colors hover:text-[#f3f5f7]"
                >
                  {feat.code}
                </button>
              ))}
            </div>
            <span>
              {t.dragHint} · {t.scrollHint}
            </span>
          </div>
        </section>

        {/* SECTION 2: MODULES */}
        <section
          id="modules"
          className="mx-auto grid min-h-[92vh] max-w-[1360px] grid-cols-1 items-center gap-10 px-6 py-20 md:px-10 lg:grid-cols-12"
        >
          <div className="hidden lg:block lg:col-span-6" />

          <div className="pointer-events-auto lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#b8ea57]">vivian.lat</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#f3f5f7] md:text-4xl text-balance">
                {t.modulesHeading}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#b2b9c4] md:text-base">
                {t.modulesLead}
              </p>
            </div>

            <div className="space-y-3">
              {VIVIAN_FEATURES.map((feat) => {
                const active = selectedLayerId === feat.layerId;
                return (
                  <button
                    key={feat.id}
                    type="button"
                    onClick={() => {
                      handleSelectLayer(feat.layerId);
                      if (feat.id === 'music') setWorkspaceTab('music');
                      else if (feat.id === 'guard') setWorkspaceTab('moderation');
                      else setWorkspaceTab('activity');
                    }}
                    aria-pressed={active}
                    className={`w-full rounded-xl border p-4 text-left transition-all ${
                      active
                        ? 'border-white/30 bg-[#2b2f37] shadow-lg'
                        : 'border-white/10 bg-[#23262c]/95 hover:border-white/22 hover:bg-[#282c33]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tabular text-xs font-semibold text-[#b8ea57]">
                        {feat.code}
                      </span>
                      <span className="font-mono-tabular text-xs font-medium text-[#a6adb8]">
                        {feat.primaryCommand} · {feat.metricValue}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-semibold text-[#f3f5f7]">
                      {feat.title[locale]}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#b2b9c4]">
                      {feat.description[locale]}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 3: 100% EXPLODED 5-LAYER BOT SYSTEM ARCHITECTURE */}
        <section
          id="architecture"
          className="mx-auto flex min-h-screen max-w-[1360px] flex-col justify-between px-6 pt-24 pb-10 md:px-10"
        >
          <div className="pointer-events-auto mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold text-[#b8ea57]">{t.archEyebrow}</p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#f3f5f7] md:text-4xl text-balance">
              {t.archHeading}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#b2b9c4] md:text-base">
              {t.archLead}
            </p>
          </div>

          {/* Open center stage for 100% exploded 5-layer system */}
          <div className="min-h-[380px] md:min-h-[430px]" />

          {/* Interactive 5-layer System Pipeline selector + controls */}
          <div className="pointer-events-auto mx-auto w-full max-w-5xl space-y-3">
            <div
              role="group"
              aria-label="Слои системы бота"
              className="grid grid-cols-2 gap-2 sm:grid-cols-5"
            >
              {VIVIAN_SYSTEM_LAYERS.map((layer) => {
                const active = selectedLayerId === layer.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => handleSelectLayer(layer.id)}
                    aria-pressed={active}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      active
                        ? 'border-white/30 bg-[#2b2f37] shadow-lg'
                        : 'border-white/10 bg-[#23262c]/95 hover:border-white/22 hover:bg-[#282c33]'
                    }`}
                  >
                    <div className="font-mono-tabular text-[11px] font-semibold text-[#b8ea57]">
                      {layer.code}
                    </div>
                    <div className="mt-1 text-xs font-bold text-[#f3f5f7]">
                      {layer.shortLabel[locale]}
                    </div>
                    <div className="mt-0.5 font-mono-tabular text-[11px] text-[#9ca3af] truncate">
                      {layer.stackSpec}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-4 rounded-2xl border border-white/12 bg-[#23262c]/95 p-4 shadow-lg md:flex-row md:items-center md:justify-between md:px-6">
              <div className="flex-1 text-xs text-[#b2b9c4]">
                <span className="font-mono-tabular font-semibold text-[#f3f5f7]">
                  {activeLayerSpec.title[locale]}
                </span>
                <span className="mx-2 text-white/25">·</span>
                <span>{activeLayerSpec.description[locale]}</span>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <label
                  htmlFor="explode-range"
                  className="text-xs font-semibold text-[#f3f5f7] whitespace-nowrap"
                >
                  {t.explodeLabel}
                </label>
                <input
                  id="explode-range"
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(effectiveExplode * 100)}
                  onChange={(e) => setExplodeOverride(Number(e.target.value) / 100)}
                  className="vivian-slider w-24"
                />
                <span className="font-mono-tabular w-9 text-right text-xs font-semibold text-[#d1d5db]">
                  {Math.round(effectiveExplode * 100)}%
                </span>

                <div role="group" aria-label={t.finishLabel} className="flex items-center gap-1.5">
                  {(['quartz', 'pebble', 'limestone'] as StudioFinishId[]).map((id) => {
                    const f = STUDIO_FINISHES[id];
                    const active = finishId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setFinishId(id)}
                        aria-label={f.label[locale]}
                        aria-pressed={active}
                        className={`h-6 w-6 rounded-full border transition-transform ${
                          active
                            ? 'scale-110 border-[#f3f5f7] ring-2 ring-[#b8ea57]/50'
                            : 'border-white/30 hover:scale-105'
                        }`}
                        style={{ backgroundColor: f.swatchHex }}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setExplodeOverride(null);
                    setResetViewSeq((s) => s + 1);
                    setSelectedLayerId('client');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#2b2f37] px-3 py-1.5 text-xs font-semibold text-[#f3f5f7] hover:bg-[#353a44] whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.resetViewLabel}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: COMMANDS & FINAL CONNECT */}
        <section
          id="commands"
          className="mx-auto max-w-[1360px] px-6 pt-24 pb-16 md:px-10"
        >
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="pointer-events-auto lg:col-span-6 space-y-5">
              <div>
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#f3f5f7] md:text-4xl text-balance">
                  {t.commandsHeading}
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#b2b9c4] md:text-base">
                  {t.commandsLead}
                </p>
              </div>

              <div className="relative max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9ca3af]" />
                <input
                  type="search"
                  value={commandQuery}
                  onChange={(e) => setCommandQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchPlaceholder}
                  className="w-full rounded-lg border border-white/15 bg-[#23262c] py-2.5 pl-10 pr-4 text-sm text-[#f3f5f7] placeholder:text-[#8b929e] focus:border-white/40 focus:outline-none"
                />
              </div>

              <div
                role="group"
                aria-label="Категории команд"
                className="flex flex-wrap items-center gap-1.5"
              >
                <button
                  type="button"
                  onClick={() => setCommandCategory('all')}
                  aria-pressed={commandCategory === 'all'}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    commandCategory === 'all'
                      ? 'border-[#f3f5f7] bg-[#f3f5f7] text-[#151814]'
                      : 'border-white/12 bg-[#23262c] text-[#b2b9c4] hover:text-[#f3f5f7]'
                  }`}
                >
                  {locale === 'ru' ? 'Все (50)' : locale === 'cs' ? 'Vše (50)' : 'All (50)'}
                </button>
                {VIVIAN_COMMAND_GROUPS.map((grp) => {
                  const active = commandCategory === grp.id;
                  return (
                    <button
                      key={grp.id}
                      type="button"
                      onClick={() => setCommandCategory(grp.id)}
                      aria-pressed={active}
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#f3f5f7] bg-[#f3f5f7] text-[#151814]'
                          : 'border-white/12 bg-[#23262c] text-[#b2b9c4] hover:text-[#f3f5f7]'
                      }`}
                    >
                      {grp.label[locale]}
                    </button>
                  );
                })}
              </div>

              {activeCommandSpec && (
                <div className="rounded-xl border border-white/15 bg-[#282c33] px-4 py-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <code className="font-mono-tabular text-sm font-bold text-[#f3f5f7]">
                        {activeCommandSpec.command}
                      </code>
                      <span className="font-semibold text-[#b8ea57]">
                        {activeCommandSpec.title[locale]}
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-[#9ca3af]">
                      {activeCommandSpec.category[locale]}
                    </span>
                  </div>
                  <p className="mt-1 text-[#c4cad3]">{activeCommandSpec.description[locale]}</p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filteredCommandGroups.map(({ group, items }) => {
                  const fullWidth =
                    commandCategory !== 'all' ||
                    group.id === 'music' ||
                    group.id === 'guard' ||
                    group.id === 'community';
                  return (
                    <div
                      key={group.id}
                      className={`rounded-xl border border-white/12 bg-[#23262c]/95 p-4 shadow-md ${
                        fullWidth ? 'sm:col-span-2' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-[#f3f5f7]">
                          {group.label[locale]}
                        </h3>
                        <span className="font-mono-tabular text-[11px] font-semibold text-[#b8ea57]">
                          {items.length}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#9ca3af]">{group.platformsNote[locale]}</p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {items.map((cmd) => {
                          const isSelected = selectedCommandId === cmd.id;
                          return (
                            <button
                              key={cmd.id}
                              type="button"
                              onClick={() => {
                                setSelectedCommandId(cmd.id);
                                handleSelectLayer(cmd.layerId);
                              }}
                              aria-pressed={isSelected}
                              className={`rounded-md border px-2.5 py-1 font-mono-tabular text-xs font-semibold transition-colors ${
                                isSelected
                                  ? 'border-[#b8ea57] bg-[#b8ea57] text-[#151814]'
                                  : 'border-white/12 bg-[#2b2f37] text-[#e5e7eb] hover:border-white/35 hover:bg-[#343943]'
                              }`}
                            >
                              {cmd.command}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredCommandGroups.length === 0 && (
                <p className="rounded-xl border border-white/10 bg-[#23262c] p-6 text-sm text-[#b2b9c4]">
                  Команда не найдена. Попробуйте запрос <code className="font-mono-tabular">/play</code> или{' '}
                  <code className="font-mono-tabular">/scan</code>.
                </p>
              )}
            </div>

            <div className="hidden lg:block lg:col-span-6" />
          </div>

          <footer className="pointer-events-auto mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#9ca3af]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-display font-semibold text-[#f3f5f7]">vivian.lat</span>
              <span className="text-white/25">·</span>
              <span>/play 24/7 · VirusTotal Guard · Casino · AI</span>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => setConnectOpen(true)}
                className="font-semibold text-[#f3f5f7] hover:underline"
              >
                {t.navConnect}
              </button>
              <a
                href={VIVIAN_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#f3f5f7]"
              >
                Discord OAuth2
              </a>
            </div>
          </footer>
        </section>
      </main>

      <ConnectModal
        open={connectOpen}
        locale={locale}
        onClose={() => setConnectOpen(false)}
      />
    </div>
  );
}
