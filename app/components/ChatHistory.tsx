'use client';

import { MessageSquare, Trash2 } from 'lucide-react';
import type { SavedChat } from '@/lib/chat-history';

interface ChatHistoryProps {
  chats: SavedChat[];
  currentId: string | null;
  onOpen: (chat: SavedChat) => void;
  onDelete: (id: string) => void;
  /** True while an answer is on its way: switching chats then would mix up the saves. */
  disabled: boolean;
}

/** The "Chat History" list in the sidebar: saved conversations, newest first. */
export default function ChatHistory({
  chats,
  currentId,
  onOpen,
  onDelete,
  disabled,
}: ChatHistoryProps) {
  return (
    <section className="mt-6 pt-4 border-t border-slate-200">
      <h2 className="font-semibold text-slate-800 mb-2">Chat History</h2>
      {chats.length === 0 ? (
        <p className="text-sm text-slate-400">
          Your conversations will be saved here, in this browser.
        </p>
      ) : (
        <ul className="space-y-1">
          {chats.map((chat) => (
            <li
              key={chat.id}
              className={`group flex items-center gap-1 rounded-lg ${
                chat.id === currentId ? 'bg-columbia-50' : 'hover:bg-slate-100'
              }`}
            >
              <button
                onClick={() => onOpen(chat)}
                disabled={disabled}
                title={chat.title}
                className="flex-1 min-w-0 flex items-center gap-2 px-2 py-2 text-left text-sm text-slate-700 disabled:opacity-50"
              >
                <MessageSquare className="w-4 h-4 flex-shrink-0 text-slate-400" />
                <span className="truncate">{chat.title}</span>
              </button>
              <button
                onClick={() => {
                  if (confirm(`Delete this chat?\n\n${chat.title}`)) onDelete(chat.id);
                }}
                disabled={disabled}
                title="Delete chat"
                aria-label={`Delete chat: ${chat.title}`}
                className="p-2 text-slate-400 hover:text-red-600 opacity-0 group-hover:opacity-100 focus:opacity-100 disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
