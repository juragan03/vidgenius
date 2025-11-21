window.App = window.App || {};
window.App.utils = window.App.utils || {};
window.App.utils.media = {
  getMusicVolVal: function(){ var $d = $('#dwMusicVol'); var v = parseFloat(($d.val()||'1')); return (isFinite(v) ? v : 1); },
  getOverlayVolVal: function(){ var $d = $('#dwOverlayVol'); var v = parseFloat(($d.val()||'1')); return (isFinite(v) ? v : 1); }
};

window.getMusicVolVal = function(){ return window.App.utils.media.getMusicVolVal(); };
window.getOverlayVolVal = function(){ return window.App.utils.media.getOverlayVolVal(); };