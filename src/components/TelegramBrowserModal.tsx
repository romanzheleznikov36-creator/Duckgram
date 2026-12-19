import { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Lock,
  Minimize2,
  MoreVertical,
  RotateCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import { extractDisplayHost, validateSafeHttpUrl } from '../utils/links';

export interface BrowserTab {
  id: string;
  url: string;
  title: string;
}

interface TelegramBrowserModalProps {
  tabs: BrowserTab[];
  activeTabId: string;
  minimized: boolean;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  onToggleMinimize: (minimized: boolean) => void;
  onNavigate: (url: string) => void;
  onCloseAll: () => void;
  onCopyUrl: (url: string) => void;
}

export function TelegramBrowserModal({
  tabs,
  activeTabId,
  minimized,
  onSelectTab,
  onCloseTab,
  onToggleMinimize,
  onNavigate,
  onCloseAll,
  onCopyUrl,
}: TelegramBrowserModalProps) {
  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const [reloadKey, setReloadKey] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState<Record<string, boolean>>({});
  const [editingUrl, setEditingUrl] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');

  useEffect(() => {
    setMenuOpen(false);
    setEditingUrl(false);
    setUrlDraft(activeTab?.url ?? '');
  }, [activeTab?.id, activeTab?.url]);

  if (!activeTab) return null;

  const safeUrl = validateSafeHttpUrl(activeTab.url);
  const host = safeUrl ? extractDisplayHost(safeUrl) : '';
  const isHttps = safeUrl?.startsWith('https://') ?? false;
  const isSaved = safeUrl ? Boolean(bookmarked[safeUrl]) : false;

  const handleCopy = () => {
    if (!safeUrl) return;
    onCopyUrl(safeUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
    setMenuOpen(false);
  };

  const handleSubmitUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = urlDraft.trim();
    const normalized = validateSafeHttpUrl(
      /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
    );
    if (normalized) {
      onNavigate(normalized);
      setReloadKey((k) => k + 1);
    }
    setEditingUrl(false);
  };

  // Minimized Floating Telegram Browser Bar directly above the bottom dock
  if (minimized) {
    return (
      <div className="ios-dock-popover-wrap">
        <button
          type="button"
          onClick={() => onToggleMinimize(false)}
          className="liquid-glass-strong anim-dock-popover pointer-events-auto flex h-12 w-full max-w-[420px] items-center justify-between gap-2.5 rounded-full px-3.5 cursor-pointer"
          style={{ color: 'var(--tg-text)' }}
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--tg-accent)', color: 'var(--tg-accent-text)' }}
            >
              <Globe className="h-3.5 w-3.5" />
            </span>
            <span className="min-w-0 text-left">
              <span className="block truncate text-xs font-bold leading-tight">
                {activeTab.title || host}
              </span>
              <span className="block truncate text-[10.5px]" style={{ color: 'var(--tg-text-muted)' }}>
                Браузер Telegram · {tabs.length}{' '}
                {tabs.length === 1 ? 'вкладка' : tabs.length < 5 ? 'вкладки' : 'вкладок'}
              </span>
            </span>
          </span>
          <span
            role="button"
            tabIndex={0}
            aria-label="Закрыть браузер"
            onClick={(e) => {
              e.stopPropagation();
              onCloseAll();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.stopPropagation();
                onCloseAll();
              }
            }}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-black/10"
          >
            <X className="h-4 w-4" />
          </span>
        </button>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-2 sm:p-4 backdrop-blur-md"
      onClick={() => onToggleMinimize(true)}
    >
      <div
        className="liquid-glass-strong anim-modal flex h-[min(86dvh,760px)] w-full max-w-[920px] flex-col overflow-hidden rounded-[28px]"
        style={{ color: 'var(--tg-text)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Telegram Browser Toolbar */}
        <div
          className="relative flex shrink-0 items-center gap-1.5 px-2.5 py-2 sm:px-3.5"
          style={{ borderBottom: '1px solid var(--lg-rim-subtle)' }}
        >
          <button
            type="button"
            onClick={onCloseAll}
            title="Закрыть браузер"
            aria-label="Закрыть браузер Telegram"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer"
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <X className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onToggleMinimize(true)}
            title="Свернуть в нижнюю панель"
            aria-label="Свернуть браузер"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer"
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Minimize2 className="h-4 w-4" />
          </button>

          {/* Address / Title Pill */}
          {editingUrl ? (
            <form onSubmit={handleSubmitUrl} className="flex min-w-0 flex-1">
              <input
                type="text"
                autoFocus
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                onBlur={() => setEditingUrl(false)}
                placeholder="https://example.com"
                className="liquid-input h-9 w-full rounded-full px-3.5 text-xs font-medium outline-none"
                style={{ color: 'var(--tg-text)' }}
              />
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setUrlDraft(safeUrl ?? '');
                setEditingUrl(true);
              }}
              className="liquid-input flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full px-3 text-left cursor-text"
              title="Нажмите, чтобы ввести адрес"
            >
              {isHttps ? (
                <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-bold leading-tight">
                  {activeTab.title || host || 'Браузер Telegram'}
                </span>
                <span className="block truncate text-[10.5px] leading-tight" style={{ color: 'var(--tg-text-muted)' }}>
                  {host}
                </span>
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            title="Обновить страницу"
            aria-label="Обновить страницу"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer"
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <RotateCw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (!safeUrl) return;
              setBookmarked((prev) => ({ ...prev, [safeUrl]: !prev[safeUrl] }));
            }}
            title={isSaved ? 'Убрать из закладок' : 'В закладки браузера'}
            aria-label="Закладка"
            className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer"
            style={{ color: isSaved ? 'var(--tg-accent)' : 'var(--tg-text)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              title="Действия"
              aria-label="Меню браузера"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <MoreVertical className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div
                className="liquid-glass-strong anim-popover absolute right-0 top-11 z-40 w-56 rounded-2xl p-1.5"
                style={{ color: 'var(--tg-text)' }}
              >
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold cursor-pointer"
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Ссылка скопирована' : 'Копировать ссылку'}</span>
                </button>
                {safeUrl && (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMenuOpen(false)}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold"
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Открыть в браузере</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Multi-Tab Bar (when more than 1 page opened) */}
        {tabs.length > 1 && (
          <div
            className="flex shrink-0 gap-1.5 overflow-x-auto px-3 py-1.5 tg-scroll"
            style={{ borderBottom: '1px solid var(--lg-rim-subtle)' }}
          >
            {tabs.map((tab) => {
              const active = tab.id === activeTab.id;
              const tabHost = extractDisplayHost(tab.url);
              return (
                <div
                  key={tab.id}
                  className="flex shrink-0 items-center gap-1.5 rounded-full pl-3 pr-1.5 py-1 text-[11px] font-semibold"
                  style={{
                    backgroundColor: active ? 'var(--tg-active-chat)' : 'var(--lg-surface-input)',
                    color: active ? 'var(--tg-active-chat-text)' : 'var(--tg-text)',
                    border: '1px solid var(--lg-rim-subtle)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectTab(tab.id)}
                    className="max-w-[140px] truncate cursor-pointer"
                  >
                    {tab.title || tabHost}
                  </button>
                  <button
                    type="button"
                    onClick={() => onCloseTab(tab.id)}
                    aria-label="Закрыть вкладку"
                    className="flex h-4 w-4 items-center justify-center rounded-full hover:bg-black/15 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Safe Notice + Quick External Fallback */}
        <div
          className="flex shrink-0 items-center justify-between gap-2 px-3.5 py-1.5 text-[11px]"
          style={{
            backgroundColor: 'var(--lg-surface-input)',
            borderBottom: '1px solid var(--lg-rim-subtle)',
            color: 'var(--tg-text-muted)',
          }}
        >
          <span className="truncate">
            Встроенный браузер Telegram · если сайт ограничивает просмотр в окне, откройте его напрямую.
          </span>
          {safeUrl && (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap"
              style={{ backgroundColor: 'var(--tg-accent)', color: 'var(--tg-accent-text)' }}
            >
              <ExternalLink className="h-3 w-3" />
              <span>Открыть</span>
            </a>
          )}
        </div>

        {/* Web Content Frame */}
        <div className="relative flex-1 bg-white">
          {safeUrl ? (
            <iframe
              key={`${activeTab.id}-${reloadKey}`}
              src={safeUrl}
              title={activeTab.title || host}
              sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
              referrerPolicy="no-referrer"
              className="h-full w-full border-0"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-6 text-center text-slate-600">
              <ShieldAlert className="mb-2 h-8 w-8 text-amber-600" />
              <div className="text-sm font-bold text-slate-800">Небезопасная ссылка заблокирована</div>
              <p className="mt-1 max-w-sm text-xs">
                Встроенный браузер открывает только адреса http:// и https://.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
