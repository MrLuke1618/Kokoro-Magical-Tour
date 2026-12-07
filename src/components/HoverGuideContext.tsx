import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type FC,
  type ReactNode,
} from 'react';
import { ThemePalette } from '../types';

export interface HoverGuideInfo {
  text: string;
  hotkey?: string;
}

interface HoverGuideContextValue {
  activeGuide: HoverGuideInfo | null;
}

const HoverGuideContext = createContext<HoverGuideContextValue | null>(null);

function extractGuideFromTarget(target: EventTarget | null): HoverGuideInfo | null {
  if (!(target instanceof HTMLElement)) return null;
  const el = target.closest<HTMLElement>(
    '[data-guide], button, a, select, input, textarea, [role="button"]',
  );
  if (!el) return null;

  const customText = el.getAttribute('data-guide')?.trim();
  const hotkey = el.getAttribute('data-guide-key')?.trim() || undefined;
  if (customText) return { text: customText, hotkey };

  // Never echo short button labels; only accept full descriptive sentences
  const aria = el.getAttribute('aria-label')?.trim();
  if (aria && aria.length >= 28 && aria.includes(' ')) return { text: aria, hotkey };

  const title = el.getAttribute('title')?.trim();
  if (title && title.length >= 28 && title.includes(' ')) return { text: title, hotkey };

  return null;
}

export const HoverGuideProvider: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  const [activeGuide, setActiveGuide] = useState<HoverGuideInfo | null>(null);

  const onMouseOver = useCallback((e: React.MouseEvent<HTMLElement>) => {
    setActiveGuide(extractGuideFromTarget(e.target));
  }, []);

  const onMouseLeave = useCallback(() => {
    setActiveGuide(null);
  }, []);

  const onFocusIn = useCallback((e: React.FocusEvent<HTMLElement>) => {
    const info = extractGuideFromTarget(e.target);
    if (info) setActiveGuide(info);
  }, []);

  const onBlur = useCallback((e: React.FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setActiveGuide(null);
    }
  }, []);

  const value = useMemo<HoverGuideContextValue>(() => ({ activeGuide }), [activeGuide]);

  return (
    <HoverGuideContext.Provider value={value}>
      <div
        className={className ?? 'contents'}
        onMouseOver={onMouseOver}
        onMouseLeave={onMouseLeave}
        onFocus={onFocusIn}
        onBlur={onBlur}
      >
        {children}
      </div>
    </HoverGuideContext.Provider>
  );
};

export const HoverGuideBar: FC<{
  defaultText: string;
  theme?: ThemePalette;
  watermarkText?: string;
  className?: string;
}> = ({
  defaultText,
  theme = 'golden',
  watermarkText = '@2026 Developed by MrLuke1618.',
  className = '',
}) => {
  const ctx = useContext<HoverGuideContextValue | null>(HoverGuideContext);
  const guide = ctx?.activeGuide ?? null;
  const displayText = guide?.text || defaultText;
  const isGolden = theme === 'golden';
  const accentColor = isGolden ? '#c25e2e' : '#38bdf8';

  return (
    <footer
      data-testid="hover-guide-bar"
      aria-live="polite"
      className={`min-h-[46px] shrink-0 border-t px-3 sm:px-5 py-2 flex items-center justify-between gap-3 select-none transition-colors duration-300 ${
        isGolden
          ? 'border-[#ded3c1] bg-[#f4ede1]/95 text-[#1a130e]'
          : 'border-[#1e293b] bg-[#06090f]/95 text-[#f8fafc]'
      } ${className}`}
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <span
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider shrink-0"
          style={{
            backgroundColor: guide ? `${accentColor}24` : isGolden ? '#e9decb' : '#111827',
            color: guide ? accentColor : isGolden ? '#524338' : '#94a3b8',
            border: `1px solid ${guide ? `${accentColor}55` : isGolden ? '#d4c5ae' : '#1f2937'}`,
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: guide ? accentColor : '#64748b' }}
          />
          <span>{guide ? 'ACTION' : 'GUIDE'}</span>
        </span>

        <p
          className={`text-sm sm:text-base font-medium leading-snug truncate ${
            guide
              ? isGolden
                ? 'text-[#1a130e]'
                : 'text-[#f8fafc]'
              : isGolden
                ? 'text-[#524338]'
                : 'text-[#94a3b8]'
          }`}
        >
          {displayText}
        </p>

        {guide?.hotkey && (
          <kbd
            className={`hidden md:inline-block shrink-0 rounded px-2 py-0.5 font-mono text-xs font-semibold border ${
              isGolden
                ? 'border-[#d4c5ae] bg-[#ffffff] text-[#524338]'
                : 'border-[#334155] bg-[#0f172a] text-[#cbd5e1]'
            }`}
          >
            {guide.hotkey}
          </kbd>
        )}
      </div>

      <span
        className={`hidden lg:inline-block shrink-0 font-mono text-[11px] tracking-wide ${
          isGolden ? 'text-[#786558]' : 'text-[#64748b]'
        }`}
      >
        {watermarkText}
      </span>
    </footer>
  );
};
