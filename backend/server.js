const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { spawn, spawnSync } = require('child_process');

const app = express();
const port = 5500; // selalu pakai 5000 sesuai permintaan

// Middleware penting agar frontend bisa mengakses API ini
app.use(cors());
app.use(express.json());

let LAST_FFMPEG_LOG = '';
let LAST_FFMPEG_ARGS = [];
let LAST_FFMPEG_CODE = null;

// Uploads directory & static serving
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const UPLOADS_GALLERY_DIR = path.join(__dirname, 'gallery');
const GALLERY_IMAGES_DIR = path.join(UPLOADS_GALLERY_DIR, 'images');
const GALLERY_VIDEOS_DIR = path.join(UPLOADS_GALLERY_DIR, 'videos');
const GALLERY_AUDIO_DIR = path.join(UPLOADS_GALLERY_DIR, 'audio');
const GALLERY_STICKERS_DIR = path.join(UPLOADS_GALLERY_DIR, 'stickers');
const UPLOADS_IMAGES_DIR = path.join(UPLOADS_DIR, 'images');
const UPLOADS_VIDEOS_DIR = path.join(UPLOADS_DIR, 'videos');
const UPLOADS_OVERLAY_VIDEOS_DIR = path.join(UPLOADS_DIR, 'videos overlay');
const UPLOADS_AUDIO_DIR = path.join(UPLOADS_DIR, 'audio');
const UPLOADS_STICKERS_DIR = path.join(UPLOADS_DIR, 'stickers');
const UPLOADS_TEXT_DIR = path.join(UPLOADS_DIR, 'text');
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_GALLERY_DIR)) fs.mkdirSync(UPLOADS_GALLERY_DIR, { recursive: true });
if (!fs.existsSync(GALLERY_IMAGES_DIR)) fs.mkdirSync(GALLERY_IMAGES_DIR, { recursive: true });
if (!fs.existsSync(GALLERY_VIDEOS_DIR)) fs.mkdirSync(GALLERY_VIDEOS_DIR, { recursive: true });
if (!fs.existsSync(GALLERY_AUDIO_DIR)) fs.mkdirSync(GALLERY_AUDIO_DIR, { recursive: true });
if (!fs.existsSync(GALLERY_STICKERS_DIR)) fs.mkdirSync(GALLERY_STICKERS_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_IMAGES_DIR)) fs.mkdirSync(UPLOADS_IMAGES_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_VIDEOS_DIR)) fs.mkdirSync(UPLOADS_VIDEOS_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_OVERLAY_VIDEOS_DIR)) fs.mkdirSync(UPLOADS_OVERLAY_VIDEOS_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_AUDIO_DIR)) fs.mkdirSync(UPLOADS_AUDIO_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_STICKERS_DIR)) fs.mkdirSync(UPLOADS_STICKERS_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_TEXT_DIR)) fs.mkdirSync(UPLOADS_TEXT_DIR, { recursive: true });
// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Define directories (will be used for static serving later)
const RENDERS_DIR = path.join(__dirname, 'renders');
const FINALS_DIR = path.join(__dirname, 'finals');
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');
const PUBLIC_DIR = path.join(FRONTEND_DIR, 'public');

// Create directories if they don't exist
if (!fs.existsSync(RENDERS_DIR)) fs.mkdirSync(RENDERS_DIR, { recursive: true });
if (!fs.existsSync(FINALS_DIR)) fs.mkdirSync(FINALS_DIR, { recursive: true });

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      const kindRaw = String(((req.query && req.query.kind) || (req.body && req.body.kind) || '')).toLowerCase();
      const scopeRaw = String(((req.query && req.query.scope) || (req.body && req.body.scope) || '')).toLowerCase();
      const mime = String(file && file.mimetype || '').toLowerCase();
      let dest = UPLOADS_DIR;
      const isGalleryRoute = String(req.originalUrl||'').indexOf('/api/gallery/upload') !== -1;
      if (scopeRaw === 'gallery' || isGalleryRoute) {
        let sub = 'files';
        if (kindRaw === 'image') sub = 'images';
        else if (kindRaw === 'sticker') sub = 'stickers';
        else if (kindRaw === 'overlayvideo' || kindRaw === 'video' || mime.startsWith('video/')) sub = 'videos';
        else if (kindRaw === 'audio' || mime.startsWith('audio/')) sub = 'audio';
        dest = path.join(UPLOADS_GALLERY_DIR, sub);
        if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
      } else {
        if (kindRaw === 'image') dest = UPLOADS_IMAGES_DIR;
        else if (kindRaw === 'text') dest = UPLOADS_TEXT_DIR;
        else if (kindRaw === 'sticker') dest = UPLOADS_STICKERS_DIR;
        else if (kindRaw === 'overlayvideo') dest = UPLOADS_OVERLAY_VIDEOS_DIR;
        else if (kindRaw === 'video' || mime.startsWith('video/')) dest = UPLOADS_VIDEOS_DIR;
        else if (kindRaw === 'audio' || mime.startsWith('audio/')) dest = UPLOADS_AUDIO_DIR;
        else if (mime.startsWith('image/')) dest = UPLOADS_IMAGES_DIR; // fallback bila kind tidak terbaca
      }
      if ((scopeRaw === 'gallery' || isGalleryRoute) && dest === UPLOADS_DIR) {
        dest = path.join(UPLOADS_GALLERY_DIR, 'files');
        if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
      }
      try { console.log('[UPLOAD DEST]', req.originalUrl, 'scope='+scopeRaw, 'kind='+kindRaw, '->', dest); } catch(e){}
      cb(null, dest);
    } catch(e) { cb(null, UPLOADS_DIR); }
  },
  filename: (req, file, cb) => {
    const ts = Date.now();
    const safe = (file.originalname || 'file').replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, ts + '-' + safe);
  }
});
const upload = multer({ storage });

// Simulasi storage sederhana dengan role
const USERS = [
  { id: 1, name: 'Admin', email: 'admin@vidgenius.local', role: 'admin', status: 'active', createdAt: new Date().toISOString() },
  { id: 2, name: 'John Doe', email: 'john@example.com', role: 'user', status: 'active', createdAt: new Date().toISOString() },
];

const VIDEOS = [
  { id: 101, title: 'Promo 01', thumbnail: 'https://placehold.co/300x533' },
  { id: 102, title: 'Promo 02', thumbnail: 'https://placehold.co/300x533' },
  { id: 103, title: 'Promo 03', thumbnail: 'https://placehold.co/300x533' },
  { id: 104, title: 'Promo 04', thumbnail: 'https://placehold.co/300x533' },
];

// Settings sederhana untuk admin
let SETTINGS = {
  enableRegistration: true,
  enableUploads: true,
  announcementMessage: 'Welcome to VidGenius!',
  showAnnouncement: true,
};

// Endpoint tes pertama kita
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend is running successfully!' });
});

// Helper: ambil user dari Authorization Bearer token "dev-token-<id>"
function getUserFromAuth(req) {
  let token = null;
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) {
    token = auth.substring('Bearer '.length).trim();
  }
  // Fallback: token dari body (multipart) atau query string
  if (!token && req.body && typeof req.body.token === 'string') {
    token = req.body.token;
  }
  if (!token && req.query && typeof req.query.token === 'string') {
    token = req.query.token;
  }
  if (!token) return null;
  const prefix = 'dev-token-';
  if (!token.startsWith(prefix)) return null;
  const idStr = token.substring(prefix.length);
  const id = parseInt(idStr, 10);
  if (!id) return null;
  return USERS.find(u => u.id === id) || null;
}

function requireAuth(req, res, next) {
  const u = getUserFromAuth(req);
  if (!u) return res.status(401).json({ error: 'Unauthorized' });
  req.user = u;
  next();
}

function requireAdmin(req, res, next) {
  const u = getUserFromAuth(req);
  if (!u) return res.status(401).json({ error: 'Unauthorized' });
  if (u.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  req.user = u;
  next();
}

// Login sederhana: terima email & password, kembalikan token per-user
app.post('/api/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email dan password wajib diisi' });
  }
  let user = USERS.find(u => u.email === email);
  if (!user) {
    user = { id: Date.now(), name: (email.split('@')[0] || 'New User'), email, role: 'user', status: 'active', createdAt: new Date().toISOString() };
    USERS.push(user);
  }
  const token = `dev-token-${user.id}`;
  res.json({ token, user });
});

// Register sederhana
app.post('/api/register', (req, res) => {
  const { name, email, password, code } = req.body || {};
  if (!name || !email || !password || !code) {
    return res.status(400).json({ error: 'Semua field wajib diisi' });
  }
  const exists = USERS.find(u => u.email === email);
  if (exists) return res.status(409).json({ error: 'Email sudah terdaftar' });
  let role = 'user';
  const codeStr = String(code).toUpperCase();
  if (codeStr === 'ADMIN') {
    role = 'admin';
  } else {
    const reg = CODES.find(c => c.code.toUpperCase() === codeStr);
    if (!reg || reg.status !== 'available') {
      return res.status(400).json({ error: 'Kode registrasi tidak valid atau sudah digunakan' });
    }
    reg.status = 'used';
    reg.usedBy = email;
  }
  const newUser = { id: Date.now(), name, email, role, status: 'active', createdAt: new Date().toISOString() };
  USERS.push(newUser);
  const token = `dev-token-${newUser.id}`;
  res.json({ token, user: newUser });
});

// Profil user: validasi token sederhana
app.get('/api/profile', requireAuth, (req, res) => {
  res.json(req.user);
});

// Update profil (misal update password)
app.post('/api/profile', requireAuth, (req, res) => {
  const { newPassword } = req.body || {};
  if (!newPassword) return res.status(400).json({ error: 'New password wajib' });
  // Demo: tidak menyimpan password sungguhan
  res.json({ ok: true });
});

// Daftar video (baca dari folder finals)
app.get('/api/videos', (req, res) => {
  try {
    const listFinals = fs.existsSync(FINALS_DIR) ? fs.readdirSync(FINALS_DIR) : [];
    const listRenders = fs.existsSync(RENDERS_DIR) ? fs.readdirSync(RENDERS_DIR) : [];

    const finalsItems = listFinals
      .filter(name => name.toLowerCase().endsWith('.mp4'))
      .map(name => {
        const p = path.join(FINALS_DIR, name);
        const st = fs.statSync(p);
        const title = name.replace(/\.mp4$/i, '');
        return {
          filename: name,
          title,
          url: `/finals/${name}`,
          size: st.size,
          modifiedAt: st.mtime.toISOString(),
          thumbnail: 'https://placehold.co/300x533?text=Video',
          source: 'finals'
        };
      });

    const rendersItems = listRenders
      .filter(name => name.toLowerCase().endsWith('.mp4'))
      .map(name => {
        const p = path.join(RENDERS_DIR, name);
        const st = fs.statSync(p);
        const title = name.replace(/\.mp4$/i, '');
        return {
          filename: name,
          title,
          url: `/renders/${name}`,
          size: st.size,
          modifiedAt: st.mtime.toISOString(),
          thumbnail: 'https://placehold.co/300x533?text=Video',
          source: 'renders'
        };
      });

    const items = finalsItems.concat(rendersItems)
      .sort((a,b) => new Date(b.modifiedAt) - new Date(a.modifiedAt));
    res.json(items);
  } catch (e) {
    res.status(500).json({ error: 'Gagal membaca daftar video', detail: String(e && e.message || e) });
  }
});

// Hapus video dari folder finals
app.delete('/api/videos/:file', requireAuth, (req, res) => {
  try {
    const fileParam = String(req.params.file || '');
    const base = path.basename(fileParam);
    const targetFinals = path.join(FINALS_DIR, base);
    const targetRenders = path.join(RENDERS_DIR, base);

    let deleted = false;
    if (fs.existsSync(targetFinals)) {
      fs.unlinkSync(targetFinals);
      deleted = true;
    } else if (fs.existsSync(targetRenders)) {
      fs.unlinkSync(targetRenders);
      deleted = true;
    }

    if (!deleted) {
      return res.status(404).json({ error: 'File tidak ditemukan' });
    }
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'Gagal menghapus file', detail: String(e && e.message || e) });
  }
});

// Helper: ambil path lokal file dari URL /uploads
function localPathFromUploadUrl(url) {
  try {
    if (!url) return null;
    let u;
    // Peningkatan: coba parse URL relatif dengan base 'http://localhost'
    try {
        u = new URL(url);
    } catch (e) {
        u = new URL(url, 'http://localhost');
    }
    
    let pathname = u.pathname;
    
    // Peningkatan: Gunakan decodeURIComponent pada pathname untuk menangani spasi/karakter khusus
    try {
        pathname = decodeURIComponent(pathname);
    } catch(e) {
        console.error('ERROR DECODING URL PATHNAME:', pathname, e);
    }
    
    if (pathname.startsWith('/uploads/')) {
      // Hilangkan awalan /uploads/ dan path.join dengan UPLOADS_DIR
      const rel = pathname.replace(/^\/uploads\//, '');
      const p = path.join(UPLOADS_DIR, rel);
      console.log(`[LPUU DEBUG] /uploads/ -> Rel: ${rel} -> Path: ${p} -> Exists: ${fs.existsSync(p)}`);
      return fs.existsSync(p) ? p : null;
      
    } else if (pathname.startsWith('/gallery/')) {
      // Hilangkan awalan /gallery/ dan path.join dengan UPLOADS_GALLERY_DIR
      const rel = pathname.replace(/^\/gallery\//, '');
      const p = path.join(UPLOADS_GALLERY_DIR, rel);
      console.log(`[LPUU DEBUG] /gallery/ -> Rel: ${rel} -> Path: ${p} -> Exists: ${fs.existsSync(p)}`);
      return fs.existsSync(p) ? p : null;
    }
    
    console.log(`[LPUU DEBUG] Tidak cocok -> Pathname: ${pathname}`);
    return null;
  } catch (e) {
    console.error('[LPUU ERROR]', e);
    return null;
  }
}


// Helper: ambil durasi media (detik) menggunakan ffprobe
function probeDurationSeconds(filePath) {
  try {
    if (!filePath || !fs.existsSync(filePath)) return null;
    const ffprobeBin = fs.existsSync(path.join(__dirname, '..', 'ffprobe.exe'))
      ? path.join(__dirname, '..', 'ffprobe.exe')
      : 'ffprobe';
    const res = spawnSync(ffprobeBin, [
      '-v','error',
      '-show_entries','format=duration',
      '-of','default=noprint_wrappers=1:nokey=1',
      filePath
    ], { encoding: 'utf8', windowsHide: true });
    const out = String(res.stdout || '').trim();
    const d = parseFloat(out);
    return isFinite(d) ? d : null;
  } catch(e) {
    return null;
  }
}

function hasAudioStream(filePath) {
  try {
    if (!filePath || !fs.existsSync(filePath)) return false;
    const ffprobeBin = fs.existsSync(path.join(__dirname, '..', 'ffprobe.exe'))
      ? path.join(__dirname, '..', 'ffprobe.exe')
      : 'ffprobe';
    const res = spawnSync(ffprobeBin, [
      '-v','error',
      '-select_streams','a',
      '-show_entries','stream=index',
      '-of','csv=p=0',
      filePath
    ], { encoding: 'utf8', windowsHide: true });
    const out = String(res.stdout || '').trim();
    return !!out;
  } catch(e) {
    return false;
  }
}

// Buat video baru dan jalankan FFmpeg render dengan komposisi sesuai preview
app.post('/api/videos', requireAuth, (req, res) => {
  const { title, assets, options } = req.body || {};
  if (!title || !String(title).trim()) {
    return res.status(400).json({ error: 'Title wajib diisi' });
  }
  const id = Date.now();
  const safeTitle = String(title).slice(0, 60);

  // Validasi minimal: base video wajib
  const baseUrl = assets && assets.baseVideoUrl;
  
  // --- DEBUGGING: URL Masuk ---
  console.log(`[API/VIDEOS DEBUG] Received baseVideoUrl: ${baseUrl}`);
  // --- END DEBUGGING ---
  
  const basePath = localPathFromUploadUrl(baseUrl);
  
  // --- DEBUGGING: Path Resolved ---
  console.log(`[API/VIDEOS DEBUG] Resolved basePath: ${basePath}`);
  // --- END DEBUGGING ---
  
  if (!basePath) {
    return res.status(400).json({ error: 'Base video tidak ditemukan di server' });
  }
  const layout = (options && options.layout) || { layers: [] };
  const durationSec = (options && options.durationSeconds) ? parseInt(options.durationSeconds, 10) : null;
  const blur = options && options.blur && options.blur.enabled ? parseInt(options.blur.intensity || 0, 10) : 0;
  const musicUrl = assets && assets.bgMusicUrl;
  const musicPath = localPathFromUploadUrl(musicUrl);
  const musicVol = options && options.volumes && typeof options.volumes.music === 'number' ? Math.max(0, Math.min(2, options.volumes.music)) : 1;
  const overlayVol = options && options.volumes && typeof options.volumes.overlayVideo === 'number' ? Math.max(0, Math.min(2, options.volumes.overlayVideo)) : 1;

  // Output
  const outName = id + '-' + safeTitle.replace(/[^a-zA-Z0-9._-]/g, '_') + '.mp4';
  // Simpan ke folder finals baru
  const outPath = path.join(FINALS_DIR, outName);
  const outUrl = `http://localhost:${port}/finals/${outName}`;

  // Tentukan binary ffmpeg (gunakan ffmpeg.exe di root bila ada)
  const ffmpegBin = fs.existsSync(path.join(__dirname, '..', 'ffmpeg.exe'))
    ? path.join(__dirname, '..', 'ffmpeg.exe')
    : 'ffmpeg';

  // Siapkan daftar input: base (diulang jika perlu), overlay gambar/video, musik
  // Hitung pengulangan base agar durasi output mencapai durationSec
  const baseDurSec = probeDurationSeconds(basePath) || null;
  let baseRepeat = 1;
  if (durationSec && baseDurSec && durationSec > baseDurSec) {
    baseRepeat = Math.max(1, Math.ceil(durationSec / baseDurSec));
  }
  const inputs = [];
  for (let i = 0; i < baseRepeat; i++) {
    inputs.push({ path: basePath, kind: 'base' });
  }
  const sequenceItems = [];
  (layout.layers || []).forEach((ly) => {
    // Hanya tambahkan layer yang PATH-nya berhasil di-resolve (kecuali text/rect)
    let p = null;
    if (ly.type === 'image' || ly.type === 'sticker' || ly.type === 'video') {
        p = localPathFromUploadUrl(ly.src);
    }

    if (ly.type === 'image' || ly.type === 'sticker') {
      if (p) { const idx = inputs.length; inputs.push({ path: p, kind: 'image' }); sequenceItems.push({ type: 'image', path: p, x: ly.x, y: ly.y, w: ly.w, h: ly.h, idx }); }
    } else if (ly.type === 'video') {
      if (p) { const idx = inputs.length; inputs.push({ path: p, kind: 'video' }); sequenceItems.push({ type: 'video', path: p, x: ly.x, y: ly.y, w: ly.w, h: ly.h, idx }); }
    } else if (ly.type === 'rect') {
      sequenceItems.push({ type: 'rect', x: ly.x, y: ly.y, w: ly.w, h: ly.h, color: ly.color });
    } else if (ly.type === 'text') {
      // Text tidak butuh path, cukup data
      sequenceItems.push({ type: 'text', text: ly.text, font: ly.font, size: ly.size, color: ly.color, align: ly.align, x: ly.x, y: ly.y, w: ly.w, h: ly.h, bgType: ly.bgType, bgColor: ly.bgColor });
    }
  });
  let musicInputIndex = null;
  if (musicPath) { musicInputIndex = inputs.length; inputs.push({ path: musicPath, kind: 'audio' }); }

  // Build filter_complex untuk video: base (diulang & concat), overlay beruntun, lalu drawtext
  const scalePad = 'scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1';
  const sigmaVal = blur > 0 ? Math.max(0.3, parseFloat(blur) || 0) : 0;
  
  // --- PERBAIKAN SINTAKS BLUR ---
  // Hilangkan koma dari blurFilter, tambahkan koma secara kondisional di for loop
  const blurFilter = sigmaVal > 0 ? `gblur=sigma=${sigmaVal.toFixed(2)}` : ''; 
  let filterVideo = '';
  for (let i = 0; i < baseRepeat; i++) {
    const currentBlur = blurFilter ? `,${blurFilter}` : ''; 
    filterVideo += `[${i}:v]${scalePad}${currentBlur}[bv${i}];`;
  }
  // --- END PERBAIKAN BLUR ---
  
  if (baseRepeat > 1) {
    filterVideo += `${Array.from({length: baseRepeat}, (_,i)=>`[bv${i}]`).join('')}concat=n=${baseRepeat}:v=1:a=0[v0];`;
  } else {
    // [bv0] akan menjadi input ke filter berikutnya (overlay/drawtext)
    filterVideo += `[bv0]fifo[v0];`;
  }

  let vLabel = 'v0';
  // Terapkan semua layer sesuai urutan (image/video/text)
  let seqCounter = 0;
  sequenceItems.forEach((it) => {
    // Helper untuk mengubah warna rgba/hex menjadi format yang dimengerti FFmpeg
    function rgbaToHexOpacity(rgba) {
      try {
        const m = String(rgba).match(/rgba?\(([^)]+)\)/i);
        if (!m) return { hex: '000000', a: 0 };
        const parts = m[1].split(',').map(s=>s.trim());
        const r = parseInt(parts[0],10)||0; const g = parseInt(parts[1],10)||0; const b = parseInt(parts[2],10)||0;
        const a = parts[3] !== undefined ? parseFloat(parts[3]) : 1;
        const hex = ((1<<24) + (r<<16) + (g<<8) + b).toString(16).slice(1);
        return { hex, a };
      } catch(e){ return { hex: '000000', a: 0 }; }
    }
    
    if (it.type === 'image' || it.type === 'video') {
      const lblScaled = `ol${seqCounter}`;
      // Pengecekan: Pastikan w dan h > 0 untuk menghindari kesalahan FFmpeg
      const w = Math.max(2, it.w || 2); 
      const h = Math.max(2, it.h || 2); 
      
      filterVideo += `[${it.idx}:v]scale=${w}:${h}:force_original_aspect_ratio=decrease[${lblScaled}];`;
      
      const eofAction = (it.type === 'image') ? 'repeat' : 'pass';
      filterVideo += `[${vLabel}][${lblScaled}]overlay=${Math.max(0, it.x)}:${Math.max(0, it.y)}:eof_action=${eofAction}[v${seqCounter+1}];`;
      vLabel = `v${seqCounter+1}`;
      seqCounter++;
    } else if (it.type === 'rect') {
      const { hex: rectHex, a: rectA0 } = rgbaToHexOpacity(it.color || 'rgba(255,255,255,0.85)');
      const rectA = (rectA0 !== undefined && rectA0 > 0) ? rectA0 : 0.85;
      const rectColor = `0x${rectHex}@${rectA}`;
      const rx = Math.max(0, it.x || 0);
      const ry = Math.max(0, it.y || 0);
      const rw = Math.max(1, it.w || 1);
      const rh = Math.max(1, it.h || 1);
      filterVideo += `[${vLabel}]drawbox=x=${rx}:y=${ry}:w=${rw}:h=${rh}:color=${rectColor}:t=fill[v${seqCounter+1}];`;
      vLabel = `v${seqCounter+1}`;
      seqCounter++;
    } else if (it.type === 'text') {
      // Logika drawtext yang kompleks
      function normalizeColorToHex(c) {
        try {
          const s = String(c || '').trim();
          if (!s) return '#ffffff';
          if (s.startsWith('#')) {
            if (s.length === 4) {
              const r = s[1]; const g = s[2]; const b = s[3];
              return `#${r}${r}${g}${g}${b}${b}`;
            }
            return s;
          }
          const m = s.match(/rgba?\(([^)]+)\)/i);
          if (m) {
            const parts = m[1].split(',').map(x=>x.trim());
            const r = Math.max(0, Math.min(255, parseInt(parts[0],10)||0));
            const g = Math.max(0, Math.min(255, parseInt(parts[1],10)||0));
            const b = Math.max(0, Math.min(255, parseInt(parts[2],10)||0));
            const hex = ((1<<24) + (r<<16) + (g<<8) + b).toString(16).slice(1);
            return `#${hex}`;
          }
          return '#ffffff';
        } catch(e) { return '#ffffff'; }
      }
      const fontcolorFF = normalizeColorToHex(it.color);
      const { hex: bgHex, a: bgA } = rgbaToHexOpacity(it.bgColor || 'rgba(0,0,0,0)');
      const boxPad = Math.max(0, it.boxPadding || 8);
      
      // Menggunakan background box jika type bukan none DAN opacity > 0.01
      const useBox = (it.bgType && it.bgType !== 'none' && (bgA || 0) > 0.01);
      const box = useBox ? `:box=1:boxcolor=0x${bgHex}@${bgA || 0.4}:boxborderw=${boxPad}` : '';
      
      const safeText = String(it.text || '')
        .replace(/:/g,'\\:')
        .replace(/'/g,"\\'" )
        .replace(/\\/g,'\\\\')
        .replace(/\n/g,'\\n'); // Escape untuk filter complex
      
      const align = String(it.align || 'left').toLowerCase();
      const bx = Math.max(0, it.x);
      const bw = Math.max(1, it.w);
      const xExpr = (align === 'center')
        ? `${bx}+(${bw}-tw)/2`
        : (align === 'right')
          ? `${bx}+${bw}-tw`
          : `${bx}`;
      
      // Penanganan Font (Pastikan path ke font di Linux sudah disesuaikan)
      // Logika ini hanya untuk referensi path font default di Linux.
      function getDefaultFontFile() {
        // Coba cari font umum di Linux
        const candidates = [
          '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
          '/usr/share/fonts/truetype/msttcorefonts/Arial.ttf',
          '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
          '/usr/share/fonts/truetype/ubuntu/Ubuntu-R.ttf'
        ];
        for (const p of candidates) { if (fs.existsSync(p)) return p; }
        return null;
      }
      function resolveFontFile(name) {
        // Karena ini demo, kita akan selalu mencoba default jika font custom tidak di-map
        return null;
      }
      const fontFile = resolveFontFile(it.font) || getDefaultFontFile();
      // Font argumen akan kosong jika fontFile null. Jika kosong, FFmpeg akan pakai default.
      const fontArg = fontFile ? `:fontfile=${String(fontFile).replace(/:/g,'\\:').replace(/\\/g,'\\\\')}` : '';

      const ls = Math.max(0, it.lineSpacing || 0);
      filterVideo += `[${vLabel}]drawtext=text='${safeText}':x=${xExpr}:y=${Math.max(0, it.y)}:fontcolor=${fontcolorFF}:fontsize=${Math.max(10, it.size || 24)}:line_spacing=${ls}:fix_bounds=1${box}${fontArg}[v${seqCounter+1}];`;
      vLabel = `v${seqCounter+1}`;
      seqCounter++;
    }
  });

  // Argumen dasar
  const args = ['-y'];
  inputs.forEach((inp) => {
    if (inp.kind === 'image') {
      args.push('-loop', '1');
    } else if ((inp.kind === 'video' || inp.kind === 'audio') && durationSec && durationSec > 0) {
      args.push('-stream_loop', '-1');
    }
    args.push('-i', inp.path);
  });
  if (durationSec && durationSec > 0) args.push('-t', String(durationSec));
  
  // Siapkan filter audio dan gabungkan menjadi satu filter_complex
  let aFilter = '';
  let audioOutLabel = null;
  const overlayAudioLabels = [];
  sequenceItems.forEach((it) => {
    if (it.type === 'video' && hasAudioStream(it.path)) {
      overlayAudioLabels.push(`${it.idx}:a`);
    }
  });
  const audioLabels = [];
  if (musicPath) {
    aFilter += `[${musicInputIndex}:a]volume=${musicVol}[amusic];`;
    audioLabels.push('amusic');
  }
  overlayAudioLabels.forEach((lab, i) => {
    const outLab = `aov${i}`;
    aFilter += `[${lab}]volume=${overlayVol}[${outLab}];`;
    audioLabels.push(outLab);
  });
  
  if (audioLabels.length === 1) {
    audioOutLabel = audioLabels[0];
  } else if (audioLabels.length > 1) {
    aFilter += `${audioLabels.map(l=>`[${l}]`).join('')}amix=inputs=${audioLabels.length}:duration=longest[aout];`;
    audioOutLabel = 'aout';
  }
  
  // Pastikan filterComplex tidak dimulai atau diakhiri dengan titik koma yang tidak perlu
  let filterComplex = filterVideo + (aFilter || '');
  filterComplex = filterComplex.replace(/;;/g, ';'); // Hapus titik koma ganda
  filterComplex = filterComplex.replace(/;$/, '');  // Hapus titik koma di akhir
  
  args.push('-filter_complex', filterComplex);

  // Mapping video output dari label terakhir
  args.push('-map', `[${vLabel}]`);
  if (audioOutLabel) {
    args.push('-map', `[${audioOutLabel}]`);
  }

  args.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p');
  if (audioOutLabel) {
    args.push('-c:a', 'aac', '-b:a', '192k');
  }
  args.push(outPath);
  
  // --- DEBUGGING: Tampilkan Argumen FFmpeg LENGKAP sebelum dijalankan ---
  console.log('----------------------------------------------------');
  console.log('[FFMPEG COMMAND]');
  console.log('Binary:', ffmpegBin);
  console.log('Arguments:', args.join(' '));
  console.log('Filter Complex:', filterComplex);
  console.log('Output Path:', outPath);
  console.log('----------------------------------------------------');
  // --- END DEBUGGING ---

  // Spawn proses FFmpeg
  const ff = spawn(ffmpegBin, args, { windowsHide: true });
  let stderr = '';
  ff.stderr.on('data', (d) => { stderr += String(d); });
  ff.on('error', (err) => {
    console.error('[FFMPEG ERROR START]', new Date().toISOString());
    console.error('Failed to start FFmpeg:', err.message);
    console.error('Arguments attempted:', args.join(' '));
    console.error('[FFMPEG ERROR END]');
    return res.status(500).json({ error: 'Gagal memulai FFmpeg. Pastikan FFmpeg terpasang di PATH atau ffmpeg.exe tersedia di root.', detail: String(err && err.message || err) });
  });
  ff.on('close', (code) => {
    LAST_FFMPEG_LOG = stderr;
    LAST_FFMPEG_ARGS = args.slice();
    LAST_FFMPEG_CODE = code;
    
    if (code !== 0 || !fs.existsSync(outPath)) {
      console.error('[FFMPEG RENDER FAILED]', new Date().toISOString());
      console.error('Exit Code:', code);
      console.error('Output Exists:', fs.existsSync(outPath));
      console.error('Filter Complex Used:', filterComplex); // Log filter complex
      console.error('Full FFmpeg Arguments:', args.join(' ')); // Log argumen lengkap
      console.error('FFmpeg Log (Stderr):', stderr.slice(-4000)); // Log 4000 karakter terakhir
      console.error('[FFMPEG RENDER FAILED END]');
      return res.status(500).json({ error: 'Render FFmpeg gagal', code, log: stderr.slice(-2000), args: args });
    }
    
    // Sukses
    const safe = encodeURIComponent(String(title).slice(0, 40));
    const thumbnail = `https://placehold.co/300x533?text=${safe}`;
    const video = {
      id,
      title: String(title),
      thumbnail,
      assets: assets || {},
      options: options || {},
      outputUrl: outUrl,
      createdAt: new Date().toISOString(),
    };
    VIDEOS.unshift(video);
    res.json({ ok: true, video });
  });

});

app.get('/api/debug/ffmpeg-last-log', requireAuth, (req, res) => {
  res.json({ code: LAST_FFMPEG_CODE, args: LAST_FFMPEG_ARGS, log: (LAST_FFMPEG_LOG || '').slice(-4000) });
});

// Upload endpoint (generic): expects field name 'file' and optional 'kind'
app.post('/api/upload', requireAuth, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'File tidak ditemukan' });
  }
  const kind = String((req.body && req.body.kind) || 'file').toLowerCase();
  const baseKind = (kind === 'audio') ? 'audio' : ((kind === 'image' || kind === 'sticker') ? 'image' : ((kind === 'overlayvideo' || kind === 'video') ? 'video' : 'file'));
  const uploadedPath = path.join(req.file.destination || UPLOADS_DIR, req.file.filename);
  const mime = String(req.file.mimetype || '').toLowerCase();
  const okType = baseKind === 'image' ? mime.startsWith('image/') : (baseKind === 'video' ? mime.startsWith('video/') : (baseKind === 'audio' ? mime.startsWith('audio/') : true));
  if (!okType) {
    try { if (fs.existsSync(uploadedPath)) fs.unlinkSync(uploadedPath); } catch(e) {}
    return res.status(400).json({ error: 'File tidak sesuai kategori ' + baseKind });
  }
  // Limit maksimal 10 file per kategori
  const extsImage = ['.png','.jpg','.jpeg','.gif','.webp'];
  const extsVideo = ['.mp4','.mov','.webm','.mkv','.avi'];
  const extsAudio = ['.mp3','.wav','.m4a','.aac','.ogg'];
  function isKindOf(name, k){
    const ext = path.extname(name).toLowerCase();
    if (k === 'image') return extsImage.includes(ext);
    if (k === 'video') return extsVideo.includes(ext);
    if (k === 'audio') return extsAudio.includes(ext);
    return true;
  }
  try {
    const scopeRaw = String(((req.query && req.query.scope) || (req.body && req.body.scope) || '')).toLowerCase();
    let dirForCount = baseKind === 'image' ? UPLOADS_IMAGES_DIR : (baseKind === 'video' ? UPLOADS_VIDEOS_DIR : (baseKind === 'audio' ? UPLOADS_AUDIO_DIR : UPLOADS_DIR));
    if (scopeRaw === 'gallery' || String(req.originalUrl||'').indexOf('/api/gallery/upload') !== -1) {
      const sub = baseKind === 'image' ? 'images' : (baseKind === 'video' ? 'videos' : (baseKind === 'audio' ? 'audio' : 'files'));
      dirForCount = path.join(UPLOADS_GALLERY_DIR, sub);
      if (!fs.existsSync(dirForCount)) fs.mkdirSync(dirForCount, { recursive: true });
    }
    const list = fs.existsSync(dirForCount) ? fs.readdirSync(dirForCount) : [];
    const count = list.filter(n => isKindOf(n, baseKind)).length;
    const isGalleryScope = (scopeRaw === 'gallery' || String(req.originalUrl||'').indexOf('/api/gallery/upload') !== -1);
    if (isGalleryScope && baseKind !== 'file' && count >= 10) {
      const pToDel = path.join(dirForCount, req.file.filename);
      try { if (fs.existsSync(pToDel)) fs.unlinkSync(pToDel); } catch(e) {}
      return res.status(400).json({ error: 'Maksimal 10 file untuk kategori ' + baseKind });
    }
  } catch(e) {}

  const destDir = String(req.file && req.file.destination || '');
  let sub = '';
  if (destDir.startsWith(UPLOADS_DIR)) {
    sub = destDir.slice(UPLOADS_DIR.length).replace(/[\\]+/g,'/').replace(/^\//,'');
  }
  const segRoot = destDir.startsWith(UPLOADS_GALLERY_DIR) ? 'gallery' : 'uploads';
  const segSub = sub ? encodeURIComponent(sub) + '/' : '';
  const segName = encodeURIComponent(req.file.filename);
  const url = `/${segRoot}/${segSub}${segName}`;
  res.json({ ok: true, url, kind, filename: req.file.filename, size: req.file.size, mime: req.file.mimetype });
});

// Upload khusus Gallery
app.post('/api/gallery/upload', requireAuth, upload.single('file'), (req, res) => {
  req.query.scope = 'gallery';
  // Reuse handler di atas (Express route tetap sama)
  if (!req.file) {
    return res.status(400).json({ error: 'File tidak ditemukan' });
  }
  const kind = String((req.body && req.body.kind) || 'file').toLowerCase();
  const baseKind = (kind === 'audio') ? 'audio' : ((kind === 'image' || kind === 'sticker') ? 'image' : ((kind === 'overlayvideo' || kind === 'video') ? 'video' : 'file'));
  const uploadedPath = path.join(req.file.destination || UPLOADS_DIR, req.file.filename);
  const mime = String(req.file.mimetype || '').toLowerCase();
  const okType = baseKind === 'image' ? mime.startsWith('image/') : (baseKind === 'video' ? mime.startsWith('video/') : (baseKind === 'audio' ? mime.startsWith('audio/') : true));
  if (!okType) {
    try { if (fs.existsSync(uploadedPath)) fs.unlinkSync(uploadedPath); } catch(e) {}
    return res.status(400).json({ error: 'File tidak sesuai kategori ' + baseKind });
  }
  // Tentukan sub folder gallery yang benar berdasarkan kind/mime
  let sub = 'files';
  if (kind === 'sticker') sub = 'stickers';
  else if (baseKind === 'image' && mime.startsWith('image/')) sub = 'images';
  else if (baseKind === 'video' && mime.startsWith('video/')) sub = 'videos';
  else if (baseKind === 'audio' && mime.startsWith('audio/')) sub = 'audio';
  const targetDir = path.join(UPLOADS_GALLERY_DIR, sub);
  if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
  // Enforce limit 10 di folder gallery per kategori
  try {
    const list = fs.existsSync(targetDir) ? fs.readdirSync(targetDir) : [];
    const count = list.length;
    if (baseKind !== 'file' && count >= 10) {
      try { if (fs.existsSync(uploadedPath)) fs.unlinkSync(uploadedPath); } catch(e) {}
      return res.status(400).json({ error: 'Maksimal 10 file untuk kategori ' + baseKind });
    }
  } catch(e) {}
  // Pindahkan file ke folder gallery/<sub> bila belum di sana
  const currentDir = String(req.file.destination || UPLOADS_DIR);
  let finalPath = uploadedPath;
  if (!currentDir.startsWith(targetDir)) {
    finalPath = path.join(targetDir, req.file.filename);
    try { fs.renameSync(uploadedPath, finalPath); } catch(e) { /* jika gagal, tetap gunakan uploadedPath */ finalPath = uploadedPath; }
  }
  const url = `http://localhost:${port}/gallery/${sub}/${path.basename(finalPath)}`;
  res.json({ ok: true, url, kind, filename: path.basename(finalPath), size: req.file.size, mime: req.file.mimetype });
});

// Daftar uploads (untuk Gallery)
app.get('/api/uploads', requireAuth, (req, res) => {
  try {
    const type = String(req.query.type || 'all').toLowerCase();
    function listFrom(dir, kindLabel){
      if (!fs.existsSync(dir)) return [];
      return fs.readdirSync(dir).map((name) => {
        const p = path.join(dir, name);
        const st = fs.statSync(p);
        return {
          filename: name,
          url: `/gallery/${path.basename(dir)}/${name}`,
          size: st.size,
          modifiedAt: st.mtime.toISOString(),
          kind: kindLabel
        };
      });
    }
    let items = [];
    const UIMG = path.join(UPLOADS_GALLERY_DIR, 'images');
    const UVID = path.join(UPLOADS_GALLERY_DIR, 'videos');
    const UAUD = path.join(UPLOADS_GALLERY_DIR, 'audio');
    const USTK = path.join(UPLOADS_GALLERY_DIR, 'stickers');
    if (type === 'image') items = listFrom(UIMG, 'image');
    else if (type === 'video') items = listFrom(UVID, 'video');
    else if (type === 'audio') items = listFrom(UAUD, 'audio');
    else if (type === 'sticker') items = listFrom(USTK, 'sticker');
    else {
      items = []
        .concat(listFrom(UIMG, 'image'))
        .concat(listFrom(USTK, 'sticker'))
        .concat(listFrom(UVID, 'video'))
        .concat(listFrom(UAUD, 'audio'));
    }
    items.sort((a,b) => new Date(b.modifiedAt) - new Date(a.modifiedAt));
    res.json(items);
  } catch (e) {
    res.status(500).json({ error: 'Gagal membaca uploads', detail: String(e && e.message || e) });
  }
});

// Admin metrics
app.get('/api/admin/metrics', requireAdmin, (req, res) => {
  res.json({
    totalUsers: USERS.length,
    totalVideos: VIDEOS.length,
    activeToday: 312,
    errors: 7,
  });
});

// Admin users
app.get('/api/admin/users', requireAdmin, (req, res) => {
  res.json(USERS);
});

// Suspend user
app.post('/api/admin/users/:id/suspend', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const u = USERS.find(x => x.id === id);
  if (!u) return res.status(404).json({ error: 'User tidak ditemukan' });
  u.status = 'suspended';
  res.json({ ok: true });
});

// Unsuspend user
app.post('/api/admin/users/:id/unsuspend', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const u = USERS.find(x => x.id === id);
  if (!u) return res.status(404).json({ error: 'User tidak ditemukan' });
  u.status = 'active';
  res.json({ ok: true });
});

// Delete user
app.delete('/api/admin/users/:id', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const idx = USERS.findIndex(x => x.id === id);
  if (idx === -1) return res.status(404).json({ error: 'User tidak ditemukan' });
  USERS.splice(idx, 1);
  res.json({ ok: true });
});

// Admin settings
app.get('/api/admin/settings', requireAdmin, (req, res) => {
  res.json(SETTINGS);
});

app.post('/api/admin/settings', requireAdmin, (req, res) => {
  const s = req.body || {};
  SETTINGS = {
    enableRegistration: !!s.enableRegistration,
    enableUploads: !!s.enableUploads,
    announcementMessage: s.announcementMessage || '',
    showAnnouncement: !!s.showAnnouncement,
  };
  res.json({ ok: true, settings: SETTINGS });
});

// Codes API
app.get('/api/admin/codes', requireAdmin, (req, res) => {
  res.json(CODES);
});

app.post('/api/admin/codes/generate', requireAdmin, (req, res) => {
  const count = Math.max(1, Math.min(100, parseInt((req.body && req.body.count) || 10, 10)));
  const created = [];
  for (let i = 0; i < count; i++) {
    const code = generateCode();
    const item = { code, status: 'available', createdAt: new Date().toISOString() };
    CODES.push(item);
    created.push(item);
  }
  res.json({ ok: true, created });
});

app.delete('/api/admin/codes', requireAdmin, (req, res) => {
  const list = (req.body && req.body.codes) || [];
  if (!Array.isArray(list) || list.length === 0) {
    return res.status(400).json({ error: 'Masukkan daftar kode untuk dihapus' });
  }
  let deleted = 0;
  CODES = CODES.filter(c => {
    if (list.includes(c.code) && c.status === 'available') {
      deleted++;
      return false; // remove
    }
    return true;
  });
  res.json({ ok: true, deleted });
});

// ===== WEBHOOK MANAGEMENT ENDPOINTS =====

// In-memory storage for webhooks
let WEBHOOKS = [];

// Webhook Management Routes
app.get('/webhook.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'webhook.html'));
});

// Get all webhooks for authenticated user
app.get('/api/webhooks', requireAuth, (req, res) => {
  const userWebhooks = WEBHOOKS.filter(w => w.userId === req.user.id);
  res.json(userWebhooks);
});

// Create new webhook
app.post('/api/webhooks', requireAuth, (req, res) => {
  const { name, url, events, secret } = req.body;
  
  if (!name || !url || !events) {
    return res.status(400).json({ error: 'Nama, URL, dan events wajib diisi' });
  }
  
  // Validate URL format
  try {
    new URL(url);
  } catch {
    return res.status(400).json({ error: 'Format URL tidak valid' });
  }
  
  const webhook = {
    id: Date.now().toString(),
    userId: req.user.id,
    name: name.trim(),
    url: url.trim(),
    events: Array.isArray(events) ? events : [events],
    secret: secret ? secret.trim() : '',
    active: true,
    createdAt: new Date().toISOString(),
    lastTriggered: null,
    triggerCount: 0,
    lastResponse: null,
    lastError: null
  };
  
  WEBHOOKS.push(webhook);
  res.json(webhook);
});

// Update webhook
app.put('/api/webhooks/:id', requireAuth, (req, res) => {
  const webhookIndex = WEBHOOKS.findIndex(w => w.id === req.params.id && w.userId === req.user.id);
  
  if (webhookIndex === -1) {
    return res.status(404).json({ error: 'Webhook tidak ditemukan' });
  }
  
  const { name, url, events, secret, active } = req.body;
  
  if (url) {
    try {
      new URL(url);
    } catch {
      return res.status(400).json({ error: 'Format URL tidak valid' });
    }
  }
  
  // Update webhook data
  if (name !== undefined) WEBHOOKS[webhookIndex].name = name.trim();
  if (url !== undefined) WEBHOOKS[webhookIndex].url = url.trim();
  if (events !== undefined) WEBHOOKS[webhookIndex].events = Array.isArray(events) ? events : [events];
  if (secret !== undefined) WEBHOOKS[webhookIndex].secret = secret.trim();
  if (active !== undefined) WEBHOOKS[webhookIndex].active = active;
  
  res.json(WEBHOOKS[webhookIndex]);
});

// Delete webhook
app.delete('/api/webhooks/:id', requireAuth, (req, res) => {
  const webhookIndex = WEBHOOKS.findIndex(w => w.id === req.params.id && w.userId === req.user.id);
  
  if (webhookIndex === -1) {
    return res.status(404).json({ error: 'Webhook tidak ditemukan' });
  }
  
  WEBHOOKS.splice(webhookIndex, 1);
  res.json({ message: 'Webhook berhasil dihapus' });
});

// Test webhook
app.post('/api/webhooks/:id/test', requireAuth, (req, res) => {
  const webhook = WEBHOOKS.find(w => w.id === req.params.id && w.userId === req.user.id);
  
  if (!webhook) {
    return res.status(404).json({ error: 'Webhook tidak ditemukan' });
  }
  
  // Trigger test webhook
  triggerWebhook(webhook, {
    event: 'webhook.test',
    data: { 
      message: 'Test webhook dari VidGenius',
      timestamp: new Date().toISOString(),
      user: req.user.name
    },
    timestamp: new Date().toISOString()
  });
  
  res.json({ message: 'Test webhook berhasil dikirim' });
});

// Webhook trigger function
function triggerWebhook(webhook, payload) {
  if (!webhook.active) return;
  
  const crypto = require('crypto');
  const signature = webhook.secret ? 
    crypto.createHmac('sha256', webhook.secret)
      .update(JSON.stringify(payload))
      .digest('hex') : null;
  
  const data = {
    event: payload.event,
    data: payload.data,
    timestamp: payload.timestamp,
    webhookId: webhook.id,
    signature: signature
  };
  
  // Use Node.js https/http module to send webhook
  const url = new URL(webhook.url);
  const httpModule = url.protocol === 'https:' ? require('https') : require('http');
  
  const postData = JSON.stringify(data);
  const options = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
      'User-Agent': 'VidGenius-Webhook/1.0',
      ...(signature && { 'X-Webhook-Signature': signature })
    }
  };
  
  const req = httpModule.request(url, options, (res) => {
    let responseData = '';
    res.on('data', (chunk) => {
      responseData += chunk;
    });
    
    res.on('end', () => {
      // Update webhook statistics
      const webhookIndex = WEBHOOKS.findIndex(w => w.id === webhook.id);
      if (webhookIndex !== -1) {
        WEBHOOKS[webhookIndex].lastTriggered = new Date().toISOString();
        WEBHOOKS[webhookIndex].lastResponse = res.statusCode;
        WEBHOOKS[webhookIndex].triggerCount = (WEBHOOKS[webhookIndex].triggerCount || 0) + 1;
        WEBHOOKS[webhookIndex].lastError = null;
      }
    });
  });
  
  req.on('error', (error) => {
    // Update webhook error statistics
    const webhookIndex = WEBHOOKS.findIndex(w => w.id === webhook.id);
    if (webhookIndex !== -1) {
      WEBHOOKS[webhookIndex].lastTriggered = new Date().toISOString();
      WEBHOOKS[webhookIndex].lastError = error.message;
      WEBHOOKS[webhookIndex].lastResponse = 'error';
    }
  });
  
  req.write(postData);
  req.end();
}

// Helper function to trigger webhooks for specific events
function broadcastWebhookEvent(userId, event, data) {
  const userWebhooks = WEBHOOKS.filter(w => w.userId === userId && w.active);
  userWebhooks.forEach(webhook => {
    if (webhook.events.includes(event) || webhook.events.includes('*')) {
      triggerWebhook(webhook, {
        event: event,
        data: data,
        timestamp: new Date().toISOString()
      });
    }
  });
}

// Endpoint untuk kirim data ke n8n
app.post('/api/send-to-n8n', requireAuth, (req, res) => {
  try {
    const { videoUrl, imageUrl, text, targetUrl, secret } = req.body;
    
    if (!videoUrl) {
      return res.status(400).json({ 
        error: 'Video wajib dipilih' 
      });
    }

    const payload = {
      video: videoUrl,
      timestamp: new Date().toISOString(),
      userId: req.user.id
    };
    if (imageUrl) payload.image = imageUrl;
    if (text) payload.text = text;
    let urlStr = String(targetUrl || '').trim();
    if (!urlStr) {
      urlStr = 'https://n8naceh.space/webhook-test/93534f1d-188c-4584-8c08-99440adcd524';
    }
    let target;
    try {
      target = new URL(urlStr);
    } catch (e) {
      return res.status(400).json({ error: 'URL webhook tidak valid' });
    }
    const crypto = require('crypto');
    const sig = secret ? crypto.createHmac('sha256', String(secret)).update(JSON.stringify(payload)).digest('hex') : null;
    const postData = JSON.stringify(payload);
    const sendOnce = (urlObj) => new Promise((resolve, reject) => {
      const mod = urlObj.protocol === 'https:' ? require('https') : require('http');
      const options = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData),
          'User-Agent': 'VidGenius-N8N-Connector/1.0',
          ...(sig ? { 'X-Webhook-Signature': sig } : {})
        }
      };
      const req2 = mod.request(urlObj, options, (resp) => {
        let data = '';
        resp.on('data', (chunk) => { data += chunk; });
        resp.on('end', () => { resolve({ status: resp.statusCode, body: data }); });
      });
      req2.on('error', (error) => { reject(error); });
      req2.write(postData);
      req2.end();
    });
    sendOnce(target).then((result) => {
      if (result.status === 404 && urlStr.includes('/webhook-test/')) {
        try {
          const alt = new URL(urlStr.replace('/webhook-test/', '/webhook/'));
          return sendOnce(alt).then((altRes) => ({ ...altRes, fallback: true }));
        } catch(e) { return result; }
      }
      return result;
    }).then((finalRes) => {
      if (finalRes.status >= 200 && finalRes.status < 300) {
        try {
          const fs = require('fs');
          const path = require('path');
          const dataDir = path.join(__dirname, 'data');
          if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
          const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
          const filename = `n8n-data-${timestamp}.json`;
          fs.writeFileSync(path.join(dataDir, filename), JSON.stringify(payload, null, 2));
          res.json({ success: true, status: finalRes.status, savedTo: filename, fallback: !!finalRes.fallback });
        } catch(e) {
          res.json({ success: true, status: finalRes.status, fallback: !!finalRes.fallback });
        }
      } else {
        res.status(finalRes.status || 502).json({ error: 'Webhook tidak menerima data', status: finalRes.status, body: finalRes.body, fallbackTried: !!finalRes.fallback });
      }
    }).catch((err) => {
      res.status(502).json({ error: 'Gagal mengirim ke webhook', details: String(err && err.message || err) });
    });

    // Backup tambahan dihapus untuk mencegah pengiriman response ganda
  } catch (error) {
    res.status(500).json({ 
      error: 'Gagal memproses data',
      details: String(error && error.message || error) 
    });
  }
});

// Static file serving (moved after API routes to prevent interference)
app.use('/uploads', express.static(UPLOADS_DIR));
app.use('/gallery', express.static(UPLOADS_GALLERY_DIR));
app.use('/renders', express.static(RENDERS_DIR));
app.use('/finals', express.static(FINALS_DIR));

// Serve frontend statically (entire folder) dan set SPA entry ke public/index.html
if (fs.existsSync(FRONTEND_DIR)) {
  app.use('/', express.static(FRONTEND_DIR));
  
  // Root -> SPA index
  app.get('/', (req, res) => {
    const entry = path.join(PUBLIC_DIR, 'index.html');
    if (fs.existsSync(entry)) return res.sendFile(entry);
    res.status(404).send('index.html tidak ditemukan');
  });
  
  // Backward-compat: rute HTML lama diarahkan ke SPA
  app.get(['/create-video.html','/gallery.html','/dashboard.html','/profile.html','/login.html','/admin-dashboard.html','/admin-users.html','/admin-settings.html','/admin-codes.html'], (req, res) => {
    const entry = path.join(PUBLIC_DIR, 'index.html');
    if (fs.existsSync(entry)) return res.sendFile(entry);
    res.status(404).send('index.html tidak ditemukan');
  });
  
  // Catch-all untuk SPA (harus setelah semua API routes)
  app.get(/.*/, (req, res) => {
    // Jika request mengandung titik (file extension) dan bukan index.html, return 404
    if (req.path.includes('.') && !req.path.includes('index.html')) {
      return res.status(404).send('File not found');
    }
    // Untuk semua route lainnya, kirim index.html
    res.sendFile(path.join(FRONTEND_DIR, 'index.html'));
  });
}

// In-memory registration codes
let CODES = [
  { code: 'VG-ABC123', status: 'available', createdAt: new Date().toISOString() },
  { code: 'VG-XYZ789', status: 'available', createdAt: new Date().toISOString() },
];

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `VG-${s}`;
}

// Hapus file Gallery
app.delete('/api/gallery/:type/:name', requireAuth, (req, res) => {
  try {
    const typeRaw = String(req.params.type || '').toLowerCase();
    const type = (function(t){
      const map = { image: 'images', video: 'videos', sticker: 'stickers', audio: 'audio' };
      return map[t] || t;
    })(typeRaw);
    const rawName = String(req.params.name || '');
    const name = path.basename(rawName);
    const allowed = ['images','videos','audio','stickers'];
    
    console.log('DELETE /api/gallery/:type/:name debug:');
    console.log('  type param:', type);
    console.log('  name param:', name);
    console.log('  UPLOADS_GALLERY_DIR:', UPLOADS_GALLERY_DIR);
    console.log('  __dirname:', __dirname);
    
    if (!allowed.includes(type)) return res.status(400).json({ error: 'Kategori tidak valid' });
    const dir = path.join(UPLOADS_GALLERY_DIR, type);
    const p = path.join(dir, name);
    console.log('  constructed dir:', dir);
    console.log('  constructed path:', p);
    console.log('  resolved path:', path.resolve(p));
    console.log('  file exists:', fs.existsSync(p));
    
    if (!fs.existsSync(p)) {
      console.log('  ERROR: File not found at path:', p);
      return res.status(404).json({ error: 'File tidak ditemukan' });
    }
    
    fs.unlinkSync(p);
    console.log('  SUCCESS: File deleted');
    return res.json({ ok: true });
  } catch (e) {
    console.log('  ERROR:', e);
    return res.status(500).json({ error: 'Gagal menghapus file', detail: String(e && e.message || e) });
  }
});

app.listen(port, () => {
  console.log(`Backend server is listening at http://localhost:${port}`);
});

// Add error handling to prevent server crashes
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  console.error('Stack:', error.stack);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Keep the process alive
process.stdin.resume();