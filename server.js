// Fashion Search Engine backend
// Features:
// - POST /search accepts either:
//    a) JSON: { imageUrl?: string, text?: string }
//    b) multipart/form-data with fields: image (file) or imageUrl (text) or text (text)
// - Uses Google Gemini to create a shopping-friendly query from text or image
//   * Text -> gemini-pro
//   * Image -> gemini-pro-vision
// - Uses SerpAPI (google_shopping) to fetch product results

import express from 'express';
import fetch from 'node-fetch';
import multer from 'multer';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';

// Load env vars from .env if present
dotenv.config();

const app = express();
// Increase body limits to avoid 413 for larger payloads (e.g., data URLs)
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Serve React frontend
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve React build files
app.use(express.static(path.join(__dirname, 'frontend', 'dist')));

// Static for uploaded files
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

// Helper to get token from cookie (still needed for API auth)
function getCookieToken(req) {
  const raw = req.headers.cookie || '';
  const parts = raw.split(';').map(s => s.trim());
  for (const p of parts) { if (p.startsWith('token=')) return decodeURIComponent(p.slice(6)); }
  return null;
}

// Authentication will be handled by React frontend
// No more server-side redirects needed

// Public config for frontend initialization (e.g., Google Client ID)
app.get('/config', (req, res) => {
  res.json({ googleClientId: GOOGLE_CLIENT_ID });
});

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => {
      const ext = (file.originalname && file.originalname.split('.').pop()) || 'jpg';
      cb(null, `ootd_${Date.now()}.${ext}`);
    }
  }),
  limits: { fileSize: 20 * 1024 * 1024 } // 20MB max
});

const PORT = process.env.PORT || 5000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const SERPAPI_API_KEY = process.env.SERPAPI_API_KEY;
const MONGODB_URI = process.env.MONGODB_URI;
const JWT_SECRET = process.env.JWT_SECRET || 'changeme';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const MOCK = String(process.env.MOCK || '').toLowerCase() === '1' || String(process.env.MOCK || '').toLowerCase() === 'true';
const SPELL_ONLY = String(process.env.SPELL_ONLY || '').toLowerCase() === '1' || String(process.env.SPELL_ONLY || '').toLowerCase() === 'true';

// Connect to MongoDB (after env vars are defined)
if (MONGODB_URI) {
  mongoose.connect(MONGODB_URI)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err.message));
} else {
  console.warn('MONGODB_URI not set. Database features disabled.');
}

const GEMINI_TEXT_MODEL = 'gemini-1.5-flash';
const GEMINI_VISION_MODEL = 'gemini-1.5-flash';

// Helper: fetch image and convert to base64 for Gemini inline_data
async function fetchImageAsBase64(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch image: ${res.status}`);
  const contentType = res.headers.get('content-type') || 'image/jpeg';
  const arrayBuf = await res.arrayBuffer();
  const base64 = Buffer.from(arrayBuf).toString('base64');
  return { base64, contentType };
}

// Helper: parse Gemini generateContent response to text
function parseGeminiText(json) {
  return (json?.candidates?.[0]?.content?.parts || [])
    .map(p => (p.text || '').trim())
    .filter(Boolean)
    .join(' ')
    .trim();
}

async function queryGeminiFromText(text) {
  const taskPrompt = SPELL_ONLY
    ? [
        'You are a shopping assistant.',
        'Task: Correct spelling and normalize the phrase for product search.',
        'Return ONLY the corrected phrase without quotes.'
      ].join('\n')
    : [
        'You are an AI fashion shopping assistant.',
        'Given the user\'s description, return ONLY a short, shopping-friendly query.',
        'Include color, type, style, gender (if clear), and standout features.',
        "Format: a short sentence like 'buy black sneakers with white sole for men online'."
      ].join('\n');

  const prompt = `${taskPrompt}\n\nUser description:\n${text}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_TEXT_MODEL}:generateContent?key=${GEMINI_API_KEY}`;
  const body = {
    contents: [
      { role: 'user', parts: [{ text: prompt }] }
    ]
  };

  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!resp.ok) {
    throw new Error(`Gemini text error: ${resp.status} ${await resp.text()}`);
  }
  const json = await resp.json();
  const out = parseGeminiText(json);
  if (!out) throw new Error('Empty Gemini text result');
  return out;
}

async function queryGeminiFromImage({ base64, contentType }, caption) {
  const task = SPELL_ONLY
    ? 'Correct and normalize a short shopping query from the image (and optional caption). Return ONLY the query.'
    : 'Identify the outfit in the image (use caption if provided) and return ONLY a short shopping-friendly query including color, type, style, gender if clear, and standout features.';
  const promptParts = [];
  promptParts.push({ text: task });
  if (caption && caption.trim()) {
    promptParts.push({ text: `Caption/context: ${caption.trim()}` });
  }
  promptParts.push({ inline_data: { mime_type: contentType, data: base64 } });

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_VISION_MODEL}:generateContent?key=${GEMINI_API_KEY}`;
  const body = { contents: [{ role: 'user', parts: promptParts }] };

  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!resp.ok) {
    throw new Error(`Gemini vision error: ${resp.status} ${await resp.text()}`);
  }
  const json = await resp.json();
  const out = parseGeminiText(json);
  if (!out) throw new Error('Empty Gemini vision result');
  return out;
}

async function searchSerpApi(searchQuery) {
  const serpUrl = new URL('https://serpapi.com/search.json');
  serpUrl.searchParams.set('engine', 'google_shopping');
  serpUrl.searchParams.set('q', searchQuery);
  serpUrl.searchParams.set('api_key', SERPAPI_API_KEY);

  const serpResp = await fetch(serpUrl.toString());
  if (!serpResp.ok) {
    throw new Error(`SerpAPI error: ${serpResp.status} ${await serpResp.text()}`);
  }
  const serpJson = await serpResp.json();
  const products = (serpJson?.shopping_results || []).map(item => ({
    title: item.title ?? null,
    price: item.price ?? (item.extracted_price ? `$${item.extracted_price}` : null),
    link: item.link ?? null,
    source: item.source ?? null,
    thumbnail: item.thumbnail ?? null
  }));
  return products;
}

async function searchAmazonIn(searchQuery) {
  const url = new URL('https://serpapi.com/search.json');
  url.searchParams.set('engine', 'amazon');
  url.searchParams.set('amazon_domain', 'amazon.in');
  url.searchParams.set('gl', 'in');
  url.searchParams.set('hl', 'en');
  url.searchParams.set('k', searchQuery);
  url.searchParams.set('api_key', SERPAPI_API_KEY);

  const resp = await fetch(url.toString());
  if (!resp.ok) throw new Error(`SerpAPI amazon error: ${resp.status} ${await resp.text()}`);
  const json = await resp.json();
  const items = json?.organic_results || [];
  return items.map(item => ({
    title: item.title ?? null,
    price: item.price ?? null,
    link: item.link ?? null,
    source: 'Amazon',
    thumbnail: item.thumbnail ?? null
  }));
}

async function searchGoogleSite(searchQuery, site) {
  const url = new URL('https://serpapi.com/search.json');
  url.searchParams.set('engine', 'google');
  url.searchParams.set('google_domain', 'google.co.in');
  url.searchParams.set('gl', 'in');
  url.searchParams.set('hl', 'en');
  url.searchParams.set('q', `site:${site} ${searchQuery}`);
  url.searchParams.set('api_key', SERPAPI_API_KEY);

  const resp = await fetch(url.toString());
  if (!resp.ok) throw new Error(`SerpAPI google(site:${site}) error: ${resp.status} ${await resp.text()}`);
  const json = await resp.json();
  const items = json?.organic_results || [];
  return items.map(item => ({
    title: item.title ?? null,
    price: null,
    link: item.link ?? null,
    source: site,
    thumbnail: item.thumbnail ?? item.thumbnail_url ?? null
  }));
}

// ---- Trending: simple scraping via SERP + TF-IDF diversity ----
function tokenize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w && !stopwords.has(w));
}

const stopwords = new Set('a,an,the,and,or,of,in,on,for,with,to,from,by,is,are,was,were,be,as,at,that,this,these,those,men,man,women,woman,unisex,kids,boys,girls,new,latest,online,shop,shopping,buy,style,styles,trend,trending,popular,best,seller,sellers,collection,collections,2024,2025'.split(','));

function buildTfIdfEmbeddings(texts) {
  const docs = texts.map(t => tokenize(t));
  const df = new Map();
  for (const doc of docs) {
    const uniq = new Set(doc);
    for (const w of uniq) df.set(w, (df.get(w) || 0) + 1);
  }
  const N = docs.length;
  const vecs = docs.map(doc => {
    const tf = new Map();
    for (const w of doc) tf.set(w, (tf.get(w) || 0) + 1);
    const len = doc.length || 1;
    const v = new Map();
    for (const [w, c] of tf) {
      const idf = Math.log((N + 1) / ((df.get(w) || 0) + 1)) + 1; // smoothed idf
      v.set(w, (c / len) * idf);
    }
    return v;
  });
  return vecs;
}

function cosineSim(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (const [k, va] of a) {
    na += va * va;
    const vb = b.get(k);
    if (vb != null) dot += va * vb;
  }
  for (const [, vb] of b) nb += vb * vb;
  if (!na || !nb) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

function selectDiverse(items, titles, k) {
  if (items.length <= k) return items;
  const vecs = buildTfIdfEmbeddings(titles);
  const selected = [];
  const candidates = items.map((it, i) => ({ i, it }));
  // Greedy max-min diversity starting from first
  selected.push(candidates.shift());
  while (selected.length < k && candidates.length) {
    let best = null, bestScore = -1, bestIdx = -1;
    for (let ci = 0; ci < candidates.length; ci++) {
      const { i } = candidates[ci];
      let minSim = 1;
      for (const s of selected) {
        const sim = cosineSim(vecs[i], vecs[s.i]);
        if (sim < minSim) minSim = sim;
      }
      if (minSim > bestScore) { bestScore = minSim; best = candidates[ci]; bestIdx = ci; }
    }
    if (best) {
      selected.push(best);
      candidates.splice(bestIdx, 1);
    } else break;
  }
  return selected.map(s => s.it);
}

async function getTrending({ platform = 'all', limit = 12 }) {
  const kwPool = [
    'trending fashion', 'best sellers', 'new arrivals', 'most popular',
    'streetwear', 'summer collection', 'ethnic wear', 'sneakers', 't-shirts', 'hoodies'
  ];
  const sites = [];
  const p = String(platform).toLowerCase();
  if (p === 'myntra' || p === 'all') sites.push('myntra.com');
  if (p === 'ajio' || p === 'all') sites.push('ajio.com');
  if (p === 'amazon' || p === 'all') sites.push('amazon.in');

  const results = [];
  // Pick up to 2 random keywords per site
  for (const site of sites) {
    const picked = kwPool.sort(() => Math.random() - 0.5).slice(0, 2);
    for (const kw of picked) {
      try {
        const items = await searchGoogleSite(kw, site);
        for (const it of items) {
          if (it && it.title && it.link) results.push(it);
        }
      } catch (e) {
        // continue on error
      }
    }
  }

  // Deduplicate by URL and title
  const seenLink = new Set();
  const deduped = [];
  for (const it of results) {
    const key = (it.link || '').split('?')[0];
    const tkey = (it.title || '').toLowerCase().trim();
    const combo = key + '|' + tkey;
    if (seenLink.has(combo)) continue;
    seenLink.add(combo);
    deduped.push(it);
  }

  // Select diverse top-N via TF-IDF
  const titles = deduped.map(d => d.title || '');
  const diverse = selectDiverse(deduped, titles, Number(limit) || 12);

  // Shuffle to vary order a bit
  diverse.sort(() => Math.random() - 0.5);
  return diverse;
}

async function searchProducts(searchQuery, platform) {
  const p = (platform || '').toLowerCase();
  if (p === 'amazon') return searchAmazonIn(searchQuery);
  if (p === 'flipkart') return searchGoogleSite(searchQuery, 'flipkart.com');
  if (p === 'myntra') return searchGoogleSite(searchQuery, 'myntra.com');
  // default: Google Shopping India
  return searchSerpApi(searchQuery);
}

// Filtering & sorting helpers
function parsePriceToNumber(price) {
  if (price == null) return null;
  if (typeof price === 'number') return price;
  const s = String(price).replace(/[,\s]/g, '').replace(/[₹$€£]/g, '');
  const m = s.match(/(\d+\.?\d*)/);
  if (!m) return null;
  const n = parseFloat(m[1]);
  return Number.isFinite(n) ? n : null;
}

function normalizeProduct(p) {
  const title = p.title || '';
  const priceNumber = parsePriceToNumber(p.price);
  return {
    ...p,
    priceNumber,
    _titleLower: title.toLowerCase(),
    _sourceLower: (p.source || '').toLowerCase(),
    _linkLower: (p.link || '').toLowerCase(),
  };
}

function toArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.filter(Boolean).map(String);
  return String(val)
    .split(/[,|]/)
    .map(s => s.trim())
    .filter(Boolean);
}

function applyFilters(products, { minPrice, maxPrice, colors, sizes, brands }) {
  const colorList = toArray(colors).map(s => s.toLowerCase());
  const sizeList = toArray(sizes).map(s => s.toLowerCase());
  const brandList = toArray(brands).map(s => s.toLowerCase());
  const minP = minPrice != null && minPrice !== '' ? Number(minPrice) : null;
  const maxP = maxPrice != null && maxPrice !== '' ? Number(maxPrice) : null;

  return products.filter(p => {
    // Only filter by price if a numeric price exists; unknown prices pass through
    if (minP != null && p.priceNumber != null && p.priceNumber < minP) return false;
    if (maxP != null && p.priceNumber != null && p.priceNumber > maxP) return false;

    if (colorList.length) {
      const match = colorList.some(c => p._titleLower.includes(c));
      if (!match) return false;
    }
    if (sizeList.length) {
      const match = sizeList.some(s => p._titleLower.includes(s));
      if (!match) return false;
    }
    if (brandList.length) {
      const hay = p._titleLower + ' ' + p._sourceLower + ' ' + p._linkLower;
      const match = brandList.some(b => hay.includes(b));
      if (!match) return false;
    }
    return true;
  });
}

// Simple semantic re-rank: prioritize titles closer to the query tokens
function rerankByQueryHeuristics(products, query) {
  if (!query) return products;
  const q = query.toLowerCase();
  const tokens = q.split(/[^a-z0-9]+/).filter(Boolean);
  if (!tokens.length) return products;
  const scored = products.map(p => {
    const t = (p.title || '').toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (!tok) continue;
      // higher weight for full-word matches
      if (new RegExp(`\\b${tok}\\b`).test(t)) score += 3;
      else if (t.includes(tok)) score += 1;
    }
    // small bonus if source matches common marketplaces when query mentions them
    if (/myntra|ajio|amazon|flipkart/.test(q) && p.source && q.includes(p.source.toLowerCase())) score += 2;
    return { p, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.map(s => s.p);
}

function applySort(products, sortBy, sortOrder) {
  const order = (sortOrder || 'asc').toLowerCase();
  const dir = order === 'desc' ? -1 : 1;
  if ((sortBy || '').toLowerCase() === 'price') {
    return [...products].sort((a, b) => {
      const pa = a.priceNumber, pb = b.priceNumber;
      if (pa == null && pb == null) return 0;
      if (pa == null) return 1; // nulls last
      if (pb == null) return -1;
      return (pa - pb) * dir;
    });
  }
  return products;
}

function stripInternalFields(products) {
  return products.map(({ _titleLower, _sourceLower, _linkLower, priceNumber, ...rest }) => rest);
}

// --- Models ---
const userSchema = new mongoose.Schema({
  email: { type: String, unique: true, required: true },
  name: String,
  passwordHash: String,
  provider: { type: String, default: 'local' }, // local | google
  avatar: String,
}, { timestamps: true });

const wishlistItemSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  title: String,
  price: String,
  link: String,
  image: String,
  source: String,
}, { timestamps: true });

const ootdSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  caption: String,
  imageUrl: String,
  colors: [String],
  styleTags: [String],
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', userSchema);
const WishlistItem = mongoose.models.WishlistItem || mongoose.model('WishlistItem', wishlistItemSchema);
const OOTD = mongoose.models.OOTD || mongoose.model('OOTD', ootdSchema);

// --- Auth helpers ---
function signToken(u) { return jwt.sign({ uid: u._id, email: u.email }, JWT_SECRET, { expiresIn: '7d' }); }
function auth(req, res, next) {
  const h = req.headers.authorization || '';
  let token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) token = getCookieToken(req);
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try { req.user = jwt.verify(token, JWT_SECRET); return next(); }
  catch { return res.status(401).json({ error: 'Invalid token' }); }
}

// --- Auth routes ---
app.post('/auth/signup', async (req, res) => {
  try {
    const { email, password, name } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'email and password required' });
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ error: 'Email already registered' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, name, passwordHash, provider: 'local' });
    const token = signToken(user);
    res.cookie?.('token', token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 7*24*3600*1000 });
    return res.json({ token, user: { id: user._id, email: user.email, name: user.name } });
  } catch (e) { console.error(e); return res.status(500).json({ error: 'Signup failed' }); }
});

app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'email and password required' });
    const user = await User.findOne({ email });
    if (!user || !user.passwordHash) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = signToken(user);
    res.cookie?.('token', token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 7*24*3600*1000 });
    return res.json({ token, user: { id: user._id, email: user.email, name: user.name } });
  } catch (e) { console.error(e); return res.status(500).json({ error: 'Login failed' }); }
});

const googleClient = GOOGLE_CLIENT_ID ? new OAuth2Client(GOOGLE_CLIENT_ID) : null;
app.post('/auth/google', async (req, res) => {
  try {
    if (!googleClient) return res.status(500).json({ error: 'Google not configured' });
    const { credential } = req.body || {};
    if (!credential) return res.status(400).json({ error: 'credential required' });
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: GOOGLE_CLIENT_ID });
    const payload = ticket.getPayload();
    const email = payload.email;
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ email, name: payload.name, avatar: payload.picture, provider: 'google' });
    }
    const token = signToken(user);
    res.cookie?.('token', token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 7*24*3600*1000 });
    return res.json({ token, user: { id: user._id, email: user.email, name: user.name, avatar: user.avatar } });
  } catch (e) { console.error(e); return res.status(500).json({ error: 'Google auth failed' }); }
});

// Logout: clear cookie
app.post('/auth/logout', (req, res) => {
  // Clear cookie by setting expired maxAge
  res.cookie?.('token', '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 });
  res.json({ ok: true });
});

// --- Wishlist routes ---
app.get('/wishlist', auth, async (req, res) => {
  const items = await WishlistItem.find({ userId: req.user.uid }).sort({ createdAt: -1 });
  res.json({ items });
});
app.post('/wishlist', auth, async (req, res) => {
  const { title, price, link, image, source } = req.body || {};
  const item = await WishlistItem.create({ userId: req.user.uid, title, price, link, image, source });
  res.json({ item });
});
app.delete('/wishlist/:id', auth, async (req, res) => {
  await WishlistItem.deleteOne({ _id: req.params.id, userId: req.user.uid });
  res.json({ ok: true });
});

// --- OOTD routes ---
app.get('/ootd', auth, async (req, res) => {
  const items = await OOTD.find({ userId: req.user.uid }).sort({ createdAt: -1 });
  res.json({ items });
});
// Accept either multipart file (image) or JSON (imageUrl)
app.post('/ootd', auth, upload.single('image'), async (req, res) => {
  try {
    const caption = (req.body?.caption || '').toString();
    let imageUrl = (req.body?.imageUrl || '').toString();

    // If file uploaded, store path as URL for serving
    if (req.file && req.file.path) {
      const rel = req.file.path.split('uploads').pop();
      imageUrl = `/uploads${rel}`;
    }

    const colors = Array.isArray(req.body?.colors) ? req.body.colors : [];
    const styleTags = Array.isArray(req.body?.styleTags) ? req.body.styleTags : [];

    if (!imageUrl) return res.status(400).json({ error: 'image or imageUrl required' });
    const item = await OOTD.create({ userId: req.user.uid, caption, imageUrl, colors, styleTags });
    return res.json({ item });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Failed to create OOTD' });
  }
});
app.delete('/ootd/:id', auth, async (req, res) => {
  await OOTD.deleteOne({ _id: req.params.id, userId: req.user.uid });
  res.json({ ok: true });
});

// POST /search (JSON or multipart)
// GET /trending?platform=all|myntra|ajio|amazon&limit=12
app.get('/trending', async (req, res) => {
  try {
    if (!MOCK && !SERPAPI_API_KEY) {
      return res.status(500).json({ error: 'Missing SERPAPI_API_KEY' });
    }
    const platform = req.query.platform || 'all';
    const limit = req.query.limit || 12;
    const items = MOCK
      ? [
          { title: 'Mock Trend 1: Black Oversized Tee', link: '#', source: 'Myntra', thumbnail: 'https://via.placeholder.com/200?text=Trend1' },
          { title: 'Mock Trend 2: White Sneakers', link: '#', source: 'Ajio', thumbnail: 'https://via.placeholder.com/200?text=Trend2' },
          { title: 'Mock Trend 3: Denim Jacket', link: '#', source: 'Amazon', thumbnail: 'https://via.placeholder.com/200?text=Trend3' },
          { title: 'Mock Trend 4: Floral Kurta', link: '#', source: 'Myntra', thumbnail: 'https://via.placeholder.com/200?text=Trend4' }
        ]
      : await getTrending({ platform, limit });
    return res.json({ platform, items });
  } catch (e) {
    console.error('Error in /trending:', e);
    return res.status(500).json({ error: 'Something went wrong' });
  }
});

app.post('/search', upload.single('image'), async (req, res) => {
  try {
    if (!MOCK && (!GEMINI_API_KEY || !SERPAPI_API_KEY)) {
      console.error('Missing API keys: GEMINI_API_KEY or SERPAPI_API_KEY');
      return res.status(500).json({ error: 'Something went wrong' });
    }

    const isMultipart = req.headers['content-type']?.includes('multipart/form-data');
    let text = undefined;
    let imageBuffer = undefined;
    let imageMime = undefined;
    let imageUrl = undefined;
    let useRaw = false;

    if (isMultipart) {
      text = req.body?.text;
      imageUrl = req.body?.imageUrl;
      if (req.file) {
        imageBuffer = req.file.buffer;
        imageMime = req.file.mimetype || 'image/jpeg';
      }
    } else {
      // JSON
      const { text: bodyText, imageUrl: bodyImageUrl, raw: bodyRaw, platform: bodyPlatform } = req.body || {};
      text = bodyText;
      imageUrl = bodyImageUrl;
      useRaw = Boolean(bodyRaw);
      req.platform = bodyPlatform;
    }

    if (!text && !imageUrl && !imageBuffer) {
      return res.status(400).json({ error: 'Provide text, imageUrl, or image file (field name: image)' });
    }

    let searchQuery = '';

    if (MOCK) {
      searchQuery = text?.trim() ? `mock: ${text.trim()}` : 'mock: black running shoes men lightweight';
    } else if (useRaw && text && text.trim()) {
      // Use the provided text directly as the shopping query
      searchQuery = text.trim();
    } else if (text && text.trim()) {
      // Prefer text if provided (Gemini: spell-only or full query depending on SPELL_ONLY)
      searchQuery = await queryGeminiFromText(text.trim());
    } else {
      // Handle image (+ optional caption fusion)
      let payload;
      if (imageBuffer) {
        payload = { base64: Buffer.from(imageBuffer).toString('base64'), contentType: imageMime };
      } else {
        payload = await fetchImageAsBase64(imageUrl);
      }
      searchQuery = await queryGeminiFromImage(payload, text);
    }

    let products = MOCK
      ? [
          { title: 'Mock Product 1 Black M Nike', price: '$49.99', link: 'https://example.com/p1', source: 'MockStore', thumbnail: 'https://via.placeholder.com/150' },
          { title: 'Mock Product 2 Red L Adidas', price: '$89.00', link: 'https://example.com/p2', source: 'MockStore', thumbnail: 'https://via.placeholder.com/150' }
        ]
      : await searchProducts(searchQuery, req.platform || (isMultipart ? req.body?.platform : undefined));

    // Normalize
    products = products.map(normalizeProduct);

    // Extract filters/sort from body or query
    const {
      minPrice, maxPrice,
      colors, sizes, brands,
      sortBy, sortOrder
    } = isMultipart ? req.body || {} : (req.body || {});

    // Apply filters
    products = applyFilters(products, { minPrice, maxPrice, colors, sizes, brands });
    // If no explicit sort, re-rank by query relevance; otherwise apply chosen sort
    if (!sortBy) {
      products = rerankByQueryHeuristics(products, searchQuery);
    } else {
      products = applySort(products, sortBy, sortOrder);
    }

    // Strip internal fields
    products = stripInternalFields(products);

    return res.json({
      query: searchQuery,
      products,
      platform: req.platform || req.body?.platform || 'google_shopping',
      filters: { minPrice, maxPrice, colors, sizes, brands },
      sort: { sortBy: sortBy || null, sortOrder: (sortOrder || 'asc').toLowerCase() }
    });
  } catch (err) {
    console.error('Unhandled error in /search:', err);
    return res.status(500).json({ error: 'Something went wrong' });
  }
});

// Simple chat endpoint powered by Gemini or OpenAI
app.post('/chat', async (req, res) => {
  try {
    const { messages, profile } = req.body || {};
    if (!Array.isArray(messages) || !messages.length) {
      return res.status(400).json({ error: 'messages array required' });
    }

    if (MOCK || (!GEMINI_API_KEY && !OPENAI_API_KEY)) {
      // Mock: echo with small stylist intent
      const last = messages[messages.length - 1]?.content || '';
      return res.json({ reply: `Mock stylist: For ${profile?.undertone || 'neutral'} undertone, try navy and burgundy. You said: ${last}` });
    }

    const sysPrompt = [
      'You are a friendly, concise personal stylist. Keep replies natural and under 120 words.',
      'Focus on personalized styling advice: suitable colors by skin tone/undertone, outfit ideas by occasion, accessories and hair suggestions.',
      'Avoid product links or shopping calls; do not push purchases.',
      'Be supportive, avoid sensitive health/medical claims.',
    ].join(' ');

    const profileText = profile ? `User profile: ${JSON.stringify(profile)}` : '';

    if (GEMINI_API_KEY) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
      const parts = [{ text: sysPrompt }, { text: profileText }].concat(
        messages.map(m => ({ text: `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}` }))
      );
      const body = { contents: [{ role: 'user', parts }] };
      const resp = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!resp.ok) throw new Error(await resp.text());
      const json = await resp.json();
      const reply = (json?.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join(' ').trim() || 'Sorry, I could not generate a reply.';
      return res.json({ reply });
    }

    // OpenAI fallback
    const url = 'https://api.openai.com/v1/chat/completions';
    const body = {
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: sysPrompt },
        profile ? { role: 'system', content: profileText } : null,
        ...messages.map(m => ({ role: m.role, content: m.content }))
      ].filter(Boolean),
      temperature: 0.7,
      max_tokens: 300
    };
    const resp = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${OPENAI_API_KEY}` }, body: JSON.stringify(body) });
    if (!resp.ok) throw new Error(await resp.text());
    const json = await resp.json();
    const reply = json?.choices?.[0]?.message?.content?.trim() || 'Sorry, I could not generate a reply.';
    return res.json({ reply });
  } catch (e) {
    console.error('Error in /chat:', e);
    return res.status(500).json({ error: 'Something went wrong' });
  }
});

// Catch-all handler: send back React's index.html file for any non-API routes
app.get('*', (req, res) => {
  // Skip API routes
  if (req.path.startsWith('/api/') || req.path.startsWith('/auth/') || req.path.startsWith('/uploads/') ||
      req.path.startsWith('/search') || req.path.startsWith('/trending') || req.path.startsWith('/wishlist') ||
      req.path.startsWith('/ootd') || req.path.startsWith('/chat') || req.path.startsWith('/config')) {
    return res.status(404).json({ error: 'API route not found' });
  }

  const indexPath = path.join(__dirname, 'frontend', 'dist', 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).send('Frontend build not found. Please run: cd frontend && npm run build');
  }
});

app.listen(PORT, () => {
  console.log(`Fashion Search API listening on port ${PORT}`);
});
