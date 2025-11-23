window.App = window.App || {};
window.App.pages = window.App.pages || {};

window.App.pages.gallery = {
  render: function(){
    
    // 1. HTML STRUCTURE
    // Menggunakan Tab modern dan Grid layout
    var html = `
    <div class="gallery-page-container">
      
      <!-- Tab Header -->
      <div style="border-bottom: 1px solid var(--border); margin-bottom: 20px;">
        <ul class="nav nav-tabs" role="tablist" style="border-bottom:none;">
          <li role="presentation" class="active"><a href="#images" aria-controls="images" role="tab" data-toggle="tab">Images</a></li>
          <li role="presentation"><a href="#videos" aria-controls="videos" role="tab" data-toggle="tab">Videos</a></li>
          <li role="presentation"><a href="#music" aria-controls="music" role="tab" data-toggle="tab">Music</a></li>
          <li role="presentation"><a href="#stickers" aria-controls="stickers" role="tab" data-toggle="tab">Stickers</a></li>
        </ul>
      </div>

      <!-- Toolbar -->
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px; flex-wrap:wrap; gap:10px;">
         <span id="galPageInfo" class="text-muted small fw-bold">Halaman 1 / 1</span>
         <div>
           <input id="galleryAddInput" type="file" multiple style="display:none;">
           <button id="galleryAddBtn" class="btn btn-primary btn-sm">
             <i class="glyphicon glyphicon-cloud-upload"></i> Upload Baru
           </button>
         </div>
      </div>

      <!-- Tab Content Area -->
      <div class="tab-content">
        <!-- Images Grid -->
        <div role="tabpanel" class="tab-pane active" id="images">
          <div id="galleryImages" class="gallery-grid-view"></div>
        </div>
        
        <!-- Videos Grid -->
        <div role="tabpanel" class="tab-pane" id="videos">
          <div id="galleryVideos" class="gallery-grid-view"></div>
        </div>
        
        <!-- Music List -->
        <div role="tabpanel" class="tab-pane" id="music">
          <ul class="list-group" id="galleryMusic" style="box-shadow:var(--shadow-sm);"></ul>
        </div>
        
        <!-- Stickers Grid -->
        <div role="tabpanel" class="tab-pane" id="stickers">
          <div id="galleryStickers" class="gallery-grid-view"></div>
        </div>
      </div>

      <!-- Pagination -->
      <div class="gal-pagination" style="display:flex; justify-content:center; gap:8px; margin-top:30px; padding-bottom:40px;">
        <button id="galPrev" class="btn btn-default btn-sm">Prev</button>
        <span id="galPages" style="display:flex; gap:4px;"></span>
        <button id="galNext" class="btn btn-default btn-sm">Next</button>
      </div>

    </div>

    <!-- Upload Loading Modal -->
    <div id="galleryGenerateModal" class="modal fade" tabindex="-1" role="dialog" data-backdrop="static" data-keyboard="false">
      <div class="modal-dialog modal-sm" style="margin-top: 20vh;">
        <div class="modal-content" style="border-radius:12px; border:none; box-shadow:0 10px 25px rgba(0,0,0,0.1);">
          <div class="modal-body text-center" style="padding: 30px;">
            <div style="font-size:24px; margin-bottom:15px; color:var(--primary);">
              <span class="glyphicon glyphicon-refresh spin-icon"></span>
            </div>
            <h5 style="font-weight:600; margin-bottom:5px;">Mengunggah File...</h5>
            <p class="text-muted small">Mohon tunggu sebentar.</p>
          </div>
        </div>
      </div>
    </div>
    `;

    $('#app').html(html);

    // 2. LOGIC (Sama persis, hanya selector CSS class yang disesuaikan jika perlu)
    
    function activeKind(){ return $('.tab-content .tab-pane.active').attr('id') || 'images'; }

    function updatePaginator(){
      var kind = activeKind();
      if (kind === 'music') { $('.gal-pagination').hide(); return; } 
      else { $('.gal-pagination').show(); }

      if (window.App && window.App.ui && window.App.ui.gallery && window.App.ui.gallery.getCounts){
        var info = window.App.ui.gallery.getCounts(kind);
        $('#galPageInfo').text('Halaman ' + info.page + ' / ' + info.maxPage);
        $('#galPrev').prop('disabled', info.page <= 1);
        $('#galNext').prop('disabled', info.page >= info.maxPage);

        var $pages = $('#galPages'); $pages.empty();
        var startP = Math.max(1, info.page - 2);
        var endP = Math.min(info.maxPage, startP + 4);
        for (var i = startP; i <= endP; i++){
          var b = $('<button class="btn btn-sm gal-page-btn"></button>');
          b.text(i).attr('data-page', i);
          if (i === info.page) b.addClass('btn-primary'); else b.addClass('btn-default');
          $pages.append(b);
        }
      }
    }

    // Bindings
    $('#galPrev').off('click.gallery').on('click.gallery', function(){
      var kind = activeKind();
      var p = window.App.ui.gallery.getPage(kind);
      window.App.ui.gallery.setPage(kind, p - 1);
      updatePaginator();
    });

    $('#galNext').off('click.gallery').on('click.gallery', function(){
      var kind = activeKind();
      var p = window.App.ui.gallery.getPage(kind);
      window.App.ui.gallery.setPage(kind, p + 1);
      updatePaginator();
    });

    $(document).off('click.gallery').on('click.gallery', '.gal-page-btn', function(){
      var p = parseInt($(this).attr('data-page') || '1', 10) || 1;
      window.App.ui.gallery.setPage(activeKind(), p);
      updatePaginator();
    });

    $(document).off('shown.bs.tab.gallery').on('shown.bs.tab.gallery', 'a[aria-controls]', updatePaginator);
    $(document).off('galleryLoaded.gallery').on('galleryLoaded.gallery', function(ev, data){ 
      var kind = data && data.kind ? data.kind : activeKind();
      if (kind !== 'music') updatePaginator();
    });

    // Upload Handlers
    var acceptMap = { images: 'image/*', videos: 'video/*', music: 'audio/*', stickers: 'image/*' };
    var kindMap = { images: 'image', videos: 'video', music: 'audio', stickers: 'sticker' };
    var validTypes = {
      images: ['image/jpeg','image/jpg','image/png','image/gif','image/webp'],
      videos: ['video/mp4','video/webm','video/avi','video/mov','video/mkv'],
      music:  ['audio/mpeg','audio/mp3','audio/wav','audio/m4a','audio/aac','audio/ogg'],
      stickers: ['image/png','image/jpeg','image/jpg','image/gif','image/webp']
    };
    var isUploading = false;
    var activeXhrs = [];
    var suppressNextOpen = false;

    $('#galleryAddBtn').off('.gallery').on('click.gallery', function() {
      if (suppressNextOpen){ suppressNextOpen = false; return; }
      var $inp = $('#galleryAddInput');
      try { $inp.val(''); } catch(e) {}
      var cur = activeKind();
      $inp.attr('accept', acceptMap[cur] || '*/*');
      setTimeout(function(){ $inp.click(); }, 30);
    });

    $('#galleryGenerateModal').on('hidden.gallery', function(){
      if (isUploading && activeXhrs.length){ activeXhrs.forEach(x => { try{ x.abort(); }catch(e){} }); }
      isUploading = false; activeXhrs = [];
      $('#galleryAddBtn').prop('disabled', false);
      suppressNextOpen = true; setTimeout(() => suppressNextOpen = false, 350);
      if (window.showToast) window.showToast('Proses selesai / dibatalkan');
    });

    $('#galleryAddInput').on('change.gallery', function(){
      var files = this.files;
      if (!files || files.length === 0) return;
      if (isUploading){
        if(window.showToast) window.showToast('Upload sedang berlangsung.');
        this.value = ''; return;
      }
      var kindTab = activeKind();
      var token = localStorage.getItem('vg_token');
      if (!token){
        if(window.showToast) window.showToast('Silakan login terlebih dahulu');
        this.value = ''; return;
      }

      var allowed = validTypes[kindTab] || [];
      var filtered = [];
      var invalid = [];

      for (let f of files){
        let ext = (f.name || '').split('.').pop().toLowerCase();
        let ok = false;
        if (allowed.includes(f.type)) { ok = true; } 
        else {
          if (kindTab === 'images' || kindTab === 'stickers') ok = ['png','jpg','jpeg','gif','webp'].includes(ext);
          else if (kindTab === 'videos') ok = ['mp4','webm','mov','mkv','avi'].includes(ext);
          else if (kindTab === 'music') ok = ['mp3','wav','m4a','aac','ogg'].includes(ext);
        }
        if (ok) filtered.push(f); else invalid.push(f.name);
      }

      if (invalid.length){
        if(window.showToast) window.showToast('File tidak valid: ' + invalid.join(', '));
        this.value = ''; return;
      }
      if (!filtered.length) { this.value = ''; return; }

      $('#galleryGenerateModal').modal('show');
      isUploading = true;
      $('#galleryAddBtn').prop('disabled', true);
      activeXhrs = [];
      var backendKind = kindMap[kindTab];

      filtered.forEach(function(f){
        var fd = new FormData();
        fd.append('file', f);
        fd.append('kind', backendKind);
        fd.append('scope', 'gallery');
        var xhr = $.ajax({
          url: '/api/gallery/upload',
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + token },
          data: fd, processData: false, contentType: false
        });
        activeXhrs.push(xhr);
      });

      Promise.all(activeXhrs)
      .then(() => {
        $('#galleryGenerateModal').modal('hide');
        if(window.showToast) window.showToast('Berhasil upload ' + filtered.length + ' file');
        if(window.galleryRefreshAll) window.galleryRefreshAll();
      })
      .catch(err => {
        $('#galleryGenerateModal').modal('hide');
        if(window.showToast) window.showToast('Gagal upload sebagian file');
      })
      .finally(() => {
        isUploading = false; activeXhrs = [];
        $('#galleryAddBtn').prop('disabled', false);
        $('#galleryAddInput').val('');
      });
    });

    if(window.galleryRefreshAll) window.galleryRefreshAll();
    setTimeout(updatePaginator, 50);
  }
};