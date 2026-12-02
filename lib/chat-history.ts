/**
 * Saved conversations for the "Chat History" list. They live in this browser's
 * localStorage, like Settings, so they are never sent anywhere and a classmate using the
 * same site sees their own list. Pure functions, free of React and Next.js imports, so
 * `node --test` runs them directly.
 */

export interface SavedSource {
  text: string;
  score: number;
  filename: string;
  document_id: string;
}

export interface SavedMessage {
  role: 'user' | 'assistant';
  content: string;
  sources?: SavedSource[];
  weakMatches?: boolean;
}

export interface SavedChat {
  id: string;
  title: string;
  updatedAt: number;
  messages: SavedMessage[];
}

/** localStorage key holding the saved conversations. */
export const CHATS_KEY = 'mba-copilot:chat-history';

/** Most conversations kept; the oldest go first, so storage stays small. */
export const MAX_CHATS = 50;

/** The sidebar shows source passages cut to this length, so that is all we keep. */
const SOURCE_TEXT_LIMIT = 200;

/** A conversation's title: its first question, shortened. */
export function chatTitle(messages: readonly SavedMessage[]): string {
  const first = messages.find((m) => m.role === 'user')?.content.trim().replace(/\s+/g, ' ');
  if (!first) return 'New chat';
  return first.length > 50 ? `${first.slice(0, 50)}…` : first;
}

/** Messages as they're stored: source passages cut short to keep the browser's storage small. */
export function compactMessages(messages: readonly SavedMessage[]): SavedMessage[] {
  return messages.map((m) =>
    m.sources
      ? {
          ...m,
          sources: m.sources.map((s) => ({
            ...s,
            text: (s.text || '').slice(0, SOURCE_TEXT_LIMIT),
          })),
        }
      : m,
  );
}

/** The stored value as a list of chats, newest first; [] when missing or invalid. */
export function parseChats(raw: string | null): SavedChat[] {
  try {
    const parsed: unknown = JSON.parse(raw ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (c): c is SavedChat =>
          !!c &&
          typeof c.id === 'string' &&
          typeof c.title === 'string' &&
          typeof c.updatedAt === 'number' &&
          Array.isArray(c.messages) &&
          c.messages.every(
            (m: SavedMessage) =>
              !!m &&
              (m.role === 'user' || m.role === 'assistant') &&
              typeof m.content === 'string',
          ),
      )
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, MAX_CHATS);
  } catch {
    return [];
  }
}

/** Save a conversation: replaces the one with the same id, or adds it. Newest first. */
export function upsertChat(
  chats: readonly SavedChat[],
  id: string,
  messages: readonly SavedMessage[],
  now: number,
): SavedChat[] {
  const chat: SavedChat = {
    id,
    title: chatTitle(messages),
    updatedAt: now,
    messages: compactMessages(messages),
  };
  return [chat, ...chats.filter((c) => c.id !== id)].slice(0, MAX_CHATS);
}

/** The list without one conversation. */
export function removeChat(chats: readonly SavedChat[], id: string): SavedChat[] {
  return chats.filter((c) => c.id !== id);
}
