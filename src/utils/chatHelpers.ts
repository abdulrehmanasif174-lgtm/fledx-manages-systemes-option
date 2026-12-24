export interface ChatMessageLike {
  MessageID?: unknown;
  ConversationID?: unknown;
  RiderID?: unknown;
  SenderType?: unknown;
  MessageText?: unknown;
  AttachmentFileID?: unknown;
  SentAt?: unknown;
  IsRead?: unknown;
  [key: string]: unknown;
}

export interface AdminConversationLike {
  RiderID: string;
  RiderName: string;
  unreadCount: number;
  lastMessageText?: string;
  lastSentAt?: string;
  lastSenderType?: string;
  messages: Array<Record<string, unknown>>;
}

export function normalizeRiderId(value: unknown): string {
  return String(value ?? '').trim().toUpperCase();
}

export function isMessageUnread(msg: ChatMessageLike): boolean {
  return String(msg?.IsRead ?? '').trim().toUpperCase() !== 'TRUE';
}

export function countUnreadForRider(
  messages: ChatMessageLike[],
  riderId: unknown,
  senderType: 'ADMIN' | 'RIDER'
): number {
  const targetId = normalizeRiderId(riderId);
  if (!targetId) return 0;
  let count = 0;
  for (const m of messages) {
    if (
      normalizeRiderId(m.RiderID) === targetId &&
      String(m.SenderType ?? '').trim().toUpperCase() === senderType &&
      isMessageUnread(m)
    ) {
      count++;
    }
  }
  return count;
}

export function getConversationLastMessagePreview(
  messages: Array<Record<string, unknown>>
): { lastMessageText: string; lastSentAt: string; lastSenderType: string } {
  if (!Array.isArray(messages) || messages.length === 0) {
    return { lastMessageText: '', lastSentAt: '', lastSenderType: '' };
  }
  const last = messages[messages.length - 1];
  const rawText = String(last.MessageText ?? '').trim();
  const hasAttachment = Boolean(last.AttachmentFileID);
  const lastMessageText = rawText || (hasAttachment ? '[Attachment]' : '');
  return {
    lastMessageText,
    lastSentAt: String(last.SentAt ?? '').trim(),
    lastSenderType: String(last.SenderType ?? '').trim().toUpperCase(),
  };
}

export function sortAdminConversations<T extends AdminConversationLike>(conversations: T[]): T[] {
  return [...conversations].sort((a, b) => {
    const aUnread = Number(a.unreadCount || 0) > 0 ? 1 : 0;
    const bUnread = Number(b.unreadCount || 0) > 0 ? 1 : 0;
    if (aUnread !== bUnread) return bUnread - aUnread;

    const aTime = String(a.lastSentAt || getConversationLastMessagePreview(a.messages).lastSentAt || '');
    const bTime = String(b.lastSentAt || getConversationLastMessagePreview(b.messages).lastSentAt || '');
    if (aTime !== bTime) {
      if (!aTime) return 1;
      if (!bTime) return -1;
      return bTime.localeCompare(aTime);
    }

    const aCount = a.messages?.length || 0;
    const bCount = b.messages?.length || 0;
    if (aCount !== bCount) return bCount - aCount;

    return String(a.RiderName || a.RiderID).localeCompare(String(b.RiderName || b.RiderID));
  });
}

export function findConversationByRiderId<T extends { RiderID?: unknown }>(
  conversations: T[],
  riderId: unknown
): T | undefined {
  const target = normalizeRiderId(riderId);
  if (!target) return undefined;
  return conversations.find((c) => normalizeRiderId(c.RiderID) === target);
}
