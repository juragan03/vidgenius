
window.App = window.App || {};
window.App.ui = window.App.ui || {};
window.App.ui.drawer = {
  
  // Helper untuk menutup drawer di mobile
  closeMobile: function() {
    if ($(window).width() <= 768) {
      $('#drawerPanel').slideUp(200);
      $('.tool-item').removeClass('active');
    }
  },

  open: function(type){ 
    var $d = $('#editDrawer'); 
    var $c = $d.find('.drawer-content'); 
    var $t = $('#drawerTitle'); 
    window.currentDrawerType = type; 
    var html = ''; 
    
    // --- BASE VIDEO ---
    if (type === 'base') { 
      $t.text('Base Video'); 
      html = ''+
        '<div class="form-group"><label>Sumber Video</label>'+
        '<button id="dwBaseUploadBtn" class="btn btn-default btn-block" style="margin-bottom:8px;">Unggah Video</button>'+
        '<button id="dwBaseGalleryBtn" class="btn btn-primary btn-block">Pilih dari Gallery</button></div>'+
        '<hr style="margin:15px 0; border-color:#f0f0f0;">'+
        '<div class="form-group"><label>Efek Blur</label><div class="h-stack" style="align-items:center; gap:10px; background:#f9f9f9; padding:10px; border-radius:8px;"><label class="switch" style="margin:0;"><input id="dwBlurCheck" type="checkbox"><span class="slider"></span></label><span class="switch-label" style="font-size:13px; font-weight:500;">Aktifkan Blur</span></div><div class="h-stack" style="align-items:center; margin-top:10px;"><span class="text-muted small">Level</span><input id="dwBlurRange" type="range" min="0" max="12" step="1" value="0" style="flex:1; margin:0 10px;"><span id="dwBlurValue" class="text-muted" style="min-width:20px; text-align:right; font-weight:bold;">0</span></div></div>'+
        '<ul class="list-group dw-list" style="margin-top:15px;"></ul>'; 
      $c.html(html); 
      if (typeof window.bindEffects==='function') window.bindEffects(); 
      if (typeof renderDrawerList==='function') renderDrawerList('base'); 
      
      $('#dwBaseUploadBtn').off('click').on('click', function(){ 
        if (typeof triggerLocalUpload==='function') triggerLocalUpload('video', false); 
      }); 
      $('#dwBaseGalleryBtn').off('click').on('click', function(){ 
        if (typeof openGalleryPicker==='function') openGalleryPicker('video', false, 1, function(urls){ 
          if (urls && urls.length && typeof addAssetFromUrl==='function') addAssetFromUrl('video', urls[0]); 
          if (typeof renderDrawerList==='function') renderDrawerList('base'); 
          window.App.ui.drawer.closeMobile(); 
        }); 
      }); 
    } 
    
    // --- OVERLAY VIDEO ---
    else if (type === 'overlay') { 
      $t.text('Overlay Video'); 
      html = ''+
        '<div class="form-group"><label>Tambah Overlay</label>'+
        '<button id="dwOverlayUploadBtn" class="btn btn-default btn-block" style="margin-bottom:8px;">Unggah Overlay</button>'+
        '<button id="dwOverlayGalleryBtn" class="btn btn-primary btn-block">Pilih dari Gallery</button></div>'+
        '<div class="form-group" style="margin-top:15px;"><label>Volume Overlay</label><input type="range" id="dwOverlayVol" min="0" max="1" step="0.01" value="1"></div>'+
        '<ul class="list-group dw-list" style="margin-top:15px;"></ul>'; 
      $c.html(html); 
      if (typeof renderDrawerList==='function') renderDrawerList('overlay'); 
      $('#dwOverlayUploadBtn').off('click').on('click', function(){ 
        if (typeof triggerLocalUpload==='function') triggerLocalUpload('overlayVideo', false); 
      }); 
      $('#dwOverlayGalleryBtn').off('click').on('click', function(){ 
        if (typeof openGalleryPicker==='function') openGalleryPicker('video', false, 1, function(urls){ 
          if (urls && urls.length && typeof addAssetFromUrl==='function') addAssetFromUrl('overlayVideo', urls[0]); 
          if (typeof renderDrawerList==='function') renderDrawerList('overlay'); 
          window.App.ui.drawer.closeMobile();
        }); 
      }); 
    } 
    
    // --- IMAGES ---
    else if (type === 'images') { 
      $t.text('Images'); 
      html = ''+
        '<div class="form-group"><label>Tambah Gambar</label>'+
        '<button id="dwImagesUploadBtn" class="btn btn-default btn-block" style="margin-bottom:8px;">Unggah Gambar</button>'+
        '<button id="dwImagesGalleryBtn" class="btn btn-primary btn-block">Pilih dari Gallery</button></div>'+
        '<ul class="list-group dw-list" style="margin-top:15px;"></ul>'; 
      $c.html(html); 
      if (typeof renderDrawerList==='function') renderDrawerList('images'); 
      $('#dwImagesUploadBtn').off('click').on('click', function(){ 
        if (typeof triggerLocalUpload==='function') triggerLocalUpload('image', true); 
      }); 
      $('#dwImagesGalleryBtn').off('click').on('click', function(){ 
        if (typeof openGalleryPicker==='function') openGalleryPicker('image', false, 1, function(urls){ 
          if (urls && urls.length && typeof addAssetFromUrl==='function') addAssetFromUrl('image', urls[0]); 
          if (typeof renderDrawerList==='function') renderDrawerList('images'); 
          window.App.ui.drawer.closeMobile();
        }); 
      }); 
    } 
    
    // --- STICKERS ---
    else if (type === 'stickers') { 
      $t.text('Stickers'); 
      html = ''+
        '<div class="form-group"><label>Tambah Stiker</label>'+
        '<button id="dwStickersUploadBtn" class="btn btn-default btn-block" style="margin-bottom:8px;">Unggah Stiker</button>'+
        '<button id="dwStickersGalleryBtn" class="btn btn-primary btn-block">Pilih dari Gallery</button></div>'+
        '<ul class="list-group dw-list" style="margin-top:15px;"></ul>'; 
      $c.html(html); 
      if (typeof renderDrawerList==='function') renderDrawerList('stickers'); 
      $('#dwStickersUploadBtn').off('click').on('click', function(){ 
        if (typeof triggerLocalUpload==='function') triggerLocalUpload('sticker', true); 
      }); 
      $('#dwStickersGalleryBtn').off('click').on('click', function(){ 
        if (typeof openGalleryPicker==='function') openGalleryPicker('sticker', false, 1, function(urls){ 
          if (urls && urls.length && typeof addAssetFromUrl==='function') addAssetFromUrl('sticker', urls[0]); 
          if (typeof renderDrawerList==='function') renderDrawerList('stickers'); 
          window.App.ui.drawer.closeMobile();
        }); 
      }); 
    } 
    
    // --- MUSIC ---
    else if (type === 'music') { 
      $t.text('Musik'); 
      html = ''+
        '<div class="form-group"><label>Audio Latar</label>'+
        '<button id="dwMusicUploadBtn" class="btn btn-default btn-block" style="margin-bottom:8px;">Unggah Audio</button>'+
        '<button id="dwMusicGalleryBtn" class="btn btn-primary btn-block">Pilih dari Gallery</button></div>'+
        '<div class="form-group" style="margin-top:15px;"><label>Volume Musik</label><input type="range" id="dwMusicVol" min="0" max="1" step="0.01" value="1"></div>'+
        '<ul class="list-group dw-list" style="margin-top:15px;"></ul>'; 
      $c.html(html); 
      if (typeof renderDrawerList==='function') renderDrawerList('music'); 
      $('#dwMusicUploadBtn').off('click').on('click', function(){ 
        if (typeof triggerLocalUpload==='function') triggerLocalUpload('audio', false); 
      }); 
      $('#dwMusicGalleryBtn').off('click').on('click', function(){ 
        if (typeof openGalleryPicker==='function') openGalleryPicker('audio', false, 1, function(urls){ 
          if (urls && urls.length && typeof addAssetFromUrl==='function') addAssetFromUrl('audio', urls[0]); 
          if (typeof renderDrawerList==='function') renderDrawerList('music'); 
          window.App.ui.drawer.closeMobile();
        }); 
      }); 
    } 
    
    // --- LAYERS ---
    else if (type === 'layers') { 
      $t.text('Layers'); 
      html = ''+'<div class="form-group" style="margin-bottom:8px;"><div style="display:flex; gap:8px;"><button id="layersRefreshBtn" class="btn btn-default btn-sm">Refresh List</button></div></div>'+'<ul id="layersList" class="list-group" style="margin-top:6px;"></ul>'; 
      $c.html(html); 
      if (window.refreshLayersPanel) try { window.refreshLayersPanel(); } catch(e){} 
      if (window.App && window.App.ui && window.App.ui.layers && window.App.ui.layers.bind) { try { window.App.ui.layers.bind(); } catch(e){} } 
    } 
    
    // Render Text Drawer handled in CreateVideo.js
    
    $d.css('display','block'); 
    $d.show(); 
  },

  bind: function(){ 
    // Bind delete
    $(document).off('click.dw_del').on('click.dw_del', '#editDrawer .asset-del', function(){ 
      var $li = $(this).closest('.asset-item'); 
      var type = $li.attr('data-type'); 
      var url = $li.attr('data-url') || ''; 
      if (type === 'base') { 
        if (window.createState) window.createState.baseVideoUrl = ''; 
        try { var el = $('#previewVideo').get(0); if (el) { el.pause(); el.removeAttribute('src'); el.load(); } } catch(e){} 
        $('#previewVideo').hide(); $('#previewEmptyMessage').show(); 
      } else if (type === 'bgm') { 
        if (window.createState) window.createState.bgMusicUrl = ''; 
        var $p = $('#bgMusicPlayer'); if ($p.length) { try { $p.get(0).pause(); } catch(e){} $p.attr('src',''); } 
      } else if (type === 'overlayVideo' || type === 'image' || type === 'sticker') { 
        if (typeof removeOverlayByUrl==='function') removeOverlayByUrl(type, url); 
      } 
      if (typeof renderDrawerList==='function') renderDrawerList(window.currentDrawerType || type); 
    }); 
  },

  renderList: function(type){ 
    var cs = window.createState || {}; 
    var $list = $('#editDrawer .dw-list'); 
    if(!$list.length) return; 
    $list.empty(); 
    function item(tp,url,label){ var li='<li class="asset-item" data-type="'+tp+'" data-url="'+url+'"><span class="filename-ellipsis" style="flex:1;">'+(label||'')+'</span><a class="asset-del btn btn-link btn-xs text-danger" style="text-decoration:none;">Hapus</a></li>'; $list.append(li);} 
    if(type==='base'){ if(cs.baseVideoUrl){ item('base', cs.baseVideoUrl, 'Video Base'); } } 
    else if(type==='overlay'){ (cs.overlayVideos||[]).forEach(function(u, idx){ item('overlayVideo', u, 'Video Overlay '+(idx+1)); }); } 
    else if(type==='images'){ (cs.overlayImages||[]).forEach(function(u, idx){ item('image', u, 'Gambar '+(idx+1)); }); } 
    else if(type==='stickers'){ (cs.stickers||[]).forEach(function(u, idx){ item('sticker', u, 'Stiker '+(idx+1)); }); } 
    else if(type==='music'){ if(cs.bgMusicUrl){ item('bgm', cs.bgMusicUrl, 'Musik'); } } 
  }
};

window.openDrawer = function(){ return window.App.ui.drawer.open.apply(window.App.ui.drawer, arguments); };
window.renderDrawerList = function(){ return window.App.ui.drawer.renderList ? window.App.ui.drawer.renderList.apply(window.App.ui.drawer, arguments) : null; };
