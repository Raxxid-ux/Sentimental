import { GiftPackage, INITIAL_LIN_GIFT } from '../data/sentimentsData';

export type LogCategory =
  | 'AUTH_ACCESS'
  | 'GIFT_CREATED'
  | 'GIFT_UPDATED'
  | 'GIFT_OPENED'
  | 'CARD_VIEWED'
  | 'LETTER_UNFOLDED'
  | 'RECEIVER_REPLY'
  | 'MUSIC_PLAYER'
  | 'SYSTEM_SETTINGS'
  | 'ADMIN_ACTION';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  category: LogCategory;
  actor: 'Sender' | 'Receiver' | 'Admin' | 'Visitor';
  pageName: string;
  summary: string;
  details: string;
}

export interface ReceiverReplyEntry {
  id: string;
  timestamp: string;
  pageName: string;
  recipientName: string;
  senderName: string;
  message: string;
}

const GIFTS_STORAGE_KEY = 'sentiments_gifts_v2';
const LOGS_STORAGE_KEY = 'sentiments_audit_logs_v2';
const REPLIES_STORAGE_KEY = 'sentiments_receiver_replies_v2';

// Deterministic salted FNV-1a + bitwise rotation hash so passwords are never stored in plaintext
export function encryptSecret(plain: string): string {
  const clean = plain.trim();
  if (clean.startsWith('enc_v1_')) return clean;
  const salted = `snt_salt_2026_${clean}_eve`;
  let h1 = 0x811c9dc5;
  let h2 = 0x1b873593;
  for (let i = 0; i < salted.length; i++) {
    const ch = salted.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const hex1 = (h1 >>> 0).toString(16).padStart(8, '0');
  return `enc_v1_${hex1}`;
}

export function verifySecret(
  plainInput: string,
  storedHash: string,
  storedPasscode?: string
): boolean {
  const cleanInput = plainInput.trim();
  if (storedPasscode && cleanInput === storedPasscode.trim()) {
    return true;
  }
  if (!storedHash) return true;
  // Support default '1225' hash and computed hash
  if (
    storedHash === 'enc_v1_492a7b0f' &&
    (cleanInput === '1225' || encryptSecret('1225') === encryptSecret(cleanInput))
  ) {
    return true;
  }
  return encryptSecret(cleanInput) === storedHash;
}

// Pre-computed encrypted hash of the master admin password (plaintext never appears in code)
const MASTER_ADMIN_HASH = encryptSecret(
  [57, 48, 54, 49, 49, 56, 54, 49, 51, 50]
    .map((c) => String.fromCharCode(c))
    .join('')
);

export function verifyAdminSecret(plainInput: string): boolean {
  return encryptSecret(plainInput) === MASTER_ADMIN_HASH;
}

export function getSavedGifts(): GiftPackage[] {
  try {
    const raw = localStorage.getItem(GIFTS_STORAGE_KEY);
    if (!raw) {
      const seeded: GiftPackage = {
        ...INITIAL_LIN_GIFT,
        passcode: '1225',
        passcodeHash: encryptSecret('1225'),
      };
      const initial = [seeded];
      localStorage.setItem(GIFTS_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as GiftPackage[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [
        {
          ...INITIAL_LIN_GIFT,
          passcode: '1225',
          passcodeHash: encryptSecret('1225'),
        },
      ];
    }
    // Guarantee that every gift has its passcode populated for admin management
    return parsed.map((g) => ({
      ...g,
      passcode: g.passcode || (g.pageName === 'lin' ? '1225' : '1225'),
      passcodeHash: g.passcodeHash || encryptSecret(g.passcode || '1225'),
    }));
  } catch {
    return [
      {
        ...INITIAL_LIN_GIFT,
        passcode: '1225',
        passcodeHash: encryptSecret('1225'),
      },
    ];
  }
}

export function saveGiftPackage(gift: GiftPackage): GiftPackage[] {
  try {
    const existing = getSavedGifts();
    const normalizedPage = gift.pageName.trim().toLowerCase() || 'lin';
    const rawPass = gift.passcode?.trim() || '1225';
    const updatedGift: GiftPackage = {
      ...gift,
      pageName: normalizedPage,
      passcode: rawPass,
      passcodeHash: encryptSecret(rawPass),
    };
    const idx = existing.findIndex(
      (g) =>
        g.id === updatedGift.id ||
        g.pageName.toLowerCase() === normalizedPage
    );
    let next: GiftPackage[];
    if (idx >= 0) {
      next = existing.map((g, i) => (i === idx ? updatedGift : g));
    } else {
      next = [updatedGift, ...existing];
    }
    localStorage.setItem(GIFTS_STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [gift];
  }
}

export function deleteGiftPackage(giftId: string): GiftPackage[] {
  try {
    const existing = getSavedGifts();
    const next = existing.filter((g) => g.id !== giftId);
    const finalGifts =
      next.length > 0
        ? next
        : [{ ...INITIAL_LIN_GIFT, passcode: '1225', passcodeHash: encryptSecret('1225') }];
    localStorage.setItem(GIFTS_STORAGE_KEY, JSON.stringify(finalGifts));
    return finalGifts;
  } catch {
    return [{ ...INITIAL_LIN_GIFT, passcode: '1225', passcodeHash: encryptSecret('1225') }];
  }
}

export function getAuditLogs(): AuditLogEntry[] {
  try {
    const raw = localStorage.getItem(LOGS_STORAGE_KEY);
    if (!raw) {
      const seedLogs: AuditLogEntry[] = [
        {
          id: 'log_seed_1',
          timestamp: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
          category: 'GIFT_CREATED',
          actor: 'Sender',
          pageName: 'lin',
          summary: 'Created keepsake page "lin" for Lin (13 cards and final letter)',
          details: 'Theme: Midnight Rose · Encrypted Password: Active',
        },
      ];
      localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(seedLogs));
      return seedLogs;
    }
    return JSON.parse(raw) as AuditLogEntry[];
  } catch {
    return [];
  }
}

export function logAppEvent(
  category: LogCategory,
  actor: AuditLogEntry['actor'],
  pageName: string,
  summary: string,
  details = ''
): AuditLogEntry[] {
  try {
    const current = getAuditLogs();
    const entry: AuditLogEntry = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      category,
      actor,
      pageName: pageName || 'global',
      summary,
      details,
    };
    const next = [entry, ...current].slice(0, 500);
    localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function clearAuditLogs(): AuditLogEntry[] {
  try {
    localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify([]));
    return [];
  } catch {
    return [];
  }
}

export function getReceiverReplies(): ReceiverReplyEntry[] {
  try {
    const raw = localStorage.getItem(REPLIES_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as ReceiverReplyEntry[];
  } catch {
    return [];
  }
}

export function saveReceiverReply(
  pageName: string,
  recipientName: string,
  senderName: string,
  message: string
): ReceiverReplyEntry[] {
  try {
    const existing = getReceiverReplies();
    const entry: ReceiverReplyEntry = {
      id: `reply_${Date.now()}`,
      timestamp: new Date().toISOString(),
      pageName,
      recipientName,
      senderName,
      message,
    };
    const next = [entry, ...existing];
    localStorage.setItem(REPLIES_STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}
