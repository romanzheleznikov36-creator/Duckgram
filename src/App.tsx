import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Mic,
  Paperclip,
  Pencil,
  Reply,
  SendHorizontal,
  Smile,
  X,
  ArrowDown,
  MessageCircle,
  User,
  Users,
  Megaphone,
  Palette,
  Settings,
  Archive,
  Sticker,
} from 'lucide-react';
import type {
  Chat,
  DuckStory,
  FolderId,
  Message,
  StickerItem,
  ThemeSettings,
  UserProfile,
} from './types/messenger';
import {
  INITIAL_CHATS,
  INITIAL_MESSAGES,
  INITIAL_PROFILE,
  INITIAL_STORIES,
  pickDuckReply,
} from './data/initialData';
import {
  buildDuckWallpaperSvg,
  DEFAULT_THEME_SETTINGS,
  resolveThemePreset,
} from './data/themes';
import { STICKER_PACKS } from './data/stickers';
import { playPopSound, playQuackSound } from './utils/sound';
import { Sidebar } from './components/Sidebar';
import { ChatHeader } from './components/ChatHeader';
import { MessageBubble } from './components/MessageBubble';
import { StickerDrawer } from './components/StickerDrawer';
import { ThemeStudioModal } from './components/ThemeStudioModal';
import { RightInfoPanel } from './components/RightInfoPanel';
import {
  CreateChatModal,
  DuckCallModal,
  ForwardModal,
  ImageLightbox,
  NavigationDrawer,
  ProfileEditModal,
  StoryViewerModal,
} from './components/Modals';
import { TelegramAuthModal } from './components/TelegramAuthModal';
import { TelegramLoginScreen } from './components/TelegramLoginScreen';
import { TelegramSettingsView } from './components/TelegramSettingsView';
import { TelegramBrowserModal, type BrowserTab } from './components/TelegramBrowserModal';
import { StickerPacksModal } from './components/StickerPacksModal';
import { LiquidBottomDock } from './components/LiquidBottomDock';
import { DuckAvatar, TakGramLogo } from './components/DuckIcons';
import { extractDisplayHost, validateSafeHttpUrl } from './utils/links';

const STORAGE_KEYS = {
  chats: 'duckgram_chats_v2',
  messages: 'duckgram_messages_v2',
  profile: 'duckgram_profile_v2',
  theme: 'duckgram_theme_v1',
  recentStickers: 'duckgram_recent_stickers_v1',
  installedPacks: 'duckgram_installed_packs_v1',
  entered: 'duckgram_entered_v2',
  fontSize: 'duckgram_font_size_v1',
  language: 'duckgram_language_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function nowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function App() {
  const [hasEntered, setHasEntered] = useState<boolean>(() =>
    loadJson(STORAGE_KEYS.entered, false)
  );
  const [chats, setChats] = useState<Chat[]>(() =>
    loadJson(STORAGE_KEYS.entered, false) ? loadJson(STORAGE_KEYS.chats, INITIAL_CHATS) : []
  );
  const [messages, setMessages] = useState<Record<string, Message[]>>(() =>
    loadJson(STORAGE_KEYS.entered, false) ? loadJson(STORAGE_KEYS.messages, INITIAL_MESSAGES) : {}
  );
  const [profile, setProfile] = useState<UserProfile>(() =>
    loadJson(STORAGE_KEYS.entered, false) ? loadJson(STORAGE_KEYS.profile, INITIAL_PROFILE) : INITIAL_PROFILE
  );
  const [themeSettings, setThemeSettings] = useState<ThemeSettings>(() =>
    loadJson(STORAGE_KEYS.theme, DEFAULT_THEME_SETTINGS)
  );
  const [recentStickers, setRecentStickers] = useState<string[]>(() =>
    loadJson(STORAGE_KEYS.entered, false) ? loadJson(STORAGE_KEYS.recentStickers, []) : []
  );
  const [installedPackIds, setInstalledPackIds] = useState<string[]>(() =>
    loadJson(STORAGE_KEYS.installedPacks, ['duck-premium', 'duck-emotions', 'duck-daily'])
  );
  const [messageFontSize, setMessageFontSize] = useState<number>(() =>
    loadJson(STORAGE_KEYS.fontSize, 15)
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [messagePreview, setMessagePreview] = useState(true);
  const [language, setLanguage] = useState<string>(() =>
    loadJson(STORAGE_KEYS.language, 'Русский')
  );

  const [activeChatId, setActiveChatId] = useState<string | null>(() =>
    loadJson(STORAGE_KEYS.entered, false) ? 'saved' : null
  );
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [activeFolder, setActiveFolder] = useState<FolderId>('all');
  const [showArchive, setShowArchive] = useState(false);
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [chatSearchOpen, setChatSearchOpen] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState('');

  const [composerText, setComposerText] = useState('');
  const [stickerOpen, setStickerOpen] = useState(false);
  const [stickerPacksOpen, setStickerPacksOpen] = useState(false);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [editingMsg, setEditingMsg] = useState<Message | null>(null);
  const [typingChatId, setTypingChatId] = useState<string | null>(null);
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [themeStudioOpen, setThemeStudioOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tgAuthOpen, setTgAuthOpen] = useState(false);
  const [tgConfigured, setTgConfigured] = useState(false);
  const [tgSessionToken, setTgSessionToken] = useState<string | null>(null);
  const [tgConnectedName, setTgConnectedName] = useState<string>('');
  const [stories, setStories] = useState<DuckStory[]>(INITIAL_STORIES);
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [createType, setCreateType] = useState<'private' | 'group' | 'channel' | null>(null);
  const [profileEditOpen, setProfileEditOpen] = useState(false);
  const [callOpen, setCallOpen] = useState(false);
  const [forwardingMsg, setForwardingMsg] = useState<Message | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [loginResetKey, setLoginResetKey] = useState(0);
  const [browserTabs, setBrowserTabs] = useState<BrowserTab[]>([]);
  const [activeBrowserTabId, setActiveBrowserTabId] = useState<string>('');
  const [browserMinimized, setBrowserMinimized] = useState(false);
  const [isClosingChat, setIsClosingChat] = useState(false);
  const [chatOpenAnimKey, setChatOpenAnimKey] = useState(0);
  const closeChatTimerRef = useRef<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  // Persist to localStorage only while signed in / registered
  useEffect(() => {
    if (!hasEntered && !tgSessionToken) return;
    try {
      localStorage.setItem(STORAGE_KEYS.chats, JSON.stringify(chats));
    } catch {
      // Ignore quota errors
    }
  }, [chats, hasEntered, tgSessionToken]);

  useEffect(() => {
    if (!hasEntered && !tgSessionToken) return;
    try {
      localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(messages));
    } catch {
      // Ignore quota errors
    }
  }, [messages, hasEntered, tgSessionToken]);

  useEffect(() => {
    if (!hasEntered && !tgSessionToken) return;
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // Ignore
    }
  }, [profile, hasEntered, tgSessionToken]);

  useEffect(() => {
    if (!hasEntered && !tgSessionToken) return;
    try {
      localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(themeSettings));
    } catch {
      // Ignore
    }
  }, [themeSettings, hasEntered, tgSessionToken]);

  useEffect(() => {
    if (!hasEntered && !tgSessionToken) return;
    try {
      localStorage.setItem(STORAGE_KEYS.recentStickers, JSON.stringify(recentStickers));
    } catch {
      // Ignore
    }
  }, [recentStickers, hasEntered, tgSessionToken]);

  // Apply dynamic duck theme CSS variables
  const activePreset = resolveThemePreset(themeSettings.presetId);
  const wallpaperPatternUrl = useMemo(
    () =>
      buildDuckWallpaperSvg(
        themeSettings.patternStyle,
        activePreset.vars.wallpaperPatternColor,
        themeSettings.patternOpacity,
        themeSettings.patternScale
      ),
    [
      themeSettings.patternStyle,
      activePreset.vars.wallpaperPatternColor,
      themeSettings.patternOpacity,
      themeSettings.patternScale,
    ]
  );

  useEffect(() => {
    const root = document.documentElement;
    const v = activePreset.vars;
    root.classList.toggle('dark', activePreset.isDark);
    root.style.setProperty('--tg-bg', v.bg);
    root.style.setProperty('--tg-sidebar', v.sidebar);
    root.style.setProperty('--tg-header', v.header);
    root.style.setProperty('--tg-surface', v.surface);
    root.style.setProperty('--tg-surface-alt', v.surfaceAlt);
    root.style.setProperty('--tg-border', v.border);
    root.style.setProperty('--tg-border-strong', v.borderStrong);
    root.style.setProperty('--tg-text', v.text);
    root.style.setProperty('--tg-text-muted', v.textMuted);
    root.style.setProperty('--tg-text-soft', v.textSoft);
    root.style.setProperty('--tg-accent', themeSettings.customAccent ?? v.accent);
    root.style.setProperty('--tg-accent-hover', themeSettings.customAccent ?? v.accentHover);
    root.style.setProperty('--tg-accent-soft', v.accentSoft);
    root.style.setProperty('--tg-accent-text', v.accentText);
    root.style.setProperty('--tg-bubble-in', v.bubbleIn);
    root.style.setProperty('--tg-bubble-out', themeSettings.customBubbleOut ?? v.bubbleOut);
    root.style.setProperty('--tg-bubble-out-text', themeSettings.customBubbleOut ? (activePreset.isDark ? '#FFF8D6' : '#261C03') : v.bubbleOutText);
    root.style.setProperty('--tg-bubble-meta-in', v.bubbleMetaIn);
    root.style.setProperty('--tg-bubble-meta-out', v.bubbleMetaOut);
    root.style.setProperty('--tg-wallpaper-bg', themeSettings.customWallpaperBg ?? v.wallpaperBg);
    root.style.setProperty('--tg-hover', v.hover);
    root.style.setProperty('--tg-active-chat', v.activeChat);
    root.style.setProperty('--tg-active-chat-text', v.activeChatText);
    root.style.setProperty('--tg-unread-bg', themeSettings.customAccent ?? v.unreadBg);
    root.style.setProperty('--tg-unread-text', v.unreadText);
    root.style.setProperty('--tg-unread-muted-bg', v.unreadMutedBg);
    root.style.setProperty('--tg-check', themeSettings.customAccent ?? v.check);
    root.style.setProperty('--tg-msg-font-size', `${messageFontSize}px`);
  }, [activePreset, themeSettings, messageFontSize]);

  // Toast helper
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2400);
  };

  const handleOpenBrowserUrl = (rawUrl: string, title?: string) => {
    const safeUrl = validateSafeHttpUrl(rawUrl);
    if (!safeUrl) {
      showToast('Небезопасная ссылка заблокирована');
      return;
    }
    const existing = browserTabs.find((t) => t.url === safeUrl);
    if (existing) {
      setActiveBrowserTabId(existing.id);
      setBrowserMinimized(false);
      return;
    }
    const newTab: BrowserTab = {
      id: `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      url: safeUrl,
      title: title?.trim() || extractDisplayHost(safeUrl),
    };
    setBrowserTabs((prev) => [...prev.slice(-7), newTab]);
    setActiveBrowserTabId(newTab.id);
    setBrowserMinimized(false);
  };

  // Close overlays on Esc
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (browserTabs.length > 0 && !browserMinimized) setBrowserMinimized(true);
        else if (lightboxUrl) setLightboxUrl(null);
        else if (activeStoryId) setActiveStoryId(null);
        else if (stickerPacksOpen) setStickerPacksOpen(false);
        else if (settingsOpen) setSettingsOpen(false);
        else if (themeStudioOpen) setThemeStudioOpen(false);
        else if (menuOpen) setMenuOpen(false);
        else if (stickerOpen) setStickerOpen(false);
        else if (createType) setCreateType(null);
        else if (profileEditOpen) setProfileEditOpen(false);
        else if (forwardingMsg) setForwardingMsg(null);
        else if (callOpen) setCallOpen(false);
        else if (replyTo) setReplyTo(null);
        else if (editingMsg) {
          setEditingMsg(null);
          setComposerText('');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [browserTabs.length, browserMinimized, lightboxUrl, activeStoryId, stickerPacksOpen, settingsOpen, themeStudioOpen, menuOpen, stickerOpen, createType, profileEditOpen, forwardingMsg, callOpen, replyTo, editingMsg]);

  const tgConnected = Boolean(tgSessionToken);

  const checkTelegramStatus = async () => {
    try {
      const headers: Record<string, string> = {};
      if (tgSessionToken) headers.Authorization = `Bearer ${tgSessionToken}`;
      const res = await fetch('/api/telegram/status', { headers });
      if (!res.ok) return;
      const data = await res.json();
      setTgConfigured(Boolean(data.configured));
      if (!data.authenticated && tgSessionToken) {
        setTgSessionToken(null);
      }
    } catch {
      // Server status unavailable
    }
  };

  useEffect(() => {
    checkTelegramStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadRealTelegramDialogs = async (token: string) => {
    const res = await fetch('/api/telegram/dialogs?limit=40', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const data = await res.json();
    const mappedChats: Chat[] = (data.dialogs ?? []).map(
      (d: {
        id: string;
        name: string;
        username?: string;
        bio: string;
        type: Chat['type'];
        verified?: boolean;
        unreadCount: number;
        pinned?: boolean;
        archived?: boolean;
        membersCount?: number;
        lastText?: string;
        lastTimestamp?: string;
        lastIsOutgoing?: boolean;
        folders: FolderId[];
      }) => ({
        id: d.id,
        name: d.name,
        username: d.username,
        bio: d.bio,
        type: d.type,
        avatarKind: 'monogram',
        avatarValue: d.name,
        avatarBg: d.type === 'channel' ? '#B45309' : d.type === 'group' ? '#CA8A04' : '#D97706',
        verified: d.verified,
        unreadCount: d.unreadCount,
        pinned: d.pinned,
        archived: d.archived,
        membersCount: d.membersCount,
        folders: d.folders,
      })
    );

    const previewMsgs: Record<string, Message[]> = {};
    for (const d of data.dialogs ?? []) {
      if (d.lastText) {
        previewMsgs[d.id] = [
          {
            id: `preview-${d.id}`,
            chatId: d.id,
            senderId: d.lastIsOutgoing ? 'me' : d.id,
            senderName: d.lastIsOutgoing ? 'Вы' : d.name,
            isOutgoing: Boolean(d.lastIsOutgoing),
            kind: 'text',
            text: d.lastText,
            timestamp: d.lastTimestamp || '',
            dateLabel: 'Сегодня',
            status: 'read',
            reactions: [],
          },
        ];
      }
    }

    if (mappedChats.length > 0) {
      setChats(mappedChats);
      setMessages(previewMsgs);
      setActiveChatId(mappedChats[0].id);
      await loadRealTelegramMessages(token, mappedChats[0].id);
    } else {
      setChats(INITIAL_CHATS);
      setMessages(INITIAL_MESSAGES);
      setActiveChatId('saved');
    }
  };

  const loadRealTelegramMessages = async (token: string, chatId: string) => {
    try {
      const res = await fetch(`/api/telegram/messages/${encodeURIComponent(chatId)}?limit=40`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      setMessages((prev) => ({
        ...prev,
        [chatId]: data.messages ?? [],
      }));
      fetch(`/api/telegram/messages/${encodeURIComponent(chatId)}/read`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    } catch {
      // Silently fail message fetch
    }
  };

  const handleTelegramConnected = async (token: string) => {
    setTgSessionToken(token);
    try {
      const meRes = await fetch('/api/telegram/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (meRes.ok) {
        const me = await meRes.json();
        setTgConnectedName(me.name || '');
        setProfile((prev) => ({
          ...prev,
          firstName: me.firstName ?? prev.firstName,
          lastName: me.lastName ?? prev.lastName,
          name: me.name || prev.name,
          username: me.username ?? prev.username,
          phone: me.phone || prev.phone,
          bio: typeof me.bio === 'string' ? me.bio : prev.bio,
        }));
      }
    } catch {
      // Ignore profile fetch errors
    }
    await loadRealTelegramDialogs(token);
    showToast('Подключено к настоящему Telegram');
  };

  const activeChat = chats.find((c) => c.id === activeChatId) ?? null;
  const activeMessages = activeChatId ? messages[activeChatId] ?? [] : [];
  const filteredMessages = useMemo(() => {
    const q = chatSearchQuery.trim().toLowerCase();
    if (!q) return activeMessages;
    return activeMessages.filter((m) => (m.text ?? '').toLowerCase().includes(q));
  }, [activeMessages, chatSearchQuery]);

  const pinnedMessage = activeChat?.pinnedMessageId
    ? activeMessages.find((m) => m.id === activeChat.pinnedMessageId)
    : undefined;

  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  };

  useEffect(() => {
    scrollToBottom(false);
  }, [activeChatId]);

  const handleCloseChat = (clearDesktopActive = false) => {
    if (closeChatTimerRef.current) {
      window.clearTimeout(closeChatTimerRef.current);
      closeChatTimerRef.current = null;
    }
    if (!mobileShowChat && !clearDesktopActive) return;
    if (clearDesktopActive && !activeChatId) return;

    setStickerOpen(false);
    setChatSearchOpen(false);
    setInfoOpen(false);
    setIsClosingChat(true);

    closeChatTimerRef.current = window.setTimeout(() => {
      setIsClosingChat(false);
      setMobileShowChat(false);
      if (clearDesktopActive) {
        setActiveChatId(null);
      }
      closeChatTimerRef.current = null;
    }, 280);
  };

  const handleSelectChat = (chatId: string) => {
    if (closeChatTimerRef.current) {
      window.clearTimeout(closeChatTimerRef.current);
      closeChatTimerRef.current = null;
    }
    setIsClosingChat(false);

    // Save draft for previous chat
    if (activeChatId && composerText.trim() && !editingMsg) {
      setChats((prev) =>
        prev.map((c) => (c.id === activeChatId ? { ...c, draft: composerText.trim() } : c))
      );
    } else if (activeChatId) {
      setChats((prev) => prev.map((c) => (c.id === activeChatId ? { ...c, draft: undefined } : c)));
    }

    const next = chats.find((c) => c.id === chatId);
    setActiveChatId(chatId);
    setMobileShowChat(true);
    setChatOpenAnimKey((k) => k + 1);
    setComposerText(next?.draft ?? '');
    setReplyTo(null);
    setEditingMsg(null);
    setStickerOpen(false);
    setChatSearchOpen(false);
    setChatSearchQuery('');
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, unreadCount: 0, draft: undefined } : c))
    );
    if (tgSessionToken) {
      loadRealTelegramMessages(tgSessionToken, chatId).catch(() => {});
    }
  };

  const triggerDuckAutoReply = (chatId: string, userKind: Message['kind']) => {
    const target = chats.find((c) => c.id === chatId);
    if (!target || target.type === 'saved' || target.type === 'channel') return;

    const reply = pickDuckReply(chatId, userKind);
    if (!reply) return;

    setTypingChatId(chatId);
    setTimeout(() => {
      const replyMsg: Message = {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        chatId,
        senderId: chatId,
        senderName: reply.senderName ?? target.name,
        isOutgoing: false,
        kind: reply.kind,
        text: reply.text,
        stickerId: reply.stickerId,
        timestamp: nowTime(),
        dateLabel: 'Сегодня',
        status: 'read',
        reactions: [],
      };
      setMessages((prev) => ({
        ...prev,
        [chatId]: [...(prev[chatId] ?? []), replyMsg],
      }));
      setTypingChatId((cur) => (cur === chatId ? null : cur));
      playPopSound(themeSettings.quackSound);
      setTimeout(() => scrollToBottom(true), 40);
    }, 1150);
  };

  const appendOutgoingMessage = (partial: Omit<Message, 'id' | 'chatId' | 'senderId' | 'senderName' | 'isOutgoing' | 'timestamp' | 'dateLabel' | 'status' | 'reactions'>) => {
    if (!activeChatId) return;
    const msg: Message = {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      chatId: activeChatId,
      senderId: 'me',
      senderName: profile.name,
      isOutgoing: true,
      timestamp: nowTime(),
      dateLabel: 'Сегодня',
      status: 'read',
      reactions: [],
      ...partial,
      replyTo: replyTo
        ? {
            messageId: replyTo.id,
            senderName: replyTo.senderName,
            previewText: replyTo.kind === 'sticker' ? 'Стикер с уточкой' : replyTo.text || 'Вложение',
          }
        : undefined,
    };

    setMessages((prev) => ({
      ...prev,
      [activeChatId]: [...(prev[activeChatId] ?? []), msg],
    }));
    setReplyTo(null);
    playQuackSound(themeSettings.quackSound, partial.kind === 'sticker' ? 1.15 : 0.96);
    setTimeout(() => scrollToBottom(true), 30);
    triggerDuckAutoReply(activeChatId, partial.kind);
  };

  const handleSendText = async () => {
    const trimmed = composerText.trim();
    if (!trimmed || !activeChatId) return;

    if (tgSessionToken) {
      setComposerText('');
      if (composerRef.current) composerRef.current.style.height = 'auto';
      try {
        const res = await fetch(`/api/telegram/messages/${encodeURIComponent(activeChatId)}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tgSessionToken}`,
          },
          body: JSON.stringify({ text: trimmed }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Не удалось отправить сообщение');
          return;
        }
        setMessages((prev) => ({
          ...prev,
          [activeChatId]: [...(prev[activeChatId] ?? []), data.message],
        }));
        playQuackSound(themeSettings.quackSound, 0.96);
        setTimeout(() => scrollToBottom(true), 30);
      } catch {
        showToast('Ошибка отправки через Telegram');
      }
      return;
    }

    if (editingMsg) {
      setMessages((prev) => ({
        ...prev,
        [activeChatId]: (prev[activeChatId] ?? []).map((m) =>
          m.id === editingMsg.id ? { ...m, text: trimmed, edited: true } : m
        ),
      }));
      setEditingMsg(null);
      setComposerText('');
      showToast('Сообщение изменено');
      return;
    }

    appendOutgoingMessage({ kind: 'text', text: trimmed });
    setComposerText('');
    if (composerRef.current) composerRef.current.style.height = 'auto';
  };

  const handleSendSticker = async (sticker: StickerItem) => {
    if (!activeChatId) return;
    setRecentStickers((prev) => [sticker.id, ...prev.filter((id) => id !== sticker.id)].slice(0, 9));
    setStickerOpen(false);

    if (tgSessionToken) {
      try {
        const res = await fetch(`/api/telegram/messages/${encodeURIComponent(activeChatId)}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tgSessionToken}`,
          },
          body: JSON.stringify({ text: `${sticker.emoji} ${sticker.title}` }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Не удалось отправить стикер');
          return;
        }
        setMessages((prev) => ({
          ...prev,
          [activeChatId]: [...(prev[activeChatId] ?? []), data.message],
        }));
        playQuackSound(themeSettings.quackSound, 1.15);
        setTimeout(() => scrollToBottom(true), 30);
      } catch {
        showToast('Ошибка отправки через Telegram');
      }
      return;
    }

    appendOutgoingMessage({ kind: 'sticker', stickerId: sticker.id });
  };

  const handleSendVoice = () => {
    appendOutgoingMessage({ kind: 'voice', voiceDuration: Math.floor(Math.random() * 5) + 3 });
    showToast('Голосовое кря отправлено');
  };

  const handleAttachFile = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Пока можно прикреплять только изображения');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        appendOutgoingMessage({ kind: 'image', imageUrl: reader.result, text: composerText.trim() || undefined });
        setComposerText('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReact = (messageId: string, emoji: string) => {
    if (!activeChatId) return;
    setMessages((prev) => ({
      ...prev,
      [activeChatId]: (prev[activeChatId] ?? []).map((m) => {
        if (m.id !== messageId) return m;
        const existing = m.reactions.find((r) => r.emoji === emoji);
        if (existing) {
          const nextReactions = existing.reacted
            ? m.reactions
                .map((r) => (r.emoji === emoji ? { ...r, reacted: false, count: r.count - 1 } : r))
                .filter((r) => r.count > 0)
            : m.reactions.map((r) =>
                r.emoji === emoji ? { ...r, reacted: true, count: r.count + 1 } : r
              );
          return { ...m, reactions: nextReactions };
        }
        return { ...m, reactions: [...m.reactions, { emoji, count: 1, reacted: true }] };
      }),
    }));
    playQuackSound(themeSettings.quackSound, 1.3);
  };

  const handleDeleteMessage = (messageId: string) => {
    if (!activeChatId) return;
    setMessages((prev) => ({
      ...prev,
      [activeChatId]: (prev[activeChatId] ?? []).filter((m) => m.id !== messageId),
    }));
    setChats((prev) =>
      prev.map((c) => (c.id === activeChatId && c.pinnedMessageId === messageId ? { ...c, pinnedMessageId: undefined } : c))
    );
    showToast('Сообщение удалено');
  };

  const handlePinMessage = (messageId: string) => {
    if (!activeChatId) return;
    setChats((prev) =>
      prev.map((c) => (c.id === activeChatId ? { ...c, pinnedMessageId: messageId } : c))
    );
    showToast('Сообщение закреплено');
  };

  const handleForwardTo = (targetChatId: string) => {
    if (!forwardingMsg) return;
    const forwarded: Message = {
      ...forwardingMsg,
      id: `m-${Date.now()}-fwd`,
      chatId: targetChatId,
      senderId: 'me',
      senderName: profile.name,
      isOutgoing: true,
      forwardedFrom: forwardingMsg.senderName,
      timestamp: nowTime(),
      dateLabel: 'Сегодня',
      status: 'read',
      reactions: [],
    };
    setMessages((prev) => ({
      ...prev,
      [targetChatId]: [...(prev[targetChatId] ?? []), forwarded],
    }));
    setForwardingMsg(null);
    setActiveChatId(targetChatId);
    showToast('Сообщение переслано');
  };

  const handleChatAction = (chatId: string, action: 'pin' | 'mute' | 'archive' | 'read' | 'delete') => {
    if (action === 'delete') {
      setChats((prev) => prev.filter((c) => c.id !== chatId));
      if (activeChatId === chatId) setActiveChatId('saved');
      showToast('Чат удалён');
      return;
    }
    setChats((prev) =>
      prev.map((c) => {
        if (c.id !== chatId) return c;
        if (action === 'pin') return { ...c, pinned: !c.pinned };
        if (action === 'mute') return { ...c, muted: !c.muted };
        if (action === 'archive') return { ...c, archived: !c.archived };
        if (action === 'read') return { ...c, unreadCount: c.unreadCount > 0 ? 0 : 1 };
        return c;
      })
    );
  };

  const handleCreateChat = (payload: {
    name: string;
    username: string;
    bio: string;
    type: 'private' | 'group' | 'channel';
    avatarUrl: string;
  }) => {
    const id = `chat-${Date.now()}`;
    const folders: FolderId[] = ['all', 'ducks'];
    if (payload.type === 'private') folders.push('private');
    if (payload.type === 'group') folders.push('groups');
    if (payload.type === 'channel') folders.push('channels');

    const newChat: Chat = {
      id,
      name: payload.name,
      username: payload.username,
      bio: payload.bio,
      type: payload.type,
      avatarKind: 'image',
      avatarValue: payload.avatarUrl,
      avatarBg: '#D97706',
      online: payload.type === 'private',
      membersCount: payload.type === 'group' ? 1 : payload.type === 'channel' ? 1 : undefined,
      unreadCount: 0,
      folders,
    };

    setChats((prev) => [newChat, ...prev]);
    setMessages((prev) => ({
      ...prev,
      [id]: [
        {
          id: `m-init-${Date.now()}`,
          chatId: id,
          senderId: id,
          senderName: payload.name,
          isOutgoing: false,
          kind: 'text',
          text:
            payload.type === 'channel'
              ? `Канал «${payload.name}» создан в DuckGram!`
              : payload.type === 'group'
                ? `Группа «${payload.name}» готова к утиным обсуждениям!`
                : `Привет! Новый чат в DuckGram создан 🦆`,
          timestamp: nowTime(),
          dateLabel: 'Сегодня',
          status: 'read',
          reactions: [],
        },
      ],
    }));
    setCreateType(null);
    setActiveChatId(id);
    setMobileShowChat(true);
    playQuackSound(themeSettings.quackSound, 1.1);
    showToast(`Создано: ${payload.name}`);
  };

  const handleJumpToMessage = (messageId: string) => {
    const el = document.getElementById(`msg-${messageId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedMsgId(messageId);
      setTimeout(() => setHighlightedMsgId(null), 1500);
    }
  };

  const handleScrollMessages = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distance > 220);
  };

  // Group messages by date label
  const groupedMessages = useMemo(() => {
    const groups: { date: string; items: Message[] }[] = [];
    for (const msg of filteredMessages) {
      const last = groups[groups.length - 1];
      if (!last || last.date !== msg.dateLabel) {
        groups.push({ date: msg.dateLabel, items: [msg] });
      } else {
        last.items.push(msg);
      }
    }
    return groups;
  }, [filteredMessages]);

  const handleOpenStory = (storyId: string) => {
    setActiveStoryId(storyId);
    setStories((prev) => prev.map((s) => (s.id === storyId ? { ...s, viewed: true } : s)));
  };

  const totalUnread = chats.filter((c) => !c.archived).reduce((acc, c) => acc + c.unreadCount, 0);

  const handleEnterWorkspace = () => {
    setHasEntered(true);
    try {
      localStorage.setItem(STORAGE_KEYS.entered, JSON.stringify(true));
    } catch {
      // Ignore
    }
  };

  const clearAllLocalData = () => {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('duckgram_') || k.startsWith('takgram_'))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch {
      // Ignore storage errors
    }
    try {
      sessionStorage.clear();
    } catch {
      // Ignore storage errors
    }
  };

  const handleLogoutToLogin = async () => {
    const tokenToRevoke = tgSessionToken;
    if (closeChatTimerRef.current) {
      window.clearTimeout(closeChatTimerRef.current);
      closeChatTimerRef.current = null;
    }
    setIsClosingChat(false);
    setChatOpenAnimKey(0);

    // Close every overlay and clear every piece of UI & user state immediately
    setSettingsOpen(false);
    setMenuOpen(false);
    setThemeStudioOpen(false);
    setStickerOpen(false);
    setStickerPacksOpen(false);
    setTgAuthOpen(false);
    setProfileEditOpen(false);
    setCreateType(null);
    setCallOpen(false);
    setForwardingMsg(null);
    setLightboxUrl(null);
    setActiveStoryId(null);
    setInfoOpen(false);
    setReplyTo(null);
    setEditingMsg(null);
    setComposerText('');
    setSidebarSearch('');
    setChatSearchOpen(false);
    setChatSearchQuery('');
    setMobileShowChat(false);
    setShowArchive(false);
    setActiveFolder('all');
    setTypingChatId(null);
    setHighlightedMsgId(null);
    setShowScrollBtn(false);
    setBrowserTabs([]);
    setActiveBrowserTabId('');
    setBrowserMinimized(false);
    setToast(null);

    setTgSessionToken(null);
    setTgConnectedName('');
    setHasEntered(false);
    setChats([]);
    setMessages({});
    setProfile(INITIAL_PROFILE);
    setStories([]);
    setActiveChatId(null);
    setRecentStickers([]);
    setInstalledPackIds(['duck-premium', 'duck-emotions', 'duck-daily']);
    setThemeSettings(DEFAULT_THEME_SETTINGS);
    setMessageFontSize(15);
    setNotificationsEnabled(true);
    setMessagePreview(true);
    setLanguage('Русский');
    setLoginResetKey((k) => k + 1);

    // Wipe browser storage immediately so zero account data remains
    clearAllLocalData();

    // Revoke active real Telegram MTProto session on the server in the background
    if (tokenToRevoke) {
      fetch('/api/telegram/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenToRevoke}` },
        keepalive: true,
      }).catch(() => {});
    }
  };

  if (!hasEntered && !tgConnected) {
    return (
      <TelegramLoginScreen
        key={loginResetKey}
        configured={tgConfigured}
        onRefreshStatus={checkTelegramStatus}
        onConnected={async (token) => {
          await handleTelegramConnected(token);
          handleEnterWorkspace();
        }}
      />
    );
  }

  const dockActiveId = settingsOpen
    ? 'settings'
    : profileEditOpen
      ? 'profile'
      : themeStudioOpen
        ? 'theme'
        : stickerPacksOpen
          ? 'stickers'
          : 'chats';

  const dockItems = [
    {
      id: 'chats',
      label: 'Чаты',
      icon: <MessageCircle className="h-[19px] w-[19px]" />,
      badge: totalUnread,
      onSelect: () => {
        setSettingsOpen(false);
        setProfileEditOpen(false);
        setThemeStudioOpen(false);
        setStickerPacksOpen(false);
        if (mobileShowChat) {
          handleCloseChat(false);
        }
      },
    },
    {
      id: 'stickers',
      label: 'Стикеры',
      icon: <Sticker className="h-[19px] w-[19px]" />,
      onSelect: () => {
        setSettingsOpen(false);
        setProfileEditOpen(false);
        setThemeStudioOpen(false);
        setStickerPacksOpen(true);
      },
    },
    {
      id: 'theme',
      label: 'Цвета',
      icon: <Palette className="h-[19px] w-[19px]" />,
      onSelect: () => {
        setSettingsOpen(false);
        setProfileEditOpen(false);
        setStickerPacksOpen(false);
        setThemeStudioOpen(true);
      },
    },
    {
      id: 'settings',
      label: 'Настройки',
      icon: <Settings className="h-[19px] w-[19px]" />,
      onSelect: () => {
        setProfileEditOpen(false);
        setThemeStudioOpen(false);
        setStickerPacksOpen(false);
        setSettingsOpen(true);
      },
    },
    {
      id: 'profile',
      label: 'Профиль',
      icon: profile.name ? (
        <DuckAvatar
          name={profile.name}
          avatarKind={profile.avatarKind}
          avatarValue={profile.avatarValue}
          size={22}
        />
      ) : (
        <User className="h-[19px] w-[19px]" />
      ),
      onSelect: () => {
        setSettingsOpen(false);
        setThemeStudioOpen(false);
        setStickerPacksOpen(false);
        setProfileEditOpen(true);
      },
    },
  ];

  return (
    <div
      data-dock-in-chat={activeChat ? 'true' : 'false'}
      className="relative flex h-dvh w-screen overflow-hidden md:gap-2.5 md:p-2.5"
      style={{
        backgroundColor: 'var(--tg-wallpaper-bg)',
        backgroundImage: wallpaperPatternUrl,
        backgroundRepeat: 'repeat',
        color: 'var(--tg-text)',
      }}
    >
      {/* Ambient Liquid Glass Drifting Orbs behind panes */}
      <div
        className="liquid-orb anim-orb-a -left-24 -top-24 h-[420px] w-[420px]"
        style={{ background: 'var(--lg-orb-1)' }}
      />
      <div
        className="liquid-orb anim-orb-b -bottom-24 right-8 h-[460px] w-[460px]"
        style={{ background: 'var(--lg-orb-2)' }}
      />
      <div
        className="liquid-orb anim-orb-c left-[38%] top-[28%] h-[340px] w-[340px]"
        style={{ background: 'var(--lg-orb-3)' }}
      />

      {/* Floating Liquid Glass Left Icon Folder Rail */}
      <nav
        className="liquid-glass relative z-10 hidden lg:flex h-full w-[72px] shrink-0 flex-col items-center justify-between rounded-[28px] py-3 select-none"
        aria-label="Папки DuckGram"
      >
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShowArchive(false);
              setActiveFolder('all');
            }}
            title="DuckGram"
            className="mb-1 flex h-11 w-11 items-center justify-center rounded-2xl transition-transform hover:scale-105 cursor-pointer"
          >
            <TakGramLogo size={36} />
          </button>

          {[
            { id: 'all' as FolderId, label: 'Все', icon: MessageCircle, badge: totalUnread },
            { id: 'private' as FolderId, label: 'Личные', icon: User, badge: 0 },
            { id: 'groups' as FolderId, label: 'Группы', icon: Users, badge: 0 },
            { id: 'channels' as FolderId, label: 'Каналы', icon: Megaphone, badge: 0 },
          ].map((item) => {
            const Icon = item.icon;
            const active = !showArchive && activeFolder === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setShowArchive(false);
                  setActiveFolder(item.id);
                }}
                className="relative flex w-14 flex-col items-center gap-1 rounded-2xl py-2 text-[10px] font-semibold transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--tg-active-chat)' : 'transparent',
                  color: active ? 'var(--tg-active-chat-text)' : 'var(--tg-text-muted)',
                }}
              >
                <Icon className="h-[19px] w-[19px]" />
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span
                    className="absolute right-1.5 top-1 min-w-[16px] rounded-full px-1 text-[10px] font-bold leading-4 text-center tabular-nums"
                    style={{ backgroundColor: 'var(--tg-unread-bg)', color: 'var(--tg-unread-text)' }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setShowArchive((v) => !v)}
            className="flex w-14 flex-col items-center gap-1 rounded-2xl py-2 text-[10px] font-semibold transition-colors cursor-pointer"
            style={{
              backgroundColor: showArchive ? 'var(--tg-active-chat)' : 'transparent',
              color: showArchive ? 'var(--tg-active-chat-text)' : 'var(--tg-text-muted)',
            }}
          >
            <Archive className="h-[19px] w-[19px]" />
            <span>Архив</span>
          </button>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStickerPacksOpen(true)}
            title="Стикерпаки с уточками"
            className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors cursor-pointer"
            style={{ color: 'var(--tg-accent)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Sticker className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setThemeStudioOpen(true)}
            title="Цвета и уточки"
            className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors cursor-pointer"
            style={{ color: 'var(--tg-accent)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Palette className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title="Настройки DuckGram"
            className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors cursor-pointer"
            style={{ color: 'var(--tg-text-muted)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </nav>

      {/* Left Sidebar (iOS parallax recede layer on mobile push) */}
      <div
        className={`ios-sidebar-layer ${
          mobileShowChat && !isClosingChat ? 'ios-sidebar-receded' : ''
        } ${
          mobileShowChat && !isClosingChat ? 'hidden md:flex' : 'flex'
        } relative z-10 h-full w-full md:w-auto shrink-0`}
      >
        <Sidebar
          chats={chats}
          stories={stories}
          messages={messages}
          activeChatId={activeChatId}
          activeFolder={activeFolder}
          searchQuery={sidebarSearch}
          typingChatId={typingChatId}
          showArchive={showArchive}
          onSelectFolder={setActiveFolder}
          onSearchChange={setSidebarSearch}
          onSelectChat={handleSelectChat}
          onOpenStory={handleOpenStory}
          onToggleArchiveView={setShowArchive}
          onOpenMenu={() => setMenuOpen(true)}
          onOpenThemeStudio={() => setThemeStudioOpen(true)}
          onOpenCreateModal={(t) => setCreateType(t)}
          onChatAction={handleChatAction}
          hasBottomDock={!activeChat}
        />
      </div>

      {/* Main Chat Viewport (with iOS push/pop + Liquid Glass sweep) */}
      <main
        className={`relative flex h-full flex-1 flex-col overflow-hidden md:rounded-[28px] ${
          !mobileShowChat && !isClosingChat ? 'hidden md:flex' : 'flex'
        } ${
          mobileShowChat && isClosingChat ? 'fixed inset-0 z-30 md:relative md:inset-auto md:z-auto' : ''
        }`}
        style={{
          border: '1px solid var(--lg-rim-subtle)',
          backgroundColor: 'transparent',
        }}
      >
        {activeChat ? (
          <>
          <div
            key={`${activeChat.id}-${chatOpenAnimKey}`}
            className={`relative z-10 flex min-h-0 w-full flex-1 flex-col overflow-hidden ${
              isClosingChat ? 'anim-ios-chat-close' : 'anim-ios-chat-open'
            }`}
          >
            {/* Optical Liquid Glass Sheen Sweep on Chat Open */}
            {!isClosingChat && chatOpenAnimKey > 0 && (
              <div aria-hidden="true" className="liquid-chat-sweep" />
            )}

            <ChatHeader
              chat={activeChat}
              isTyping={typingChatId === activeChat.id}
              pinnedMessage={pinnedMessage}
              searchOpen={chatSearchOpen}
              searchQuery={chatSearchQuery}
              infoOpen={infoOpen}
              onBackMobile={() => handleCloseChat(false)}
              onCloseChat={() => handleCloseChat(true)}
              onToggleSearch={setChatSearchOpen}
              onSearchQueryChange={setChatSearchQuery}
              onOpenCall={() => setCallOpen(true)}
              onOpenThemeStudio={() => setThemeStudioOpen(true)}
              onToggleInfo={() => setInfoOpen((o) => !o)}
              onToggleMute={() => handleChatAction(activeChat.id, 'mute')}
              onClearHistory={() => {
                setMessages((prev) => ({ ...prev, [activeChat.id]: [] }));
                showToast('История очищена');
              }}
              onJumpToMessage={handleJumpToMessage}
              onUnpinMessage={() =>
                setChats((prev) =>
                  prev.map((c) => (c.id === activeChat.id ? { ...c, pinnedMessageId: undefined } : c))
                )
              }
            />

            {/* Messages Scroll Area */}
            <div className="relative flex min-h-0 flex-1 flex-col">
            <div
              ref={scrollContainerRef}
              onScroll={handleScrollMessages}
              className="relative flex-1 overflow-y-auto px-3 pt-3 pb-1 sm:px-6 lg:px-10 tg-scroll"
            >
              <div className="mx-auto flex max-w-[820px] flex-col gap-2">
                {groupedMessages.length === 0 ? (
                  <div className="my-6 flex flex-col items-center text-center">
                    <div
                      className="liquid-glass-strong liquid-card-sheen anim-modal w-full max-w-[368px] rounded-[32px] px-6 py-6"
                    >
                      <div className="relative z-10">
                      <TakGramLogo size={58} className="anim-logo-float mx-auto mb-3" />
                      <div className="font-display text-base font-bold">
                        {chatSearchQuery
                          ? 'Совпадений не найдено'
                          : activeChat.type === 'saved'
                            ? 'Добро пожаловать в DuckGram'
                            : 'Пока нет сообщений'}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--tg-text-muted)' }}>
                        {chatSearchQuery
                          ? 'Попробуйте другое слово для поиска.'
                          : activeChat.type === 'saved'
                            ? 'Здесь хранятся ваши личные заметки. Ниже — быстрый доступ к аккаунту и стикерпакам с уточками.'
                            : 'Напишите привет или отправьте стикер с уточкой!'}
                      </p>
                      {!chatSearchQuery && activeChat.type === 'saved' && (
                        <div className="mt-4 flex flex-col gap-2">
                          {!tgConnected && (
                            <button
                              type="button"
                              onClick={() => setTgAuthOpen(true)}
                              className="liquid-btn-primary flex h-10 w-full items-center justify-center gap-2 rounded-2xl text-xs font-bold cursor-pointer"
                            >
                              <MessageCircle className="h-4 w-4" />
                              <span>Добавить чаты из Telegram</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setStickerPacksOpen(true)}
                            className={`flex h-10 w-full items-center justify-center gap-2 rounded-2xl text-xs font-bold cursor-pointer ${
                              tgConnected ? 'liquid-btn-primary' : 'liquid-glass-pill liquid-press'
                            }`}
                            style={tgConnected ? undefined : { color: 'var(--tg-text)' }}
                          >
                            <Sticker className="h-4 w-4" style={tgConnected ? undefined : { color: 'var(--tg-accent)' }} />
                            <span>
                              Мои стикерпаки ({installedPackIds.length}{' '}
                              {installedPackIds.length === 1 ? 'пак' : installedPackIds.length < 5 ? 'пака' : 'паков'} ·{' '}
                              {STICKER_PACKS.filter((p) => installedPackIds.includes(p.id)).reduce((s, p) => s + p.stickers.length, 0)} шт.)
                            </span>
                          </button>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setSettingsOpen(true)}
                              className="liquid-glass-pill liquid-press flex h-9 items-center justify-center gap-1.5 rounded-2xl text-xs font-semibold cursor-pointer"
                              style={{ color: 'var(--tg-text)' }}
                            >
                              <User className="h-3.5 w-3.5" style={{ color: 'var(--tg-accent)' }} />
                              <span>Мой аккаунт</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setCreateType('private')}
                              className="liquid-glass-pill liquid-press flex h-9 items-center justify-center gap-1.5 rounded-2xl text-xs font-semibold cursor-pointer"
                              style={{ color: 'var(--tg-text)' }}
                            >
                              <MessageCircle className="h-3.5 w-3.5" style={{ color: 'var(--tg-accent)' }} />
                              <span>Создать чат</span>
                            </button>
                          </div>
                        </div>
                      )}
                      </div>
                    </div>
                  </div>
                ) : (
                  groupedMessages.map((group) => (
                    <div key={group.date} className="flex flex-col gap-2">
                      <div className="sticky top-2 z-10 my-1 flex justify-center">
                        <span
                          className="liquid-glass-pill rounded-full px-3.5 py-0.5 text-[12px] font-semibold"
                          style={{ color: 'var(--tg-text-muted)' }}
                        >
                          {group.date}
                        </span>
                      </div>

                      {group.items.map((msg, idx) => {
                        const prev = group.items[idx - 1];
                        const next = group.items[idx + 1];
                        const showSenderName = !prev || prev.senderId !== msg.senderId || prev.isOutgoing !== msg.isOutgoing;
                        const showTail = !next || next.senderId !== msg.senderId || next.isOutgoing !== msg.isOutgoing;
                        return (
                          <MessageBubble
                            key={msg.id}
                            message={msg}
                            isGroup={activeChat.type === 'group'}
                            isHighlighted={highlightedMsgId === msg.id}
                            showSenderName={showSenderName}
                            showTail={showTail}
                            quackSound={themeSettings.quackSound}
                            onReply={(m) => {
                              setEditingMsg(null);
                              setReplyTo(m);
                              composerRef.current?.focus();
                            }}
                            onEdit={(m) => {
                              setReplyTo(null);
                              setEditingMsg(m);
                              setComposerText(m.text ?? '');
                              composerRef.current?.focus();
                            }}
                            onDelete={handleDeleteMessage}
                            onPin={handlePinMessage}
                            onForward={(m) => setForwardingMsg(m)}
                            onCopy={(t) => {
                              navigator.clipboard?.writeText(t).catch(() => {});
                              showToast('Скопировано в буфер');
                            }}
                            onReact={handleReact}
                            onPreviewImage={(url) => setLightboxUrl(url)}
                            onPlayVoice={() => playQuackSound(themeSettings.quackSound, 1.05)}
                            onQuack={() => playQuackSound(themeSettings.quackSound, 1.2)}
                            onOpenLink={handleOpenBrowserUrl}
                            onSearchTag={(tag) => {
                              setChatSearchOpen(true);
                              setChatSearchQuery(tag);
                            }}
                          />
                        );
                      })}
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Scroll-to-Bottom Button */}
            {showScrollBtn && (
              <button
                type="button"
                onClick={() => scrollToBottom(true)}
                className="liquid-glass-pill liquid-press anim-popover absolute right-4 bottom-3 z-20 flex h-10 w-10 items-center justify-center rounded-full cursor-pointer"
                style={{ color: 'var(--tg-accent)' }}
                aria-label="К последним сообщениям"
              >
                <ArrowDown className="h-5 w-5" />
              </button>
            )}
            </div>

            {/* Composer Area */}
            <div className="relative z-20 px-2 pb-0 pt-1 sm:px-4">
              {stickerOpen && (
                <StickerDrawer
                  recentStickerIds={recentStickers}
                  installedPackIds={installedPackIds}
                  onSendSticker={handleSendSticker}
                  onInsertEmoji={(emoji) => {
                    setComposerText((t) => t + emoji);
                    composerRef.current?.focus();
                  }}
                  onOpenStickerPacks={() => setStickerPacksOpen(true)}
                  onClose={() => setStickerOpen(false)}
                />
              )}

              <div className="mx-auto max-w-[820px]">
                {/* Reply / Edit Banner */}
                {(replyTo || editingMsg) && (
                  <div
                    className="liquid-glass mb-1.5 flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2 anim-popover"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {editingMsg ? (
                        <Pencil className="h-4 w-4 shrink-0" style={{ color: 'var(--tg-accent)' }} />
                      ) : (
                        <Reply className="h-4 w-4 shrink-0" style={{ color: 'var(--tg-accent)' }} />
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-bold" style={{ color: 'var(--tg-accent)' }}>
                          {editingMsg ? 'Редактирование сообщения' : `Ответ для ${replyTo?.senderName}`}
                        </div>
                        <div className="truncate text-xs" style={{ color: 'var(--tg-text-muted)' }}>
                          {(editingMsg ?? replyTo)?.kind === 'sticker'
                            ? 'Стикер с уточкой'
                            : (editingMsg ?? replyTo)?.text}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setReplyTo(null);
                        setEditingMsg(null);
                        setComposerText('');
                      }}
                      className="rounded-full p-1 cursor-pointer"
                      style={{ color: 'var(--tg-text-muted)' }}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {/* Input Row */}
                <div className="flex items-end gap-2">
                  <div
                    className="liquid-glass flex flex-1 items-end gap-1 rounded-[28px] px-2.5 py-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => setStickerOpen((o) => !o)}
                      title="Стикеры с уточками и эмодзи"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer"
                      style={{
                        color: stickerOpen ? 'var(--tg-accent)' : 'var(--tg-text-muted)',
                        backgroundColor: stickerOpen ? 'var(--tg-hover)' : 'transparent',
                      }}
                      aria-label="Открыть стикеры"
                    >
                      <Smile className="h-[22px] w-[22px]" />
                    </button>

                    <textarea
                      ref={composerRef}
                      rows={1}
                      value={composerText}
                      onChange={(e) => {
                        setComposerText(e.target.value);
                        e.target.style.height = 'auto';
                        e.target.style.height = `${Math.min(132, e.target.scrollHeight)}px`;
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendText();
                        }
                      }}
                      placeholder="Сообщение в DuckGram…"
                      className="max-h-[132px] flex-1 resize-none bg-transparent py-2 text-[14.5px] leading-snug outline-none"
                      style={{ color: 'var(--tg-text)' }}
                    />

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        handleAttachFile(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      title="Прикрепить фото"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer"
                      style={{ color: 'var(--tg-text-muted)' }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      aria-label="Прикрепить изображение"
                    >
                      <Paperclip className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Send / Mic Button */}
                  <button
                    type="button"
                    onClick={composerText.trim() ? handleSendText : handleSendVoice}
                    title={composerText.trim() ? 'Отправить' : 'Отправить голосовое кря'}
                    className="liquid-btn-primary flex h-12 w-12 shrink-0 items-center justify-center rounded-full cursor-pointer"
                    aria-label={composerText.trim() ? 'Отправить сообщение' : 'Записать голосовое'}
                  >
                    {composerText.trim() ? (
                      <SendHorizontal className="h-5 w-5" />
                    ) : (
                      <Mic className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* In-Chat Liquid Glass Bottom Dock (outside animated wrapper so z-30 stays above popover backdrop) */}
          <LiquidBottomDock
            embedded
            activeId={dockActiveId}
            items={dockItems}
          />
          </>
        ) : (
          <div className="anim-modal flex flex-1 flex-col items-center justify-center p-6 text-center">
            <div className="liquid-glass-strong liquid-card-sheen w-full max-w-[360px] rounded-[34px] px-7 py-8">
              <div className="relative z-10 flex flex-col items-center">
                <TakGramLogo size={84} className="anim-logo-float" />
                <h1 className="mt-4 font-display text-2xl font-bold">DuckGram</h1>
                <p className="mt-1.5 max-w-xs text-sm" style={{ color: 'var(--tg-text-muted)' }}>
                  Выберите чат слева, чтобы открыть переписку с плавной анимацией Liquid Glass.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Right Info Panel */}
      {infoOpen && activeChat && (
        <RightInfoPanel
          chat={activeChat}
          messages={activeMessages}
          themeSettings={themeSettings}
          onClose={() => setInfoOpen(false)}
          onToggleMute={() => handleChatAction(activeChat.id, 'mute')}
          onClearHistory={() => {
            setMessages((prev) => ({ ...prev, [activeChat.id]: [] }));
            showToast('История очищена');
          }}
          onDeleteChat={() => handleChatAction(activeChat.id, 'delete')}
          onSelectThemePreset={(presetId) => {
            setThemeSettings((prev) => ({
              ...prev,
              presetId,
              customAccent: undefined,
              customWallpaperBg: undefined,
              customBubbleOut: undefined,
            }));
          }}
          onOpenThemeStudio={() => setThemeStudioOpen(true)}
          onPreviewImage={(url) => setLightboxUrl(url)}
        />
      )}

      {/* Overlays & Modals */}
      {menuOpen && (
        <NavigationDrawer
          profile={profile}
          isDark={activePreset.isDark}
          quackSound={themeSettings.quackSound}
          onClose={() => setMenuOpen(false)}
          onOpenSaved={() => handleSelectChat('saved')}
          onOpenCreate={(t) => setCreateType(t)}
          onOpenThemeStudio={() => setThemeStudioOpen(true)}
          onOpenStickerPacks={() => setStickerPacksOpen(true)}
          onOpenProfileEdit={() => setProfileEditOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenTelegramAuth={() => setTgAuthOpen(true)}
          onToggleDark={() =>
            setThemeSettings((prev) => ({
              ...prev,
              presetId: activePreset.isDark ? 'classic-duck' : 'night-duck',
              customAccent: undefined,
              customWallpaperBg: undefined,
              customBubbleOut: undefined,
            }))
          }
          onToggleSound={() =>
            setThemeSettings((prev) => ({ ...prev, quackSound: !prev.quackSound }))
          }
          onLogout={handleLogoutToLogin}
          tgConnected={tgConnected}
        />
      )}

      {themeStudioOpen && (
        <ThemeStudioModal
          settings={themeSettings}
          onChange={setThemeSettings}
          onClose={() => setThemeStudioOpen(false)}
          onQuackTest={() => playQuackSound(true, 1.05)}
        />
      )}

      {createType && (
        <CreateChatModal
          initialType={createType}
          onCreate={handleCreateChat}
          onClose={() => setCreateType(null)}
        />
      )}

      {profileEditOpen && (
        <ProfileEditModal
          profile={profile}
          tgConnected={tgConnected}
          tgSessionToken={tgSessionToken}
          onOpenTelegramAuth={() => setTgAuthOpen(true)}
          onOpenLink={handleOpenBrowserUrl}
          onSave={(next) => {
            setProfile(next);
            setTgConnectedName(next.name);
            setProfileEditOpen(false);
            showToast('Профиль обновлён в Telegram');
          }}
          onClose={() => setProfileEditOpen(false)}
        />
      )}

      {forwardingMsg && (
        <ForwardModal
          message={forwardingMsg}
          chats={chats}
          onForward={handleForwardTo}
          onClose={() => setForwardingMsg(null)}
        />
      )}

      {callOpen && activeChat && (
        <DuckCallModal
          chat={activeChat}
          onEnd={() => setCallOpen(false)}
          onQuack={() => playQuackSound(true, 1.1)}
        />
      )}

      {lightboxUrl && <ImageLightbox url={lightboxUrl} onClose={() => setLightboxUrl(null)} />}

      {activeStoryId && (
        <StoryViewerModal
          stories={stories}
          activeStoryId={activeStoryId}
          onSelectStory={handleOpenStory}
          onClose={() => setActiveStoryId(null)}
          onQuack={() => playQuackSound(themeSettings.quackSound, 1.2)}
        />
      )}

      {settingsOpen && (
        <TelegramSettingsView
          profile={profile}
          themeSettings={themeSettings}
          isDark={activePreset.isDark}
          tgConnected={tgConnected}
          messageFontSize={messageFontSize}
          notificationsEnabled={notificationsEnabled}
          messagePreview={messagePreview}
          language={language}
          installedPackIds={installedPackIds}
          onChangeTheme={setThemeSettings}
          onChangeFontSize={(px) => {
            setMessageFontSize(px);
            try {
              localStorage.setItem(STORAGE_KEYS.fontSize, JSON.stringify(px));
            } catch {
              // Ignore
            }
          }}
          onToggleNotifications={() => setNotificationsEnabled((v) => !v)}
          onToggleMessagePreview={() => setMessagePreview((v) => !v)}
          onChangeLanguage={(lang) => {
            setLanguage(lang);
            try {
              localStorage.setItem(STORAGE_KEYS.language, JSON.stringify(lang));
            } catch {
              // Ignore
            }
            showToast(`Язык: ${lang}`);
          }}
          onOpenProfileEdit={() => setProfileEditOpen(true)}
          onOpenStickerPacks={() => setStickerPacksOpen(true)}
          onOpenFullThemeStudio={() => setThemeStudioOpen(true)}
          onOpenTelegramAuth={() => setTgAuthOpen(true)}
          onOpenLink={handleOpenBrowserUrl}
          onResetDemoData={() => {
            setChats(INITIAL_CHATS);
            setMessages(INITIAL_MESSAGES);
            setActiveChatId('saved');
            showToast('Локальные чаты сброшены');
          }}
          onLogout={handleLogoutToLogin}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {tgAuthOpen && (
        <TelegramAuthModal
          configured={tgConfigured}
          connected={tgConnected}
          connectedName={tgConnectedName}
          onRefreshStatus={checkTelegramStatus}
          onConnected={handleTelegramConnected}
          onDisconnect={handleLogoutToLogin}
          onClose={() => setTgAuthOpen(false)}
        />
      )}

      {stickerPacksOpen && (
        <StickerPacksModal
          installedPackIds={installedPackIds}
          onToggleInstallPack={(packId) => {
            setInstalledPackIds((prev) => {
              const next = prev.includes(packId)
                ? prev.length > 1
                  ? prev.filter((id) => id !== packId)
                  : prev
                : [...prev, packId];
              try {
                localStorage.setItem(STORAGE_KEYS.installedPacks, JSON.stringify(next));
              } catch {
                // Ignore storage errors
              }
              return next;
            });
          }}
          onSendSticker={handleSendSticker}
          onClose={() => setStickerPacksOpen(false)}
        />
      )}

      {/* Floating iOS Liquid Glass Bottom Dock (shown on sidebar/list when in-chat dock is not active) */}
      <LiquidBottomDock
        className={!activeChat ? 'flex' : mobileShowChat ? 'hidden' : 'flex md:hidden'}
        activeId={dockActiveId}
        items={dockItems}
      />

      {/* Built-in Telegram Liquid Glass Browser */}
      {browserTabs.length > 0 &&
        activeBrowserTabId &&
        (!browserMinimized || (!settingsOpen && !profileEditOpen && !themeStudioOpen && !stickerPacksOpen)) && (
        <TelegramBrowserModal
          tabs={browserTabs}
          activeTabId={activeBrowserTabId}
          minimized={browserMinimized}
          onSelectTab={(id) => {
            setActiveBrowserTabId(id);
            setBrowserMinimized(false);
          }}
          onCloseTab={(id) => {
            setBrowserTabs((prev) => {
              const next = prev.filter((t) => t.id !== id);
              if (activeBrowserTabId === id) {
                setActiveBrowserTabId(next[next.length - 1]?.id ?? '');
              }
              return next;
            });
          }}
          onToggleMinimize={setBrowserMinimized}
          onNavigate={(url) => {
            setBrowserTabs((prev) =>
              prev.map((t) =>
                t.id === activeBrowserTabId
                  ? { ...t, url, title: extractDisplayHost(url) }
                  : t
              )
            );
          }}
          onCloseAll={() => {
            setBrowserTabs([]);
            setActiveBrowserTabId('');
            setBrowserMinimized(false);
          }}
          onCopyUrl={(url) => {
            navigator.clipboard?.writeText(url).catch(() => {});
            showToast('Ссылка скопирована');
          }}
        />
      )}

      {/* Subtle Toast */}
      {toast && (
        <div
          className="anim-popover pointer-events-none fixed bottom-24 md:bottom-28 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-2 text-xs font-semibold"
          style={{
            backgroundColor: 'rgba(43, 32, 4, 0.76)',
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            border: '1px solid rgba(255, 240, 175, 0.25)',
            color: '#FFF9D6',
            boxShadow: 'var(--lg-shadow-lg)',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
