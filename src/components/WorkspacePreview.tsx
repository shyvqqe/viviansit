import {
  LocaleCode,
  UI_COPY,
  WORKSPACE_SAMPLES,
  VivianModuleId,
  WorkspaceTabId,
} from '../three/vivianLogic';

interface WorkspacePreviewProps {
  locale: LocaleCode;
  activeTab: WorkspaceTabId;
  onSelectTab: (tabId: WorkspaceTabId, layerId: VivianModuleId) => void;
}

export function WorkspacePreview({
  locale,
  activeTab,
  onSelectTab,
}: WorkspacePreviewProps) {
  const t = UI_COPY[locale];
  const sample =
    WORKSPACE_SAMPLES.find((s) => s.id === activeTab) ?? WORKSPACE_SAMPLES[0];

  return (
    <div className="rounded-xl border border-white/12 bg-[#23262c]/95 p-5 shadow-lg">
      <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3 text-xs text-[#9ca3af]">
        <span className="font-mono-tabular font-medium text-[#d1d5db]">{t.workspaceTitle}</span>
        <span className="font-mono-tabular font-semibold text-[#b8ea57]">{sample.channel}</span>
      </div>

      <div
        role="tablist"
        aria-label="Режим workspace"
        className="mt-3 flex items-center gap-5 border-b border-white/10 text-xs font-semibold"
      >
        {WORKSPACE_SAMPLES.map((tab) => {
          const active = tab.id === sample.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectTab(tab.id, tab.layerId)}
              className={`pb-2.5 transition-colors border-b-2 whitespace-nowrap shrink-0 ${
                active
                  ? 'border-[#b8ea57] text-[#f3f5f7]'
                  : 'border-transparent text-[#8b929e] hover:text-[#f3f5f7]'
              }`}
            >
              # {tab.label[locale]}
            </button>
          );
        })}
      </div>

      <div className="mt-4 space-y-3 text-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#b8ea57] text-xs font-bold text-[#151814]">
            {sample.actor.charAt(0)}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#f3f5f7]">{sample.actor}</div>
            <div className="mt-0.5 font-mono-tabular text-xs text-[#c5ccd6] truncate">
              {sample.message[locale]}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f3f5f7] font-display text-xs font-bold text-[#151814]">
            V
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#b8ea57]">Vivian</div>
            <div className="mt-0.5 text-xs text-[#e5e7eb]">{sample.response[locale]}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
