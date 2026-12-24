import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countUnreadForRider,
  findConversationByRiderId,
  getConversationLastMessagePreview,
  normalizeRiderId,
  sortAdminConversations,
} from './chatHelpers';

test('normalizeRiderId trims and uppercases rider IDs safely', () => {
  assert.equal(normalizeRiderId(' fld-1001 '), 'FLD-1001');
  assert.equal(normalizeRiderId(null), '');
  assert.equal(normalizeRiderId(1500), '1500');
});

test('countUnreadForRider matches case-insensitively and only counts specified sender', () => {
  const messages = [
    { RiderID: 'fld-1001 ', SenderType: 'ADMIN', IsRead: 'FALSE' },
    { RiderID: 'FLD-1001', SenderType: 'ADMIN', IsRead: 'TRUE' },
    { RiderID: 'FLD-1001', SenderType: 'RIDER', IsRead: 'FALSE' },
    { RiderID: 'FLD-1002', SenderType: 'ADMIN', IsRead: 'FALSE' },
  ];
  assert.equal(countUnreadForRider(messages, 'FLD-1001', 'ADMIN'), 1);
  assert.equal(countUnreadForRider(messages, 'FLD-1001', 'RIDER'), 1);
  assert.equal(countUnreadForRider(messages, 'FLD-9999', 'ADMIN'), 0);
});

test('sortAdminConversations puts unread first, then latest SentAt, then empty alphabetical', () => {
  const convs = [
    { RiderID: 'FLD-1003', RiderName: 'Zaid', unreadCount: 0, lastSentAt: '', messages: [] },
    {
      RiderID: 'FLD-1001',
      RiderName: 'Ahmed',
      unreadCount: 0,
      lastSentAt: '2026-12-14 10:00:00',
      messages: [{ MessageText: 'Older', SentAt: '2026-12-14 10:00:00' }],
    },
    {
      RiderID: 'FLD-1002',
      RiderName: 'Bilal',
      unreadCount: 2,
      lastSentAt: '2026-12-14 09:00:00',
      messages: [{ MessageText: 'Needs reply', SentAt: '2026-12-14 09:00:00' }],
    },
    { RiderID: 'FLD-1004', RiderName: 'Adnan', unreadCount: 0, lastSentAt: '', messages: [] },
  ];

  const sorted = sortAdminConversations(convs);
  assert.deepEqual(
    sorted.map((c) => c.RiderID),
    ['FLD-1002', 'FLD-1001', 'FLD-1004', 'FLD-1003']
  );
});

test('findConversationByRiderId finds rider ignoring case/whitespace', () => {
  const convs = [{ RiderID: 'FLD-1001', RiderName: 'Ahmed' }];
  assert.equal(findConversationByRiderId(convs, ' fld-1001 ')?.RiderName, 'Ahmed');
  assert.equal(findConversationByRiderId(convs, 'FLD-9999'), undefined);
});

test('getConversationLastMessagePreview falls back to [Attachment] when text is empty', () => {
  assert.deepEqual(
    getConversationLastMessagePreview([{ AttachmentFileID: 'FILE-1', SentAt: '2026-12-14 12:00:00', SenderType: 'RIDER' }]),
    { lastMessageText: '[Attachment]', lastSentAt: '2026-12-14 12:00:00', lastSenderType: 'RIDER' }
  );
});
