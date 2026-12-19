import type { Chat, DuckStory, Message, UserProfile } from '../types/messenger';
import { STICKER_IMAGES } from './stickers';

export const INITIAL_STORIES: DuckStory[] = [];

export const INITIAL_PROFILE: UserProfile = {
  name: '',
  username: '',
  phone: '',
  bio: '',
  avatarKind: 'image',
  avatarValue: STICKER_IMAGES.wave,
};

export const INITIAL_CHATS: Chat[] = [
  {
    id: 'saved',
    name: 'Избранное',
    username: '@saved',
    bio: 'Ваши заметки, файлы и стикерпаки с уточками',
    type: 'saved',
    avatarKind: 'saved',
    avatarValue: 'saved',
    avatarBg: '#D97706',
    pinned: true,
    unreadCount: 0,
    folders: ['all', 'ducks'],
  },
];

export const INITIAL_MESSAGES: Record<string, Message[]> = {
  saved: [],
};

export function pickDuckReply(
  _chatId: string,
  _userKind: Message['kind']
): { kind: 'text' | 'sticker'; text?: string; stickerId?: string; senderName?: string } | null {
  // No fake bot auto-replies; chats only contain real user messages or real Telegram MTProto dialogs
  return null;
}
