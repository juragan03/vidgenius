window.App = window.App || {};
window.App.utils = window.App.utils || {};

window.App.utils.media = {
  
  // Mengambil nilai volume musik dari Slider di Drawer
  getMusicVolVal: function() {
    var $el = $('#dwMusicVol');
    
    // Jika slider tidak ditemukan (misal drawer belum dibuka), default ke 1 (100%)
    if (!$el.length) return 1;

    var v = parseFloat($el.val());
    // Validasi angka (0.0 sampai 1.0)
    return (isFinite(v) && v >= 0) ? v : 1;
  },

  // Mengambil nilai volume video overlay dari Slider di Drawer
  getOverlayVolVal: function() {
    var $el = $('#dwOverlayVol');
    
    if (!$el.length) return 1;

    var v = parseFloat($el.val());
    return (isFinite(v) && v >= 0) ? v : 1;
  }
};

// --- Global Aliases (Agar kompatibel dengan kode lama) ---
window.getMusicVolVal = function() { 
  return window.App.utils.media.getMusicVolVal(); 
};

window.getOverlayVolVal = function() { 
  return window.App.utils.media.getOverlayVolVal(); 
};