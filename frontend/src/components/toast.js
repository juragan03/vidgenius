window.App = window.App || {};
window.App.ui = window.App.ui || {};
window.App.ui.toast = {
  show: function(msg){ var $w = $('#toastWrap'); if(!$w.length) return; var $t = $('<div class="toast"></div>').text(String(msg||'')); $w.append($t); setTimeout(function(){ $t.fadeOut(200, function(){ $(this).remove(); }); }, 2400); },
  confirm: function(msg, onOk){ var $w = $('#toastWrap'); if(!$w.length) return; if ($w.find('.toast-confirm').length) return; var $t = $('<div class="toast toast-confirm"></div>'); var $p = $('<div class="toast-msg"></div>').text(String(msg||'')); var $actions = $('<div class="toast-actions"></div>'); var $ok = $('<button class="btn btn-primary btn-sm">OK</button>'); var $cancel = $('<button class="btn btn-default btn-sm">Batal</button>'); $actions.append($ok).append($cancel); $t.append($p).append($actions); $w.append($t); $ok.on('click', function(){ if ($t.data('busy')) return; $t.data('busy', true); try{ if(onOk) onOk(); }catch(e){} $t.fadeOut(150, function(){ $(this).remove(); }); }); $cancel.on('click', function(){ $t.fadeOut(150, function(){ $(this).remove(); }); }); }
};

window.showToast = function(){ return window.App.ui.toast.show.apply(window.App.ui.toast, arguments); };
window.showToastConfirm = function(){ return window.App.ui.toast.confirm.apply(window.App.ui.toast, arguments); };