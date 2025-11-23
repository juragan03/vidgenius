
window.App = window.App || {};
window.App.ui = window.App.ui || {};
window.App.ui.layers = {
  toTopLeft: function($el){ var rectW = $('.preview-wrapper')[0].getBoundingClientRect(); var rectE = $el[0].getBoundingClientRect(); var top = rectE.top - rectW.top; var left = rectE.left - rectW.left; $el.css({ top: top + 'px', left: left + 'px', bottom: '', right: '' }); },
  assignLayerMeta: function($box){ if (!$box.attr('data-layer-id')) { $box.attr('data-layer-id', 'layer-'+(window.layerCounter = (window.layerCounter||1) + 1)); } if (!$box.css('z-index')) { $box.css('z-index', 10 + $('.preview-wrapper .resizable-box').length); } },
  boxLabel: function($box){ var $content = $box.find('video.overlay-video, img.overlay-image, .overlay-text').first(); if ($content.hasClass('overlay-video')) { return 'Video Overlay'; } if ($content.hasClass('overlay-text')) { return 'Text: ' + $content.text().substring(0, 10) + '...'; } if ($content.is('img.overlay-image')) { var role = $content.attr('data-role'); return (role === 'sticker' ? 'Stiker' : 'Gambar'); } return 'Layer'; },
  
  refreshLayersPanel: function(){ 
    var $list = $('#layersList'); 
    if (!$list.length) return; 
    $list.empty(); 
    
    var boxes = $('.preview-wrapper .resizable-box').get().sort(function(a,b){ 
      var za = parseInt($(a).css('z-index')||'10',10); var zb = parseInt($(b).css('z-index')||'10',10); 
      return zb - za; 
    }); 
    
    if (boxes.length === 0) { $list.html('<li class="text-muted small text-center" style="padding:10px;">Belum ada layer</li>'); return; }

    boxes.forEach(function(el){ 
      var $box = $(el); 
      window.App.ui.layers.assignLayerMeta($box); 
      var id = $box.attr('data-layer-id'); 
      var label = window.App.ui.layers.boxLabel($box); 
      var hidden = ($box.css('display') === 'none'); 
      var locked = !!$box.data('moveLocked'); 
      
      var li = $('<li class="layer-item" style="display:flex; align-items:center; gap:6px; margin-bottom:8px; padding:8px; background:#fff; border:1px solid #eee; border-radius:6px;"></li>'); 
      li.attr('data-layer-id', id); 
      li.append('<span style="flex:1; font-size:12px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">'+label+'</span>'); 
      
      // Icons
      var iconEye = hidden ? 'glyphicon-eye-close' : 'glyphicon-eye-open';
      var colorEye = hidden ? '#999' : '#2563eb';
      var iconLock = locked ? 'glyphicon-lock' : 'glyphicon-ban-circle';
      var colorLock = locked ? '#eab308' : '#ccc';
      
      var btnStyle = 'border:none; background:transparent; padding:4px 6px; border-radius:4px; color:#666;';
      li.append('<button class="btn btn-xs layer-show" style="'+btnStyle+' color:'+colorEye+'"><i class="glyphicon '+iconEye+'"></i></button>'); 
      li.append('<button class="btn btn-xs layer-lock" style="'+btnStyle+' color:'+colorLock+'"><i class="glyphicon '+iconLock+'"></i></button>'); 
      li.append('<div style="display:flex; flex-direction:column; gap:2px;"><button class="btn btn-xs layer-up" style="padding:0 4px; font-size:8px; line-height:1;"><i class="glyphicon glyphicon-chevron-up"></i></button><button class="btn btn-xs layer-down" style="padding:0 4px; font-size:8px; line-height:1;"><i class="glyphicon glyphicon-chevron-down"></i></button></div>');
      li.append('<button class="btn btn-xs layer-del" style="'+btnStyle+' color:#ef4444; margin-left:4px;"><i class="glyphicon glyphicon-trash"></i></button>'); 
      
      if ($box.hasClass('selected')) li.addClass('active').css({ background: '#f0f7ff', borderColor: '#2563eb' }); 
      $list.append(li); 
    }); 
  },
  
  highlight: function(id) {
    $('#layersList .layer-item').removeClass('active').css({ background: '', borderColor: '#eee' });
    $('#layersList .layer-item[data-layer-id="' + id + '"]').addClass('active').css({ background: '#e6f2ff', borderColor: '#2563eb' });
  },

  bind: function(){ 
    function reorderLayer(id, dir){ var boxes = $('.preview-wrapper .resizable-box').get().sort(function(a,b){ var za = parseInt($(a).css('z-index')||'10',10); var zb = parseInt($(b).css('z-index')||'10',10); return za - zb; }); var idx = boxes.findIndex(function(el){ return $(el).attr('data-layer-id') === id; }); if (idx === -1) return; if (dir === 'up' && idx < boxes.length - 1) { var t = boxes[idx]; boxes[idx] = boxes[idx+1]; boxes[idx+1] = t; } if (dir === 'down' && idx > 0) { var t2 = boxes[idx]; boxes[idx] = boxes[idx-1]; boxes[idx-1] = t2; } boxes.forEach(function(el, i){ $(el).css('z-index', 10 + i); }); window.refreshLayersPanel(); } 
    
    $(document).off('click.layers_show').on('click.layers_show', '#layersList .layer-show', function(){ var id = $(this).closest('li').attr('data-layer-id'); var $box = $('.preview-wrapper .resizable-box[data-layer-id="'+id+'"]'); var hidden = ($box.css('display') === 'none'); if (hidden) { $box.show(); } else { $box.hide(); } window.refreshLayersPanel(); }); 
    $(document).off('click.layers_lock').on('click.layers_lock', '#layersList .layer-lock', function(){ var id = $(this).closest('li').attr('data-layer-id'); var $box = $('.preview-wrapper .resizable-box[data-layer-id="'+id+'"]'); var locked = !!$box.data('moveLocked'); if (locked) { $box.removeData('moveLocked'); } else { $box.data('moveLocked', true); } window.refreshLayersPanel(); }); 
    $(document).off('click.layers_up').on('click.layers_up', '#layersList .layer-up', function(){ var id = $(this).closest('li').attr('data-layer-id'); reorderLayer(id, 'up'); }); 
    $(document).off('click.layers_down').on('click.layers_down', '#layersList .layer-down', function(){ var id = $(this).closest('li').attr('data-layer-id'); reorderLayer(id, 'down'); }); 
    $(document).off('click.layers_del').on('click.layers_del', '#layersList .layer-del', function(){ var id = $(this).closest('li').attr('data-layer-id'); var $box = $('.preview-wrapper .resizable-box[data-layer-id="'+id+'"]'); if (confirm('Hapus overlay ini?')) { if (window.removeBox) window.removeBox($box); window.refreshLayersPanel(); } }); 
  }
};

// Global Aliases
window.assignLayerMeta = window.App.ui.layers.assignLayerMeta;
window.boxLabel = window.App.ui.layers.boxLabel;
window.refreshLayersPanel = window.App.ui.layers.refreshLayersPanel;
window.toTopLeft = window.App.ui.layers.toTopLeft;
