
window.App = window.App || {};
window.App.pages = window.App.pages || {};
window.App.pages.createVideo = {
  render: function(){ 
    // HTML Structure (style.css handles layout)
    var html = ''+
    '<div class="editor-container">'+
    '    <div class="editor-col-tools">'+
    '      <div id="toolsPanel" class="panel panel-default">'+
    '        <div class="panel-body" style="padding:0; height:100%;">'+
    '          <div class="tool-sidebar">'+
    '            <div id="iconBaseLocal" class="tool-item"><span class="glyphicon glyphicon-film"></span><div>Base</div></div>'+
    '            <div id="iconOverlayLocal" class="tool-item"><span class="glyphicon glyphicon-facetime-video"></span><div>Overlay</div></div>'+
    '            <div id="iconImagesLocal" class="tool-item"><span class="glyphicon glyphicon-picture"></span><div>Images</div></div>'+
    '            <div id="iconStickersLocal" class="tool-item"><span class="glyphicon glyphicon-tag"></span><div>Stickers</div></div>'+
    '            <div id="iconMusicLocal" class="tool-item"><span class="glyphicon glyphicon-music"></span><div>Music</div></div>'+
    '            <div id="iconText" class="tool-item"><span class="glyphicon glyphicon-font"></span><div>Text</div></div>'+
    '            <div id="iconLayers" class="tool-item" onclick="window.openDrawer && window.openDrawer(\'layers\', this)"><span class="glyphicon glyphicon-align-justify"></span><div>Layers</div></div>'+
    '          </div>'+
    '        </div>'+
    '      </div>'+ 
    '    </div>'+ 
    '    <div class="editor-col-drawer">'+
    '      <div id="drawerPanel" class="panel panel-default">'+
    '        <div class="panel-body" style="padding:0; height:100%;">'+
    '          <div class="drawer-wrap" style="position:relative; height:100%;">'+
    '            <div id="editDrawer" class="edit-drawer">'+
    '               <div class="drawer-close-mobile" onclick="window.App.ui.drawer.closeMobile()"><div class="drawer-close-bar"></div></div>'+
    '               <div class="drawer-content"></div>'+
    '            </div>'+
    '          </div>'+
    '        </div>'+
    '      </div>'+
    '    </div>'+ 
    '    <div class="editor-col-preview">'+
    '        <div id="cvHeader" class="panel panel-default">'+
    '          <div class="panel-body">'+
    '            <div class="form-inline" style="display:flex; gap:8px; align-items:center;">'+
    '              <div style="flex:1;">'+
    '                 <input id="videoName" type="text" class="form-control" placeholder="Nama Video" style="width:100%;">'+
    '              </div>'+
    '              <div style="width: 90px;">'+
    '                 <select id="finalDurationSelect" class="form-control" style="width:100%;">'+
    '                   <option value="" disabled selected>Durasi</option><option value="8">8s</option><option value="10">10s</option><option value="15">15s</option>'+ 
    '                 </select>'+ 
    '              </div>'+
    '            </div>'+ 
    '          </div>'+ 
    '        </div>'+
    '      <div id="previewPanel" class="panel panel-default">'+
    '        <div class="panel-body" style="display:flex; flex-direction:column; align-items:center; padding:0;">'+
    '          <div class="preview-stage">'+
    '             <div class="preview-wrapper">'+
    '                <video id="previewVideo" class="preview-base" style="display:none; width:100%; height:100%; object-fit:contain; position:absolute; top:0; left:0; background:#000;" muted loop playsinline></video>'+
    '                <div id="previewEmptyMessage" class="preview-empty">Belum ada konten.<br>Pilih "Base" untuk memulai.</div>'+
    '             </div>'+
    '          </div>'+
    '          <div class="preview-controls">'+
    '             <button id="playPreviewBtn" class="btn btn-default" title="Play Preview"><span class="glyphicon glyphicon-play"></span></button>'+
    '             <button id="createVideoBtn" class="btn btn-primary fw-bold" title="Generate Video"><span class="glyphicon glyphicon-ok"></span></button>'+
    '          </div>'+
    '        </div>'+
    '      </div>'+
    '    </div>'+
    '</div>'+
    '<div id="generateModal" class="modal fade" tabindex="-1" role="dialog" aria-hidden="true" data-backdrop="static"><div class="modal-dialog modal-sm" style="margin-top:20vh;"><div class="modal-content"><div class="modal-body" style="text-align:center; padding:30px;"><div style="font-size:24px;color:#2563eb;margin-bottom:15px;"><span class="glyphicon glyphicon-refresh spin-icon"></span></div><h5 style="font-weight:600">Sedang Memproses...</h5><p class="text-muted small">Mohon tunggu sebentar.</p></div></div></div></div>'+
    '<div id="galleryActionModal" class="modal fade" tabindex="-1" role="dialog" aria-hidden="true"><div class="modal-dialog modal-sm"><div class="modal-content"><div class="modal-header"><h4 class="modal-title">Pilih dari Gallery</h4></div><div class="modal-body" style="display:flex; flex-wrap:wrap; gap:8px;"><button id="gaBase" class="btn btn-default btn-icon" title="Base"><span class="glyphicon glyphicon-film"></span></button><button id="gaOverlay" class="btn btn-default btn-icon" title="Overlay"><span class="glyphicon glyphicon-facetime-video"></span></button><button id="gaImages" class="btn btn-default btn-icon" title="Images"><span class="glyphicon glyphicon-picture"></span></button><button id="gaStickers" class="btn btn-default btn-icon" title="Stickers"><span class="glyphicon glyphicon-tag"></span></button><button id="gaMusic" class="btn btn-default btn-icon" title="Music"><span class="glyphicon glyphicon-music"></span></button></div><div class="modal-footer"><button class="btn btn-default" data-dismiss="modal">Tutup</button></div></div></div></div>'+
    '<div id="galleryPickModal" class="modal fade" tabindex="-1" role="dialog" aria-hidden="true"><div class="modal-dialog"><div class="modal-content"><div class="modal-header"><h4 class="modal-title">Pilih dari Gallery</h4></div><div class="modal-body"><div id="galleryPickHint" class="text-muted" style="margin-bottom:8px;"></div><div id="galleryPickGrid" class="row" style="margin:0 -8px; max-height:60vh; overflow:auto;"></div></div><div class="modal-footer"><button type="button" class="btn btn-default" data-dismiss="modal">Tutup</button><button id="galleryPickConfirmBtn" type="button" class="btn btn-primary">Tambahkan</button></div></div></div></div>';
    
    $('#app').html(html);
    
    // -----------------------------------------------------
    // UTILS & LOGIC
    // -----------------------------------------------------

    window.addOverlayText = function(txt, font, size, color, align, bgType, bgColor, bgOpacity){
      var $wrap = $('.preview-wrapper'); if (!$wrap.length) return;
      var textContent = String(txt || 'Teks Baru');
      var $text = $('<div class="overlay-text" data-uploaded="true"></div>').text(textContent);
      $text.css({ 'font-family': (font || 'Roboto'), 'font-size': (parseInt(size,10)||24) + 'px', 'color': (color || '#1e40af'), 'text-align': String(align || 'center').toLowerCase() });
      
      // Apply styling
      if (window.App.utils.text.applyTextBackground) { 
          window.App.utils.text.applyTextBackground($text, bgType, bgColor, bgOpacity); 
      }
      
      $wrap.append($text);
      var $box = (window.makeResizableBox) ? window.makeResizableBox($text) : null;
      
      if ($box) { 
          setTimeout(function(){ 
              var rectW = $wrap[0].getBoundingClientRect(); 
              var w = 150, h = 50; 
              var nl = Math.round(rectW.width/2 - w/2); 
              var nt = Math.round(rectW.height/2 - h/2); 
              $box.css({ left: nl + 'px', top: nt + 'px', width: w + 'px', height: h + 'px' }); 
              if (window.updatePreviewEmptyState) window.updatePreviewEmptyState(); 
              if (window.refreshLayersPanel) window.refreshLayersPanel(); 
              if (window.selectBox) window.selectBox($box); 
              if (window.showToast) window.showToast('Teks ditambahkan'); 
          }, 50); 
      }
    };

    window.updateOverlayText = function($targetBox, txt, font, size, color, align, bgType, bgColor, bgOpacity){
      if (!$targetBox || !$targetBox.length) return;
      var $text = $targetBox.find('.overlay-text');
      if (!$text.length) return;
      $text.text(txt);
      $text.css({ 'font-family': font, 'font-size': size + 'px', 'color': color, 'text-align': align.toLowerCase() });
      if (window.App.utils.text.applyTextBackground) { 
          window.App.utils.text.applyTextBackground($text, bgType, bgColor, bgOpacity); 
      }
      if (window.showToast) window.showToast('Perubahan disimpan');
      if (window.refreshLayersPanel) window.refreshLayersPanel();
    };

    // -----------------------------------------------------
    // GENERATE LOGIC (CANVAS RENDER)
    // -----------------------------------------------------
    async function convertTextLayersToImages(layout) {
        var rectW = $('.preview-wrapper')[0].getBoundingClientRect();
        var OUTPUT_W = 1080, OUTPUT_H = 1920;
        var sx = OUTPUT_W / rectW.width;
        var sy = OUTPUT_H / rectW.height;
        
        var newLayers = [];
        if(layout.layers) {
            newLayers = layout.layers.filter(function(l){ return l.type !== 'text' && l.type !== 'rect'; });
        }

        var tasks = [];
        
        $('.preview-wrapper .resizable-box').each(function(){
            var $box = $(this);
            var $text = $box.find('.overlay-text');
            if (!$text.length) return;

            // Dapatkan posisi relatif & skala
            var boxRect = $box[0].getBoundingClientRect();
            var wrapRect = $('.preview-wrapper')[0].getBoundingClientRect();
            
            var x = (boxRect.left - wrapRect.left) * sx;
            var y = (boxRect.top - wrapRect.top) * sy;
            var w = boxRect.width * sx;
            var h = boxRect.height * sy;

            // Extract Style dari DOM
            var font = $text.css('font-family').replace(/['"]/g, '');
            var size = parseInt($text.css('font-size'), 10);
            var color = $text.css('color');
            var align = $text.css('text-align');
            var bgColor = $text.css('background-color');
            
            var bgType = 'none';
            if ($text.hasClass('bg-box')) bgType = 'box';
            if ($text.hasClass('bg-rounded')) bgType = 'rounded';
            
            // Parse warna background untuk mendapatkan Hex & Opacity yang benar
            var rgba = window.App.utils.text.parseCssColorToRgba(bgColor);
            var hexBg = window.App.utils.text.colorToHex(bgColor);
            var bgOpacity = rgba.a;

            // Render ke Canvas (High Res)
            var p = window.App.utils.text.renderTextToCanvas({
                text: $text.text(),
                width: Math.round(w),
                height: Math.round(h),
                font: font,
                fontSize: Math.round(size * sy), // Scale font
                color: color,
                align: align,
                bgType: bgType,
                bgColor: hexBg,
                bgOpacity: bgOpacity
            }).then(function(blob){
                // Upload hasil render
                return window.App.upload.uploadBlob(blob, 'text-layer-'+Date.now()+'.png', 'text');
            }).then(function(url){
                if(url) {
                    newLayers.push({
                        type: 'image',
                        role: 'overlay',
                        src: url,
                        x: Math.round(x),
                        y: Math.round(y),
                        w: Math.round(w),
                        h: Math.round(h)
                    });
                }
            });
            
            tasks.push(p);
        });

        await Promise.all(tasks);
        layout.layers = newLayers;
        layout.texts = []; // Pastikan tidak double render
        return layout;
    }

    // -----------------------------------------------------
    // EVENT LISTENERS
    // -----------------------------------------------------

    $(document).off('click', '#playPreviewBtn').on('click', '#playPreviewBtn', function(){
      var $btn = $(this);
      var $vid = $('#previewVideo');
      var $ov = $('.preview-wrapper .overlay-video');
      var $audio = $('#bgMusicPlayer');
      var isPlaying = $btn.find('.glyphicon-pause').length > 0;
      if (!isPlaying) {
        try { var v = $vid.get(0); if(v) { v.currentTime = 0; v.play().catch(function(){}); } } catch(e) {}
        $ov.each(function(){ try { this.currentTime = 0; this.play(); } catch(e){} });
        if ($audio.length) { try { var a=$audio.get(0); a.currentTime=0; a.play(); } catch(e){} }
        $btn.html('<span class="glyphicon glyphicon-pause"></span>');
      } else {
        try { var v2=$vid.get(0); if(v2) v2.pause(); } catch(e) {}
        $ov.each(function(){ try { this.pause(); } catch(e){} });
        if ($audio.length) { try { var a2=$audio.get(0); a2.pause(); } catch(e){} }
        $btn.html('<span class="glyphicon glyphicon-play"></span>');
      }
    });

    $(document).off('click', '#createVideoBtn').on('click', '#createVideoBtn', async function(){
      var title = ($('#videoName').val() || '').trim();
      var durStr = $('#finalDurationSelect').val();
      var durationSec = parseInt(durStr, 10);
      var token = localStorage.getItem('vg_token');

      if (!title) { if(window.showToast) window.showToast('Mohon isi nama video'); return; }
      if (!durStr) { if(window.showToast) window.showToast('Pilih durasi video'); return; }
      
      var cs = window.createState || {};
      if (!cs.baseVideoUrl) { alert('Base video wajib dipilih!'); return; }
      if (!token) { window.location.hash = '#/login'; return; }

      var layout = window.gatherLayout ? window.gatherLayout() : { layers:[] };
      
      // Konversi Teks -> Gambar (Fix rendering issues)
      try {
          if (window.showLoading) window.showLoading();
          layout = await convertTextLayersToImages(layout); 
      } catch(e) {
          console.error(e);
          alert('Gagal memproses layer teks');
          if (window.hideLoading) window.hideLoading();
          return;
      }

      var blurOn = $('#blurCheck').is(':checked') || $('#dwBlurCheck').is(':checked');
      var blurVal = parseInt($('#blurRange').val() || $('#dwBlurRange').val() || '0', 10);
      
      var options = {
        blur: { enabled: blurOn, intensity: blurVal },
        layout: layout,
        durationSeconds: durationSec,
        volumes: {
          music: window.getMusicVolVal(),
          overlayVideo: window.getOverlayVolVal()
        }
      };

      var assets = {
        baseVideoUrl: cs.baseVideoUrl,
        bgMusicUrl: cs.bgMusicUrl,
        overlayImages: cs.overlayImages,
        stickers: cs.stickers,
        overlayVideos: cs.overlayVideos
      };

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
        if (window.hideLoading) window.hideLoading();
        cleanupMedia();
        setTimeout(function(){ window.location.href = '#/dashboard'; }, 0);
      }).fail(function(xhr){
        if (window.hideLoading) window.hideLoading();
        alert((xhr.responseJSON && xhr.responseJSON.error) || 'Gagal membuat video');
      });
    });

    if (!window.openDrawer) { window.openDrawer = function(){ return window.App.ui.drawer.open.apply(window.App.ui.drawer, arguments); }; }
    
    // -----------------------------------------------------
    // DRAWER UI & LOGIC (Tabs & Sticky Footer)
    // -----------------------------------------------------
    window.openDrawer = (function(orig){ 
      return function(type, btnEl){ 
        if (btnEl) { $('.tool-item').removeClass('active'); $(btnEl).addClass('active'); }
        if ($(window).width() <= 768) { $('.editor-col-preview').addClass('shrink-for-drawer'); }

        if (type === 'text') { 
          var $d = $('#editDrawer'); var $c = $d.find('.drawer-content'); 
          $d.find('.drawer-footer-sticky').remove();

          var $selectedBox = (window.getSelectedBox) ? window.getSelectedBox() : null;
          var isEditMode = false;
          var currentData = { text: '', font: 'Roboto', size: 24, color: '#1e40af', align: 'Center', bgType: 'none', bgColor: '#000000', bgOpacity: 0.4 };

          if ($selectedBox && $selectedBox.length && $selectedBox.find('.overlay-text').length) {
             isEditMode = true;
             var $t = $selectedBox.find('.overlay-text');
             currentData.text = $t.text();
             currentData.font = ($t.css('font-family')||'Roboto').replace(/['"]/g,'');
             currentData.size = parseInt($t.css('font-size')||24, 10);
             currentData.color = window.App.utils.text.colorToHex($t.css('color'));
             var ta = $t.css('text-align');
             currentData.align = ta.charAt(0).toUpperCase() + ta.slice(1);
             if ($t.hasClass('bg-box')) currentData.bgType = 'box';
             else if ($t.hasClass('bg-rounded')) currentData.bgType = 'rounded';
             
             // Try to extract background color from element if possible
             var curBg = $t.css('background-color');
             if (curBg && curBg !== 'rgba(0, 0, 0, 0)' && curBg !== 'transparent') {
                 var rgba = window.App.utils.text.parseCssColorToRgba(curBg);
                 currentData.bgOpacity = rgba.a;
                 // Simple hex conversion if needed, or keep default black
             }
          }

          var labelBtn = isEditMode ? 'Simpan Perubahan' : 'Tambahkan Teks';
          
          var htmlT = `
            <div class="drawer-tabs">
               <div class="drawer-tab-item active" data-tab="input">Input</div>
               <div class="drawer-tab-item" data-tab="style">Huruf</div>
               <div class="drawer-tab-item" data-tab="bg">Latar</div>
            </div>

            <div id="tab-input" class="drawer-tab-content">
               <div class="form-group">
                  <label>Konten Teks</label>
                  <input id="dwText" type="text" class="form-control" placeholder="Ketik sesuatu..." autocomplete="off" value="${currentData.text}">
               </div>
               <div class="form-group">
                  <label>Posisi (Align)</label>
                  <select id="dwAlign" class="form-control">
                     <option ${(currentData.align==='Left'?'selected':'')}>Left</option>
                     <option ${(currentData.align==='Center'?'selected':'')}>Center</option>
                     <option ${(currentData.align==='Right'?'selected':'')}>Right</option>
                  </select>
               </div>
            </div>

            <div id="tab-style" class="drawer-tab-content" style="display:none;">
               <div class="form-group"><label>Font</label>
                  <select id="dwFont" class="form-control">
                     <option ${(currentData.font.includes('Roboto')?'selected':'')}>Roboto</option>
                     <option ${(currentData.font.includes('Lato')?'selected':'')}>Lato</option>
                     <option ${(currentData.font.includes('Montserrat')?'selected':'')}>Montserrat</option>
                     <option ${(currentData.font.includes('Open Sans')?'selected':'')}>Open Sans</option>
                  </select>
               </div>
               <div class="row" style="margin:0 -5px;">
                  <div class="col-xs-6" style="padding:0 5px;">
                     <div class="form-group"><label>Ukuran</label><input id="dwSize" type="number" class="form-control" value="${currentData.size}"></div>
                  </div>
                  <div class="col-xs-6" style="padding:0 5px;">
                     <div class="form-group"><label>Warna</label><input id="dwColor" type="color" class="form-control" value="${currentData.color}" style="padding:2px; height:40px;"></div>
                  </div>
               </div>
            </div>

            <div id="tab-bg" class="drawer-tab-content" style="display:none;">
               <div class="form-group"><label>Gaya Background</label>
                  <select id="dwBgType" class="form-control">
                     <option value="none" ${(currentData.bgType==='none'?'selected':'')}>Transparan</option>
                     <option value="box" ${(currentData.bgType==='box'?'selected':'')}>Kotak Penuh</option>
                     <option value="rounded" ${(currentData.bgType==='rounded'?'selected':'')}>Sudut Bulat</option>
                  </select>
               </div>
               <div class="row" style="margin:0 -5px;">
                  <div class="col-xs-4" style="padding:0 5px;">
                     <div class="form-group"><label>Warna BG</label><input id="dwBgColor" type="color" class="form-control" value="${currentData.bgColor}" style="padding:2px; height:40px;"></div>
                  </div>
                  <div class="col-xs-8" style="padding:0 5px;">
                     <div class="form-group"><label>Opacity</label><input id="dwBgOpacity" type="range" min="0" max="1" step="0.1" value="${currentData.bgOpacity}" style="margin-top:12px;"></div>
                  </div>
               </div>
            </div>
          `;
            
          $c.html(htmlT);
          
          $c.find('.drawer-tab-item').on('click', function(){
             var tab = $(this).data('tab');
             $c.find('.drawer-tab-item').removeClass('active');
             $(this).addClass('active');
             $c.find('.drawer-tab-content').hide();
             $c.find('#tab-'+tab).show();
          });
          
          var stickyBtn = $('<div class="drawer-footer-sticky"><button id="dwAddTextBtn" class="btn btn-primary btn-block" style="height:45px; font-weight:bold;">'+labelBtn+'</button></div>');
          $d.append(stickyBtn);
          
          $('#dwAddTextBtn').off('click').on('click', function(){ 
            var txt=$('#dwText').val()||'Teks'; 
            var font=$('#dwFont').val()||'Roboto'; 
            var size=parseInt($('#dwSize').val()||'24',10)||24; 
            var color=$('#dwColor').val()||'#1e40af'; 
            var align=$('#dwAlign').val()||'Center'; 
            var bgType=$('#dwBgType').val()||'none'; 
            var bgColor=$('#dwBgColor').val()||'#000000'; 
            var bgOpacity=parseFloat($('#dwBgOpacity').val()||'0.4'); 
            
            if (isEditMode && $selectedBox) {
               window.updateOverlayText($selectedBox, txt, font, size, color, align, bgType, bgColor, bgOpacity);
            } else {
               window.addOverlayText(txt,font,size,color,align,bgType,bgColor,bgOpacity); 
            }
            
            if (window.App && window.App.ui && window.App.ui.drawer && window.App.ui.drawer.closeMobile) {
              window.App.ui.drawer.closeMobile();
            }
          });
        } else {
          $('#editDrawer .drawer-footer-sticky').remove();
          if (orig) orig.apply(window.App.ui.drawer, [type]);
        }

        if ($(window).width() <= 768) {
             $('#editDrawer .drawer-content').scrollTop(0);
             $('#drawerPanel').slideDown(250);
        } else {
             $('#drawerPanel').show();
        }
      } 
    })(window.App && window.App.ui && window.App.ui.drawer && window.App.ui.drawer.open);
    
    if (window.App && window.App.ui && window.App.ui.drawer) {
        window.App.ui.drawer.closeMobile = function() {
            if ($(window).width() <= 768) {
              $('#drawerPanel').slideUp(200);
              $('.tool-item').removeClass('active');
              $('.editor-col-preview').removeClass('shrink-for-drawer');
            }
        }
    }
    
    if (window.App && window.App.ui && window.App.ui.drawer && window.App.ui.drawer.bind) { window.App.ui.drawer.bind(); }
    if (window.bindEffects) window.bindEffects();
    if (window.App && window.App.ui && window.App.ui.preview && window.App.ui.preview.bindInteractions) { window.App.ui.preview.bindInteractions(); }
    
    if ($(window).width() > 768) {
        try { setTimeout(function(){ $('#iconBaseLocal').click(); }, 100); } catch(e){}
    }
  }
};
