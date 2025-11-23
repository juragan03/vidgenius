window.App = window.App || {};
window.App.ui = window.App.ui || {};

window.App.ui.drawer = {
  
  open: function(type) {
    var $d = $('#editDrawer');
    var $c = $d.find('.drawer-content');
    var $t = $('#drawerTitle');
    window.currentDrawerType = type;
    var html = '';

    // --- TEXT EDITOR (LIVE EDITING + OPACITY FIX) ---
    if (type === 'text') {
      $t.text('Edit Teks');
      html = `
        <div style="padding: 15px;">
          <button id="dwAddTextBtn" class="btn btn-primary btn-block w-100 mb-3 shadow-sm" style="padding:10px;">
            + Tambah Teks Baru
          </button>
          
          <div class="panel panel-default" style="background:#f8f9fa; border:1px solid #eee;">
            <div class="panel-heading small text-uppercase font-weight-bold" style="color:#666;">Properti Teks</div>
            <div class="panel-body" style="padding:15px;">
              
              <div class="form-group">
                <label class="small text-muted">Isi Teks</label>
                <textarea id="dwText" class="form-control" rows="2" placeholder="Ketik teks..."></textarea>
              </div>

              <div class="row" style="display:flex; gap:10px; margin-bottom:15px;">
                <div style="flex:1;">
                  <label class="small text-muted">Font</label>
                  <select id="dwFont" class="form-control">
                    <option>Roboto</option>
                    <option>Inter</option>
                    <option>Lato</option>
                    <option>Montserrat</option>
                  </select>
                </div>
                <div style="width:80px;">
                  <label class="small text-muted">Ukuran</label>
                  <input id="dwSize" type="number" class="form-control" value="24">
                </div>
              </div>

              <div class="row" style="display:flex; gap:10px; margin-bottom:15px;">
                <div style="flex:1;">
                  <label class="small text-muted">Warna Teks</label>
                  <input id="dwColor" type="color" class="form-control" value="#1e40af" style="height:36px; padding:2px;">
                </div>
                <div style="flex:1;">
                  <label class="small text-muted">Posisi</label>
                  <select id="dwAlign" class="form-control">
                    <option>Left</option>
                    <option selected>Center</option>
                    <option>Right</option>
                  </select>
                </div>
              </div>

              <hr style="margin: 10px 0; border-color:#ddd;">
              
              <label class="small text-muted mb-2">Background Teks</label>
              <div style="display:flex; gap:8px; align-items:center; margin-bottom:10px;">
                <select id="dwBgType" class="form-control" style="flex:2;">
                  <option value="none">Tidak Ada</option>
                  <option value="box">Kotak Penuh</option>
                  <option value="rounded">Sudut Melengkung</option>
                </select>
                <input id="dwBgColor" type="color" class="form-control" value="#000000" style="flex:1; height:36px; padding:2px;">
              </div>
              
              <div class="form-group">
                <label class="small text-muted">Transparansi Background (<span id="bgOpVal">50%</span>)</label>
                <input id="dwBgOpacity" type="range" class="form-control" min="0" max="1" step="0.1" value="0.5">
              </div>

            </div>
          </div>
        </div>
      `;
      
      $c.html(html);
      
      // Bind Tombol Tambah
      $('#dwAddTextBtn').off('click').on('click', function() {
        if (typeof addOverlayText === 'function') {
          addOverlayText('Teks Baru', 'Roboto', 30, '#ffffff', 'center', 'none', '#000000', 0.5);
          if (window.closeSmartDrawer) window.closeSmartDrawer();
        }
      });

      // Bind Live Edit + Opacity Fix
      this.bindTextEvents();
      
      // Sync Form
      this.syncFormWithSelection();

    } else {
      // --- TAB LAIN (BASE, OVERLAY, IMAGES, DLL) ---
      this.renderOtherTabs(type, $c, $t);
    }
    
    $d.css('display', 'block').show();
  },

  // ========================================================
  // HELPER RENDER TAB LAIN (BASE, OVERLAY, IMAGES, MUSIC)
  // ========================================================
  renderOtherTabs: function(type, $c, $t) {
      var titleMap = {'base':'Base Video', 'overlay':'Overlay Video', 'images':'Gambar', 'stickers':'Stiker', 'music':'Musik', 'layers':'Urutan Layer'};
      $t.text(titleMap[type] || 'Properti');
      
      // Template Default
      var html = `
        <div style="padding: 15px;">
          <div class="form-group mb-2">
            <button id="dwUploadBtn" class="btn btn-secondary btn-block w-100 mb-2">Unggah File</button>
            <button id="dwGalleryBtn" class="btn btn-primary btn-block w-100">Pilih dari Gallery</button>
          </div>
          <hr style="margin: 15px 0; border-color: #eee;">
          <ul class="list-group dw-list" style="margin-top:5px;"></ul>
        </div>
      `;
      
      // --- 1. BASE VIDEO: TAMBAH SLIDER BLUR ---
      if (type === 'base') {
         html = `
            <div style="padding: 15px;">
              <div class="form-group mb-2">
                <button id="dwUploadBtn" class="btn btn-secondary btn-block w-100 mb-2">Unggah Video</button>
                <button id="dwGalleryBtn" class="btn btn-primary btn-block w-100">Pilih dari Gallery</button>
              </div>
              <hr style="margin: 15px 0; border-color: #eee;">
              
              <div class="form-group">
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:5px;">
                   <label class="small text-muted mb-0">Efek Blur Latar</label>
                   <input id="dwBlurCheck" type="checkbox">
                </div>
                <div style="display:flex; align-items:center; gap:10px;">
                   <input id="dwBlurRange" type="range" min="0" max="12" step="1" value="0" style="flex:1;">
                   <span id="dwBlurValue" class="text-muted small font-weight-bold">0</span>
                </div>
              </div>
              
              <hr style="margin: 15px 0; border-color: #eee;">
              <ul class="list-group dw-list"></ul>
            </div>`;
      } 
      // --- 2. OVERLAY VIDEO: TAMBAH SLIDER VOLUME ---
      else if (type === 'overlay') {
         html = `
            <div style="padding: 15px;">
              <div class="form-group mb-2">
                <button id="dwUploadBtn" class="btn btn-secondary btn-block w-100 mb-2">Unggah Overlay</button>
                <button id="dwGalleryBtn" class="btn btn-primary btn-block w-100">Pilih dari Gallery</button>
              </div>
              
              <div class="form-group" style="margin-top:15px;">
                <label class="text-muted small">Volume Overlay</label>
                <input type="range" id="dwOverlayVol" min="0" max="1" step="0.1" value="1" style="width:100%;">
              </div>
              
              <hr style="margin: 15px 0; border-color: #eee;">
              <ul class="list-group dw-list"></ul>
            </div>`;
      } 
      // --- 3. MUSIC: SLIDER VOLUME ---
      else if (type === 'music') {
         html = `
            <div style="padding: 15px;">
              <div class="form-group mb-2">
                <button id="dwUploadBtn" class="btn btn-secondary btn-block w-100 mb-2">Unggah Audio</button>
                <button id="dwGalleryBtn" class="btn btn-primary btn-block w-100">Pilih dari Gallery</button>
              </div>
              <div class="form-group" style="margin-top:15px;">
                <label class="text-muted small">Volume Musik</label>
                <input type="range" id="dwMusicVol" min="0" max="1" step="0.1" value="1" style="width:100%;">
              </div>
              <hr style="margin: 15px 0;">
              <ul class="list-group dw-list"></ul>
            </div>`;
      } 
      // --- 4. LAYERS ---
      else if (type === 'layers') {
         html = `<div style="padding: 15px;">
            <div class="text-right mb-2"><button id="layersRefreshBtn" class="btn btn-xs btn-default">Refresh</button></div>
            <ul id="layersList" class="list-group"></ul>
         </div>`;
      }

      $c.html(html);
      
      // Update Nilai Slider Blur (Jika ada state tersimpan, bisa diload disini)
      if (type === 'base') {
          $('#dwBlurRange').on('input', function(){ $('#dwBlurValue').text(this.value); });
      }

      this.renderList(type);

      // Bind Tombol Umum
      var kindMap = {'base':'video', 'overlay':'overlayVideo', 'images':'image', 'stickers':'sticker', 'music':'audio'};
      var kind = kindMap[type];
      
      $('#dwUploadBtn').off('click').on('click', function() {
        if (typeof triggerLocalUpload === 'function') triggerLocalUpload(kind, (type==='images'||type==='stickers'));
        setTimeout(function(){ 
            if(window.renderDrawerList) window.renderDrawerList(type);
            if(window.closeSmartDrawer) window.closeSmartDrawer();
        }, 500);
      });
      
      $('#dwGalleryBtn').off('click').on('click', function() {
        var pickKind = (type==='base'||type==='overlay') ? 'video' : (type==='music'?'audio':(type==='stickers'?'sticker':'image'));
        if (typeof openGalleryPicker === 'function') openGalleryPicker(pickKind, false, 1, function(urls) {
          if (urls && urls.length && typeof addAssetFromUrl === 'function') addAssetFromUrl(kind, urls[0]);
          if(window.renderDrawerList) window.renderDrawerList(type);
          if(window.closeSmartDrawer) window.closeSmartDrawer();
        });
      });
  },

  // ========================================================
  // FUNGSI LIVE TEXT EDITING + OPACITY FIX
  // ========================================================
  bindTextEvents: function() {
    function getSelectedText() {
      var $box = (window.getSelectedBox ? window.getSelectedBox() : null);
      if ($box && $box.length) return $box.find('.overlay-text').first();
      return null;
    }

    // Helper: Hex ke RGBA
    function hexToRgba(hex, alpha) {
        var r = parseInt(hex.slice(1, 3), 16),
            g = parseInt(hex.slice(3, 5), 16),
            b = parseInt(hex.slice(5, 7), 16);
        return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')';
    }

    $('#dwText').on('input', function() { var $t=getSelectedText(); if($t) $t.text($(this).val()); });
    $('#dwFont').on('change', function() { var $t=getSelectedText(); if($t) $t.css('font-family', $(this).val()); });
    $('#dwSize').on('input', function() { var $t=getSelectedText(); if($t) $t.css('font-size', $(this).val() + 'px'); });
    $('#dwColor').on('input change', function() { var $t=getSelectedText(); if($t) $t.css('color', $(this).val()); });
    $('#dwAlign').on('change', function() { var $t=getSelectedText(); if($t) $t.css('text-align', $(this).val().toLowerCase()); });
    
    // OPACITY FIX: Update Background dengan RGBA
    $('#dwBgType, #dwBgColor, #dwBgOpacity').on('input change', function() {
        var $t = getSelectedText();
        var type = $('#dwBgType').val();
        var colorHex = $('#dwBgColor').val();
        var opacity = parseFloat($('#dwBgOpacity').val() || '0.5');
        
        $('#bgOpVal').text(Math.round(opacity*100)+'%');

        if ($t) {
            if (type === 'none') {
                $t.css('background-color', 'transparent');
                $t.css('border-radius', '0');
            } else {
                var rgbaColor = hexToRgba(colorHex, opacity);
                $t.css('background-color', rgbaColor);
                $t.css('border-radius', (type === 'rounded' ? '8px' : '0'));
                $t.css('padding', '5px 10px'); // Tambah padding agar bg terlihat bagus
            }
        }
    });
  },

  syncFormWithSelection: function() {
      var $box = (window.getSelectedBox ? window.getSelectedBox() : null);
      if ($box && $box.length) {
          var $t = $box.find('.overlay-text').first();
          if ($t.length) {
              $('#dwText').val($t.text());
              $('#dwSize').val(parseInt($t.css('font-size')) || 24);
          }
      }
  },

  renderList: function(type) {
    var cs = window.createState || {};
    var $list = $('#editDrawer .dw-list');
    if (!$list.length) return;
    $list.empty();

    function item(tp, url, label) {
      var li = `
        <li class="asset-item list-group-item" data-type="${tp}" data-url="${url}" style="display:flex; align-items:center; justify-content:space-between; padding:10px; border:1px solid #f1f1f1; margin-bottom:5px; border-radius:6px;">
          <span class="filename-ellipsis" style="flex:1; font-weight:500; color:#333; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-right:10px;">
            ${label || 'Unknown'}
          </span>
          <button class="asset-del btn btn-danger btn-xs" style="padding:2px 8px; font-size:11px;">Hapus</button>
        </li>`;
      $list.append(li);
    }

    if (type === 'base' && cs.baseVideoUrl) item('base', cs.baseVideoUrl, 'Video Utama');
    else if (type === 'overlay' && cs.overlayVideos) cs.overlayVideos.forEach((u, i) => item('overlayVideo', u, 'Overlay ' + (i + 1)));
    else if (type === 'images' && cs.overlayImages) cs.overlayImages.forEach((u, i) => item('image', u, 'Gambar ' + (i + 1)));
    else if (type === 'stickers' && cs.stickers) cs.stickers.forEach((u, i) => item('sticker', u, 'Stiker ' + (i + 1)));
    else if (type === 'music' && cs.bgMusicUrl) item('bgm', cs.bgMusicUrl, 'Musik Latar');
    
    if ($list.is(':empty')) $list.append('<div class="text-center text-muted small p-2">Belum ada item</div>');
  },

  bind: function() {
    $(document).off('click.layers_refresh').on('click.layers_refresh', '#layersRefreshBtn', function() {
      if (window.refreshLayersPanel) try { window.refreshLayersPanel(); } catch (e) {}
    });

    $(document).off('click.dw_del').on('click.dw_del', '#editDrawer .asset-del', function() {
      var $li = $(this).closest('.asset-item');
      var type = $li.attr('data-type');
      var url = $li.attr('data-url') || '';

      if (type === 'base') {
        if (window.createState) window.createState.baseVideoUrl = '';
        try {
          var el = $('#previewVideo').get(0);
          if (el) { el.pause(); el.removeAttribute('src'); el.load(); }
        } catch (e) {}
        $('#previewVideo').hide();
        $('#previewEmptyMessage').show();
      
      } else if (type === 'bgm') {
        if (window.createState) window.createState.bgMusicUrl = '';
        var $p = $('#bgMusicPlayer');
        if ($p.length) { try { $p.get(0).pause(); } catch (e) {} $p.attr('src', ''); }
      
      } else if (type === 'overlayVideo' || type === 'image' || type === 'sticker') {
        if (typeof removeOverlayByUrl === 'function') removeOverlayByUrl(type, url);
      }

      if (typeof renderDrawerList === 'function') renderDrawerList(window.currentDrawerType || type);
    });
  }
};

window.openDrawer = function() { return window.App.ui.drawer.open.apply(window.App.ui.drawer, arguments); };
window.renderDrawerList = function() { return window.App.ui.drawer.renderList ? window.App.ui.drawer.renderList.apply(window.App.ui.drawer, arguments) : null; };