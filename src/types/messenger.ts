export type ChatType = 'private' | 'group' | 'channel' | 'bot' | 'saved';

export type FolderId = 'all' | 'private' | 'groups' | 'channels' | 'ducks';

export interface DuckStory {
  id: string;
  authorName: string;
  avatarUrl: string;
  stickerUrl: string;
  caption: string;
  timeAgo: string;
  bgGradient: string;
  viewed: boolean;
}

export type DuckPatternStyle = 'classic' | 'pond' | 'royal' | 'rubber';

export interface Reaction {
  emoji: string;
  count: number;
  reacted: boolean;
}

export interface ReplyRef {
  messageId: string;
  senderName: string;
  previewText: string;
}

export type MessageKind = 'text' | 'sticker' | 'image' | 'voice';

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  isOutgoing: boolean;
  kind: MessageKind;
  text?: string;
  stickerId?: string;
  imageUrl?: string;
  voiceDuration?: number;
  timestamp: string;
  dateLabel: string;
  status: 'sent' | 'read';
  edited?: boolean;
  replyTo?: ReplyRef;
  forwardedFrom?: string;
  reactions: Reaction[];
}

export interface Chat {
  id: string;
  name: string;
  username?: string;
  bio: string;
  type: ChatType;
  avatarKind: 'image' | 'svg' | 'monogram' | 'saved';
  avatarValue: string;
  avatarBg: string;
  verified?: boolean;
  online?: boolean;
  lastSeen?: string;
  membersCount?: number;
  pinned?: boolean;
  muted?: boolean;
  archived?: boolean;
  unreadCount: number;
  folders: FolderId[];
  pinnedMessageId?: string;
  draft?: string;
  members?: { name: string; role: string; online: boolean }[];
}

export interface UserProfile {
  name: string;
  firstName?: string;
  lastName?: string;
  username: string;
  phone: string;
  bio: string;
  avatarValue: string;
  avatarKind: 'image' | 'svg';
}

export interface StickerItem {
  id: string;
  packId: string;
  title: string;
  emoji: string;
  source: 'image' | 'svg';
  imageUrl?: string;
  svgVariant?: string;
}

export interface StickerPack {
  id: string;
  name: string;
  subtitle: string;
  iconEmoji: string;
  coverStickerId: string;
  stickers: StickerItem[];
}

export interface DuckThemePreset {
  id: string;
  name: string;
  subtitle: string;
  isDark: boolean;
  previewSwatches: [string, string, string];
  vars: {
    bg: string;
    sidebar: string;
    header: string;
    surface: string;
    surfaceAlt: string;
    border: string;
    borderStrong: string;
    text: string;
    textMuted: string;
    textSoft: string;
    accent: string;
    accentHover: string;
    accentSoft: string;
    accentText: string;
    bubbleIn: string;
    bubbleOut: string;
    bubbleOutText: string;
    bubbleMetaIn: string;
    bubbleMetaOut: string;
    wallpaperBg: string;
    wallpaperPatternColor: string;
    hover: string;
    activeChat: string;
    activeChatText: string;
    unreadBg: string;
    unreadText: string;
    unreadMutedBg: string;
    check: string;
  };
}

export interface ThemeSettings {
  presetId: string;
  customAccent?: string;
  customWallpaperBg?: string;
  customBubbleOut?: string;
  patternStyle: DuckPatternStyle;
  patternOpacity: number;
  patternScale: number;
  quackSound: boolean;
}
