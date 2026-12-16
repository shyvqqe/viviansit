import { ArrowUpRight, Check, X } from 'lucide-react';
import { useState } from 'react';
import {
  LocaleCode,
  UI_COPY,
  VIVIAN_FEATURES,
  VIVIAN_INVITE_URL,
} from '../three/vivianLogic';

interface ConnectModalProps {
  open: boolean;
  locale: LocaleCode;
  onClose: () => void;
}

export function ConnectModal({ open, locale, onClose }: ConnectModalProps) {
  const [enabledFeatures, setEnabledFeatures] = useState<Record<string, boolean>>({
    music: true,
    guard: true,
    community: true,
    ai: true,
  });

  if (!open) return null;

  const t = UI_COPY[locale];

  const toggleFeature = (id: string) => {
    setEnabledFeatures((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const activeCount = Object.values(enabledFeatures).filter(Boolean).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="connect-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#23262c] p-6 shadow-2xl md:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-xs font-medium text-[#9ca3af]">Discord OAuth2</p>
            <h2
              id="connect-modal-title"
              className="mt-1 font-display text-xl font-bold text-[#f3f5f7]"
            >
              {t.connectTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-[#f3f5f7] hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#a6adb8]">{t.connectLead}</p>

        <div className="mt-5 space-y-2">
          {VIVIAN_FEATURES.map((feat) => {
            const checked = enabledFeatures[feat.id];
            return (
              <button
                key={feat.id}
                type="button"
                onClick={() => toggleFeature(feat.id)}
                aria-pressed={checked}
                className={`flex w-full items-center justify-between gap-4 rounded-xl border p-3.5 text-left transition-colors ${
                  checked
                    ? 'border-white/25 bg-[#2b2f37]'
                    : 'border-white/8 bg-transparent opacity-65 hover:opacity-100'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#f3f5f7]">{feat.title[locale]}</div>
                  <div className="mt-0.5 font-mono-tabular text-xs text-[#9ca3af]">
                    {feat.primaryCommand} · {feat.metricValue}
                  </div>
                </div>
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                    checked
                      ? 'border-[#b8ea57] bg-[#b8ea57] text-[#151814]'
                      : 'border-white/25 bg-transparent text-transparent'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
          <span className="font-mono-tabular text-xs text-[#9ca3af]">
            {activeCount} / 4
          </span>
          <a
            href={VIVIAN_INVITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-[#f3f5f7] border border-white/20 px-5 py-2.5 text-sm font-semibold text-[#151814] transition-colors hover:bg-[#b8ea57] whitespace-nowrap"
          >
            <span>{t.connectAction}</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
