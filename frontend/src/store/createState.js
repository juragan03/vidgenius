// Inisialisasi State Global
window.createState = window.createState || {
  baseVideoUrl: '',
  overlayVideos: [],
  overlayImages: [],
  stickers: [],
  bgMusicUrl: '',
  names: {
    overlayVideos: {},
    overlayImages: {},
    stickers: {},
    baseVideo: '',
    bgMusic: ''
  },
  timing: {
    base: { start: 0, duration: 10 },
    audio: { start: 0, duration: 10 },
    overlayVideos: {},
    overlayImages: {},
    stickers: {}
  }
};

// Mendapatkan durasi proyek dari Dropdown HTML
window.getProjectDuration = function() {
  var sel = $('#finalDurationSelect'); // Pastikan ID ini ada di CreateVideo.js (Sudah ada di kode baru kita)
  var v = parseFloat((sel.val() || '10'));
  return (isFinite(v) && v > 0) ? v : 10;
};

// Memastikan setiap aset memiliki data timing default
window.ensureTiming = function(type, url) {
  var d = window.getProjectDuration();
  var t = window.createState.timing;

  if (type === 'base') {
    t.base = t.base || { start: 0, duration: d };
  } else if (type === 'audio') {
    t.audio = t.audio || { start: 0, duration: d };
  } else if (type === 'overlayVideo') {
    t.overlayVideos[url] = t.overlayVideos[url] || { start: 0, duration: Math.min(d, 5) };
  } else if (type === 'image') {
    t.overlayImages[url] = t.overlayImages[url] || { start: 0, duration: Math.min(d, 4) };
  } else if (type === 'sticker') {
    t.stickers[url] = t.stickers[url] || { start: 0, duration: Math.min(d, 4) };
  }
};