// Basic interactions using jQuery
// Basic interactions using jQuery

// --- MULAI TEMPEL KODE DISINI (Baris 2) ---
window.showToastConfirm = function(message, onYesCallback) {
  var html = `
    <div class="confirm-overlay" id="customConfirmModal">
      <div class="confirm-box">
        <span class="confirm-icon">🗑️</span>
        <div class="confirm-text">${message}</div>
        <div class="confirm-sub">Tindakan ini tidak dapat dibatalkan.</div>
        <div class="confirm-actions">
          <button id="btnCancel" class="btn-confirm btn-confirm-cancel">Batal</button>
          <button id="btnYes" class="btn-confirm btn-confirm-delete">Hapus</button>
        </div>
      </div>
    </div>
  `;

  $('body').append(html);
  var $modal = $('#customConfirmModal');

  function closeModal() {
    $modal.fadeOut(200, function(){ $(this).remove(); });
  }

  $modal.find('#btnCancel').on('click', closeModal);
  $modal.find('#btnYes').on('click', function() {
    closeModal();      
    if (typeof onYesCallback === 'function') onYesCallback();
  });
};
$(function() {
  
  // --- Sidebar & Mobile Menu Logic ---
  
  // Toggle Sidebar Mobile
  $('#mobileMenuBtn').on('click', function() {
    $('.sidebar').toggleClass('open');
    $('#sidebarOverlay').toggleClass('active');
  });

  // Close Sidebar when clicking overlay
  $('#sidebarOverlay').on('click', function() {
    $('.sidebar').removeClass('open');
    $('#sidebarOverlay').removeClass('active');
  });

  // Bootstrap Tabs activation
  $('.nav-tabs a').on('click', function(e) {
    e.preventDefault();
    $(this).tab('show');
  });

  // Blur slider display
  var $range = $('#blurRange');
  var $value = $('#blurValue');
  if ($range.length && $value.length) {
    $value.text($range.val());
    $range.on('input change', function() { $value.text(this.value); });
  }

  // --- Auth integration & common UI ---
  var token = localStorage.getItem('vg_token');
  var userStr = localStorage.getItem('vg_user');
  var user = null;
  try { user = userStr ? JSON.parse(userStr) : null; } catch(e) {}

  // Set user name in header if available
  if (user && $('.user-name').length) {
    $('.user-name').text(user.name);
  }

  // Hide admin links for non-admin users (defensive UI)
  if (!user || user.role !== 'admin') {
    // Hide any admin links found in sidebars or top navs
    $('a[href^="admin-"]').closest('li').hide();
  }

  function renderNav(){ $('#navRight').html(''); }
  renderNav();
  window.addEventListener('hashchange', renderNav);

  // Fungsi Render Sidebar (Updated UI)
  function renderSidebar(){ 
    var h = String(window.location.hash||'').replace(/^#\/?/, ''); 
    var t = null; 
    try{ t = localStorage.getItem('vg_token'); }catch(e){} 
    var u = null; 
    try{ var s = localStorage.getItem('vg_user'); u = s ? JSON.parse(s) : null; }catch(e){} 
    var html = '';
    
    // Auth Mode Handling
    if (h==='login' || h==='register') { 
      document.body.classList.add('auth-mode'); 
      $('#globalSidebar').empty(); 
      return; 
    } else { 
      document.body.classList.remove('auth-mode'); 
    }

    // New Sidebar Structure
    if (t) {
      html += '<div class="sidebar-menu-label">Menu Utama</div>';
      html += '<nav class="nav-links">';
      
      html += '<a href="#/dashboard" class="nav-item '+(h==='dashboard'?'active':'')+'"><span class="glyphicon glyphicon-th-large"></span> Dashboard</a>';
      html += '<a href="#/create-video" class="nav-item '+(h==='create-video'?'active':'')+'"><span class="glyphicon glyphicon-film"></span> Create Video</a>';
      html += '<a href="#/gallery" class="nav-item '+(h==='gallery'?'active':'')+'"><span class="glyphicon glyphicon-picture"></span> Gallery</a>';
      html += '<a href="#/webhook" class="nav-item '+(h==='webhook'?'active':'')+'"><span class="glyphicon glyphicon-send"></span> Webhook</a>';
      
      html += '<div class="sidebar-menu-label" style="margin-top:20px;">Akun</div>';
      html += '<a href="#/profile" class="nav-item '+(h==='profile'?'active':'')+'"><span class="glyphicon glyphicon-user"></span> '+(u&&u.name?u.name:'Profil')+'</a>';
      html += '<a id="logoutBtnSide" href="#" class="nav-item"><span class="glyphicon glyphicon-log-out"></span> Logout</a>';
      
      html += '</nav>';
    }

    $('#globalSidebar').html(html);
    
    // Logout Handler
    $('#logoutBtnSide').off('click').on('click', function(e){ 
      e.preventDefault(); 
      if (window.App && window.App.auth && window.App.auth.logout) { 
        window.App.auth.logout(); 
      } else { 
        try{ localStorage.removeItem('vg_token'); localStorage.removeItem('vg_user'); }catch(e){} 
        location.hash = '#/login'; 
      } 
      renderSidebar(); 
      renderNav(); 
    });

    // Mobile: Close sidebar when link is clicked
    if ($(window).width() <= 768) {
      $('.nav-item').on('click', function() {
        $('.sidebar').removeClass('open');
        $('#sidebarOverlay').removeClass('active');
      });
    }
  }
  
  renderSidebar();
  window.addEventListener('hashchange', renderSidebar);

  var isLoginPage = /^#\/?login$/i.test(String(window.location.hash||''));
  if (!isLoginPage && !token && !/^#\/(register)$/i.test(String(window.location.hash||''))) { location.hash = '#/login'; return; }

  // ... (Sisa kode logika Drawer, Gallery, Create Video, dll tidak berubah) ...
  (function(){
    function openDrawerSimple(type){
      var $d = $('#editDrawer');
      var $c = $d.find('.drawer-content');
      var $t = $('#drawerTitle');
      if (type === 'text') {
        $t.text('Teks');
        var html = ''+
          '<button id="dwAddTextBtn" class="btn btn-primary btn-block">Tambahkan kotak teks</button>'+
          '<div class="form-group"><label>Teks</label><input id="dwText" type="text" class="form-control" value=""></div>'+
          '<div class="form-group"><label>Font</label><select id="dwFont" class="form-control"><option>Roboto</option><option>Lato</option></select></div>'+
          '<div class="form-group"><label>Size</label><input id="dwSize" type="number" class="form-control" value="24"></div>'+
          '<div class="form-group"><label>Color</label><input id="dwColor" type="color" class="form-control" value="#1e40af"></div>'+
          '<div class="form-group"><label>Alignment</label><select id="dwAlign" class="form-control"><option>Left</option><option selected>Center</option><option>Right</option></select></div>'+
          '<div class="form-group"><label>Background</label><div style="display:flex; gap:8px;"><select id="dwBgType" class="form-control" style="max-width:160px;"><option value="none">Tidak Ada</option><option value="box">Kotak</option><option value="rounded">Melengkung</option></select><input id="dwBgColor" type="color" class="form-control" value="#000000" style="max-width:140px;"></div></div>'+
          '<div class="form-group"><label>Opacity</label><input id="dwBgOpacity" type="range" class="form-control" min="0" max="1" step="0.05" value="0.4"></div>';
        $c.html(html);
        $('#dwAddTextBtn').off('click').on('click', function(){ if (typeof addOverlayText==='function'){ var txt=($('#dwText').val()||'Teks'); var font=($('#dwFont').val()||'Roboto'); var size=parseInt($('#dwSize').val()||'24',10)||24; var color=($('#dwColor').val()||'#1e40af'); var align=($('#dwAlign').val()||'Center'); var bgType=($('#dwBgType').val()||'none'); var bgColor=($('#dwBgColor').val()||'#000000'); var bgOpacity=parseFloat($('#dwBgOpacity').val()||'0.4'); addOverlayText(txt,font,size,color,align,bgType,bgColor,bgOpacity); } });
      } else if (type === 'base') {
        $t.text('Base Video');
        var htmlB = ''+
          '<button id="dwBaseUploadBtn" class="btn btn-default btn-block">Unggah Video</button>'+
          '<button id="dwBaseGalleryBtn" class="btn btn-primary btn-block">Pilih dari Gallery</button>'+
          '<div class="form-group"><label>Blur Base</label><div style="display:flex; align-items:center; gap:8px;"><input type="checkbox" id="dwBlurCheck"> <input type="range" id="dwBlurRange" min="0" max="10" step="1" value="0" style="flex:1;"> <span id="dwBlurValue">0</span></div></div>'+
          '<ul class="list-group dw-list" style="margin-top:10px;"></ul>';
        $c.html(htmlB);
        $('#dwBaseUploadBtn').off('click').on('click', function(){ if (typeof triggerLocalUpload==='function') triggerLocalUpload('video', false); });
        $('#dwBaseGalleryBtn').off('click').on('click', function(){ if (typeof openGalleryPicker==='function') openGalleryPicker('video', false, 1, function(urls){ if (typeof addAssetFromUrl==='function') addAssetFromUrl('video', urls[0]); }); });
      } else if (type === 'overlay') {
        $t.text('Overlay Video');
        var htmlOv = ''+
          '<button id="dwOverlayUploadBtn" class="btn btn-default btn-block">Unggah Overlay</button>'+
          '<button id="dwOverlayGalleryBtn" class="btn btn-primary btn-block">Pilih dari Gallery</button>'+
          '<div class="form-group"><label>Volume Overlay</label><input type="range" id="dwOverlayVol" min="0" max="1" step="0.01" value="1"></div>'+
          '<ul class="list-group dw-list" style="margin-top:10px;"></ul>';
        $c.html(htmlOv);
        $('#dwOverlayUploadBtn').off('click').on('click', function(){ if (typeof triggerLocalUpload==='function') triggerLocalUpload('overlayVideo', false); });
        $('#dwOverlayGalleryBtn').off('click').on('click', function(){ if (typeof openGalleryPicker==='function') openGalleryPicker('video', false, 1, function(urls){ if (typeof addAssetFromUrl==='function') addAssetFromUrl('overlayVideo', urls[0]); }); });
      } else if (type === 'images') {
        $t.text('Images');
        var htmlIm = ''+
          '<button id="dwImagesUploadBtn" class="btn btn-default btn-block">Unggah Gambar</button>'+
          '<button id="dwImagesGalleryBtn" class="btn btn-primary btn-block">Pilih dari Gallery</button>'+
          '<ul class="list-group dw-list" style="margin-top:10px;"></ul>';
        $c.html(htmlIm);
        $('#dwImagesUploadBtn').off('click').on('click', function(){ if (typeof triggerLocalUpload==='function') triggerLocalUpload('image', true); });
        $('#dwImagesGalleryBtn').off('click').on('click', function(){ if (typeof openGalleryPicker==='function') { openGalleryPicker('image', false, 1, function(urls){ if (urls && urls.length && typeof addAssetFromUrl==='function') addAssetFromUrl('image', urls[0]); }); } });
      } else if (type === 'stickers') {
        $t.text('Stickers');
        var htmlSt = ''+
          '<button id="dwStickersUploadBtn" class="btn btn-default btn-block">Unggah Stiker</button>'+
          '<button id="dwStickersGalleryBtn" class="btn btn-primary btn-block">Pilih dari Gallery</button>'+
          '<ul class="list-group dw-list" style="margin-top:10px;"></ul>';
        $c.html(htmlSt);
        $('#dwStickersUploadBtn').off('click').on('click', function(){ if (typeof triggerLocalUpload==='function') triggerLocalUpload('sticker', true); });
        $('#dwStickersGalleryBtn').off('click').on('click', function(){ if (typeof openGalleryPicker==='function') { openGalleryPicker('sticker', false, 1, function(urls){ if (urls && urls.length && typeof addAssetFromUrl==='function') addAssetFromUrl('sticker', urls[0]); }); } });
      } else if (type === 'music') {
        $t.text('Musik');
        var htmlMu = ''+
          '<button id="dwMusicUploadBtn" class="btn btn-default btn-block">Unggah Audio</button>'+
          '<button id="dwMusicGalleryBtn" class="btn btn-primary btn-block">Pilih dari Gallery</button>'+
          '<div class="form-group"><label>Volume Musik</label><input type="range" id="dwMusicVol" min="0" max="1" step="0.01" value="1"></div>'+
          '<ul class="list-group dw-list" style="margin-top:10px;"></ul>';
        $c.html(htmlMu);
        $('#dwMusicUploadBtn').off('click').on('click', function(){ if (typeof triggerLocalUpload==='function') triggerLocalUpload('audio', false); });
        $('#dwMusicGalleryBtn').off('click').on('click', function(){ if (typeof openGalleryPicker==='function') openGalleryPicker('audio', false, 1, function(urls){ if (typeof addAssetFromUrl==='function') addAssetFromUrl('audio', urls[0]); }); });
      }
      $d.css('display','block');
      $d.show();
    }
    window.openDrawer = openDrawerSimple;

    if (typeof window.triggerLocalUpload !== 'function') {
      window.triggerLocalUpload = function(kind, multiple){
        var accept = (kind==='video'||kind==='overlayVideo') ? 'video/*' : (kind==='audio' ? 'audio/*' : 'image/*');
        var $temp = $('<input type="file" '+(multiple?'multiple':'')+' accept="'+accept+'" style="position:absolute;left:-9999px;top:-9999px;">');
        $('body').append($temp);
        $temp.on('change', function(){
          var files = Array.prototype.slice.call($temp[0].files||[]);
          if (typeof uploadFile === 'function') {
            uploadFile($temp, kind, $('<small></small>'), !!multiple, function(url){
              if (!window.addAssetFromUrl && kind === 'video') {
                var $vid = $('#previewVideo');
                try { var el = $vid.get(0); el.pause(); el.removeAttribute('src'); el.load(); $vid.attr('src', url); $('#previewEmptyMessage').hide(); $vid.show(); el.load(); el.play().catch(function(){}); } catch(e){}
                createState.baseVideoUrl = url;
              }
            }, files);
          } else {
            var completed = 0;
            files.forEach(function(file){
              var fd = new FormData(); fd.append('file', file); fd.append('kind', kind); var tk = localStorage.getItem('vg_token'); if (tk) fd.append('token', tk);
              var qs = []; qs.push('scope=create'); qs.push('kind='+encodeURIComponent(kind)); if (tk) qs.push('token='+encodeURIComponent(tk));
              $.ajax({ url: '/api/upload?'+qs.join('&'), method: 'POST', data: fd, processData: false, contentType: false })
                .done(function(r){
                  var url = r && r.url; if (!url) return;
                  if (typeof addAssetFromUrl === 'function') { addAssetFromUrl(kind, url); }
                  else if (kind === 'video') {
                    var $vid = $('#previewVideo');
                    try { var el = $vid.get(0); el.pause(); el.removeAttribute('src'); el.load(); $vid.attr('src', url); $('#previewEmptyMessage').hide(); $vid.show(); el.load(); el.play().catch(function(){}); } catch(e){}
                    createState.baseVideoUrl = url;
                  }
                })
                .always(function(){ completed++; if (completed === files.length) { setTimeout(function(){ $temp.remove(); }, 0); } });
            });
          }
        });
        $temp.trigger('click');
      };
    }
  })();

  $(document).off('click.drawer').on('click.drawer', '.tool-item', function(){
    var id = this.id || '';
    var type = null;
    if (id === 'iconBaseLocal') type = 'base';
    else if (id === 'iconOverlayLocal') type = 'overlay';
    else if (id === 'iconImagesLocal') type = 'images';
    else if (id === 'iconStickersLocal') type = 'stickers';
    else if (id === 'iconMusicLocal') type = 'music';
    else if (id === 'iconText') type = 'text';
    if (type) {
      try { markActive($(this)); } catch(e) {}
      try { if (typeof window.openDrawer === 'function') { window.openDrawer(type); } else { $('#editDrawer').css('display','block').show(); } } catch(e) { $('#editDrawer').css('display','block').show(); }
    }
  });

  // Share to Google Drive (placeholder)
  $(document).off('click.share_drive').on('click.share_drive', '.btn-share-drive', function(e){
    e.preventDefault();
    var url = $(this).attr('data-url')||'';
    var name = $(this).attr('data-name')||'';
    if (window.showToast) window.showToast('Share ke Google Drive: '+(name||url));
  });

  // Profile data loading if elements exist
  if ($('#profileName').length && token) {
    $.ajax({
      url: '/api/profile',
      method: 'GET',
      headers: { 'Authorization': 'Bearer ' + token },
      success: function(p){
        $('#profileName').val(p.name);
        $('#profileEmail').val(p.email);
      },
      error: function(){ location.hash = '#/login'; }
    });
  }
});

// Additional page-specific integrations
$(function(){
  var token = localStorage.getItem('vg_token');
  var userStr = localStorage.getItem('vg_user');
  var user = null;
  try { user = userStr ? JSON.parse(userStr) : null; } catch(e) {}

  // Guard role untuk halaman admin
  if (/admin-/.test(String(window.location.hash||''))) {
    if (!user || user.role !== 'admin') {
      alert('Halaman khusus admin');
      location.hash = '#/dashboard';
      return;
    }
  }

  // Profile: update password
  if ($('#updateProfileBtn').length) {
    $('#updateProfileBtn').on('click', function(e){
      e.preventDefault();
      var newPass = $('#newPassword').val();
      if (!newPass) { alert('Masukkan password baru'); return; }
      $.ajax({
        url: '/api/profile',
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + token },
        contentType: 'application/json',
        data: JSON.stringify({ newPassword: newPass }),
        success: function(){
          alert('Profil diperbarui');
          $('#newPassword').val('');
        },
        error: function(xhr){
          alert('Gagal update profil: ' + (xhr.responseJSON && xhr.responseJSON.error ? xhr.responseJSON.error : 'Unknown error'));
        }
      });
    });
  }

  // Gallery page: render uploads by type and enable Add Files
// --- GALLERY PAGE LOGIC (REVISED) ---
  if ($('#galleryImages').length || $('#galleryVideos').length || $('#galleryMusic').length || $('#galleryStickers').length) {
    
    if (!token) { window.location.href = 'login.html'; return; }

    function showToastG(msg){ if (typeof window.showToast==='function') { window.showToast(msg); return; } var $w=$('#toastWrap'); if(!$w.length) return; var $t=$('<div class="toast"></div>').text(msg); $w.append($t); setTimeout(function(){ $t.fadeOut(200, function(){ $(this).remove(); }); }, 2400); }
    
    function loadUploads(type, onDone){
      var url = '/api/uploads?type=' + encodeURIComponent(type) + '&token=' + encodeURIComponent(token);
      $.ajax({ url: url, method: 'GET' })
        .done(function(items){ if (onDone) onDone(items || []); })
        .fail(function(){ if (onDone) onDone([]); });
    }

    function isFileAllowed(file, kind){
      var mt = String((file && file.type) || '').toLowerCase();
      if (kind === 'image' || kind === 'sticker') return /^image\//.test(mt);
      if (kind === 'overlayVideo' || kind === 'video') return /^video\//.test(mt);
      if (kind === 'audio') return /^audio\//.test(mt);
      return true;
    }

    function currentCount(kind){
      if (kind === 'image') return $('#galleryImages .gallery-card').length;
      if (kind === 'overlayVideo' || kind === 'video') return $('#galleryVideos .gallery-card').length;
      if (kind === 'audio') return $('#galleryMusic li').length;
      if (kind === 'sticker') return $('#galleryStickers .gallery-card').length;
      return 0;
    }

    function showLoading(){ if (typeof window.showLoading==='function') { window.showLoading(); return; } try { $('#generateModal').modal({ backdrop: 'static', keyboard: false }); } catch(e){} }
    function hideLoading(){ if (typeof window.hideLoading==='function') { window.hideLoading(); return; } try { $('#generateModal').modal('hide'); } catch(e){} }

    // --- RENDER IMAGES (FIXED HTML) ---
    function renderImages(items, $container, kindFolder){
      $container.empty();
      items.forEach(function(it){
        var name = it.filename;
        var short = (function(s){ var m=32; if (s.length<=m) return s; var i=s.lastIndexOf('.'); var ext=''; if(i>0){ext=s.slice(i); s=s.slice(0,i);} return s.slice(0,18)+'…'+s.slice(-10)+(ext||''); })(name);
        
        // HTML STRUKTUR BARU (Sesuai CSS Grid)
        var card = `
          <div class="gallery-card">
            <div class="thumb-wrapper">
              <img src="${it.url}" loading="lazy" class="card-thumb">
              <span class="size-label"></span>
            </div>
            <div class="card-footer-action">
              <div class="filename-ellipsis" title="${name}">${short}</div>
              <a class="btn btn-danger btn-xs btn-block btn-delete-gallery" data-kind="${kindFolder||'images'}" data-name="${name}">Hapus</a>
            </div>
          </div>
        `;
        $container.append(card);
      });
      annotateThumbSizes($container);
    }

    // --- RENDER VIDEOS (FIXED HTML + PLAY/PAUSE) ---
    function renderVideos(items, $container){
      $container.empty();
      items.forEach(function(it){
        var name = it.filename;
        var short = (function(s){ var m=32; if (s.length<=m) return s; var i=s.lastIndexOf('.'); var ext=''; if(i>0){ext=s.slice(i); s=s.slice(0,i);} return s.slice(0,18)+'…'+s.slice(-10)+(ext||''); })(name);
        
        // HTML STRUKTUR BARU (Dengan Overlay Play)
        var card = `
          <div class="gallery-card">
            <div class="thumb-wrapper video-wrapper" style="cursor:pointer;">
              <video src="${it.url}" muted playsinline loop preload="metadata" class="card-thumb"></video>
              <div class="card-play-overlay">
                <span class="glyphicon glyphicon-play" style="color:#fff; font-size:24px;"></span>
              </div>
              <span class="size-label"></span>
            </div>
            <div class="card-footer-action">
              <div class="filename-ellipsis" title="${name}">${short}</div>
              <a class="btn btn-danger btn-xs btn-block btn-delete-gallery" data-kind="videos" data-name="${name}">Hapus</a>
            </div>
          </div>
        `;
        $container.append(card);
      });

      // LOGIKA PLAY / PAUSE INTERAKTIF
      $container.find('.video-wrapper').on('click', function(){
        var $wrapper = $(this);
        var video = $wrapper.find('video').get(0);
        var $overlay = $wrapper.find('.card-play-overlay');

        if (video.paused) {
          // Pause video lain biar gak berisik
          $('video').each(function(){ if(this !== video) this.pause(); });
          
          video.play();
          $overlay.fadeOut(200);
        } else {
          video.pause();
          $overlay.fadeIn(200);
        }
      });
      
      // Auto-show overlay saat video selesai/pause
      $container.find('video').on('pause ended', function(){
        $(this).closest('.thumb-wrapper').find('.card-play-overlay').fadeIn(200);
      }).on('play', function(){
        $(this).closest('.thumb-wrapper').find('.card-play-overlay').fadeOut(200);
      });

      annotateThumbSizes($container);
    }

    function renderMusic(items, $list){
      $list.empty();
      items.forEach(function(it){
        var name = it.filename;
        var short = (function(s){ var m=40; if (s.length<=m) return s; var i=s.lastIndexOf('.'); var ext=''; if(i>0){ext=s.slice(i); s=s.slice(0,i);} return s.slice(0,22)+'…'+s.slice(-12)+(ext||''); })(name);
        var li = '<li class="list-group-item" style="display:flex;align-items:center;gap:8px;">'+
          '<span class="filename-ellipsis" style="flex:1;">'+short+'</span>'+
          '<audio src="'+it.url+'" controls preload="metadata" style="height:32px;"></audio>'+
          '<a class="btn btn-danger btn-xs btn-delete-gallery" data-kind="audio" data-name="'+name+'">Hapus</a>'+
          '</li>';
        $list.append(li);
      });
    }

    function refreshAll(){
      if (window.galleryRefreshAll) { window.galleryRefreshAll(); return; }
      loadUploads('image', function(items){ renderImages(items, $('#galleryImages'), 'images'); });
      loadUploads('sticker', function(items){ renderImages(items, $('#galleryStickers'), 'stickers'); });
      loadUploads('video', function(items){ renderVideos(items, $('#galleryVideos')); });
      loadUploads('audio', function(items){ renderMusic(items, $('#galleryMusic')); });
    }

    function annotateThumbSizes($scope){
      $scope.find('.gallery-card .card-thumb').each(function(){
        var el = this;
        var $wrap = $(el).closest('.thumb-wrapper');
        var $label = $wrap.find('.size-label');
        if (el.tagName.toLowerCase() === 'img') {
          var apply = function(){ try { var w = el.naturalWidth || 0, h = el.naturalHeight || 0; if (w&&h) $label.text(w+'x'+h); } catch(e){} };
          if (el.complete) apply(); else $(el).one('load', apply);
        } else if (el.tagName.toLowerCase() === 'video') {
          var applyV = function(){ try { var w = el.videoWidth || 0, h = el.videoHeight || 0; if (w&&h) $label.text(w+'x'+h); } catch(e){} };
          $(el).one('loadedmetadata', applyV);
          try { el.load(); } catch(e){}
        }
      });
    }

    refreshAll();

    function activeTabKind(){
      var $active = $('.nav-tabs li.active a');
      var id = ($active.attr('href')||'').replace('#','');
      if (id === 'images') return 'image';
      if (id === 'videos') return 'overlayVideo';
      if (id === 'music') return 'audio';
      if (id === 'stickers') return 'sticker';
      return 'file';
    }

    $('#galleryAddBtn').off('.legacy').on('click.legacy', function(e){
      e.preventDefault();
      var kind = activeTabKind();
      var acceptMap = { image: 'image/*', overlayVideo: 'video/*', audio: 'audio/*', sticker: 'image/*' };
      $('#galleryAddInput').attr('accept', acceptMap[kind] || '*/*').click();
    });

    $('#galleryAddInput').off('.legacy').on('change.legacy', function(){
      var files = this.files || [];
      if (!files.length) return;
      var kind = activeTabKind();
      var countNow = currentCount(kind);
      var allowed = Math.max(0, 10 - countNow);
      if (allowed <= 0) { showToastG('Maksimal 10 file untuk kategori ini'); this.value=''; return; }
      
      var fdCount = 0, doneCount = 0;
      showLoading();
      
      Array.prototype.slice.call(files, 0, allowed).forEach(function(file){
        if (!isFileAllowed(file, kind)) { return; }
        var fd = new FormData(); fd.append('file', file); fd.append('kind', kind); if (token) fd.append('token', token);
        var urlUpload = '/api/gallery/upload?token=' + encodeURIComponent(token) + '&kind=' + encodeURIComponent(kind) + '&scope=gallery';
        
        fdCount++;
        $.ajax({ url: urlUpload, method: 'POST', headers: (token?{ 'Authorization':'Bearer '+token }:{}), data: fd, processData: false, contentType: false })
          .done(function(){ })
          .fail(function(xhr){ var msg = (xhr.responseJSON && xhr.responseJSON.error) || 'Gagal upload'; showToastG(msg); })
          .always(function(){ doneCount++; if (doneCount === fdCount) { hideLoading(); refreshAll(); $('#galleryAddInput').val(''); } });
      });
      
      if (fdCount === 0) { hideLoading(); alert('File tidak sesuai kategori'); this.value=''; }
    });

    // --- DELETE HANDLER (SUDAH DIPERBAIKI) ---
    $(document).on('click', '.btn-delete-gallery', function(e){
      e.preventDefault();
      var $btn = $(this);
      if ($btn.data('busy')) return;
      var kindFolder = String($btn.data('kind')||'');
      var name = String($btn.data('name')||'');
      if (!kindFolder || !name) return;

    // --- LOGIKA POTONG NAMA (Biar Rapi) ---
    var displayName = name;
    if (name.length > 25) {
        // Ambil 10 huruf depan + "..." + 8 huruf belakang (biar ekstensi file tetap kelihatan)
        displayName = name.substring(0, 10) + '...' + name.slice(-8);
    }
    // --------------------------------------

    // Gunakan 'displayName' untuk Tampilan, tapi tetap pakai 'name' asli untuk URL penghapusan
    showToastConfirm('Hapus file "'+displayName+'" dari gallery?', function(){
      $btn.data('busy', true);
      showLoading();
      var url = '/api/gallery/' + encodeURIComponent(kindFolder) + '/' + encodeURIComponent(name);
      var headers = token ? { 'Authorization': 'Bearer ' + token } : {};
      $.ajax({ url: url, method: 'DELETE', headers: headers })
        .always(function(){ hideLoading(); $btn.data('busy', false); try { if (window.galleryRefreshAll) { window.galleryRefreshAll(); } else { refreshAll(); } } catch(e){ refreshAll(); } });
    });
  });

  $(document).off('shown.bs.modal.generateFix').on('shown.bs.modal.generateFix', '#generateModal', function(){ $(this).attr('aria-hidden','false'); });
  $(document).off('hidden.bs.modal.generateFix').on('hidden.bs.modal.generateFix', '#generateModal', function(){ $(this).attr('aria-hidden','true'); });
  } // Tutup kurung ini dari 'if ($('#galleryImages').length ...)' di atasnya

  // Create Video: upload handlers & create payload
  if ($('#createVideoBtn').length) {
    var token = localStorage.getItem('vg_token');
    var createState = window.createState || (window.App && window.App.state && window.App.state.createState);
    var textDefaults = window.textDefaults || (window.App && window.App.state && window.App.state.textDefaults);
    var previewPlaying = false;
    window.layerCounter = window.layerCounter || 1;

    
    function timelineScale(){ var z = parseFloat($('#timelineZoom').val() || '40'); return isFinite(z) ? z : 40; }
    function timingOf(type,url){ if (type==='base') return createState.timing.base || {start:0, duration:getProjectDuration()}; if (type==='audio') return createState.timing.audio || {start:0, duration:getProjectDuration()}; if (type==='overlayVideo') return createState.timing.overlayVideos[url] || {start:0, duration:getProjectDuration()}; if (type==='image') return createState.timing.overlayImages[url] || {start:0, duration:getProjectDuration()}; if (type==='sticker') return createState.timing.stickers[url] || {start:0, duration:getProjectDuration()}; return {start:0, duration:getProjectDuration()}; }
    function setTiming(type,url,s,d){ if (type==='base'){ createState.timing.base = { start:s, duration:d }; } else if (type==='audio'){ createState.timing.audio = { start:s, duration:d }; } else if (type==='overlayVideo'){ createState.timing.overlayVideos[url] = { start:s, duration:d }; } else if (type==='image'){ createState.timing.overlayImages[url] = { start:s, duration:d }; } else if (type==='sticker'){ createState.timing.stickers[url] = { start:s, duration:d }; } }
    var rafId = 0;
    function setScrubberTime(t){ scrubberTime = Math.max(0, Math.min(getProjectDuration(), t)); updateScrubberPosition(); window.App.ui.preview.syncTime(); }
    function updateScrubberPosition(){ var scale = timelineScale(); $('#timelineScrubber').css({ left: Math.round(scrubberTime*scale)+'px' }); }
    function syncPreviewTime(){ return window.App.ui.preview.syncTime(); }
    
    timelineScale = function(){ return window.App.ui.timeline.timelineScale.apply(window.App.ui.timeline, arguments); };
    timingOf = function(){ return window.App.ui.timeline.timingOf.apply(window.App.ui.timeline, arguments); };
    setTiming = function(){ return window.App.ui.timeline.setTiming.apply(window.App.ui.timeline, arguments); };
    roundTo = function(){ return window.App.ui.timeline.roundTo.apply(window.App.ui.timeline, arguments); };
    setScrubberTime = function(){ return window.App.ui.timeline.setScrubberTime.apply(window.App.ui.timeline, arguments); };
    updateScrubberPosition = function(){ return window.App.ui.timeline.updateScrubberPosition.apply(window.App.ui.timeline, arguments); };
    rafUpdateScrubber = function(){ return window.App.ui.timeline.rafUpdateScrubber.apply(window.App.ui.timeline, arguments); };
    renderTimeline = function(){ return window.App.ui.timeline.render.apply(window.App.ui.timeline, arguments); };
    toTopLeft = function(){ return window.App.ui.layers.toTopLeft.apply(window.App.ui.layers, arguments); };
    getAspectFromElement = function(){ return window.App.ui.layers.getAspectFromElement.apply(window.App.ui.layers, arguments); };
    enableDrag = function(){ return window.App.ui.layers.enableDrag.apply(window.App.ui.layers, arguments); };
    assignLayerMeta = function(){ return window.App.ui.layers.assignLayerMeta.apply(window.App.ui.layers, arguments); };
    boxLabel = function(){ return window.App.ui.layers.boxLabel.apply(window.App.ui.layers, arguments); };
    refreshLayersPanel = function(){ return window.App.ui.layers.refreshLayersPanel.apply(window.App.ui.layers, arguments); };
    $('#finalDurationSelect').on('change', function(){ getProjectDuration(); renderTimeline(); });

    // Navigasi panel kiri: tampilkan satu panel per waktu agar tidak terlalu panjang
    (function initToolsNav(){
      var $assets = $('#panelAssets'), $text = $('#panelText'), $layers = $('#panelLayers'), $opts = $('#panelOptions');
      function showPanel(sel){
        $assets.hide(); $text.hide(); $layers.hide(); $opts.hide();
        $(sel).show();
      }
      // Default: tampilkan Assets
      showPanel('#panelAssets');
      // Handler klik tab
      $('.tools-nav a').on('click', function(e){
        e.preventDefault();
        var tgt = $(this).data('target');
        $('.tools-nav li').removeClass('active');
        $(this).parent().addClass('active');
        showPanel(tgt);
      });
    })();

    // Sub-tab di panel Text (Teks vs Background)
    (function initTextSubTabs(){
      function showSub(sel){ $('#textTabProps').hide(); $('#textTabBackground').hide(); $(sel).show(); }
      showSub('#textTabProps');
      $('#panelText .subtools-nav a').on('click', function(e){
        e.preventDefault();
        var tgt = $(this).data('target');
        $('#panelText .subtools-nav li').removeClass('active');
        $(this).parent().addClass('active');
        showSub(tgt);
      });
    })();

    // Drag & drop untuk overlay/stiker/text di area preview
    var $wrapper = $('.preview-wrapper');
    var OUTPUT_W = 1080, OUTPUT_H = 1920; // resolusi final
    // Snap guides
    var $guideX = $('<div class="snap-guide-x" style="display:none;"></div>');
    var $guideY = $('<div class="snap-guide-y" style="display:none;"></div>');
    $wrapper.append($guideX).append($guideY);

    // Tampilkan/sempunyikan pesan kosong di preview
    function updatePreviewEmptyState(){ return window.App.ui.preview.updateEmpty(); }

    function colorToHex(){ return window.App.utils.text.colorToHex.apply(window.App.utils.text, arguments); }

    function wrapTextForBox(){ return window.App.utils.text.wrapTextForBox.apply(window.App.utils.text, arguments); }

    function parseCssColorToRgba(){ return window.App.utils.text.parseCssColorToRgba.apply(window.App.utils.text, arguments); }

    function drawRoundedRect(){ return window.App.utils.text.drawRoundedRect.apply(window.App.utils.text, arguments); }


    async function convertTextLayersToImages(layout){
      var rectW = $wrapper[0].getBoundingClientRect();
      var sx = OUTPUT_W / rectW.width;
      var sy = OUTPUT_H / rectW.height;
      var newLayers = (layout.layers||[]).filter(function(it){ return it.type !== 'text' && it.type !== 'rect'; });
      var tasks = [];
      $('.preview-wrapper .resizable-box .overlay-text').each(function(){
        var $t = $(this);
        var $box = $t.closest('.resizable-box');
        var rectE = ($box.length ? $box[0].getBoundingClientRect() : $t[0].getBoundingClientRect());
        var x = Math.round((rectE.left - rectW.left) * sx);
        var y = Math.round((rectE.top - rectW.top) * sy);
        var w = Math.round(rectE.width * sx);
        var h = Math.round(rectE.height * sy);
        var txt = $t.text();
        var font = ($t.css('font-family') || 'Arial');
        var sizePx = parseInt(($t.css('font-size')||'24').replace('px',''),10)||24;
        var sizeOut = Math.max(10, Math.round(sizePx * sy));
        var color = $t.css('color') || '#ffffff';
        var align = ($t.css('text-align')||'left').toLowerCase();
        var bg = $t.css('background-color') || 'rgba(0,0,0,0)';
        var padLeft = parseInt(($t.css('padding-left')||'8').replace('px',''),10)||8;
        var padTop = parseInt(($t.css('padding-top')||String(padLeft)).replace('px',''),10)||padLeft;
        var padL = Math.max(0, Math.round(padLeft * sy));
        var padT = Math.max(0, Math.round(padTop * sy));
        var radiusPx = parseInt(($t.css('border-radius')||'0').replace('px',''),10)||0;
        var rad = Math.max(0, Math.round(radiusPx * sy));
        var canvas = document.createElement('canvas');
        canvas.width = Math.max(1, w);
        canvas.height = Math.max(1, h);
        var ctx = canvas.getContext('2d');
        ctx.clearRect(0,0,canvas.width,canvas.height);
        var rgba = parseCssColorToRgba(bg);
        if (rgba.a > 0) {
          ctx.fillStyle = 'rgba('+rgba.r+','+rgba.g+','+rgba.b+','+rgba.a+')';
          drawRoundedRect(ctx, 0, 0, canvas.width, canvas.height, rad);
          ctx.fill();
        }
        ctx.fillStyle = color;
        ctx.textBaseline = 'top';
        ctx.font = sizeOut + 'px ' + font;
        var innerW = Math.max(1, canvas.width - padL*2);
        var wrapped = wrapTextForBox(txt, font, sizeOut, innerW);
        var lines = String(wrapped).split('\n');
        var lhCss = parseFloat($t.css('line-height'));
        if (!isFinite(lhCss) || lhCss <= 0) lhCss = sizePx * 1.2;
        var lineSpacing = Math.max(0, Math.round((lhCss - sizePx) * sy));
        var lh = sizeOut + lineSpacing;
        for (var i=0;i<lines.length;i++){
          var line = lines[i];
          var tw = Math.round(ctx.measureText(line).width);
          var ox = (align==='center') ? Math.round((canvas.width - tw)/2) : (align==='right' ? Math.round(canvas.width - tw - padL) : padL);
          var oy = padT + i * lh;
          ctx.fillText(line, ox, oy);
        }
        var p = new Promise(function(resolve){
          canvas.toBlob(async function(blob){
            if (!blob) { resolve(); return; }
            var url = await window.App.upload.uploadBlob(blob, 'text-'+Date.now()+'.png', 'text');
            if (url) { newLayers.push({ type:'image', role:'overlay', src:url, x:x, y:y, w:w, h:h }); }
            resolve();
          }, 'image/png');
        });
        tasks.push(p);
      });
      await Promise.all(tasks);
      layout.layers = newLayers;
      return layout;
    }

    // Render daftar aset (nama + hapus)
    function renderAssetLists(){ return window.App.ui.gallery.renderAssetLists(); }

    function removeOverlayByUrl(){ return window.App.ui.gallery.removeOverlayByUrl.apply(window.App.ui.gallery, arguments); }

    function makeResizableBox($el){ return window.App.ui.preview.makeResizableBox($el); }
    // Aktifkan resizable untuk elemen awal di preview (gambar & teks)
    $('.preview-wrapper .overlay-image, .preview-wrapper .overlay-text').each(function(){
      var $el = $(this);
      makeResizableBox($el);
    });
    // Pada load awal, kemungkinan belum ada konten
    updatePreviewEmptyState();

    function gatherLayout(){ return window.App.state.layout.gather(); }

    function selectBox($box){ return window.App.ui.preview.selectBox($box); }
    function duplicateBox($box){ return window.App.ui.preview.duplicateBox($box); }
    function removeBox($box){ return window.App.ui.preview.removeBox($box); }
    

    window.App.ui.layers.bind();
    if (window.App && window.App.ui && window.App.ui.preview && window.App.ui.preview.bindInteractions) {
      window.App.ui.preview.bindInteractions();
    }
    refreshLayersPanel();

    function uploadFile(){
      if (window.App && window.App.upload && window.App.upload.uploadFile) {
        return window.App.upload.uploadFile.apply(window.App.upload, arguments);
      }
    }

    // Bind inputs
    $('#baseVideoFile').on('change', function(){
      uploadFile($(this), 'video', $('#baseVideoInfo'), false, function(url){
        createState.baseVideoUrl = url;
        ensureTiming('base');
        renderTimeline();
      });
    });
    $('#overlayVideoFile').on('change', function(){
      uploadFile($(this), 'overlayVideo', $('#overlayVideoInfo'), false, function(url){
        ensureTiming('overlayVideo', url);
        renderTimeline();
      });
    });
    $('#bgMusicFile').on('change', function(){
      uploadFile($(this), 'audio', $('#bgMusicInfo'), false, function(url){
        createState.bgMusicUrl = url;
        createState.names.bgMusic = createState.names.bgMusic || 'Musik 1';
        // play musik dengan volume slider
          var $player = $('#bgMusicPlayer');
          if ($player.length === 0) {
          $player = $('<audio id="bgMusicPlayer" loop preload="metadata"></audio>');
            $('body').append($player);
          }
          $player.attr('src', url);
          try {
            var vol = parseFloat($('#musicVolumeRange').val() || '1');
            $player.prop('volume', vol);
            var el = $player.get(0);
            el.pause();
            el.removeAttribute('src');
            el.load();
            $player.attr('src', url);
            el.load();
            // Jangan auto-play audio; hanya play saat tombol Play Preview ditekan
          } catch(e) {}
        renderAssetLists();
        ensureTiming('audio');
        renderTimeline();
      });
    });
    $('#overlayImagesFiles').on('change', function(){
      // batas maksimal 2 gambar overlay
      var existing = createState.overlayImages.length;
      var files = Array.prototype.slice.call(this.files || []);
      if (!files.length) return;
      var allowed = Math.max(0, 2 - existing);
      if (allowed <= 0) {
        $('#overlayImagesInfo').text('Maksimum 2 overlay images');
        return;
      }
      var toUpload = files.slice(0, allowed);
      uploadFile($(this), 'image', $('#overlayImagesInfo'), true, function(url){
        createState.overlayImages.push(url);
        $('#overlayImagesInfo').text('Uploaded ' + createState.overlayImages.length + ' image(s)');
        ensureTiming('image', url);
        renderTimeline();
      }, toUpload);
    });
    $('#stickerFile').on('change', function(){
      // batas maksimal 5 stiker
      var existing = createState.stickers.length;
      var files = Array.prototype.slice.call(this.files || []);
      if (!files.length) return;
      var allowed = Math.max(0, 5 - existing);
      if (allowed <= 0) { $('#stickerInfo').text('Maksimum 5 stiker'); return; }
      var toUpload = files.slice(0, allowed);
      uploadFile($(this), 'sticker', $('#stickerInfo'), true, function(url){
        createState.stickers.push(url);
        $('#stickerInfo').text('Uploaded ' + createState.stickers.length + ' sticker(s)');
        ensureTiming('sticker', url);
        renderTimeline();
      }, toUpload);
    });

    var wizardSteps = ['base','overlayVideo','imagesStickers','music','text'];
    var wizardIndex = -1;
    function setWizard(i){
      wizardIndex = Math.max(0, Math.min(wizardSteps.length-1, i));
      $('#wizardNav li').removeClass('active');
      $('#wizardNav a').each(function(idx){ if (idx === wizardIndex) $(this).parent().addClass('active'); });
      $('.assets-step').hide();
      $('#panelText').hide();
      if (wizardSteps[wizardIndex] === 'base') { $('#stepBase').show(); }
      else if (wizardSteps[wizardIndex] === 'overlayVideo') { $('#stepOverlayVideo').show(); }
      else if (wizardSteps[wizardIndex] === 'imagesStickers') { $('#stepImagesStickers').show(); }
      else if (wizardSteps[wizardIndex] === 'music') { $('#stepMusic').show(); }
      else if (wizardSteps[wizardIndex] === 'text') { $('#panelText').show(); }
      $('#wizardHint').toggle(wizardIndex < 0);
    }
    $('#wizardNav a').on('click', function(e){ e.preventDefault(); var step = String($(this).data('step')||''); var idx = wizardSteps.indexOf(step); if (idx >= 0) setWizard(idx); });
    $('#wizardPrev').on('click', function(e){ e.preventDefault(); if (wizardIndex <= 0) return; setWizard(wizardIndex - 1); });
    $('#wizardNext').on('click', function(e){ e.preventDefault(); if (wizardIndex < 0) { setWizard(0); return; } if (wizardIndex >= wizardSteps.length-1) return; setWizard(wizardIndex + 1); });
    setWizard(-1);

    // Picker Gallery
    function openGalleryPicker(){ return window.App.ui.gallery.openPicker.apply(window.App.ui.gallery, arguments); }

    function addAssetFromUrl(){ return window.App.ui.gallery.addAssetFromUrl.apply(window.App.ui.gallery, arguments); }

    $('#chooseBaseVideoFromGalleryBtn').on('click', function(){ openGalleryPicker('video', false, 1, function(urls){ addAssetFromUrl('video', urls[0]); }); });
    $('#chooseOverlayVideoFromGalleryBtn').on('click', function(){ openGalleryPicker('video', false, 1, function(urls){ addAssetFromUrl('overlayVideo', urls[0]); }); });
    $('#chooseOverlayImagesFromGalleryBtn').on('click', function(){ var allowed = Math.max(0, 5 - (createState.overlayImages.length||0)); if (allowed<=0) { if (typeof showToast==='function') showToast('Maksimum 5 images'); return; } openGalleryPicker('image', false, 1, function(urls){ if (urls && urls.length){ addAssetFromUrl('image', urls[0]); if (typeof showToast==='function') showToast('Gambar ditambahkan'); } }); });
    $('#chooseStickerFromGalleryBtn').on('click', function(){ var allowed = Math.max(0, 5 - (createState.stickers.length||0)); if (allowed<=0) { if (typeof showToast==='function') showToast('Maksimum 5 stiker'); return; } openGalleryPicker('sticker', true, allowed, function(urls){ urls.forEach(function(u){ addAssetFromUrl('sticker', u); if (typeof showToast==='function') showToast('Stiker ditambahkan'); }); }); });
    $('#chooseBgMusicFromGalleryBtn').on('click', function(){ openGalleryPicker('audio', false, 1, function(urls){ addAssetFromUrl('audio', urls[0]); }); });
    $(function(){ renderTimeline(); });

    function triggerLocalUpload(kind, multiple){ return window.App.upload.triggerLocalUpload(kind, multiple); }
    function bindAndUpload($input, removeAfter){ var kind = window.currentDrawerType === 'overlay' ? 'overlayVideo' : window.currentDrawerType === 'images' ? 'image' : window.currentDrawerType === 'stickers' ? 'sticker' : window.currentDrawerType === 'music' ? 'audio' : 'video'; var multiple = (kind==='image' || kind==='sticker'); return window.App.upload.bindAndUpload($input, kind, multiple, removeAfter); }
    var currentDrawerType = null;
    function markActive($btn){ $('.tool-item').removeClass('active'); $btn.addClass('active'); setTimeout(function(){ $btn.removeClass('active'); }, 800); }
    function shortName(name){ var s=String(name||''); var m=40; if(s.length<=m) return s; var i=s.lastIndexOf('.'); var ext=''; if(i>0){ ext=s.slice(i); s=s.slice(0,i);} return s.slice(0,22)+'…'+s.slice(-12)+(ext||''); }
    function renderDrawerList(){ return window.App.ui.drawer.renderList.apply(window.App.ui.drawer, arguments); }
    window.openDrawer = function(){ return window.App.ui.drawer.open.apply(window.App.ui.drawer, arguments); };
    $('#drawerCloseBtn').on('click', function(){ $('#editDrawer').hide(); });
    $(document).on('click', '#iconBaseLocal', function(){ markActive($(this)); window.openDrawer('base'); });
    $(document).on('click', '#iconOverlayLocal', function(){ markActive($(this)); window.openDrawer('overlay'); });
    $(document).on('click', '#iconImagesLocal', function(){ markActive($(this)); window.openDrawer('images'); });
    $(document).on('click', '#iconStickersLocal', function(){ markActive($(this)); window.openDrawer('stickers'); });
    $(document).on('click', '#iconMusicLocal', function(){ markActive($(this)); window.openDrawer('music'); });
    $(document).on('click', '#iconText', function(){ markActive($(this)); window.openDrawer('text'); });
    $(document).on('click', '.tool-item', function(){
      var id = this.id || '';
      var type = null;
      if (id === 'iconBaseLocal') type = 'base';
      else if (id === 'iconOverlayLocal') type = 'overlay';
      else if (id === 'iconImagesLocal') type = 'images';
      else if (id === 'iconStickersLocal') type = 'stickers';
      else if (id === 'iconMusicLocal') type = 'music';
      else if (id === 'iconText') type = 'text';
      if (type){ markActive($(this)); window.openDrawer(type); }
    });

    
    $(document).off('input.dw_text_sync').on('input.dw_text_sync', '#dwText', function(){ var $b=window.getSelectedBox?window.getSelectedBox():null; var $t=$b&&$b.length?$b.find('.overlay-text').first():null; if($t&&$t.length){ $t.text($(this).val()); } });
    $(document).off('change.dw_font_sync').on('change.dw_font_sync', '#dwFont', function(){ var $b=window.getSelectedBox?window.getSelectedBox():null; var $t=$b&&$b.length?$b.find('.overlay-text').first():null; if($t&&$t.length){ $t.css('font-family', $(this).val()); } });
    $(document).off('input.dw_size_sync').on('input.dw_size_sync', '#dwSize', function(){ var val=parseInt($(this).val()||'24',10)||24; var $b=window.getSelectedBox?window.getSelectedBox():null; var $t=$b&&$b.length?$b.find('.overlay-text').first():null; if($t&&$t.length){ $t.css('font-size', val+'px'); } });
    $(document).off('input.dw_color_sync change.dw_color_sync').on('input.dw_color_sync change.dw_color_sync', '#dwColor', function(){ var $b=window.getSelectedBox?window.getSelectedBox():null; var $t=$b&&$b.length?$b.find('.overlay-text').first():null; if($t&&$t.length){ $t.css('color', $(this).val()); } });
    $(document).off('change.dw_align_sync').on('change.dw_align_sync', '#dwAlign', function(){ var $b=window.getSelectedBox?window.getSelectedBox():null; var $t=$b&&$b.length?$b.find('.overlay-text').first():null; if($t&&$t.length){ $t.css('text-align', String($(this).val()||'Center').toLowerCase()); } });
    $(document).off('input.dw_bg_sync change.dw_bg_sync').on('input.dw_bg_sync change.dw_bg_sync', '#dwBgType, #dwBgColor, #dwBgOpacity', function(){ var $b=window.getSelectedBox?window.getSelectedBox():null; var $t=$b&&$b.length?$b.find('.overlay-text').first():null; if($t&&$t.length){ try{ window.App.utils.text.applyTextBackground($t, $('#dwBgType').val(), $('#dwBgColor').val(), parseFloat($('#dwBgOpacity').val()||'0.4')); }catch(e){} } });
    $(document).off('click.dw_add_text_btn').on('click.dw_add_text_btn', '#dwAddTextBtn', function(e){ e.preventDefault(); var txt=($('#dwText').val()||'Teks'); var font=($('#dwFont').val()||'Roboto'); var size=parseInt($('#dwSize').val()||'24',10)||24; var color=($('#dwColor').val()||'#1e40af'); var align=($('#dwAlign').val()||'Center'); var bgType=($('#dwBgType').val()||'none'); var bgColor=($('#dwBgColor').val()||'#000000'); var bgOpacity=parseFloat($('#dwBgOpacity').val()||'0.4'); if (typeof addOverlayText==='function') addOverlayText(txt,font,size,color,align,bgType,bgColor,bgOpacity); });
    $('#textModalConfirmBtn').on('click', function(){ var txt = ($('#tmText').val()||'Promo Sale!'); var font = ($('#tmFont').val()||'Roboto'); var size = parseInt($('#tmSize').val()||'24',10)||24; var color = ($('#tmColor').val()||'#1e40af'); var align = ($('#tmAlign').val()||'Center'); var bgType = ($('#tmBgType').val()||'none'); var bgColor = ($('#tmBgColor').val()||'#000000'); var bgOpacity = parseFloat($('#tmBgOpacity').val()||'0.4'); addOverlayText(txt, font, size, color, align, bgType, bgColor, bgOpacity); $('#textModal').modal('hide'); });
    function addOverlayText(txt, font, size, color, align, bgType, bgColor, bgOpacity){
      if (window.__textAddLock) { return; }
      window.__textAddLock = true; setTimeout(function(){ window.__textAddLock = false; }, 300);
      try { console.debug('addOverlayText', { txt, font, size, color, align, bgType, bgColor, bgOpacity }); } catch(e){}
      var $wrap = $('.preview-wrapper');
      if (!$wrap.length) { return; }
      var count = $wrap.find('.overlay-text').length;
      if (count >= 5) { if (typeof showToast==='function') showToast('Maksimum 5 teks'); return; }
      var rectW = $wrap[0].getBoundingClientRect();
      var $text = $('<div class="overlay-text" data-uploaded="true"></div>').text(String(txt||'Teks'));
      $text.css({ 'font-family': (font||'Roboto'), 'font-size': (parseInt(size,10)||24) + 'px', 'color': (color||'#1e40af'), 'text-align': String(align||'center').toLowerCase() });
      try { applyTextBackground($text, bgType, bgColor, bgOpacity); } catch(e) {}
      $wrap.append($text);
      var $box;
      try { $box = window.makeResizableBox ? window.makeResizableBox($text) : null; } catch(e) { $box = null; }
      if (!$box || !$box.length) {
        var r0 = $text[0].getBoundingClientRect();
        var w0 = Math.max(120, Math.round(r0.width||120));
        var h0 = Math.max(40, Math.round(r0.height||40));
        var nl0 = Math.round(rectW.width/2 - w0/2);
        var nt0 = Math.round(rectW.height/2 - h0/2);
        var $box2 = $('<div class="resizable-box"></div>');
        $box2.css({ left: nl0 + 'px', top: nt0 + 'px', width: w0 + 'px', height: h0 + 'px', 'z-index': (10 + $('.preview-wrapper .resizable-box').length + 1) });
        $text.css({ position: 'absolute', left: '0px', top: '0px', width: '100%', height: '100%' });
        $wrap.append($box2);
        $box2.append($text);
        if (typeof assignLayerMeta==='function') assignLayerMeta($box2);
        var $hSE = $('<div class="resize-handle rh-se"></div>'); var $hSW = $('<div class="resize-handle rh-sw"></div>'); var $hNE = $('<div class="resize-handle rh-ne"></div>'); var $hNW = $('<div class="resize-handle rh-nw"></div>');
        $box2.append($hSE, $hSW, $hNE, $hNW);
        if (typeof enableDrag==='function') enableDrag($box2);
        $box = $box2;
        if (typeof refreshLayersPanel==='function') refreshLayersPanel();
        if (typeof selectBox==='function') selectBox($box2);
      } else {
        setTimeout(function(){
          var r = $text[0].getBoundingClientRect();
          var w = Math.max(120, Math.round(r.width||120));
          var h = Math.max(40, Math.round(r.height||40));
          $box.css({ width: w + 'px', height: h + 'px' });
          var nl = Math.round(rectW.width/2 - w/2);
          var nt = Math.round(rectW.height/2 - h/2);
          $box.css({ left: nl + 'px', top: nt + 'px' });
          updatePreviewEmptyState();
          if (typeof refreshLayersPanel==='function') refreshLayersPanel();
          if (typeof selectBox==='function') selectBox($box);
        }, 0);
      }
      updatePreviewEmptyState();
      try { if (window.showToast) window.showToast('Teks ditambahkan'); } catch(e){}
    }
    window.addOverlayText = addOverlayText;
    
    $('#gaBase').on('click', function(){ $('#galleryActionModal').modal('hide'); openGalleryPicker('video', false, 1, function(urls){ addAssetFromUrl('video', urls[0]); }); });
    $('#gaOverlay').on('click', function(){ $('#galleryActionModal').modal('hide'); openGalleryPicker('video', false, 1, function(urls){ addAssetFromUrl('overlayVideo', urls[0]); }); });
    $('#gaImages').on('click', function(){ var allowed = Math.max(0, 2 - (createState.overlayImages.length||0)); if (allowed<=0) { alert('Maksimum 2 overlay images'); return; } $('#galleryActionModal').modal('hide'); openGalleryPicker('image', false, 1, function(urls){ if (urls && urls.length){ addAssetFromUrl('image', urls[0]); } }); });
    $('#gaStickers').on('click', function(){ var allowed = Math.max(0, 5 - (createState.stickers.length||0)); if (allowed<=0) { alert('Maksimum 5 stiker'); return; } $('#galleryActionModal').modal('hide'); openGalleryPicker('sticker', true, allowed, function(urls){ urls.forEach(function(u){ addAssetFromUrl('sticker', u); }); }); });
    $('#gaMusic').on('click', function(){ $('#galleryActionModal').modal('hide'); openGalleryPicker('audio', false, 1, function(urls){ addAssetFromUrl('audio', urls[0]); }); });

    // Tambah teks overlay agar muncul di preview
    $('#addTextBtn').on('click', function(e){
      e.preventDefault();
      var $wrap = $('.preview-wrapper');
      var rectW = $wrap[0].getBoundingClientRect();
      var $panel = $('#panelText .text-props');
      var txt = ($panel.find('input[type="text"]').val() || 'Your Text');
      var font = ($panel.find('select').eq(0).val() || 'Roboto');
      var size = parseInt($panel.find('input[type="number"]').val() || '24', 10) || 24;
      var color = ($panel.find('input[type="color"]').val() || '#ffffff');
      var align = ($panel.find('select').eq(1).val() || 'Center');

      var $text = $('<div class="overlay-text" data-uploaded="true"></div>').text(txt);
      $text.css({
        'font-family': font,
        'font-size': size + 'px',
        'color': color,
        'text-align': align.toLowerCase()
      });
      // Terapkan background sesuai kontrol
      var bgType = ($('#textBgType').val() || textDefaults.bgType);
      var bgColor = ($('#textBgColor').val() || textDefaults.bgColor);
      var bgOpacity = parseFloat($('#textBgOpacity').val() || textDefaults.bgOpacity);
      applyTextBackground($text, bgType, bgColor, bgOpacity);
      $wrap.append($text);
      var $box = makeResizableBox($text);
      setTimeout(function(){
        var r = $text[0].getBoundingClientRect();
        var w = Math.max(120, Math.round(r.width));
        var h = Math.max(40, Math.round(r.height));
        $box.css({ width: w + 'px', height: h + 'px' });
        var nl = Math.round(rectW.width/2 - w/2);
        var nt = Math.round(rectW.height/2 - h/2);
        $box.css({ left: nl + 'px', top: nt + 'px' });
        updatePreviewEmptyState();
        refreshLayersPanel();
        selectBox($box);
      }, 0);
    });

    // Helper: konversi hex ke rgb
    function hexToRgb(){ return window.App.utils.text.hexToRgb.apply(window.App.utils.text, arguments); }
    function applyTextBackground(){ return window.App.utils.text.applyTextBackground.apply(window.App.utils.text, arguments); }

    // Ikat kontrol Text agar update live pada seleksi
    function getSelectedText(){ var $box = (window.getSelectedBox ? window.getSelectedBox() : null); if ($box && $box.length) { var $t = $box.find('.overlay-text').first(); if ($t.length) return $t; } return null; }
    $('#panelText .text-props input[type="text"]').on('input', function(){
      var $t = getSelectedText();
      if ($t) { $t.text($(this).val()); }
      else { textDefaults.text = $(this).val(); }
    });
    $('#panelText .text-props select').eq(0).on('change', function(){
      var val = $(this).val(); var $t = getSelectedText();
      if ($t) { $t.css('font-family', val); }
      else { textDefaults.font = val; }
    });
    $('#panelText .text-props input[type="number"]').on('input', function(){
      var val = parseInt($(this).val()||'24',10)||24; var $t = getSelectedText();
      if ($t) { $t.css('font-size', val + 'px'); var $box=$t.closest('.resizable-box'); /* biarkan ukuran manual */ }
      else { textDefaults.size = val; }
    });
    $('#panelText .text-props input[type="color"]').on('change input', function(){
      var val = $(this).val(); var $t = getSelectedText();
      if ($t) { $t.css('color', val); }
      else { textDefaults.color = val; }
    });
    $('#panelText .text-props select').eq(1).on('change', function(){
      var val = ($(this).val()||'Center').toLowerCase(); var $t = getSelectedText();
      if ($t) { $t.css('text-align', val); }
      else { textDefaults.align = val; }
    });
    // Background controls
    $('#textBgType, #textBgColor, #textBgOpacity').on('change input', function(){
      var $t = getSelectedText();
      var type = $('#textBgType').val();
      var color = $('#textBgColor').val();
      var op = parseFloat($('#textBgOpacity').val()||'0.4');
      if ($t) { applyTextBackground($t, type, color, op); }
      else { textDefaults.bgType = type; textDefaults.bgColor = color; textDefaults.bgOpacity = op; }
    });

    // Hapus aset via daftar (base/overlay/stiker)
    $(document).on('click', '.asset-del', function(e){
      e.preventDefault();
      var $li = $(this).closest('li.asset-item');
      var type = $li.attr('data-type');
      var url = $li.attr('data-url');
      if (type === 'base') {
        // Hapus base video
        createState.baseVideoUrl = null;
        createState.names.baseVideo = null;
        var $vid = $('#previewVideo');
        try { $vid.get(0).pause(); } catch(e) {}
        $vid.attr('src', '');
        $vid.hide();
        $('#baseVideoInfo').text('');
        updatePreviewEmptyState();
        renderAssetLists();
        if ($('#editDrawer').is(':visible')) { renderDrawerList(currentDrawerType); }
      } else if (type === 'overlayVideo' || type === 'image' || type === 'sticker') {
        removeOverlayByUrl(type, url);
      } else if (type === 'bgm') {
        // Hapus musik latar
        var $audio = $('#bgMusicPlayer');
        if ($audio.length) {
          try { $audio.get(0).pause(); } catch(e) {}
          $audio.attr('src', '');
        }
        createState.bgMusicUrl = null;
        createState.names.bgMusic = null;
        $('#bgMusicInfo').text('');
        renderAssetLists();
        if ($('#editDrawer').is(':visible')) { renderDrawerList(currentDrawerType); }
      }
    });

    // Rename inline pada daftar aset
    $(document).on('keydown', '.asset-name', function(e){ if (e.key === 'Enter') { e.preventDefault(); $(this).blur(); } });
    $(document).on('blur', '.asset-name', function(){
      var $li = $(this).closest('li.asset-item');
      var type = $li.attr('data-type');
      var url = $li.attr('data-url');
      var text = ($(this).text() || '').trim();
      if (!text) return;
      if (type === 'base') createState.names.baseVideo = text;
      else if (type === 'bgm') createState.names.bgMusic = text;
      else if (type === 'overlayVideo') createState.names.overlayVideos[url] = text;
      else if (type === 'image') createState.names.overlayImages[url] = text;
      else if (type === 'sticker') createState.names.stickers[url] = text;
      renderAssetLists();
    });

    // Tombol Play Preview: bersihkan ikon/handle
    $('#playPreviewBtn').on('click', function(){
      var $btn = $(this);
      var $vid = $('#previewVideo');
      var $ov = $('.preview-wrapper .overlay-video');
      var $audio = $('#bgMusicPlayer');
      if (!previewPlaying) {
        previewPlaying = true;
        $('.preview-wrapper').addClass('preview-mode');
        $('.preview-wrapper .resizable-box').removeClass('selected');
        try { var v = $vid.get(0); v.currentTime = 0; v.play().catch(function(){}); } catch(e) {}
        $ov.each(function(){ try { this.currentTime = 0; this.play(); } catch(e){} });
        if ($audio.length) { try { var a=$audio.get(0); a.currentTime=0; a.play(); } catch(e){} }
        $btn.html('<span class="glyphicon glyphicon-pause"></span>');
      } else {
        previewPlaying = false;
        $('.preview-wrapper').removeClass('preview-mode');
        try { var v2=$vid.get(0); v2.pause(); } catch(e) {}
        $ov.each(function(){ try { this.pause(); } catch(e){} });
        if ($audio.length) { try { var a2=$audio.get(0); a2.pause(); } catch(e){} }
        $btn.html('<span class="glyphicon glyphicon-play"></span>');
      }
    });

    // Render awal daftar aset
    renderAssetLists();

    // Create button (support tombol header)
    $(document).on('click', '#createVideoBtn, #createVideoBtnCard, #createVideoBtnHeader', async function(){
      var title = ($('#videoName').val() || '').trim();
      if (!title) { alert('Isi nama video terlebih dahulu'); return; }
      var durStr = $('#finalDurationSelect').val();
      if (!durStr) { alert('Pilih durasi final (8/10/15 detik)'); return; }
      var durationSec = parseInt(durStr, 10);
      if (!createState.baseVideoUrl) { alert('Base video wajib di-upload terlebih dahulu'); return; }
      if (!token) { window.location.href = 'login.html'; return; }
      var layout = gatherLayout();
      try { layout = await convertTextLayersToImages(layout); } catch(e) {}
      var $bc = $('#blurCheck'); var $br = $('#blurRange'); var $dbc = $('#dwBlurCheck'); var $dbr = $('#dwBlurRange');
      var options = {
        blur: {
          enabled: ($bc.length ? $bc.is(':checked') : $dbc.is(':checked')),
          intensity: parseInt((($br.length ? $br.val() : $dbr.val()) || '0'), 10) || 0
        },
        layout: layout,
        durationSeconds: durationSec,
        volumes: {
          music: parseFloat($('#musicVolumeRange').val() || '1') || 0,
          overlayVideo: parseFloat($('#overlayVideoVolumeRange').val() || '1') || 0
        }
      };
      var assets = {
        baseVideoUrl: createState.baseVideoUrl,
        bgMusicUrl: createState.bgMusicUrl,
        overlayImages: createState.overlayImages,
        stickers: createState.stickers,
        overlayVideos: createState.overlayVideos
      };

      // Tampilkan modal loading selama proses generate
      try { $('#generateModal').modal({ backdrop: 'static', keyboard: false }); } catch(e) {}
      function cleanupMedia(){
        try { var pv = $('#previewVideo'); if (pv.length) { pv.get(0).pause(); pv.attr('src',''); pv.get(0).load(); } } catch(e){}
        $('.preview-wrapper .overlay-video').each(function(){ try { this.pause(); $(this).attr('src',''); this.load(); } catch(e){} });
        try { var ap = $('#bgMusicPlayer'); if (ap.length) { ap.get(0).pause(); ap.attr('src',''); ap.get(0).load(); } } catch(e){}
      }
      $.ajax({
        url: '/api/videos',
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + token },
        contentType: 'application/json',
        data: JSON.stringify({ title: title, assets: assets, options: options })
      }).done(function(resp){
        try { $('#generateModal').modal('hide'); } catch(e) {}
        cleanupMedia();
        setTimeout(function(){ window.location.href = 'dashboard.html'; }, 0);
      }).fail(function(xhr){
        try { $('#generateModal').modal('hide'); } catch(e) {}
        var msg = (xhr.responseJSON && xhr.responseJSON.error) || 'Gagal membuat video';
        try {
          if (xhr.responseJSON && xhr.responseJSON.log) {
            console.error('FFmpeg log:', xhr.responseJSON.log);
          }
        } catch(e) {}
        alert(msg);
      });
    });
  }

  // Live blur preview (satu sumber, tanpa handler create duplikat)
  function blurCheckEl(){ return window.App.ui.effects.blurCheckEl(); }
  function blurRangeEl(){ return window.App.ui.effects.blurRangeEl(); }
  function applyBlur(){ return window.App.ui.effects.applyBlur(); }
  $(document).on('change', '#blurCheck, #dwBlurCheck', function(){ window.App.ui.effects.applyBlur(); });
  $(document).on('input change', '#blurRange, #dwBlurRange', function(){ window.App.ui.effects.applyBlur(); });
  window.App.ui.effects.applyBlur();

  // Helper volume getters
  function getMusicVolVal(){ return window.App.utils.media.getMusicVolVal(); }
  function getOverlayVolVal(){ return window.App.utils.media.getOverlayVolVal(); }

  

  // Volume bindings via drawer controls
  $(document).on('input change', '#dwMusicVol', function(){
    var $p = $('#bgMusicPlayer');
    if ($p.length) { $p.prop('volume', parseFloat($(this).val()||'1')); }
  });
  $(document).on('input change', '#dwOverlayVol', function(){
    var vol = parseFloat($(this).val()||'1');
    $('.preview-wrapper .overlay-video').each(function(){ $(this).prop('volume', vol); });
  });
});
// Delete video from finals/renders on dashboard
  $(document).on('click', '.btn-delete-final', function(e){
    e.preventDefault();
    var $btn = $(this);
    if ($btn.data('busy')) return;
    
    var name = String($btn.data('name')||'');
    var token = localStorage.getItem('vg_token');
    if (!name) return;

    // --- LOGIKA POTONG NAMA (Truncate) ---
    var displayName = name;
    if (name.length > 25) {
        // Ambil 10 huruf depan + "..." + 8 huruf belakang
        displayName = name.substring(0, 10) + '...' + name.slice(-8);
    }
    // -------------------------------------

    // Tampilkan 'displayName' (pendek) di layar, tapi kirim 'name' (asli) ke server
    showToastConfirm('Hapus video "'+displayName+'" dari Dashboard?', function(){
      $btn.data('busy', true);
      showLoading();
      var headers = token ? { 'Authorization': 'Bearer ' + token } : {};
      
      // Perhatikan: URL tetap menggunakan 'name' asli agar server bisa menemukannya
      $.ajax({ url: '/api/videos/' + encodeURIComponent(name), method: 'DELETE', headers: headers })
        .always(function(){ 
            hideLoading(); 
            $btn.data('busy', false); 
            try{ 
                if (window.App && window.App.pages && window.App.pages.dashboard && window.App.pages.dashboard.render) { 
                    window.App.pages.dashboard.render(); 
                } 
            } catch(e){} 
        });
    });
  });