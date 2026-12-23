const express = require('express');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
  transports: ['websocket', 'polling'],
  perMessageDeflate: false, // Faster tiny chat frames, lower CPU
  httpCompression: false,
  maxHttpBufferSize: 1e4, // 10 KB max frame to prevent DoS/hang
  pingInterval: 20000,
  pingTimeout: 45000
});

const LISTEN_TARGET = process.env.SOCKET || process.env.PORT || 3000;
const SITE_URL = (process.env.SITE_URL || 'https://twostrengers.online').replace(/\/+$/, '');
const ADMIN_PIN = (process.env.ADMIN_PIN || '78787878').trim();

// Organic public online counter (9,100 to 25,000, moves ±50..500 every 1 minute)
const DISPLAY_MIN = 9100;
const DISPLAY_MAX = 25000;
const DISPLAY_MAX_STEP = 500;
let displayBaseOnline = 10000 + Math.floor(Math.random() * 1800); // starts ~10,000–11,800
let displayTrend = 1; // 1 = drifting up, -1 = drifting down

function getDisplayedOnlineCount() {
  const realCount = io.engine.clientsCount;
  return Math.max(DISPLAY_MIN, Math.min(DISPLAY_MAX, displayBaseOnline + realCount));
}

// Update organic base count once every 20 seconds
setInterval(() => {
  // Gently flip trend near boundaries or occasionally mid-range for natural waves
  if (displayBaseOnline >= DISPLAY_MAX - 800) {
    displayTrend = -1;
  } else if (displayBaseOnline <= DISPLAY_MIN + 800) {
    displayTrend = 1;
  } else if (Math.random() < 0.35) {
    displayTrend *= -1;
  }

  // Random step between 50 and 500 (often ~100–350, max 500)
  const step = 50 + Math.floor(Math.random() * (DISPLAY_MAX_STEP - 50 + 1));
  const direction = Math.random() < 0.72 ? displayTrend : -displayTrend;
  displayBaseOnline = Math.max(
    DISPLAY_MIN,
    Math.min(DISPLAY_MAX, displayBaseOnline + direction * step)
  );
  broadcastStats(true);
}, 20 * 1000);

// Optional Ad Networks config via hosting Environment variables (AdSense or Adsterra)
const RAW_ADSENSE_ID = (process.env.ADSENSE_PUB_ID || '').trim();
const ADSENSE_CLIENT_ID = RAW_ADSENSE_ID
  ? RAW_ADSENSE_ID.startsWith('ca-')
    ? RAW_ADSENSE_ID
    : `ca-${RAW_ADSENSE_ID}`
  : '';
const ADSENSE_PUB_NUM = ADSENSE_CLIENT_ID ? ADSENSE_CLIENT_ID.replace(/^ca-/, '') : '';
const ADSENSE_SLOT_ID = (process.env.ADSENSE_SLOT_ID || '').trim();

const ADSTERRA_BANNER_HTML = (process.env.ADSTERRA_BANNER_HTML || '').trim();
const ADSTERRA_SOCIAL_BAR_SRC = (process.env.ADSTERRA_SOCIAL_BAR_SRC || '').trim();

// Pre-render index.html with Ad tags once in memory (0ms runtime overhead)
const rawIndexHtml = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
const adsenseHeadSnippet = ADSENSE_CLIENT_ID
  ? `<meta name="google-adsense-account" content="${ADSENSE_CLIENT_ID}" />\n  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}" crossorigin="anonymous"></script>`
  : '';

let adSlot1Snippet = '';
if (ADSTERRA_BANNER_HTML) {
  adSlot1Snippet = `<div class="ad-container" aria-label="Advertisement">\n        <span class="ad-label">Sponsored</span>\n        ${ADSTERRA_BANNER_HTML}\n      </div>`;
} else if (ADSENSE_CLIENT_ID && ADSENSE_SLOT_ID) {
  adSlot1Snippet = `<div class="ad-container" aria-label="Advertisement">\n        <span class="ad-label">Advertisement</span>\n        <ins class="adsbygoogle" style="display:block" data-ad-client="${ADSENSE_CLIENT_ID}" data-ad-slot="${ADSENSE_SLOT_ID}" data-ad-format="auto" data-full-width-responsive="true"></ins>\n        <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>\n      </div>`;
}

const adsterraBodySnippet = ADSTERRA_SOCIAL_BAR_SRC
  ? `<script async defer src="${ADSTERRA_SOCIAL_BAR_SRC}"></script>`
  : '';

const renderedIndexHtml = rawIndexHtml
  .replace('<!-- ADSENSE_HEAD -->', adsenseHeadSnippet)
  .replace('<!-- ADSENSE_SLOT_1 -->', adSlot1Snippet)
  .replace('<!-- ADSTERRA_BODY -->', adsterraBodySnippet);

app.set('trust proxy', 1);

// ============================================================
// PERSISTENT REAL VISITOR COUNTER (WebSocket-based, survives deploys & CF cache)
// ============================================================
function resolveVisitsFile(filename) {
  try {
    const dir = process.env.VISITS_DIR || path.join(os.homedir(), '.twostrangers-data');
    fs.mkdirSync(dir, { recursive: true });
    return path.join(dir, filename);
  } catch {
    return path.join(__dirname, 'visits.json');
  }
}

const VISITS_FILE = resolveVisitsFile('online-visits.json');

function getBDDateKey() {
  const bdNow = new Date(Date.now() + 6 * 60 * 60 * 1000);
  return bdNow.toISOString().slice(0, 10);
}

let visitStats = {
  totalVisits: 0,
  todayDate: getBDDateKey(),
  todayVisits: 0
};
const todayUniqueIps = new Set();
let visitsDirty = false;

function loadVisitsFromDisk() {
  const candidates = [VISITS_FILE, path.join(__dirname, 'visits.json')];
  for (const file of candidates) {
    try {
      if (!fs.existsSync(file)) continue;
      const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (typeof saved.totalVisits === 'number') visitStats.totalVisits = saved.totalVisits;
      if (saved.todayDate === visitStats.todayDate) {
        if (typeof saved.todayVisits === 'number') visitStats.todayVisits = saved.todayVisits;
        if (Array.isArray(saved.todayUniqueIps)) {
          for (const ip of saved.todayUniqueIps) {
            if (typeof ip === 'string' && todayUniqueIps.size < 50000) todayUniqueIps.add(ip);
          }
        }
      }
      break;
    } catch {
      // ignore corrupted file
    }
  }
}
loadVisitsFromDisk();

function buildVisitsPayload() {
  return JSON.stringify({
    totalVisits: visitStats.totalVisits,
    todayDate: visitStats.todayDate,
    todayVisits: visitStats.todayVisits,
    todayUniqueIps: Array.from(todayUniqueIps)
  });
}

function flushVisitsToDisk(sync = false) {
  if (!visitsDirty && !sync) return;
  visitsDirty = false;
  try {
    if (sync) {
      fs.writeFileSync(VISITS_FILE, buildVisitsPayload());
    } else {
      fs.writeFile(VISITS_FILE, buildVisitsPayload(), () => {});
    }
  } catch {
    // ignore write errors
  }
}
setInterval(() => flushVisitsToDisk(false), 10000).unref();
process.on('SIGTERM', () => { flushVisitsToDisk(true); process.exit(0); });
process.on('SIGINT', () => { flushVisitsToDisk(true); process.exit(0); });

function recordSocketVisit(clientIp) {
  const todayKey = getBDDateKey();
  if (visitStats.todayDate !== todayKey) {
    visitStats.todayDate = todayKey;
    visitStats.todayVisits = 0;
    todayUniqueIps.clear();
  }

  visitStats.totalVisits += 1;
  visitStats.todayVisits += 1;
  if (clientIp && todayUniqueIps.size < 50000) {
    todayUniqueIps.add(clientIp);
  }
  visitsDirty = true;
}

function getBaseUrl(req) {
  if (SITE_URL) return SITE_URL;
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.get('host');
  return `${proto}://${host}`;
}

// Security & SEO-friendly headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  next();
});

// Homepage (with pre-rendered AdSense tags if ADSENSE_PUB_ID is set)
app.get('/', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.type('text/html; charset=utf-8').send(renderedIndexHtml);
});

// Clean SEO & AdSense trust routes
app.get('/about', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'about.html')));
app.get('/contact', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'contact.html')));
app.get('/privacy', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'privacy.html')));
app.get('/terms', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'terms.html')));
app.get('/guidelines', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'guidelines.html')));

// Private Admin Dashboard (real-time stats behind PIN)
app.get('/admin', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/api/admin/stats', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const pin = String(req.headers['x-admin-pin'] || '').trim();
  if (pin !== ADMIN_PIN) {
    return res.status(401).json({ error: 'Invalid PIN' });
  }

  const now = Date.now();
  let quietZoneActive = 0;
  for (const rec of ipModeration.values()) {
    if (rec.quietUntil > now) quietZoneActive += 1;
  }

  const waitingGlobal = waitingQueue.filter((e) => e.region === 'global').length;
  const waitingBD = waitingQueue.filter((e) => e.region === 'bd').length;

  const todayKey = getBDDateKey();
  if (visitStats.todayDate !== todayKey) {
    visitStats.todayDate = todayKey;
    visitStats.todayVisits = 0;
    todayUniqueIps.clear();
  }

  return res.json({
    realOnline: io.engine.clientsCount,
    displayedOnline: getDisplayedOnlineCount(),
    totalVisits: visitStats.totalVisits,
    todayVisits: visitStats.todayVisits,
    todayUnique: todayUniqueIps.size,
    activeRooms: activeRooms.size,
    realChatting: activeRooms.size * 2,
    waitingTotal: waitingQueue.length,
    waitingGlobal,
    waitingBD,
    quietZoneActive,
    uptimeSeconds: Math.floor(process.uptime()),
    memoryMB: Math.round(process.memoryUsage().rss / (1024 * 1024))
  });
});

// Dynamic ads.txt for Google AdSense verification
app.get('/ads.txt', (_req, res) => {
  if (!ADSENSE_PUB_NUM) {
    return res
      .type('text/plain')
      .send('# Set ADSENSE_PUB_ID in environment variables (e.g. ca-pub-1234567890123456) to activate ads.txt\n');
  }
  res.type('text/plain').send(`google.com, ${ADSENSE_PUB_NUM}, DIRECT, f08c47fec0942fa0\n`);
});

// Dynamic robots.txt
app.get('/robots.txt', (req, res) => {
  const base = getBaseUrl(req);
  res.type('text/plain').send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /socket.io/',
      'Disallow: /health',
      '',
      `Sitemap: ${base}/sitemap.xml`
    ].join('\n')
  );
});

// Dynamic sitemap.xml
app.get('/sitemap.xml', (req, res) => {
  const base = getBaseUrl(req);
  const lastmod = new Date().toISOString().split('T')[0];
  const pages = [
    { loc: '/', changefreq: 'daily', priority: '1.0' },
    { loc: '/about', changefreq: 'monthly', priority: '0.7' },
    { loc: '/contact', changefreq: 'monthly', priority: '0.6' },
    { loc: '/guidelines', changefreq: 'monthly', priority: '0.6' },
    { loc: '/privacy', changefreq: 'monthly', priority: '0.5' },
    { loc: '/terms', changefreq: 'monthly', priority: '0.5' }
  ];
  const urlsXml = pages
    .map(
      (p) =>
        `  <url>\n    <loc>${base}${p.loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`
    )
    .join('\n');

  res.type('application/xml').send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>`
  );
});

app.use(
  express.static(path.join(__dirname, 'public'), {
    etag: true,
    setHeaders: (res, filePath) => {
      if (/\.(html|css|js)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'no-cache');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=86400');
      }
    }
  })
);

// --- In-memory ephemeral state (zero message persistence) ---
const waitingQueue = []; // [{ socketId, region, interests, joinedAt, lastPartnerId }]
const activeRooms = new Map(); // roomId -> { users: [id1, id2], createdAt }
const userState = new Map(); // socketId -> { roomId, partnerId, lastPartnerId, region, interests, msgTimestamps, strikes }

// IP-based Quiet Zone & reports (in-memory, resets on restart)
const ipModeration = new Map(); // ip -> { reports: number, quietUntil: number }

const QUIET_ZONE_DURATION_MS = 5 * 60 * 1000; // 5 minutes
const REPORTS_FOR_QUIET_ZONE = 3;
const MAX_MSG_LENGTH = 1000;
const RATE_LIMIT_WINDOW_MS = 5000;
const RATE_LIMIT_MAX_MSGS = 6;

// Automated profanity / explicit / spam pattern list (warns & blocks message, no auto-ban)
const BLOCKED_PATTERNS = [
  /\b(sex|sexy|horny|porn|nude|nudes|boobs|pussy|dick|cock|fuck\s*you|motherfucker|bitch|cunt|slut|whore)\b/i,
  /\b(magi|khanki|chuda|chudi|chodo|madarcod|madarchod|madarchud|banchod|bainchod|bokachoda|bara|bal)\b/i,
  /(https?:\/\/[^\s]+){2,}/i // multiple links spam
];

const regionNameDisplay = new Intl.DisplayNames(['en'], { type: 'region' });
const ipCountryCache = new Map();

function getClientCountry(socket) {
  const raw = String(socket.handshake.headers['cf-ipcountry'] || '').trim().toUpperCase();
  if (raw && raw.length === 2 && raw !== 'XX' && raw !== 'T1') {
    try {
      const name = regionNameDisplay.of(raw);
      if (name) return name;
    } catch {
      return raw;
    }
  }
  return '';
}

function hydrateCountryByIp(socketId, ip) {
  if (!ip || ip === '::1' || ip.startsWith('127.') || ip.startsWith('10.') || ip.startsWith('192.168.')) return;
  const cached = ipCountryCache.get(ip);
  if (cached) {
    const st = userState.get(socketId);
    if (st && !st.country) st.country = cached;
    return;
  }
  if (typeof fetch !== 'function') return;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 2500);
  fetch(`https://ipwho.is/${encodeURIComponent(ip)}?fields=success,country,country_code`, { signal: ctrl.signal })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (!d || !d.success || !d.country_code) return;
      const code = String(d.country_code).toUpperCase();
      const label = d.country || regionNameDisplay.of(code) || code;
      if (ipCountryCache.size >= 10000) {
        const firstKey = ipCountryCache.keys().next().value;
        ipCountryCache.delete(firstKey);
      }
      ipCountryCache.set(ip, label);
      const st = userState.get(socketId);
      if (st && !st.country) st.country = label;
    })
    .catch(() => {})
    .finally(() => clearTimeout(timer));
}

function getClientIp(socket) {
  const cfIp = socket.handshake.headers['cf-connecting-ip'];
  if (cfIp) return String(cfIp).trim();
  const realIp = socket.handshake.headers['x-real-ip'];
  if (realIp) return String(realIp).trim();
  const forwarded = socket.handshake.headers['x-forwarded-for'];
  if (forwarded) return String(forwarded).split(',')[0].trim();
  return socket.handshake.address || socket.id;
}

function getModerationRecord(ip) {
  let rec = ipModeration.get(ip);
  if (!rec) {
    rec = { reports: 0, quietUntil: 0 };
    ipModeration.set(ip, rec);
  }
  return rec;
}

function isInQuietZone(ip) {
  const rec = getModerationRecord(ip);
  if (rec.quietUntil > Date.now()) {
    return rec.quietUntil - Date.now();
  }
  if (rec.quietUntil > 0 && rec.quietUntil <= Date.now()) {
    rec.quietUntil = 0;
    rec.reports = 0;
  }
  return 0;
}

function sanitizeInterests(rawInterests) {
  if (!Array.isArray(rawInterests)) return [];
  return rawInterests
    .map((t) => String(t).trim().toLowerCase().slice(0, 24))
    .filter((t) => t.length > 0)
    .slice(0, 5);
}

function getSharedInterests(a, b) {
  if (!a.length || !b.length) return [];
  const setB = new Set(b);
  return a.filter((tag) => setB.has(tag));
}

let statsTimer = null;
function broadcastStats(immediate = false) {
  const emitNow = () => {
    statsTimer = null;
    io.emit('stats', {
      online: getDisplayedOnlineCount()
    });
  };
  if (immediate) {
    if (statsTimer) clearTimeout(statsTimer);
    emitNow();
    return;
  }
  if (!statsTimer) {
    statsTimer = setTimeout(emitNow, 800);
  }
}

function removeFromQueue(socketId) {
  const idx = waitingQueue.findIndex((entry) => entry.socketId === socketId);
  if (idx !== -1) {
    waitingQueue.splice(idx, 1);
  }
}

function leaveCurrentRoom(socketId, notifyPartner = true, reason = 'stranger_left') {
  const state = userState.get(socketId);
  if (!state || !state.roomId) return;

  const roomId = state.roomId;
  const partnerId = state.partnerId;

  const socket = io.sockets.sockets.get(socketId);
  if (socket) socket.leave(roomId);

  state.roomId = null;
  state.partnerId = null;
  state.lastPartnerId = partnerId;

  activeRooms.delete(roomId);

  if (partnerId) {
    const partnerState = userState.get(partnerId);
    const partnerSocket = io.sockets.sockets.get(partnerId);
    if (partnerSocket) {
      partnerSocket.leave(roomId);
      if (notifyPartner) {
        partnerSocket.emit('partner_disconnected', { reason });
      }
    }
    if (partnerState) {
      partnerState.roomId = null;
      partnerState.partnerId = null;
      partnerState.lastPartnerId = socketId;
    }
  }

  broadcastStats();
}

function isRegionCompatible(_entryA, _entryB) {
  // Allow bd <-> global matching so users never wait unnecessarily;
  // same-region preference is handled in tryMatch() scoring.
  return true;
}

function tryMatch(entry) {
  const now = Date.now();
  let bestIdx = -1;
  let bestScore = -1;

  for (let i = 0; i < waitingQueue.length; i++) {
    const candidate = waitingQueue[i];
    if (candidate.socketId === entry.socketId) continue;

    // Ensure candidate socket is still connected
    if (!io.sockets.sockets.has(candidate.socketId)) continue;

    // Region compatibility
    if (!isRegionCompatible(entry, candidate)) continue;

    // Avoid immediate rematch with the exact same partner if waited < 2s
    const recentlyPaired =
      entry.lastPartnerId === candidate.socketId ||
      candidate.lastPartnerId === entry.socketId;
    const waitedMs = now - Math.min(entry.joinedAt, candidate.joinedAt);
    if (recentlyPaired && waitedMs < 2000) continue;

    const shared = getSharedInterests(entry.interests, candidate.interests);
    let score = 10 + shared.length * 25;
    if (entry.region === candidate.region) score += 15;
    if (recentlyPaired) score -= 8;

    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  if (bestIdx === -1) {
    return false;
  }

  const partner = waitingQueue.splice(bestIdx, 1)[0];
  removeFromQueue(entry.socketId);

  const socketA = io.sockets.sockets.get(entry.socketId);
  const socketB = io.sockets.sockets.get(partner.socketId);
  if (!socketA || !socketB) return false;

  const roomId = `room_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  socketA.join(roomId);
  socketB.join(roomId);

  activeRooms.set(roomId, {
    users: [entry.socketId, partner.socketId],
    createdAt: Date.now()
  });

  const stateA = userState.get(entry.socketId);
  const stateB = userState.get(partner.socketId);
  if (stateA) {
    stateA.roomId = roomId;
    stateA.partnerId = partner.socketId;
  }
  if (stateB) {
    stateB.roomId = roomId;
    stateB.partnerId = entry.socketId;
  }

  const sharedInterests = getSharedInterests(entry.interests, partner.interests);

  // Send each user their own selected region so UI stays consistent (e.g. bd user still sees Bangladesh)
  socketA.emit('matched', {
    roomId,
    region: entry.region,
    partnerCountry: stateB?.country || '',
    sharedInterests
  });
  socketB.emit('matched', {
    roomId,
    region: partner.region,
    partnerCountry: stateA?.country || '',
    sharedInterests
  });
  broadcastStats();
  return true;
}

// Periodic rematch pass + memory-leak cleanup (bounded, never blocks event loop)
setInterval(() => {
  // Prune dead sockets from queue first
  for (let i = waitingQueue.length - 1; i >= 0; i--) {
    if (!io.sockets.sockets.has(waitingQueue[i].socketId)) {
      waitingQueue.splice(i, 1);
    }
  }
  if (waitingQueue.length < 2) return;

  let attempts = 0;
  const maxAttempts = Math.min(waitingQueue.length, 50);
  for (let i = 0; i < waitingQueue.length && attempts < maxAttempts; i++) {
    attempts += 1;
    const entry = waitingQueue[i];
    if (!entry) continue;
    if (tryMatch(entry)) {
      i = Math.max(-1, i - 1);
    }
  }
}, 1500);

// Clean expired IP moderation records every 10 minutes to prevent memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [ip, rec] of ipModeration.entries()) {
    if (rec.quietUntil <= now && rec.reports < REPORTS_FOR_QUIET_ZONE) {
      ipModeration.delete(ip);
    }
  }
}, 10 * 60 * 1000);

const onlineByClientKey = new Map();
const pendingReconnects = new Map();
const resumeWaiting = new Map();
const RECONNECT_GRACE_MS = 15000;

io.on('connection', (socket) => {
  const clientIp = getClientIp(socket);
  const clientCountry = getClientCountry(socket);
  recordSocketVisit(clientIp);

  userState.set(socket.id, {
    roomId: null,
    partnerId: null,
    lastPartnerId: null,
    region: 'global',
    interests: [],
    msgTimestamps: [],
    strikes: 0,
    ip: clientIp,
    country: clientCountry,
    clientKey: null
  });
  if (!clientCountry) hydrateCountryByIp(socket.id, clientIp);

  socket.on('register_client', (payload = {}) => {
    const key = String(payload.clientKey || '').trim().slice(0, 40);
    if (!key) return;
    const state = userState.get(socket.id);
    if (!state) return;
    if (state.clientKey && onlineByClientKey.get(state.clientKey) === socket.id) {
      onlineByClientKey.delete(state.clientKey);
    }
    state.clientKey = key;
    onlineByClientKey.set(key, socket.id);
  });

  socket.on('check_friends_online', (payload = {}) => {
    const keys = Array.isArray(payload.keys) ? payload.keys.slice(0, 100) : [];
    const online = keys.filter((k) => {
      const sid = onlineByClientKey.get(String(k));
      return Boolean(sid && io.sockets.sockets.has(sid));
    });
    socket.emit('friends_online_status', { online });
  });

  socket.on('friend_request', () => {
    const state = userState.get(socket.id);
    if (!state || !state.roomId || !state.partnerId) return;
    const partnerSocket = io.sockets.sockets.get(state.partnerId);
    if (!partnerSocket) return;
    partnerSocket.emit('friend_request_received', {
      fromKey: state.clientKey || socket.id,
      fromCountry: state.country || ''
    });
    socket.emit('friend_request_sent');
  });

  socket.on('friend_request_accept', () => {
    const state = userState.get(socket.id);
    if (!state || !state.roomId || !state.partnerId) return;
    const partnerState = userState.get(state.partnerId);
    const partnerSocket = io.sockets.sockets.get(state.partnerId);
    if (!partnerSocket || !partnerState) return;
    socket.emit('friend_accepted', {
      friendKey: partnerState.clientKey || state.partnerId,
      friendCountry: partnerState.country || ''
    });
    partnerSocket.emit('friend_accepted', {
      friendKey: state.clientKey || socket.id,
      friendCountry: state.country || ''
    });
  });

  socket.on('friend_request_decline', () => {
    const state = userState.get(socket.id);
    if (!state || !state.roomId || !state.partnerId) return;
    const partnerSocket = io.sockets.sockets.get(state.partnerId);
    if (partnerSocket) partnerSocket.emit('friend_declined');
  });

  socket.on('friend_direct_invite', (payload = {}) => {
    const targetKey = String(payload.targetKey || '').trim();
    const state = userState.get(socket.id);
    if (!targetKey || !state) return;
    const targetSid = onlineByClientKey.get(targetKey);
    const targetSocket = targetSid ? io.sockets.sockets.get(targetSid) : null;
    if (!targetSocket || targetSid === socket.id) {
      socket.emit('friend_invite_offline', { targetKey });
      return;
    }
    targetSocket.emit('friend_direct_invite_received', {
      fromKey: state.clientKey || socket.id,
      fromCountry: state.country || ''
    });
    socket.emit('friend_invite_sent', { targetKey });
  });

  socket.on('friend_direct_accept', (payload = {}) => {
    const fromKey = String(payload.fromKey || '').trim();
    const state = userState.get(socket.id);
    const partnerSid = onlineByClientKey.get(fromKey);
    const partnerSocket = partnerSid ? io.sockets.sockets.get(partnerSid) : null;
    const partnerState = partnerSid ? userState.get(partnerSid) : null;
    if (!state || !partnerSocket || !partnerState || partnerSid === socket.id) {
      socket.emit('friend_invite_offline', { targetKey: fromKey });
      return;
    }
    removeFromQueue(socket.id);
    removeFromQueue(partnerSid);
    leaveCurrentRoom(socket.id, true, 'stranger_left');
    leaveCurrentRoom(partnerSid, true, 'stranger_left');

    const roomId = `friend_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    socket.join(roomId);
    partnerSocket.join(roomId);
    activeRooms.set(roomId, { users: [socket.id, partnerSid], createdAt: Date.now() });
    state.roomId = roomId;
    state.partnerId = partnerSid;
    partnerState.roomId = roomId;
    partnerState.partnerId = socket.id;

    socket.emit('matched', {
      roomId,
      region: state.region,
      partnerCountry: partnerState.country || '',
      sharedInterests: [],
      isFriendChat: true
    });
    partnerSocket.emit('matched', {
      roomId,
      region: partnerState.region,
      partnerCountry: state.country || '',
      sharedInterests: [],
      isFriendChat: true
    });
    broadcastStats();
  });

  socket.on('resume_room', (payload = {}) => {
    const roomId = String(payload.roomId || '').trim().slice(0, 64);
    const state = userState.get(socket.id);
    if (!roomId || !state) return;

    const pending = pendingReconnects.get(roomId);
    if (pending && pending.partnerSocketId !== socket.id) {
      clearTimeout(pending.timer);
      pendingReconnects.delete(roomId);
      const partnerSocket = io.sockets.sockets.get(pending.partnerSocketId);
      const partnerState = userState.get(pending.partnerSocketId);
      if (partnerSocket && partnerState) {
        socket.join(roomId);
        partnerSocket.join(roomId);
        activeRooms.set(roomId, { users: [socket.id, partnerSocket.id], createdAt: Date.now() });
        state.roomId = roomId;
        state.partnerId = partnerSocket.id;
        partnerState.roomId = roomId;
        partnerState.partnerId = socket.id;
        socket.emit('room_resumed', { roomId, partnerCountry: partnerState.country || '' });
        partnerSocket.emit('room_resumed', { roomId, partnerCountry: state.country || '' });
        broadcastStats();
        return;
      }
    }

    const waiting = resumeWaiting.get(roomId);
    if (waiting && waiting.socketId !== socket.id) {
      clearTimeout(waiting.timer);
      resumeWaiting.delete(roomId);
      const partnerSocket = io.sockets.sockets.get(waiting.socketId);
      const partnerState = userState.get(waiting.socketId);
      if (partnerSocket && partnerState) {
        socket.join(roomId);
        partnerSocket.join(roomId);
        activeRooms.set(roomId, { users: [socket.id, partnerSocket.id], createdAt: Date.now() });
        state.roomId = roomId;
        state.partnerId = partnerSocket.id;
        partnerState.roomId = roomId;
        partnerState.partnerId = socket.id;
        socket.emit('room_resumed', { roomId, partnerCountry: partnerState.country || '' });
        partnerSocket.emit('room_resumed', { roomId, partnerCountry: state.country || '' });
        broadcastStats();
        return;
      }
    }

    if (waiting) clearTimeout(waiting.timer);
    const timer = setTimeout(() => {
      const w = resumeWaiting.get(roomId);
      if (w && w.socketId === socket.id) {
        resumeWaiting.delete(roomId);
        socket.emit('partner_disconnected', { reason: 'stranger_left' });
      }
    }, 12000);
    resumeWaiting.set(roomId, { socketId: socket.id, timer });
  });

  // Slight organic micro-variation on page load/reload (±3..18) so it always feels live
  const microStep = 3 + Math.floor(Math.random() * 16);
  const microDir = Math.random() < 0.5 ? 1 : -1;
  displayBaseOnline = Math.max(
    DISPLAY_MIN,
    Math.min(DISPLAY_MAX, displayBaseOnline + microDir * microStep)
  );

  // Send live displayed count immediately to this new visitor (0ms delay)
  socket.emit('stats', {
    online: getDisplayedOnlineCount()
  });
  broadcastStats();

  // Check if user is currently in Quiet Zone
  const remainingQuiet = isInQuietZone(clientIp);
  if (remainingQuiet > 0) {
    socket.emit('quiet_zone', { remainingMs: remainingQuiet });
  }

  socket.on('find_stranger', (payload = {}) => {
    const state = userState.get(socket.id);
    if (!state) return;

    const quietMs = isInQuietZone(state.ip);
    if (quietMs > 0) {
      socket.emit('quiet_zone', { remainingMs: quietMs });
      return;
    }

    // Leave any active chat or existing queue spot
    leaveCurrentRoom(socket.id, true, 'stranger_left');
    removeFromQueue(socket.id);

    const region = payload.region === 'bd' ? 'bd' : 'global';
    const interests = sanitizeInterests(payload.interests);

    state.region = region;
    state.interests = interests;

    const entry = {
      socketId: socket.id,
      region,
      interests,
      joinedAt: Date.now(),
      lastPartnerId: state.lastPartnerId
    };

    const matched = tryMatch(entry);
    if (!matched) {
      waitingQueue.push(entry);
      socket.emit('searching', { region, interests });
      broadcastStats();
    }
  });

  socket.on('cancel_search', () => {
    removeFromQueue(socket.id);
    socket.emit('search_cancelled');
    broadcastStats();
  });

  socket.on('send_message', (payload = {}) => {
    const state = userState.get(socket.id);
    if (!state || !state.roomId || !state.partnerId) return;

    const quietMs = isInQuietZone(state.ip);
    if (quietMs > 0) {
      leaveCurrentRoom(socket.id, true, 'stranger_left');
      socket.emit('quiet_zone', { remainingMs: quietMs });
      return;
    }

    const rawText = typeof payload.text === 'string' ? payload.text : '';
    const text = rawText.trim().slice(0, MAX_MSG_LENGTH);
    if (!text) return;

    const clientMsgId = typeof payload.clientMsgId === 'string' ? payload.clientMsgId.slice(0, 32) : null;

    // Rate limiting
    const now = Date.now();
    state.msgTimestamps = state.msgTimestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
    if (state.msgTimestamps.length >= RATE_LIMIT_MAX_MSGS) {
      socket.emit('system_warning', { code: 'rate_limit', clientMsgId });
      return;
    }
    state.msgTimestamps.push(now);

    // Automated moderation filter (warn & block message only — never auto-ban)
    const isFlagged = BLOCKED_PATTERNS.some((regex) => regex.test(text));
    if (isFlagged) {
      socket.emit('system_warning', { code: 'profanity', clientMsgId });
      return;
    }

    const partnerSocket = io.sockets.sockets.get(state.partnerId);
    if (!partnerSocket) {
      leaveCurrentRoom(socket.id, false);
      socket.emit('partner_disconnected', { reason: 'stranger_left' });
      return;
    }

    const messageData = {
      text,
      timestamp: now
    };

    partnerSocket.emit('receive_message', messageData);
    socket.emit('message_ack', { clientMsgId, timestamp: now });
  });

  socket.on('typing', (isTyping) => {
    const state = userState.get(socket.id);
    if (!state || !state.partnerId) return;
    const partnerSocket = io.sockets.sockets.get(state.partnerId);
    if (partnerSocket) {
      partnerSocket.emit('partner_typing', Boolean(isTyping));
    }
  });

  socket.on('leave_chat', () => {
    removeFromQueue(socket.id);
    leaveCurrentRoom(socket.id, true, 'stranger_left');
  });

  socket.on('report_stranger', (payload = {}) => {
    const state = userState.get(socket.id);
    if (!state || !state.partnerId) return;

    const partnerId = state.partnerId;
    const partnerState = userState.get(partnerId);
    const reason = String(payload.reason || 'other').slice(0, 40);

    if (partnerState) {
      const rec = getModerationRecord(partnerState.ip);
      rec.reports += 1;
      if (rec.reports >= REPORTS_FOR_QUIET_ZONE) {
        rec.quietUntil = Date.now() + QUIET_ZONE_DURATION_MS;
        const partnerSocket = io.sockets.sockets.get(partnerId);
        if (partnerSocket) {
          partnerSocket.emit('quiet_zone', { remainingMs: QUIET_ZONE_DURATION_MS });
        }
      }
    }

    leaveCurrentRoom(socket.id, true, 'reported');
    socket.emit('report_confirmed', { reason });
  });

  socket.on('disconnect', () => {
    const state = userState.get(socket.id);
    if (state && state.clientKey && onlineByClientKey.get(state.clientKey) === socket.id) {
      onlineByClientKey.delete(state.clientKey);
    }
    removeFromQueue(socket.id);

    if (state && state.roomId && state.partnerId) {
      const roomId = state.roomId;
      const partnerId = state.partnerId;
      const partnerSocket = io.sockets.sockets.get(partnerId);
      const partnerState = userState.get(partnerId);
      activeRooms.delete(roomId);
      if (partnerSocket && partnerState) {
        partnerState.roomId = null;
        partnerState.partnerId = null;
        partnerSocket.emit('partner_reconnecting');

        const existing = pendingReconnects.get(roomId);
        if (existing) clearTimeout(existing.timer);
        const timer = setTimeout(() => {
          const p = pendingReconnects.get(roomId);
          if (p && p.partnerSocketId === partnerId) {
            pendingReconnects.delete(roomId);
            const ps = io.sockets.sockets.get(partnerId);
            if (ps) {
              ps.leave(roomId);
              ps.emit('partner_disconnected', { reason: 'stranger_left' });
            }
          }
        }, RECONNECT_GRACE_MS);
        pendingReconnects.set(roomId, { partnerSocketId: partnerId, timer });
      }
    }

    userState.delete(socket.id);
    broadcastStats();
  });
});

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok'
  });
});

server.listen(LISTEN_TARGET, () => {
  console.log(`Two Strangers server listening on ${LISTEN_TARGET}`);
});

// Prevent unhandled errors from hanging or crashing the server
process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err.message);
});
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
});
