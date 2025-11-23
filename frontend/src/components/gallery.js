window.App = window.App || {};
window.App.ui = window.App.ui || {};

window.App.ui.gallery = {
  state: { 
    perPage: 10, 
    images: [], 
    videos: [], 
    stickers: [], 
    pages: { images: 1, videos: 1, stickers: 1 } 
  },

  setItems: function(kind, items){ 
    if (!items) items = []; 
    if (kind==='image' || kind==='images') { this.state.images = items; kind = 'images'; } 
    else if (kind==='video' || kind==='videos') { this.state.videos = items; kind = 'videos'; } 
    else if (kind==='sticker' || kind==='stickers') { this.state.stickers = items; kind = 'stickers'; } 
    
    var p = this.state.pages[kind] || 1; 
    var max = Math.max(1, Math.ceil(items.length / this.state.perPage)); 
    if (p > max) { this.state.pages[kind] = max; } 
    
    this.renderKind(kind); 
    $(document).trigger('galleryLoaded', { kind: kind }); 
  },

  getCounts: function(kind){ 
    if (kind==='image') kind='images'; 
    if (kind==='video') kind='videos'; 
    if (kind==='sticker') kind='stickers'; 
    
    var total = (kind==='images')?this.state.images.length:(kind==='videos')?this.state.videos.length:this.state.stickers.length; 
    var page = this.state.pages[kind] || 1; 
    var per = this.state.perPage; 
    var maxPage = Math.max(1, Math.ceil(total / per)); 
    return { total: total, page: page, perPage: per, maxPage: maxPage }; 
  },

  getPage: function(kind){ 
    if (kind==='image') kind='images'; 
    if (kind==='video') kind='videos'; 
    if (kind==='sticker') kind='stickers'; 
    return this.state.pages[kind] || 1; 
  },

  setPage: function(kind, p){ 
    if (kind==='image') kind='images'; 
    if (kind==='video') kind='videos'; 
    if (kind==='sticker') kind='stickers'; 
    
    var info = this.getCounts(kind); 
    var np = Math.max(1, Math.min(parseInt(p||1,10)||1, info.maxPage)); 
    this.state.pages[kind] = np; 
    this.renderKind(kind); 
  },

  renderKind: function(kind){ 
    var info = this.getCounts(kind); 
    var start = (info.page - 1) * info.perPage; 
    var items = []; 
    var $container = null; 
    
    if (kind==='images') { 
      items = this.state.images.slice(start, start + info.perPage); 
      $container = $('#galleryImages'); 
      this.renderImages(items, $container, 'images'); 
    } else if (kind==='videos') { 
      items = this.state.videos.slice(start, start + info.perPage); 
      $container = $('#galleryVideos'); 
      this.renderVideos(items, $container); 
    } else if (kind==='stickers') { 
      items = this.state.stickers.slice(start, start + info.perPage); 
      $container = $('#galleryStickers'); 
      this.renderImages(items, $container, 'stickers'); 
    } 
  },

  // ========================================================
  // OPEN PICKER (MODAL) - DENGAN LAYOUT GRID MODERN
  // ========================================================
  openPicker: function(type, multi, maxCount, onPick){ 
    var hint = multi ? ('Pilih maksimal ' + maxCount + ' item') : 'Pilih satu item'; 
    $('#galleryPickHint').text(hint); 
    
    var $grid = $('#galleryPickGrid');
    $grid.empty(); 
    
    // Tambahkan gaya Grid langsung ke container picker agar rapi tanpa edit CSS
    $grid.css({
      'display': 'grid',
      'grid-template-columns': 'repeat(auto-fill, minmax(100px, 1fr))',
      'gap': '10px',
      'padding': '10px'
    });

    window.App.apiGallery.list(type).done(function(items){ 
      if (type === 'audio') { 
        // Layout Khusus Audio (List View)
        $grid.css('display', 'block'); // Reset grid untuk audio
        var $ul = $('<ul class="list-group" id="galleryPickList" style="margin:0;"></ul>'); 
        items.forEach(function(it, idx){ 
          var name = it.filename || ('Item ' + (idx+1)); 
          var short = (function(s){ var m=40; if (s.length<=m) return s; var i=s.lastIndexOf('.'); var ext=''; if(i>0){ext=s.slice(i); s=s.slice(0,i);} return s.slice(0,24)+'…'+s.slice(-12)+(ext||''); })(name); 
          
          var $li = $(`
            <li class="list-group-item pick-row" data-url="${it.url}" data-name="${name}" style="display:flex; align-items:center; gap:10px; padding:10px; cursor:pointer; border-bottom:1px solid #eee;">
              <span class="filename-ellipsis" style="flex:1; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-weight:500;">${short}</span>
              <audio src="${it.url}" preload="metadata" controls style="height:30px; width:200px;"></audio>
            </li>
          `);
          $ul.append($li); 
        }); 
        $grid.append($ul); 
        
        // Logic Klik Audio
        $('#galleryPickModal').modal('show'); 
        $('#galleryPickConfirmBtn').toggle(!!multi); 
        $('#galleryPickGrid .pick-row').off('click').on('click', function(e){ 
          if ($(e.target).is('audio')) return; // Jangan pilih jika klik player
          var $r = $(this); 
          if (multi) { 
            $r.toggleClass('active'); 
            $r.css('background', $r.hasClass('active') ? '#e6f2ff' : ''); 
          } else { 
            $('#galleryPickGrid .pick-row').removeClass('active').css('background',''); 
            $r.addClass('active').css('background','#e6f2ff'); 
            var u = $r.attr('data-url'); 
            if (u) { 
              try { $('#galleryPickModal').modal('hide'); } catch(e){} 
              if (onPick) onPick([u]); 
            } 
          } 
        }); 
        
        $('#galleryPickConfirmBtn').off('click').on('click', function(){ 
          var urls = []; 
          $('#galleryPickGrid .pick-row.active').each(function(){ 
            var u = $(this).attr('data-url'); 
            if (u) urls.push(u); 
          }); 
          if (maxCount && urls.length>maxCount) { urls = urls.slice(0, maxCount); } 
          if (!urls.length) { if (window.showToast) try { window.showToast('Tidak ada item yang dipilih'); } catch(e){} return; } 
          if (onPick) onPick(urls); 
          try { $('#galleryPickModal').modal('hide'); } catch(e){} 
        }); 
        
      } else { 
        // Layout Image/Video (Grid View Modern)
        items.forEach(function(it, idx){ 
          var name = it.filename || ('Item ' + (idx+1)); 
          var short = (function(s){ var m=20; if (s.length<=m) return s; var i=s.lastIndexOf('.'); var ext=''; if(i>0){ext=s.slice(i); s=s.slice(0,i);} return s.slice(0,10)+'…'+s.slice(-5)+(ext||''); })(name); 
          
          // HTML Card sederhana tanpa col-sm-3
          var cardHtml = `
            <div class="pick-card" data-url="${it.url}" data-name="${name}" style="cursor:pointer; border:1px solid #eee; border-radius:6px; overflow:hidden; background:#fff; position:relative;">
              <div style="aspect-ratio:1/1; background:#f9f9f9; display:flex; align-items:center; justify-content:center; overflow:hidden;">
                ${ (type === 'image' || type === 'sticker') 
                   ? `<img class="pick-thumb" src="${it.url}" style="width:100%; height:100%; object-fit:contain;">`
                   : `<video class="pick-thumb" src="${it.url}" preload="metadata" muted style="width:100%; height:100%; object-fit:cover;"></video>`
                }
              </div>
              <div class="pick-meta" style="font-size:11px; padding:4px; text-align:center; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:#666;">
                ${short}
              </div>
              <input type="checkbox" class="pick-select" style="position:absolute; top:5px; right:5px; transform:scale(1.2); display:${multi?'block':'none'};">
            </div>
          `;
          
          $grid.append(cardHtml); 
        }); 
        
        $('#galleryPickModal').modal('show'); 
        $('#galleryPickConfirmBtn').toggle(!!multi); 
        
        // Logic Klik Card
        $('#galleryPickGrid .pick-card').off('click').on('click', function(){ 
          var $c = $(this); 
          if (multi) { 
            var $chk = $c.find('.pick-select'); 
            $chk.prop('checked', !$chk.prop('checked')); 
            $c.css('border-color', $chk.prop('checked') ? '#4a90e2' : '#eee');
          } else { 
            $('#galleryPickGrid .pick-card').removeClass('active').css('border-color', '#eee'); 
            $c.addClass('active').css('border-color', '#4a90e2'); 
            var u = $c.attr('data-url'); 
            if (u) { 
              try { $('#galleryPickModal').modal('hide'); } catch(e){} 
              if (onPick) onPick([u]); 
            } 
          } 
        }); 
        
        $('#galleryPickConfirmBtn').off('click').on('click', function(){ 
          if (!multi) return; 
          var urls = []; 
          $('#galleryPickGrid .pick-select:checked').each(function(){ 
            var $p=$(this).closest('.pick-card'); 
            var u=$p.attr('data-url'); 
            if(u) urls.push(u); 
          }); 
          if (maxCount && urls.length>maxCount) { urls = urls.slice(0, maxCount); } 
          if (!urls.length) { if (window.showToast) try { window.showToast('Tidak ada item yang dipilih'); } catch(e){} return; } 
          if (onPick) onPick(urls); 
          $('#galleryPickModal').modal('hide'); 
        }); 
      } 
    }).fail(function(){ $('#galleryPickHint').text('Gagal memuat daftar.'); }); 
  },

  addAssetFromUrl: function(kind, url){ 
    var r = { url: url }; 
    if (kind === 'video') { 
      var $vid = $('#previewVideo'); 
      try { 
        var el = $vid.get(0); el.pause(); el.removeAttribute('src'); el.load(); 
        $vid.attr('preload','metadata'); $vid.attr('src', r.url); 
        $('#previewEmptyMessage').hide(); $vid.show(); el.load(); 
      } catch(e) {} 
      if (window.updatePreviewEmptyState) window.updatePreviewEmptyState(); 
      if (window.createState) { window.createState.baseVideoUrl = r.url; var fn = (url||'').split('/').pop(); window.createState.names.baseVideo = fn || 'Video 1'; } 
      if (window.renderAssetLists) window.renderAssetLists(); 
      if ($('#editDrawer').is(':visible') && window.renderDrawerList && window.currentDrawerType) { window.renderDrawerList(window.currentDrawerType); } 
      if (window.ensureTiming) window.ensureTiming('base'); 
      if (window.renderTimeline) window.renderTimeline(); 
      return; 
    } 
    if (kind === 'overlayVideo') { 
      var $wrapV = $('.preview-wrapper'); 
      var $newV = $('<video class="overlay-video" data-uploaded="true" playsinline loop preload="metadata"></video>'); 
      if ($('.preview-wrapper video.overlay-video[src="'+r.url+'"]').length) { return; } 
      $newV.css({ position:'absolute' }); $wrapV.append($newV); 
      if (window.makeResizableBox) window.makeResizableBox($newV); 
      if (window.refreshLayersPanel) window.refreshLayersPanel(); 
      try { 
        var elV = $newV.get(0); elV.pause(); elV.removeAttribute('src'); elV.load(); 
        $newV.attr('src', r.url); $newV.prop('muted', false); 
        if (window.getOverlayVolVal) $newV.prop('volume', window.getOverlayVolVal()); 
        elV.addEventListener('loadedmetadata', function(){ 
          var vw=elV.videoWidth||140, vh=elV.videoHeight||140; var rectW=$('.preview-wrapper')[0].getBoundingClientRect(); 
          var scale=Math.min(0.5, rectW.width/vw, rectW.height/vh); 
          var w=Math.round(vw*scale), h=Math.round(vh*scale); 
          var $box=$newV.closest('.resizable-box'); 
          $box.css({width:w+'px',height:h+'px'}); 
          var ar=(vw&&vh)?(vw/vh):null; if(ar&&isFinite(ar)&&ar>0){ $box.data('aspect', ar); $box.addClass('ratio-locked'); } 
          var cx=rectW.width/2, cy=rectW.height/2; var nl=Math.round(cx-w/2), nt=Math.round(cy-h/2); 
          $box.css({ left:nl+'px', top:nt+'px' }); $newV.css('object-fit','contain'); 
        }); elV.load(); 
      } catch(e){} 
      if (window.createState) { if (window.createState.overlayVideos.indexOf(r.url) === -1) { window.createState.overlayVideos.push(r.url); var fnV = (url||'').split('/').pop(); window.createState.names.overlayVideos[r.url] = fnV || ('Video Overlay ' + (window.createState.overlayVideos.length)); } } 
      if (window.updatePreviewEmptyState) window.updatePreviewEmptyState(); 
      if (window.renderAssetLists) window.renderAssetLists(); 
      if ($('#editDrawer').is(':visible') && window.renderDrawerList && window.currentDrawerType) { window.renderDrawerList(window.currentDrawerType); } 
      if (window.ensureTiming) window.ensureTiming('overlayVideo', r.url); 
      if (window.renderTimeline) window.renderTimeline(); 
      return; 
    } 
    if (kind === 'image' || kind === 'sticker') { 
      var role = (kind==='sticker') ? 'sticker' : 'overlay'; var $wrap = $('.preview-wrapper'); 
      if ($('.preview-wrapper img.overlay-image[src="'+r.url+'"]').length) { return; } 
      var $new = $('<img class="overlay-image" data-role="'+role+'" data-uploaded="true">'); 
      $new.attr('src', r.url); $wrap.append($new); 
      if (window.makeResizableBox) window.makeResizableBox($new); 
      $new.on('load', function(){ 
        try { 
          var img=this; var nw=img.naturalWidth||80, nh=img.naturalHeight||80; 
          var rectW=$('.preview-wrapper')[0].getBoundingClientRect(); 
          var scale=Math.min(0.5, rectW.width/nw, rectW.height/nh); 
          var w=Math.round(nw*scale), h=Math.round(nh*scale); 
          var $box=$(img).closest('.resizable-box'); $box.css({width:w+'px',height:h+'px'}); 
          if(nw>0&&nh>0){ var ar=nw/nh; $box.data('aspect', ar); $box.addClass('ratio-locked'); } 
          var cx=rectW.width/2, cy=rectW.height/2; var nl=Math.round(cx-w/2), nt=Math.round(cy-h/2); 
          $box.css({ left:nl+'px', top:nt+'px' }); $(img).css('object-fit','contain'); 
        } catch(e){} 
      }); 
      if (window.updatePreviewEmptyState) window.updatePreviewEmptyState(); 
      if (window.createState) { if (kind==='image') { if (window.createState.overlayImages.indexOf(r.url) === -1) { window.createState.overlayImages.push(r.url); var fnI=(url||'').split('/').pop(); window.createState.names.overlayImages[r.url] = fnI || ('Gambar ' + (window.createState.overlayImages.length)); } } else { if (window.createState.stickers.indexOf(r.url) === -1) { window.createState.stickers.push(r.url); var fnS=(url||'').split('/').pop(); window.createState.names.stickers[r.url] = fnS || ('Stiker ' + (window.createState.stickers.length)); } } } 
      if (window.renderAssetLists) window.renderAssetLists(); 
      if ($('#editDrawer').is(':visible') && window.renderDrawerList && window.currentDrawerType) { window.renderDrawerList(window.currentDrawerType); } 
      if (kind==='image' && window.ensureTiming) window.ensureTiming('image', r.url); 
      if (kind==='sticker' && window.ensureTiming) window.ensureTiming('sticker', r.url); 
      if (window.renderTimeline) window.renderTimeline(); 
      if (window.refreshLayersPanel) window.refreshLayersPanel(); 
      return; 
    } 
    if (kind === 'audio') { 
      if (window.createState) { window.createState.bgMusicUrl = r.url; var fnA=(url||'').split('/').pop(); window.createState.names.bgMusic = fnA || (window.createState.names.bgMusic || 'Musik 1'); } 
      var $player = $('#bgMusicPlayer'); if ($player.length === 0) { $player = $('<audio id="bgMusicPlayer" loop preload="metadata"></audio>'); $('body').append($player); } 
      $player.attr('src', r.url); 
      try { var vol = (window.getMusicVolVal ? window.getMusicVolVal() : parseFloat($('#musicVolumeRange').val()||'1')); $player.prop('volume', vol); var el = $player.get(0); el.pause(); el.removeAttribute('src'); el.load(); $player.attr('src', r.url); el.load(); } catch(e){} 
      if (window.renderAssetLists) window.renderAssetLists(); 
      if ($('#editDrawer').is(':visible') && window.renderDrawerList && window.currentDrawerType) { window.renderDrawerList(window.currentDrawerType); } 
      if (window.ensureTiming) window.ensureTiming('audio'); if (window.renderTimeline) window.renderTimeline(); 
      return; 
    } 
  },

  loadUploads: function(type, onDone){ 
    var token = null; try { token = localStorage.getItem('vg_token'); } catch(e){} 
    var url = '/api/uploads?type=' + encodeURIComponent(type) + (token ? ('&token=' + encodeURIComponent(token)) : ''); 
    window.App.api.request({ url: url, method: 'GET' }).done(function(items){ if (onDone) onDone(items || []); }).fail(function(){ if (onDone) onDone([]); }); 
  },

  // ========================================================
  // RENDER CARD VISUAL (DIPERBAIKI UNTUK STYLE MODERN)
  // ========================================================
  renderImages: function(items, $container, kindFolder){ 
    $container.empty(); 
    items.forEach(function(it){ 
      var name = it.filename; 
      // MENGGUNAKAN STRUCTURE .gallery-card (Tanpa col-sm-3)
      var card = `
        <div class="gallery-card panel panel-default">
          <div class="panel-body" style="padding:10px;">
            <div class="thumb-wrapper" style="margin-bottom:10px; background:#eee; border-radius:4px; overflow:hidden; aspect-ratio:16/9;">
              <img src="${it.url}" class="img-responsive card-thumb" style="width:100%; height:100%; object-fit:cover;">
            </div>
            <div class="card-actions text-center">
              <button class="btn btn-danger btn-xs btn-delete-gallery" data-kind="${kindFolder||'images'}" data-name="${name}">Hapus</button>
            </div>
          </div>
        </div>
      `; 
      $container.append(card); 
    }); 
  },

  renderVideos: function(items, $container){ 
    $container.empty(); 
    items.forEach(function(it){ 
      var name = it.filename; 
      // MENGGUNAKAN STRUCTURE .gallery-card (Tanpa col-sm-3)
      var card = `
        <div class="gallery-card panel panel-default">
          <div class="panel-body" style="padding:10px;">
            <div class="thumb-wrapper" style="margin-bottom:10px; background:#000; border-radius:4px; overflow:hidden; aspect-ratio:16/9;">
              <video src="${it.url}" muted playsinline loop preload="metadata" class="card-thumb" style="width:100%; height:100%; object-fit:cover;"></video>
            </div>
            <div class="card-actions text-center">
              <button class="btn btn-danger btn-xs btn-delete-gallery" data-kind="videos" data-name="${name}">Hapus</button>
            </div>
          </div>
        </div>
      `; 
      $container.append(card); 
    }); 
    $container.find('video').each(function(){ try { this.play().catch(function(){}); } catch(e){} }); 
  },

  renderMusic: function(items, $list){ 
    $list.empty(); 
    items.forEach(function(it){ 
      var name = it.filename; 
      var short = (function(s){ var m=30; if (s.length<=m) return s; var i=s.lastIndexOf('.'); var ext=''; if(i>0){ext=s.slice(i); s=s.slice(0,i);} return s.slice(0,15)+'…'+s.slice(-8)+(ext||''); })(name); 
      var li = `
        <li class="list-group-item" style="display:flex; align-items:center; gap:10px; justify-content:space-between;">
          <span class="filename-ellipsis" style="font-weight:500; font-size:13px; color:#333; overflow:hidden; text-overflow:ellipsis; max-width:120px;">${short}</span>
          <audio src="${it.url}" controls preload="metadata" style="height:28px; width:160px;"></audio>
          <button class="btn btn-danger btn-xs btn-delete-gallery" data-kind="audio" data-name="${name}">Hapus</button>
        </li>
      `; 
      $list.append(li); 
    }); 
  },

  refreshAll: function(){ var self = this; self.loadUploads('image', function(items){ self.setItems('images', items); }); self.loadUploads('sticker', function(items){ self.setItems('stickers', items); }); self.loadUploads('video', function(items){ self.setItems('videos', items); }); self.loadUploads('audio', function(items){ self.renderMusic(items, $('#galleryMusic')); }); },
  
  annotateThumbSizes: function($scope){ /* Logic tetap sama */ 
    $scope.find('.gallery-card .card-thumb').each(function(){ var el = this; var $wrap = $(el).closest('.thumb-wrapper'); var $label = $wrap.find('.size-label'); if (el.tagName.toLowerCase() === 'img') { var apply = function(){ try { var w = el.naturalWidth || 0, h = el.naturalHeight || 0; if (w&&h) $label.text(w+'x'+h); } catch(e){} }; if (el.complete) apply(); else $(el).one('load', apply); } else if (el.tagName.toLowerCase() === 'video') { var applyV = function(){ try { var w = el.videoWidth || 0, h = el.videoHeight || 0; if (w&&h) $label.text(w+'x'+h); } catch(e){} }; $(el).one('loadedmetadata', applyV); try { el.load(); } catch(e){} } }); 
  },
  
  renderAssetLists: function(){ /* Logic Asset List tetap sama namun format sedikit dirapikan */
      var cs = window.createState || {}; 
      var renderItem = function(type, url, name) {
          return `<li class="asset-item" data-type="${type}" data-url="${url}" style="display:flex; align-items:center; justify-content:space-between; padding:5px 0; border-bottom:1px solid #eee;">
              <span class="asset-name" contenteditable="true" style="flex:1; font-size:13px;">${name}</span>
              <button class="btn btn-link btn-xs asset-del text-danger" style="text-decoration:none;">Hapus</button>
          </li>`;
      };

      var $bl = $('#baseVideoList'); if ($bl.length) { $bl.empty(); if (cs.baseVideoUrl) { var nameBase = cs.names && cs.names.baseVideo ? cs.names.baseVideo : 'Video 1'; $bl.append(renderItem('base', cs.baseVideoUrl, nameBase)); } } 
      var $ml = $('#bgMusicList'); if ($ml.length) { $ml.empty(); if (cs.bgMusicUrl) { var nameM = cs.names && cs.names.bgMusic ? cs.names.bgMusic : 'Musik 1'; $ml.append(renderItem('bgm', cs.bgMusicUrl, nameM)); } } 
      var $ov = $('#overlayVideoList'); if ($ov.length) { $ov.empty(); (cs.overlayVideos || []).forEach(function(url, idx){ var name = (cs.names && cs.names.overlayVideos ? cs.names.overlayVideos[url] : null) || ('Video Overlay ' + (idx + 1)); $ov.append(renderItem('overlayVideo', url, name)); }); } 
      var $oi = $('#overlayImagesList'); if ($oi.length) { $oi.empty(); (cs.overlayImages || []).forEach(function(url, idx){ var name = (cs.names && cs.names.overlayImages ? cs.names.overlayImages[url] : null) || ('Gambar ' + (idx + 1)); $oi.append(renderItem('image', url, name)); }); } 
      var $sl = $('#stickerList'); if ($sl.length) { $sl.empty(); (cs.stickers || []).forEach(function(url, idx){ var name = (cs.names && cs.names.stickers ? cs.names.stickers[url] : null) || ('Stiker ' + (idx + 1)); $sl.append(renderItem('sticker', url, name)); }); } 
      
      // Handler Hapus
      $(document).off('click.gallery-delete').on('click.gallery-delete', '.btn-delete-gallery', function() {
        var $btn = $(this);
        var kind = $btn.attr('data-kind');
        var name = $btn.attr('data-name');
        var token = null;
        try { token = localStorage.getItem('vg_token'); } catch(e){}
        
        if (!token) { if (window.showToast) window.showToast('Silakan login terlebih dahulu'); return; }
        
        if (window.showToastConfirm) {
          window.showToastConfirm('Hapus file ini?', function() {
            $.ajax({
              url: '/api/gallery/' + kind + '/' + encodeURIComponent(name),
              method: 'DELETE',
              headers: { 'Authorization': 'Bearer ' + token }
            }).done(function() {
              if (window.showToast) window.showToast('File berhasil dihapus');
              if (window.galleryRefreshAll) window.galleryRefreshAll();
            }).fail(function(error) {
              if (window.showToast) window.showToast('Gagal menghapus file: ' + (error.responseJSON?.error || 'Unknown error'));
            });
          });
        }
      });
  },

  removeOverlayByUrl: function(kind, url){ 
      var selector = ''; 
      if (kind === 'overlayVideo') selector = 'video.overlay-video[src="'+url+'"]'; 
      else if (kind === 'image') selector = 'img.overlay-image[data-role="overlay"][src="'+url+'"]'; 
      else if (kind === 'sticker') selector = 'img.overlay-image[data-role="sticker"][src="'+url+'"]'; 
      if (!selector) return; 
      var $el = $('.preview-wrapper').find(selector); 
      if ($el.length) { 
          var $box = $el.closest('.resizable-box'); 
          if ($box.length) { if (window.removeBox) window.removeBox($box); } 
          else { $el.remove(); if (window.updatePreviewEmptyState) window.updatePreviewEmptyState(); if (window.refreshLayersPanel) window.refreshLayersPanel(); } 
      } 
  }
};

window.openGalleryPicker = function(){ return window.App.ui.gallery.openPicker.apply(window.App.ui.gallery, arguments); };
window.addAssetFromUrl = function(){ return window.App.ui.gallery.addAssetFromUrl.apply(window.App.ui.gallery, arguments); };
window.renderAssetLists = function(){ return window.App.ui.gallery.renderAssetLists.apply(window.App.ui.gallery, arguments); };
window.removeOverlayByUrl = function(){ return window.App.ui.gallery.removeOverlayByUrl.apply(window.App.ui.gallery, arguments); };
window.galleryRefreshAll = function(){ return window.App.ui.gallery.refreshAll.apply(window.App.ui.gallery, arguments); };
$(document).off('shown.bs.modal.galleryPickFix').on('shown.bs.modal.galleryPickFix', '#galleryPickModal', function(){ $(this).attr('aria-hidden','false'); });
$(document).off('hidden.bs.modal.galleryPickFix').on('hidden.bs.modal.galleryPickFix', '#galleryPickModal', function(){ $(this).attr('aria-hidden','true'); });