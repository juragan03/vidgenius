window.App = window.App || {};
window.App.pages = window.App.pages || {};
window.App.pages.gallery = {
  render: function(){
    var html = ''+
    '<div class="panel panel-default panel-elevated"><div class="panel-body">'+
      '  <ul class="nav nav-tabs" role="tablist">'+
      '    <li role="presentation" class="active"><a href="#images" aria-controls="images" role="tab" data-toggle="tab">Images</a></li>'+
      '    <li role="presentation"><a href="#videos" aria-controls="videos" role="tab" data-toggle="tab">Videos</a></li>'+
      '    <li role="presentation"><a href="#music" aria-controls="music" role="tab" data-toggle="tab">Music</a></li>'+
      '    <li role="presentation"><a href="#stickers" aria-controls="stickers" role="tab" data-toggle="tab">Stickers</a></li>'+
      '  </ul>'+
      '  <div class="tab-content" style="margin-top:15px;">'+
      '    <div role="tabpanel" class="tab-pane active" id="images"><div class="row" id="galleryImages"></div></div>'+
      '    <div role="tabpanel" class="tab-pane" id="videos"><div class="row" id="galleryVideos"></div></div>'+
      '    <div role="tabpanel" class="tab-pane" id="music"><ul class="list-group" id="galleryMusic"></ul></div>'+
      '    <div role="tabpanel" class="tab-pane" id="stickers"><div class="row" id="galleryStickers"></div></div>'+
      '  </div>'+
      '  <div class="gal-pagination h-stack" style="justify-content:center; margin-top:8px;">'+
      '    <button id="galPrev" class="btn btn-default btn-sm">Prev</button>'+
      '    <span id="galPageInfo" class="text-muted"></span>'+
      '    <span id="galPages" class="h-stack"></span>'+
      '    <button id="galNext" class="btn btn-default btn-sm">Next</button>'+
      '  </div>'+
      '  <div class="text-right" style="margin-top:10px;">'+
      '    <input id="galleryAddInput" type="file" multiple style="display:none;">'+
      '    <a id="galleryAddBtn" class="btn btn-primary">Add Files</a>'+
      '  </div>'+
    '</div></div>'+
    '<div id="galleryGenerateModal" class="modal fade" tabindex="-1" role="dialog" aria-hidden="true">'+
      '<div class="modal-dialog modal-sm"><div class="modal-content">'+
        '<div class="modal-header"><h4 class="modal-title">Mengunggah File…</h4></div>'+
        '<div class="modal-body" style="text-align:center;">'+
        '<span class="glyphicon glyphicon-refresh glyphicon-refresh-animate"></span>'+
        '<p style="margin-top:8px">Proses upload sedang berjalan, mohon tunggu.</p>'+
      '</div></div></div></div>';

    $('#app').html(html);

    function activeKind(){ 
      return $('.tab-content .tab-pane.active').attr('id') || 'images'; 
    }

    function updatePaginator(){
      var kind = activeKind();
      if (kind === 'music') { 
        $('.gal-pagination').hide(); 
        return; 
      } else { 
        $('.gal-pagination').show(); 
      }
      if (window.App?.ui?.gallery?.getCounts){
        var info = window.App.ui.gallery.getCounts(kind);
        $('#galPageInfo').text('Halaman '+info.page+' / '+info.maxPage);
        $('#galPrev').prop('disabled', info.page<=1);
        $('#galNext').prop('disabled', info.page>=info.maxPage);
        var $pages = $('#galPages'); 
        $pages.empty();
        for (var i=1;i<=info.maxPage;i++){
          var b = $('<button class="btn btn-default btn-sm gal-page-btn"></button>');
          b.text(i).attr('data-page', i);
          if (i===info.page) b.addClass('active');
          $pages.append(b);
        }
      }
    }

    $('#galPrev').off('click.gallery').on('click.gallery', function(){
      var kind = activeKind();
      var p = window.App.ui.gallery.getPage(kind);
      window.App.ui.gallery.setPage(kind, p-1);
      updatePaginator();
    });

    $('#galNext').off('click.gallery').on('click.gallery', function(){
      var kind = activeKind();
      var p = window.App.ui.gallery.getPage(kind);
      window.App.ui.gallery.setPage(kind, p+1);
      updatePaginator();
    });

    $(document).off('click.gallery').on('click.gallery', '.gal-page-btn', function(){
      var p = parseInt($(this).attr('data-page')||'1',10)||1;
      var kind = activeKind();
      window.App.ui.gallery.setPage(kind, p);
      updatePaginator();
    });

    $(document).off('shown.bs.tab.gallery').on('shown.bs.tab.gallery', 'a[aria-controls]', updatePaginator);
    $(document).off('galleryLoaded.gallery').on('galleryLoaded.gallery', function(ev, data){ 
      var kind = data?.kind || activeKind();
      if (kind !== 'music') updatePaginator();
    });

    // ==========================
    //      UPLOAD SYSTEM
    // ==========================

    var acceptMap = {
      images: 'image/*',
      videos: 'video/*',
      music: 'audio/*',
      stickers: 'image/*'
    };

    var kindMap = {
      images: 'image',
      videos: 'video',
      music: 'audio',
      stickers: 'sticker'
    };

    var validTypes = {
      images: ['image/jpeg','image/jpg','image/png','image/gif','image/webp'],
      videos: ['video/mp4','video/webm','video/avi','video/mov','video/mkv'],
      music:  ['audio/mpeg','audio/mp3','audio/wav','audio/m4a','audio/aac','audio/ogg'],
      stickers: ['image/png','image/jpeg','image/jpg','image/gif','image/webp']
    };

    var isUploading = false;
    var activeXhrs = [];
    var suppressNextOpen = false;

    $('#galleryAddBtn').off('.gallery');
    $('#galleryAddInput').off('.gallery');
    $('#galleryGenerateModal').off('.gallery');

    $('#galleryAddBtn').on('click.gallery', function() {

      if (suppressNextOpen){
        console.log('Klik AddFiles diblok supaya popup tidak muncul lagi');
        suppressNextOpen = false;
        return;
      }

      console.count('galleryAddBtn.click');

      var $inp = $('#galleryAddInput');
      try { $inp.val(''); } catch(e) {}

      var cur = activeKind();
      $inp.attr('accept', acceptMap[cur] || '*/*');

      setTimeout(function(){ 
        $inp.click(); 
      }, 30);
    });

    $('#galleryGenerateModal').on('hidden.gallery', function(){
      console.log('galleryGenerateModal ditutup; isUploading=', isUploading);

      if (isUploading && activeXhrs.length){
        activeXhrs.forEach(x => { try{ x.abort(); }catch(e){} });
      }

      isUploading = false;
      activeXhrs = [];

      $('#galleryAddBtn').prop('disabled', false);

      suppressNextOpen = true;
      setTimeout(()=> suppressNextOpen=false, 350);

      if (window.showToast) window.showToast('Upload dibatalkan / selesai');
    });

    $('#galleryAddInput').on('change.gallery', function(){
      console.count('galleryAddInput.change');

      var files = this.files;
      if (!files || files.length===0) return;

      if (isUploading){
        window.showToast?.('Upload sedang berlangsung — tunggu.');
        this.value = '';
        return;
      }

      var kindTab = activeKind();
      var token = localStorage.getItem('vg_token');
      if (!token){
        window.showToast?.('Silakan login terlebih dahulu');
        this.value = '';
        return;
      }

      var allowed = validTypes[kindTab] || [];
      var filtered = [];
      var invalid = [];

      for (let f of files){
        if (allowed.includes(f.type)) filtered.push(f);
        else {
          let ext = (f.name||'').split('.').pop().toLowerCase();
          let ok = false;

          if (kindTab==='images' || kindTab==='stickers')
            ok = ['png','jpg','jpeg','gif','webp'].includes(ext);
          else if (kindTab==='videos')
            ok = ['mp4','webm','mov','mkv','avi'].includes(ext);
          else if (kindTab==='music')
            ok = ['mp3','wav','m4a','aac','ogg'].includes(ext);

          if (ok) filtered.push(f);
          else invalid.push(f.name);
        }
      }

      if (invalid.length){
        window.showToast?.('File tidak valid: ' + invalid.join(', '));
        this.value='';
        return;
      }

      if (!filtered.length){
        window.showToast?.('Tidak ada file valid.');
        this.value='';
        return;
      }

      var seen = {}, uniqueFiles=[];
      for (let f of filtered){
        let key = f.name+'|'+f.size;
        if (!seen[key]){
          seen[key]=true;
          uniqueFiles.push(f);
        }
      }

      $('#galleryGenerateModal').modal('show');
      isUploading = true;
      $('#galleryAddBtn').prop('disabled', true);
      activeXhrs = [];

      var backendKind = kindMap[kindTab];

      uniqueFiles.forEach(function(f){
        var fd = new FormData();
        fd.append('file', f);
        fd.append('kind', backendKind);
        fd.append('scope', 'gallery');

        var xhr = $.ajax({
          url: '/api/gallery/upload',
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + token },
          data: fd,
          processData: false,
          contentType: false
        });

        activeXhrs.push(xhr);
      });

      Promise.all(activeXhrs)
      .then(()=>{
        $('#galleryGenerateModal').modal('hide');
        window.showToast?.('Berhasil upload');
        window.galleryRefreshAll?.();
      })
      .catch(err=>{
        $('#galleryGenerateModal').modal('hide');
        window.showToast?.('Gagal upload');
      })
      .finally(()=>{
        isUploading = false;
        activeXhrs = [];
        $('#galleryAddBtn').prop('disabled', false);
        $('#galleryAddInput').val('');
      });
    });

    window.galleryRefreshAll?.();
    setTimeout(updatePaginator, 50);
  }
};
