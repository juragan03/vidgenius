
window.App = window.App || {};
window.App.pages = window.App.pages || {};

window.App.pages.dashboard = {
  render: function() {
    
// 1. HTML STRUCTURE
    var html = `
      <div class="dashboard-container">
        
        <div id="dashboardVideos" class="gallery-grid-view" style="margin-top: 20px;"></div>
        
        <div id="dashPages" class="dash-pages-container"></div>
      </div>
    `;

    $('#app').html(html);

    // 2. STATE MANAGEMENT
    var perPage = 8; 
    var page = 1;
    var all = [];

    // 3. RENDER LOGIC
    function renderPage() {
      var total = all.length;
      var maxPage = Math.max(1, Math.ceil(total / perPage));
      page = Math.max(1, Math.min(page, maxPage));
      
      var start = (page - 1) * perPage;
      var slice = all.slice(start, start + perPage);
      var $dv = $('#dashboardVideos');
      
      $dv.empty();

      if (slice.length === 0) {
        $dv.html('<div class="text-muted text-center" style="grid-column: 1/-1; padding: 60px; border: 2px dashed #eee; border-radius: 8px;">Belum ada video yang dirender.</div>');
        updatePaginationUI(maxPage);
        return;
      }

      slice.forEach(function(it) {
        var name = it.filename || ((it.url || '').split('/').pop() || 'video.mp4');
        var shortName = (name.length > 25) ? name.substring(0, 20) + '...' + name.slice(-4) : name;

        // KARTU VIDEO MODERN (Struktur sama persis dengan Gallery)
        var card = `
          <div class="gallery-card">
            
            <div class="thumb-wrapper">
              <video src="${it.url}" playsinline loop preload="metadata" class="card-thumb"></video>
              
              <div class="card-play-overlay">
                <div style="width:48px; height:48px; background:rgba(255,255,255,0.9); border-radius:50%; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 6px rgba(0,0,0,0.2);">
                  <span class="glyphicon glyphicon-play" style="color:#333; font-size:18px; margin-left:4px;"></span>
                </div>
              </div>
            </div>

            <div class="panel-body" style="padding:12px; display:flex; flex-direction:column; flex:1;">
              <div title="${name}" style="font-weight:600; font-size:13px; margin-bottom:auto; padding-bottom:10px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:var(--text-main);">
                ${shortName}
              </div>
              <div class="card-actions" style="display:flex; gap:6px;">
                <a href="${it.url}" download="${name}" class="btn btn-default btn-xs" title="Download" style="flex:1;">
                  <i class="glyphicon glyphicon-download-alt"></i>
                </a>
                <button class="btn btn-default btn-xs btn-share-drive" data-url="${it.url}" data-name="${name}" title="Share" style="flex:1;">
                  <i class="glyphicon glyphicon-share"></i>
                </button>
                <button class="btn btn-danger btn-xs btn-delete-final" data-name="${name}" title="Hapus" style="flex:1;">
                  <i class="glyphicon glyphicon-trash"></i>
                </button>
              </div>
            </div>
          </div>
        `;
        
        $dv.append(card);
      });

      decorateCards($dv);
      updatePaginationUI(maxPage);
    }

    function decorateCards($container) {
      $container.find('.gallery-card').each(function() {
        var $card = $(this);
        var $vid = $card.find('video.card-thumb');
        var $overlay = $card.find('.card-play-overlay');
        var videoEl = $vid.get(0);

        if(!videoEl) return;

        function togglePlay() {
          if (videoEl.paused) {
            $('video').each(function() { if(this !== videoEl) { this.pause(); } });
            videoEl.muted = false;
            videoEl.volume = 1;
            var playPromise = videoEl.play();
            if (playPromise !== undefined) { playPromise.catch(error => {}); }
            $overlay.css('opacity', 0); 
          } else {
            videoEl.pause();
            $overlay.css('opacity', 1);
          }
        }
        $overlay.on('click', function(e) { e.preventDefault(); togglePlay(); });
        $vid.on('click', function(e) { e.preventDefault(); togglePlay(); });
        $vid.on('pause ended', function() { $overlay.css('opacity', 1); });
        $vid.on('play', function() { $overlay.css('opacity', 0); });
      });
    }

    function updatePaginationUI(maxPage) {
      $('#dashPageInfo').text(page + ' / ' + maxPage);
      $('#dashPrev').prop('disabled', page <= 1);
      $('#dashNext').prop('disabled', page >= maxPage);
      var $pages = $('#dashPages'); $pages.empty();
      var startP = Math.max(1, page - 2);
      var endP = Math.min(maxPage, startP + 4);
      if (endP - startP < 4) { startP = Math.max(1, endP - 4); }
      for (var i = startP; i <= endP; i++) {
        var b = $('<button class="btn btn-sm dash-page-btn"></button>');
        b.text(i).attr('data-page', i);
        if (i === page) b.addClass('btn-primary'); else b.addClass('btn-default');
        $pages.append(b);
      }
    }

    $('#dashPrev').off('click').on('click', function() { page--; renderPage(); });
    $('#dashNext').off('click').on('click', function() { page++; renderPage(); });
    $(document).off('click.dash_page').on('click.dash_page', '.dash-page-btn', function() {
      page = parseInt($(this).attr('data-page') || '1', 10) || 1; renderPage();
    });

// Delete Handler (INI DIMATIKAN AGAR TIDAK BENTROK DENGAN SCRIPT.JS)
    /*
    $(document).off('click.del_final').on('click.del_final', '.btn-delete-final', function() {
        var name = $(this).data('name');
        var token = localStorage.getItem('vg_token');
        if (confirm('Hapus video hasil render ini permanen?')) {
            $.ajax({
                url: '/api/gallery/videos/' + encodeURIComponent(name),
                method: 'DELETE',
                headers: { 'Authorization': 'Bearer ' + (token || '') }
            }).done(function() {
                all = all.filter(function(it) { var n = it.filename || ((it.url||'').split('/').pop()); return n !== name; });
                renderPage();
                if(window.showToast) window.showToast('Video berhasil dihapus');
            }).fail(function() { alert('Gagal menghapus video.'); });
        }
    });
    */

    // Fetch Data
    $.get('/api/videos').done(function(items) {
        all = Array.isArray(items) ? items : [];
        renderPage();
    }).fail(function() {
        $('#dashboardVideos').html('<div class="text-center text-danger" style="grid-column:1/-1;">Gagal memuat video.</div>');
    });
  }
};

