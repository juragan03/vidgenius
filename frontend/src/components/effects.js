window.App = window.App || {};
window.App.ui = window.App.ui || {};
window.App.ui.effects = {
  blurCheckEl: function(){ var $c = $('#blurCheck'); return $c.length ? $c : $('#dwBlurCheck'); },
  blurRangeEl: function(){ var $r = $('#blurRange'); return $r.length ? $r : $('#dwBlurRange'); },
  applyBlur: function(){ var $c = window.App.ui.effects.blurCheckEl(); var $r = window.App.ui.effects.blurRangeEl(); var val = parseInt(($r.val() || '0'), 10) || 0; var filter = ($c.is(':checked') ? 'blur(' + val + 'px)' : 'none'); $('.preview-base').css('filter', filter); $('.preview-wrapper .overlay-video').css('filter', 'none'); $('#blurValue, #dwBlurValue').text(val); },
  bind: function(){ $(document).off('change.__blur', '#blurCheck, #dwBlurCheck').on('change.__blur', '#blurCheck, #dwBlurCheck', window.App.ui.effects.applyBlur); $(document).off('input change.__blur', '#blurRange, #dwBlurRange').on('input change.__blur', '#blurRange, #dwBlurRange', window.App.ui.effects.applyBlur); window.App.ui.effects.applyBlur(); }
};

window.blurCheckEl = function(){ return window.App.ui.effects.blurCheckEl(); };
window.blurRangeEl = function(){ return window.App.ui.effects.blurRangeEl(); };
window.applyBlur = function(){ return window.App.ui.effects.applyBlur(); };
window.bindEffects = function(){ return window.App.ui.effects.bind(); };