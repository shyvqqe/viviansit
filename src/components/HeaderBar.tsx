import { LocaleCode, UI_COPY } from '../three/vivianLogic';

interface HeaderBarProps {
  locale: LocaleCode;
  activeSection: 'hero' | 'modules' | 'architecture' | 'commands';
  onChangeLocale: (locale: LocaleCode) => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenConnect: () => void;
}

export function HeaderBar({
  locale,
  activeSection,
  onChangeLocale,
  onNavigateSection,
  onOpenConnect,
}: HeaderBarProps) {
  const t = UI_COPY[locale];

  return (
    <header className="fixed top-0 left-0 right-0 z-30 border-b border-white/10 bg-[#1c1e22]/92">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-6 px-6 py-3.5 md:px-10">
        {/* Zone 1: Single text wordmark */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('hero');
          }}
          className="font-display text-xl font-bold tracking-tight text-[#f3f5f7] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3f5f7]"
        >
          vivian.
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Навигация"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9ca3af]"
        >
          <button
            type="button"
            onClick={() => onNavigateSection('hero')}
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b ${
              activeSection === 'hero'
                ? 'text-[#f3f5f7] border-[#f3f5f7]'
                : 'border-transparent hover:text-[#f3f5f7]'
            }`}
          >
            {t.navOverview}
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('modules')}
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b ${
              activeSection === 'modules'
                ? 'text-[#f3f5f7] border-[#f3f5f7]'
                : 'border-transparent hover:text-[#f3f5f7]'
            }`}
          >
            {t.navModules}
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('architecture')}
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b ${
              activeSection === 'architecture'
                ? 'text-[#f3f5f7] border-[#f3f5f7]'
                : 'border-transparent hover:text-[#f3f5f7]'
            }`}
          >
            {t.navArchitecture}
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('commands')}
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b ${
              activeSection === 'commands'
                ? 'text-[#f3f5f7] border-[#f3f5f7]'
                : 'border-transparent hover:text-[#f3f5f7]'
            }`}
          >
            {t.navCommands}
          </button>
        </nav>

        {/* Zone 3: Inline locale links + 1 primary CTA */}
        <div className="flex items-center gap-4 shrink-0">
          <div
            role="group"
            aria-label="Выбор языка"
            className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-[#9ca3af]"
          >
            {(['ru', 'en', 'cs'] as LocaleCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLocale(code)}
                aria-pressed={locale === code}
                className={`px-1.5 py-0.5 uppercase transition-colors whitespace-nowrap ${
                  locale === code
                    ? 'text-[#f3f5f7] underline underline-offset-4'
                    : 'hover:text-[#f3f5f7]'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenConnect}
            className="rounded-lg bg-[#f3f5f7] border border-white/20 px-4 py-2 text-xs font-semibold text-[#151814] shadow-xs transition-colors hover:bg-[#b8ea57] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f3f5f7]"
          >
            {t.navConnect}
          </button>
        </div>
      </div>
    </header>
  );
}
