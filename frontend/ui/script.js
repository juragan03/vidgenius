// Basic interactions using jQuery
$(function() {
  // Sidebar collapse toggle
  $(document).off('click.sidebar_toggle').on('click.sidebar_toggle', '#sidebarToggleBtn', function() {
    $('body').toggleClass('sidebar-collapsed');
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

  function renderSidebar(){ var h = String(window.location.hash||'').replace(/^#\/?/, ''); var t = null; try{ t = localStorage.getItem('vg_token'); }catch(e){} var u = null; try{ var s = localStorage.getItem('vg_user'); u = s ? JSON.parse(s) : null; }catch(e){} var html = '';
    if (h==='login' || h==='register') { document.body.classList.add('auth-mode'); $('#globalSidebar').empty(); return; } else { document.body.classList.remove('auth-mode'); }
    html += '<div class="panel panel-default panel-elevated sidebar-panel"><div class="panel-heading"><span>Menu</span><button id="sidebarToggleBtn" class="btn btn-default btn-xs pull-right" title="Collapse"><span class="glyphicon glyphicon-menu-hamburger"></span></button></div><div class="list-group">';
    if (t) {
      html += '<a href="#/dashboard" class="list-group-item'+(h==='dashboard'?' active':'')+'"><span class="glyphicon glyphicon-th-large"></span> <span class="link-text">Dashboard</span></a>';
      html += '<a href="#/create-video" class="list-group-item'+(h==='create-video'?' active':'')+'"><span class="glyphicon glyphicon-film"></span> <span class="link-text">Create Video</span></a>';
      html += '<a href="#/gallery" class="list-group-item'+(h==='gallery'?' active':'')+'"><span class="glyphicon glyphicon-picture"></span> <span class="link-text">Gallery</span></a>';
      html += '<a href="#/webhook" class="list-group-item'+(h==='webhook'?' active':'')+'"><span class="glyphicon glyphicon-send"></span> <span class="link-text">Webhook</span></a>';
      html += '<a href="#/profile" class="list-group-item'+(h==='profile'?' active':'')+'"><span class="glyphicon glyphicon-user"></span> <span class="link-text">'+(u&&u.name?u.name:'Profil')+'</span></a>';
      html += '<a id="logoutBtnSide" href="#" class="list-group-item"><span class="glyphicon glyphicon-log-out"></span> <span class="link-text">Logout</span></a>';
    } else {
      html += '';
    }
    html += '</div></div>';
    $('#globalSidebar').html(html);
    $('#logoutBtnSide').off('click').on('click', function(e){ e.preventDefault(); if (window.App && window.App.auth && window.App.auth.logout) { window.App.auth.logout(); } else { try{ localStorage.removeItem('vg_token'); localStorage.removeItem('vg_user'); }catch(e){} location.hash = '#/login'; } renderSidebar(); renderNav(); });
  }
  renderSidebar();
  window.addEventListener('hashchange', renderSidebar);

  var isLoginPage = /^#\/?login$/i.test(String(window.location.hash||''));
  if (!isLoginPage && !token && !/^#\/(register)$/i.test(String(window.location.hash||''))) { location.hash = '#/login'; return; }

  // --------------------------------------------------------------------------
  // CLEANUP: Menghapus Logic Drawer & Editor Video Lama (Legacy)
  // Agar tidak bentrok dengan CreateVideo.js yang baru
  // --------------------------------------------------------------------------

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

  // Admin Dashboard: metrics
  if ($('#metricTotalUsers').length) {
    $.get('/api/admin/metrics')
      .done(function(m){
        $('#metricTotalUsers').text(m.totalUsers);
        $('#metricTotalVideos').text(m.totalVideos);
        $('#metricActiveToday').text(m.activeToday);
        $('#metricErrors').text(m.errors);
      })
      .fail(function(){
        $('#metricTotalUsers, #metricTotalVideos, #metricActiveToday, #metricErrors').text('N/A');
      });
  }

  // Admin Users: render list
  if ($('#usersTableBody').length) {
    $.get('/api/admin/users')
      .done(function(list){
        var $tb = $('#usersTableBody');
        $tb.empty();
        list.forEach(function(u){
          var row = '<tr>'+
            '<td>'+u.name+'</td>'+
            '<td>'+u.email+'</td>'+
            '<td><span class="label label-success">active</span></td>'+
            '<td>'+
              '<a class="btn btn-default btn-xs">Suspend</a> '+
              '<a class="btn btn-danger btn-xs">Delete</a>'+
            '</td>'+
          '</tr>';
          $tb.append(row);
        });
      })
      .fail(function(){
        alert('Gagal memuat daftar users');
      });
  }

  // Admin Settings: load & save
  if ($('#saveSettingsBtn').length) {
    function loadSettings(){
      $.get('/api/admin/settings')
        .done(function(s){
          $('#enableRegistration').prop('checked', !!s.enableRegistration);
          $('#enableUploads').prop('checked', !!s.enableUploads);
          $('#announcementMessage').val(s.announcementMessage || '');
          $('#showAnnouncement').prop('checked', !!s.showAnnouncement);
        })
        .fail(function(){
          alert('Gagal memuat settings');
        });
    }
    loadSettings();

    $('#saveSettingsBtn').on('click', function(e){
      e.preventDefault();
      var payload = {
        enableRegistration: $('#enableRegistration').is(':checked'),
        enableUploads: $('#enableUploads').is(':checked'),
        announcementMessage: $('#announcementMessage').val(),
        showAnnouncement: $('#showAnnouncement').is(':checked'),
      };
      $.ajax({
        url: '/api/admin/settings',
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(payload),
        success: function(){
          alert('Settings tersimpan');
        },
        error: function(){
          alert('Gagal menyimpan settings');
        }
      });
    });
  }

  // Gallery page: render uploads by type and enable Add Files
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
      if (kind === 'image') return $('#galleryImages .panel').length;
      if (kind === 'overlayVideo' || kind === 'video') return $('#galleryVideos .panel').length;
      if (kind === 'audio') return $('#galleryMusic li').length;
      if (kind === 'sticker') return $('#galleryStickers .panel').length;
      return 0;
    }
    function showLoading(){ if (typeof window.showLoading==='function') { window.showLoading(); return; } try { $('#generateModal').modal({ backdrop: 'static', keyboard: false }); } catch(e){} }
    function hideLoading(){ if (typeof window.hideLoading==='function') { window.hideLoading(); return; } try { $('#generateModal').modal('hide'); } catch(e){} }
    function renderImages(items, $container, kindFolder){
      $container.empty();
      items.forEach(function(it){
        var name = it.filename;
        var short = (function(s){ var m=32; if (s.length<=m) return s; var i=s.lastIndexOf('.'); var ext=''; if(i>0){ext=s.slice(i); s=s.slice(0,i);} return s.slice(0,18)+'…'+s.slice(-10)+(ext||''); })(name);
        var card = '<div class="col-sm-3"><div class="panel panel-default panel-elevated gallery-card"><div class="panel-body">'+
          '<div class="thumb-wrapper">'+
            '<img src="'+it.url+'" class="img-responsive card-thumb">'+
            '<a class="btn btn-danger btn-xs btn-delete-gallery thumb-delete" data-kind="'+(kindFolder||'images')+'" data-name="'+name+'">Hapus</a>'+
            '<span class="size-label"></span>'+
          '</div>'+
          '<div class="filename-ellipsis">'+short+'</div>'+
          '</div></div></div>';
        $container.append(card);
      });
      annotateThumbSizes($container);
    }
    function renderVideos(items, $container){
      $container.empty();
      items.forEach(function(it){
        var name = it.filename;
        var short = (function(s){ var m=32; if (s.length<=m) return s; var i=s.lastIndexOf('.'); var ext=''; if(i>0){ext=s.slice(i); s=s.slice(0,i);} return s.slice(0,18)+'…'+s.slice(-10)+(ext||''); })(name);
        var card = '<div class="col-sm-3"><div class="panel panel-default panel-elevated gallery-card"><div class="panel-body">'+
          '<div class="thumb-wrapper">'+
            '<video src="'+it.url+'" muted playsinline loop preload="metadata" class="card-thumb"></video>'+
            '<a class="btn btn-danger btn-xs btn-delete-gallery thumb-delete" data-kind="videos" data-name="'+name+'">Hapus</a>'+
            '<span class="size-label"></span>'+
          '</div>'+
          '<div class="filename-ellipsis">'+short+'</div>'+
          '</div></div></div>';
        $container.append(card);
      });
      $container.find('video').each(function(){ try { this.play().catch(function(){}); } catch(e){} });
      annotateThumbSizes($container);
    }
    function renderMusic(items, $list){
      $list.empty();
      items.forEach(function(it){
        var name = it.filename;
        var short = (function(s){ var m=40; if (s.length<=m) return s; var i=s.lastIndexOf('.'); var ext=''; if(i>0){ext=s.slice(i); s=s.slice(0,i);} return s.slice(0,22)+'…'+s.slice(-12)+(ext||''); })(name);
        var li = '<li class="list-group-item" style="display:flex;align-items:center;gap:8px;">'+
          '<span class="filename-ellipsis" style="flex:1;">'+short+'</span>'+
          '<audio src="'+it.url+'" controls preload="metadata" style="height:24px;"></audio>'+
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
        var urlUpload = '/api/gallery/upload';
        var qs = [];
        if (token) qs.push('token=' + encodeURIComponent(token));
        qs.push('kind=' + encodeURIComponent(kind));
        qs.push('scope=gallery');
        urlUpload += '?' + qs.join('&');
        fdCount++;
        $.ajax({ url: urlUpload, method: 'POST', headers: (token?{ 'Authorization':'Bearer '+token }:{}), data: fd, processData: false, contentType: false })
          .done(function(){ /* ok */ })
          .fail(function(xhr){ var msg = (xhr.responseJSON && xhr.responseJSON.error) || 'Gagal upload'; showToastG(msg); })
          .always(function(){ doneCount++; if (doneCount === fdCount) { hideLoading(); refreshAll(); $('#galleryAddInput').val(''); } });
      });
      if (fdCount === 0) { hideLoading(); alert('File tidak sesuai kategori'); this.value=''; }
    });
  $(document).on('click', '.btn-delete-gallery', function(e){
    e.preventDefault();
    var $btn = $(this);
    if ($btn.data('busy')) return;
    var kindFolder = String($btn.data('kind')||'');
    var name = String($btn.data('name')||'');
    if (!kindFolder || !name) return;
    showToastConfirm('Hapus file "'+name+'" dari gallery?', function(){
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
  }

  // --------------------------------------------------------------------------
  // CLEANUP: Editor Logic yang Duplikat juga sudah dihapus dari sini.
  // --------------------------------------------------------------------------

  // Delete video from finals/renders on dashboard
  $(document).on('click', '.btn-delete-final', function(e){
    e.preventDefault();
    var $btn = $(this);
    if ($btn.data('busy')) return;
    var name = String($btn.data('name')||'');
    var token = localStorage.getItem('vg_token');
    if (!name) return;
    showToastConfirm('Hapus video "'+name+'" dari finals/renders?', function(){
      $btn.data('busy', true);
      showLoading();
      var headers = token ? { 'Authorization': 'Bearer ' + token } : {};
      $.ajax({ url: '/api/videos/' + encodeURIComponent(name), method: 'DELETE', headers: headers })
        .always(function(){ hideLoading(); $btn.data('busy', false); try{ if (window.App && window.App.pages && window.App.pages.dashboard && window.App.pages.dashboard.render) { window.App.pages.dashboard.render(); } }catch(e){} });
    });
  });

});