
window.App = window.App || {};
window.App.upload = window.App.upload || {};

window.App.upload.uploadFile = function($input, kind, $info, multiple, onDone) {
  var files = Array.prototype.slice.call(($input[0] && $input[0].files) ? $input[0].files : []);
  if (!files.length) return;

  var formData = new FormData();
  var token = null;
  try { token = localStorage.getItem('vg_token'); } catch (e) {}
  
  formData.append('kind', kind);
  if (token) formData.append('token', token);
  files.forEach(function(f) { formData.append('file', f); });

  if(window.showToast) window.showToast('Mengunggah...');

  $.ajax({
    url: '/api/upload',
    method: 'POST',
    data: formData,
    processData: false,
    contentType: false,
    headers: (token ? { 'Authorization': 'Bearer ' + token } : {})
  }).done(function(resp) {
    var urls = (resp && resp.urls) || (resp && resp.url ? [resp.url] : []);
    urls.forEach(function(u) {
      if (onDone) onDone(u);
      // Auto-register based on kind
      if (window.addAssetFromUrl && kind === 'video') window.addAssetFromUrl('video', u);
      else if (window.addAssetFromUrl && kind === 'overlayVideo') window.addAssetFromUrl('overlayVideo', u);
      else if (window.addAssetFromUrl && kind === 'image') window.addAssetFromUrl('image', u);
      else if (window.addAssetFromUrl && kind === 'sticker') window.addAssetFromUrl('sticker', u);
      else if (window.addAssetFromUrl && kind === 'audio') window.addAssetFromUrl('audio', u);
    });
  }).fail(function(xhr) {
    var msg = (xhr && xhr.responseJSON && xhr.responseJSON.error) ? xhr.responseJSON.error : 'Upload gagal';
    if (window.showToast) window.showToast(msg);
  });
};

window.App.upload.uploadBlob = function(blob, filename, kind) {
  var fd = new FormData();
  var token = null;
  try { token = localStorage.getItem('vg_token'); } catch (e) {}
  fd.append('kind', kind || 'image');
  if (token) fd.append('token', token);
  fd.append('file', blob, filename || 'file.bin');

  return new Promise(function(resolve, reject) {
    $.ajax({
      url: '/api/upload',
      method: 'POST',
      data: fd,
      processData: false,
      contentType: false,
      headers: (token ? { 'Authorization': 'Bearer ' + token } : {})
    }).done(function(r) {
      resolve(r && r.url ? r.url : null);
    }).fail(function(xhr) {
      reject(xhr);
    });
  });
};

window.App.upload.bindAndUpload = function($input, kind, multiple, removeAfter) {
  $input.off('change.__upl').on('change.__upl', function() {
    if (window.App && window.App.ui && window.App.ui.drawer && window.App.ui.drawer.closeMobile) {
      window.App.ui.drawer.closeMobile();
    }
    window.App.upload.uploadFile($input, kind, null, !!multiple, null);
    if (removeAfter) setTimeout(function() { $input.remove(); }, 500);
  });
};

window.App.upload.triggerLocalUpload = function(kind, multiple) {
  var accept = (kind === 'video' || kind === 'overlayVideo') ? 'video/*' : (kind === 'audio' ? 'audio/*' : 'image/*');
  $('#__visibleUploadInput').remove(); 
  var $temp = $('<input type="file" id="__visibleUploadInput" ' + (multiple ? 'multiple' : '') + ' accept="' + accept + '">');
  $temp.css({ position: 'fixed', top: '-1000px', left: '-1000px', opacity: 0 });
  $('body').append($temp);
  window.App.upload.bindAndUpload($temp, kind, multiple, true);
  setTimeout(function(){ $temp.trigger('click'); }, 50);
};

// Global Aliases
window.triggerLocalUpload = window.App.upload.triggerLocalUpload;
window.uploadFile = window.App.upload.uploadFile;
window.uploadBlob = window.App.upload.uploadBlob;
window.bindAndUpload = window.App.upload.bindAndUpload;
