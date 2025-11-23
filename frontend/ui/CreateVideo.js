window.App = window.App || {};
window.App.pages = window.App.pages || {};

window.App.pages.createVideo = {
  render: function() {
    
    // ============================================================
    // 1. CSS STYLE (LAYOUT & MODAL)
    // ============================================================
    var componentStyles = `
    <style>
      .create-video-wrapper { height: calc(100vh - 80px); display: flex; flex-direction: column; overflow: hidden; background: #f4f6f9; position: relative; }
      .cv-header { flex: 0 0 auto; padding: 10px 15px; background: #fff; border-bottom: 1px solid #eee; z-index: 30; display: flex; align-items: center; justify-content: space-between; }
      .workspace-grid { flex: 1; display: flex; overflow: hidden; position: relative; }
      #toolsPanel { width: 80px; background: #fff; border-right: 1px solid #eee; display: flex; flex-direction: column; z-index: 60; }
      .tool-sidebar { flex: 1; overflow-y: auto; padding-top: 10px; display: flex; flex-direction: column; align-items: center; }
      .tool-item { width: 100%; height: 70px; border: none; background: transparent; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; color: #6c757d; padding: 0; outline: none !important; transition: all 0.2s; cursor: pointer; }
      .tool-item:hover { background: #f8f9fa; color: #4a90e2; }
      .tool-item.active { background: #e6f2ff; color: #4a90e2; border-right: 3px solid #4a90e2; }
      .tool-item .glyphicon { font-size: 18px; }
      .tool-item div { font-size: 11px; font-weight: 500; }
      #drawerPanel { width: 320px; background: #fff; border-right: 1px solid #eee; display: flex; flex-direction: column; z-index: 20; position: relative; transform: none !important; }
      #drawerPanel .panel-heading { padding: 15px; background: #f8f9fa; border-bottom: 1px solid #eee; font-weight: 600; color: #333; display: flex; justify-content: space-between; align-items: center; }
      #drawerPanel .panel-body { padding: 0; flex: 1; overflow-y: auto; }
      .drawer-wrap { padding: 15px; }
      #previewPanel { flex: 1; background: #222; display: flex; flex-direction: column; position: relative; z-index: 10; }
      .preview-body { flex: 1; display: flex; align-items: center; justify-content: center; padding: 20px; overflow: hidden; }
      .preview-wrapper { aspect-ratio: 9 / 16; height: 90%; max-width: 100%; background: #000; box-shadow: 0 0 30px rgba(0,0,0,0.5); position: relative; display: flex; align-items: center; justify-content: center; }
      
      /* Modal Gallery Fix */
      #galleryPickModal .modal-dialog { width: 90%; max-width: 900px; margin: 30px auto; height: 85vh; }
      #galleryPickModal .modal-content { height: 100%; border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.3); border: none; display: flex; flex-direction: column; overflow: hidden; }
      #galleryPickModal .modal-header { background: #fff; border-bottom: 1px solid #eee; padding: 15px 20px; }
      #galleryPickModal .modal-body { flex: 1; overflow-y: auto; padding: 20px; background: #f8f9fa; }
      #galleryPickModal .modal-footer { background: #fff; border-top: 1px solid #eee; padding: 15px 20px; }
      #galleryPickGrid { display: grid !important; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)) !important; gap: 16px !important; padding-bottom: 20px; align-content: start; }

      @media (max-width: 768px) {
        .create-video-wrapper { position: fixed !important; top: 0; left: 0; right: 0; bottom: 0; width: 100vw !important; height: 100dvh !important; z-index: 99999; background: #1a1a1a; margin: 0; }
        #galleryPickModal { z-index: 100000 !important; }
        .modal-backdrop { z-index: 99999 !important; }
        #galleryPickModal .modal-dialog { width: 96%; margin: 10px auto; height: 90vh; }
        #galleryPickGrid { grid-template-columns: repeat(2, 1fr) !important; gap: 10px !important; }
        .workspace-grid { flex-direction: column; }
        .cv-header { background: #1a1a1a; border-bottom: 1px solid #333; color: #fff; }
        .cv-header input { background: transparent; border: none; color: #fff; }
        #previewPanel { order: 1; flex: 1; width: 100%; background: #000; z-index: 1; }
        .preview-wrapper { height: 100%; box-shadow: none; }
        #toolsPanel { order: 3; width: 100%; height: 70px; flex: 0 0 70px; background: #1a1a1a; border-top: 1px solid #333; z-index: 50; position: relative; }
        .tool-sidebar { flex-direction: row; padding: 0 5px; overflow-x: auto; width: 100%; justify-content: space-between; }
        .tool-item { min-width: 65px; height: 100%; color: #aaa; }
        .tool-item.active { background: transparent; color: #4a90e2; border:none; }
        #drawerPanel { position: fixed !important; left: 0; bottom: 0; width: 100%; height: auto; max-height: 60vh; background: #fff !important; border-radius: 16px 16px 0 0; box-shadow: 0 -10px 50px rgba(0,0,0,0.8); z-index: 999999 !important; transform: translateY(120%); transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); display: flex !important; }
        #drawerPanel.mobile-active { transform: translateY(0) !important; }
        .drawer-backdrop { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.5); z-index: 999990; display: none; }
        .drawer-backdrop.active { display: block; }
      }
    </style>
    `;

    $('#app').html(componentStyles + `
    <div class="create-video-wrapper">
      <div id="drawerBackdrop" class="drawer-backdrop visible-xs" onclick="window.closeSmartDrawer()"></div>
      <div id="cvHeader" class="cv-header">
        <div style="flex:1; margin-right:10px;"><input id="videoName" type="text" class="form-control input-sm" placeholder="Judul Proyek..."></div>
        <div style="display:flex; gap:8px; align-items:center;">
             <select id="finalDurationSelect" class="form-control input-sm" style="max-width:75px;"><option value="8">8s</option><option value="10">10s</option><option value="15">15s</option><option value="30">30s</option></select>
             <button id="playPreviewBtn" class="btn btn-default btn-sm btn-circle"><i class="glyphicon glyphicon-play"></i></button>
             <button id="createVideoBtn" class="btn btn-primary btn-sm">Generate</button>
        </div>
      </div>
      <div class="workspace-grid">
        <div id="toolsPanel">
           <div class="tool-sidebar">
              ${renderToolBtn('iconBaseLocal', 'base', 'film', 'Base')}
              ${renderToolBtn('iconOverlayLocal', 'overlay', 'facetime-video', 'Overlay')}
              ${renderToolBtn('iconImagesLocal', 'images', 'picture', 'Gambar')}
              ${renderToolBtn('iconStickersLocal', 'stickers', 'tag', 'Stiker')}
              ${renderToolBtn('iconMusicLocal', 'music', 'music', 'Musik')}
              ${renderToolBtn('iconText', 'text', 'font', 'Teks')}
              <div class="hidden-xs" style="width:60%; height:1px; background:#eee; margin:10px 0;"></div>
              ${renderToolBtn('iconLayers', 'layers', 'align-justify', 'Layers')}
           </div>
        </div>
        <div id="drawerPanel">
           <div class="panel-heading" onclick="window.closeSmartDrawer()">
              <span id="drawerTitle">Properti</span>
              <div class="visible-xs" style="background:#eee; width:24px; height:24px; border-radius:50%; display:flex; align-items:center; justify-content:center;"><i class="glyphicon glyphicon-chevron-down text-muted" style="font-size:12px;"></i></div>
           </div>
           <div class="panel-body"><div class="drawer-wrap"><div id="editDrawer" class="edit-drawer"><div class="drawer-content"></div></div></div></div>
        </div>
        <div id="previewPanel">
           <div class="preview-body"><div class="preview-wrapper"><video id="previewVideo" class="preview-base" style="display:none;" muted loop playsinline></video><div id="previewEmptyMessage" class="preview-empty"><i class="glyphicon glyphicon-film" style="font-size:40px; opacity:0.3; margin-bottom:10px;"></i><p>Area Preview</p></div></div></div>
        </div>
      </div>
    </div>
    <div id="generateModal" class="modal fade"><div class="modal-dialog modal-sm" style="margin-top:30vh;"><div class="modal-content"><div class="modal-body text-center"><h5 style="margin:0;">Memproses...</h5></div></div></div></div>
    <div id="galleryPickModal" class="modal fade"><div class="modal-dialog"><div class="modal-content"><div class="modal-header"><button type="button" class="close" data-dismiss="modal">&times;</button><h4 class="modal-title">Galeri</h4></div><div class="modal-body"><div id="galleryPickHint"></div><div id="galleryPickGrid"></div></div><div class="modal-footer"><button id="galleryPickConfirmBtn" class="btn btn-primary">Pilih</button></div></div></div></div>
    `);

    function renderToolBtn(id, type, icon, label) {
      return `<button id="${id}" class="tool-item" onclick="window.handleSmartDrawer('${type}')"><span class="glyphicon glyphicon-${icon}"></span><div>${label}</div></button>`;
    }

    window.handleSmartDrawer = function(type) {
        if (window.App && window.App.ui && window.App.ui.drawer && window.App.ui.drawer.open) { window.App.ui.drawer.open(type); }
        $('#drawerTitle').text(type.charAt(0).toUpperCase() + type.slice(1));
        $('.tool-item').removeClass('active');
        var btnMap = {'base':'iconBaseLocal','text':'iconText','overlay':'iconOverlayLocal','images':'iconImagesLocal','stickers':'iconStickersLocal','music':'iconMusicLocal','layers':'iconLayers'};
        if(btnMap[type]) $('#'+btnMap[type]).addClass('active');
        if ($(window).width() <= 768) { $('#drawerPanel').addClass('mobile-active'); $('#drawerBackdrop').addClass('active'); }
    };

    window.closeSmartDrawer = function() {
        if ($(window).width() <= 768) { $('#drawerPanel').removeClass('mobile-active'); $('#drawerBackdrop').removeClass('active'); $('.tool-item').removeClass('active'); }
    };

    if (!window.openDrawer) window.openDrawer = window.handleSmartDrawer;

    // =================================================================
    // 2. ADD TEXT LOGIC (DENGAN PADDING & WRAP CSS)
    // =================================================================
    window.addOverlayText = function(txt, font, size, color, align, bgType, bgColor, bgOpacity) {
        try {
            var $wrap = $('.preview-wrapper');
            var rectW = $wrap[0].getBoundingClientRect();
            var $text = $('<div class="overlay-text" data-uploaded="true"></div>').text(txt || 'Teks Baru');
            
            $text.css({
                'font-family': font || 'Roboto', 'font-size': (size || 24) + 'px', 'color': color || '#ffffff',
                'text-align': (align || 'center').toLowerCase(),
                'white-space': 'pre-wrap', 'word-wrap': 'break-word', 'overflow-wrap': 'break-word', 'line-height': '1.4',
                'padding': '10px', // Padding penting untuk wrapping
                'position': 'absolute', 'left': '0', 'top': '0', 'width': '100%', 'height': '100%',
                'display': 'flex', 'align-items': 'center', 'justify-content': 'center', 'pointer-events': 'none' 
            });

            if (window.App.utils.text.applyTextBackground) { window.App.utils.text.applyTextBackground($text, bgType, bgColor, bgOpacity); }
            $wrap.append($text);

            var $box = null;
            if (window.App.ui.preview && window.App.ui.preview.makeResizableBox) { $box = window.App.ui.preview.makeResizableBox($text); }
            else if (window.makeResizableBox) { $box = window.makeResizableBox($text); }

            if ($box) {
                var w0 = 250, h0 = 80; 
                var nl0 = (rectW.width / 2) - (w0 / 2); var nt0 = (rectW.height / 2) - (h0 / 2);
                $box.css({ left: nl0 + 'px', top: nt0 + 'px', width: w0 + 'px', height: h0 + 'px', 'z-index': 100 });
                if (window.App.ui.preview.selectBox) window.App.ui.preview.selectBox($box); else if (window.selectBox) window.selectBox($box);
            }
            if (window.updatePreviewEmptyState) window.updatePreviewEmptyState();
            if (window.refreshLayersPanel) window.refreshLayersPanel();
        } catch (e) { console.error("Gagal menambah teks:", e); }
    };

    // Play Button
    var previewPlaying = false;
    $('#playPreviewBtn').off('click').on('click', function(){
        var $btn = $(this);
        var $vid = $('#previewVideo');
        var $ov = $('.preview-wrapper .overlay-video');
        var $audio = $('#bgMusicPlayer');
        if (!previewPlaying) {
            try { var v = $vid.get(0); if(v.src) v.play().catch(function(){}); } catch(e) {}
            $ov.each(function(){ try { this.play(); } catch(e){} });
            if ($audio.length) { try { $audio.get(0).play(); } catch(e){} }
            $btn.html('<i class="glyphicon glyphicon-pause"></i>');
            previewPlaying = true;
        } else {
            try { var v = $vid.get(0); v.pause(); } catch(e) {}
            $ov.each(function(){ try { this.pause(); } catch(e){} });
            if ($audio.length) { try { $audio.get(0).pause(); } catch(e){} }
            $btn.html('<i class="glyphicon glyphicon-play"></i>');
            previewPlaying = false;
        }
    });

    // Generate Button
    $('#createVideoBtn').off('click').on('click', async function(){
        var title = ($('#videoName').val() || '').trim();
        if (!title) { alert('Isi nama video terlebih dahulu'); return; }
        var durStr = $('#finalDurationSelect').val();
        if (!durStr) { alert('Pilih durasi final'); return; }
        var durationSec = parseInt(durStr, 10);
        var cs = window.createState || {};
        if (!cs.baseVideoUrl) { alert('Base video wajib di-upload'); return; }
        var token = localStorage.getItem('vg_token');
        if (!token) { window.location.href = '#/login'; return; }

        var layout = gatherLayoutData();
        try {
            $('#generateModal').modal({ backdrop: 'static', keyboard: false }); 
            layout = await convertTextLayersToImages(layout); 
        } catch(e) { console.error("Gagal konversi teks:", e); }

        var options = {
            layout: layout, durationSeconds: durationSec,
            blur: { enabled: $('#dwBlurCheck').is(':checked'), intensity: parseInt($('#dwBlurRange').val()||'0') },
            volumes: { music: parseFloat($('#dwMusicVol').val() || '1'), overlayVideo: parseFloat($('#dwOverlayVol').val() || '1') }
        };
        var assets = { baseVideoUrl: cs.baseVideoUrl, bgMusicUrl: cs.bgMusicUrl, overlayImages: cs.overlayImages, stickers: cs.stickers, overlayVideos: cs.overlayVideos };

        $.ajax({
            url: '/api/videos', method: 'POST', headers: { 'Authorization': 'Bearer ' + token },
            contentType: 'application/json', data: JSON.stringify({ title: title, assets: assets, options: options })
        }).done(function(resp){
            $('#generateModal').modal('hide'); try { $('#previewVideo').get(0).pause(); } catch(e){} window.location.hash = '#/dashboard'; setTimeout(function(){ window.location.reload(); }, 100);
        }).fail(function(xhr){
            $('#generateModal').modal('hide'); alert((xhr.responseJSON && xhr.responseJSON.error) || 'Gagal membuat video');
        });
    });

    function gatherLayoutData() {
        var $wrapper = $('.preview-wrapper');
        var rectW = $wrapper.width(); 
        var rectH = $wrapper.height(); 
        var scaleX = 1080 / rectW;
        var scaleY = 1920 / rectH;
        var layers = [];
        
        $wrapper.find('.resizable-box').each(function(){
            var $box = $(this); var $content = $box.find('img, video, .overlay-text').first(); var pos = $box.position();
            var type = 'unknown', src = '', role = 'overlay';
            if ($content.hasClass('overlay-text')) type = 'text';
            else if ($content.is('video')) { type = 'video'; src = $content.attr('src'); }
            else if ($content.is('img')) { type = 'image'; src = $content.attr('src'); if ($content.attr('data-role') === 'sticker') role = 'sticker'; }
            
            if (type !== 'unknown') {
                // FIX: Kirim koordinat yang sudah diskalakan ke HD (1080x1920)
                layers.push({
                    type: type, role: role, src: src, 
                    x: Math.round(pos.left * scaleX), 
                    y: Math.round(pos.top * scaleY), 
                    width: Math.round($box.width() * scaleX), 
                    height: Math.round($box.height() * scaleY), 
                    zIndex: parseInt($box.css('z-index')) || 10,
                    $element: type === 'text' ? $content : null 
                });
            }
        });
        layers.sort(function(a, b){ return a.zIndex - b.zIndex; });
        return { width: 1080, height: 1920, layers: layers }; 
    }

    // --- HELPER INTERNAL: DRAW ROUNDED RECT ---
    function drawRoundedRect(ctx, x, y, width, height, radius) {
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + width - radius, y);
      ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
      ctx.lineTo(x + width, y + height - radius);
      ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
      ctx.lineTo(x + radius, y + height);
      ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    }

    // --- HELPER INTERNAL: PARSE COLOR ---
    function parseCssColorToRgba(color) {
      var cvs = document.createElement('canvas');
      cvs.width=1; cvs.height=1;
      var ctx = cvs.getContext('2d');
      ctx.fillStyle = color;
      ctx.fillRect(0,0,1,1);
      var d = ctx.getImageData(0,0,1,1).data;
      return { r: d[0], g: d[1], b: d[2], a: d[3]/255 };
    }

    // =================================================================
    // FIX: RENDER CANVAS DENGAN LOGIKA LAMA (PADDING & WRAPPING)
    // =================================================================
    async function convertTextLayersToImages(layout) {
        var $wrapper = $('.preview-wrapper');
        // Gunakan dimensi wrapper saat ini untuk referensi skala
        // (Meskipun gatherLayoutData sudah memberi koordinat HD, kita butuh rasio font/padding)
        var rectW = $wrapper.width(); 
        var rectH = $wrapper.height(); 
        var scaleX = 1080 / rectW;
        var scaleY = 1920 / rectH;
        
        var newLayers = [];
        var tasks = [];

        for (var i = 0; i < layout.layers.length; i++) {
            let layer = layout.layers[i];
            
            if (layer.type === 'text' && layer.$element) {
                var $t = layer.$element; 
                
                var canvas = document.createElement('canvas');
                var ctx = canvas.getContext('2d');
                
                // Layer.width & height sudah HD dari gatherLayoutData
                var w = layer.width;
                var h = layer.height;
                canvas.width = w;
                canvas.height = h;
                
                // Ambil style asli dari elemen DOM (sebelum diskalakan)
                var bg = $t.css('background-color');
                var radiusPx = parseInt(($t.css('border-radius')||'0'),10)||0;
                
                // PADDING Logic (Dari kode lama)
                var padLeft = parseInt(($t.css('padding-left')||'0'), 10)||0;
                var padTop = parseInt(($t.css('padding-top')||'0'), 10)||0;
                // Skalakan padding ke HD
                var padL = Math.max(0, Math.round(padLeft * scaleX));
                var padT = Math.max(0, Math.round(padTop * scaleY));

                // Draw Background
                var rgba = parseCssColorToRgba(bg);
                if (rgba.a > 0) {
                    ctx.fillStyle = 'rgba('+rgba.r+','+rgba.g+','+rgba.b+','+rgba.a+')';
                    var rad = Math.max(0, Math.round(radiusPx * scaleY));
                    if (rad > 0) {
                        drawRoundedRect(ctx, 0, 0, w, h, rad);
                        ctx.fill();
                    } else {
                        ctx.fillRect(0, 0, w, h);
                    }
                }
                
                // Font Config
                ctx.fillStyle = $t.css('color');
                ctx.textBaseline = 'top'; // Kembalikan ke TOP agar wrap mudah dihitung dari atas
                
                var fontSizePreview = parseFloat($t.css('font-size')); 
                var fontSizeHD = Math.round(fontSizePreview * scaleY);
                var fontFamily = ($t.css('font-family') || 'Arial').replace(/['"]+/g, '');
                ctx.font = fontSizeHD + "px " + fontFamily;
                
                var align = $t.css('text-align');
                ctx.textAlign = align;

                // Teks & Wrapping
                var text = $t.text();
                var words = text.split(' ');
                var lines = [];
                var currentLine = words[0];
                
                // Hitung lebar area teks efektif
                // Jika center: lebar penuh dikurangi padding kanan kiri
                var maxTextWidth = w - (padL * 2);
                
                for (var j = 1; j < words.length; j++) {
                    var word = words[j];
                    var width = ctx.measureText(currentLine + " " + word).width;
                    if (width < maxTextWidth) { 
                        currentLine += " " + word;
                    } else {
                        lines.push(currentLine);
                        currentLine = word;
                    }
                }
                lines.push(currentLine);

                // Render Lines
                // Hitung Line Height proporsional
                var lhCss = parseFloat($t.css('line-height'));
                // Jika normal, biasanya ~1.2 * fontSize
                var lineHeight = (isNaN(lhCss) ? (fontSizePreview * 1.2) : lhCss) * scaleY;
                
                // Tentukan posisi X awal berdasarkan align
                var x = padL; // default left
                if (align === 'center') x = w / 2;
                if (align === 'right') x = w - padL;
                
                // Tentukan posisi Y awal
                // Jika di preview pakai flex align-items center, kita coba simulasi centering vertical
                // Tapi karena pakai baseline TOP, kita mulai dari padT
                var totalTextH = lines.length * lineHeight;
                // Opsi: Jika mau persis HTML flex center:
                var startY = (h - totalTextH) / 2; 
                // Atau opsi aman ikuti padding: 
                // var startY = padT; 

                for (var k = 0; k < lines.length; k++) {
                    ctx.fillText(lines[k], x, startY + (k * lineHeight));
                }

                // Upload
                var p = new Promise(function(resolve){
                    canvas.toBlob(function(blob){
                        if(!blob) { resolve(null); return; }
                        var fd = new FormData();
                        fd.append('file', blob, 'text-hd-' + Date.now() + '.png');
                        fd.append('kind', 'image');
                        fd.append('scope', 'create');
                        var token = localStorage.getItem('vg_token');
                        if(token) fd.append('token', token);
                        
                        $.ajax({ url:'/api/upload', method:'POST', data:fd, processData:false, contentType:false })
                         .done(function(res){
                             layer.type = 'image'; 
                             layer.src = res.url;
                             delete layer.$element;
                             resolve(layer);
                         })
                         .fail(function(err){ 
                             delete layer.$element;
                             resolve(layer); 
                         });
                    }, 'image/png');
                });
                tasks.push(p);
                
            } else {
                if(layer.$element) delete layer.$element;
                tasks.push(Promise.resolve(layer));
            }
        }

        var processedLayers = await Promise.all(tasks);
        layout.layers = processedLayers.filter(function(l){ return l !== null; });
        return layout;
    }

    // Interactions
    $(document).on('input change', '#dwBlurCheck, #dwBlurRange', function() {
        var enabled = $('#dwBlurCheck').is(':checked');
        var val = parseInt($('#dwBlurRange').val() || '0');
        $('#dwBlurValue').text(val);
        $('.preview-base').css('filter', enabled ? 'blur(' + val + 'px)' : 'none');
    });
    $(document).on('input change', '#dwOverlayVol', function() {
        var vol = parseFloat($(this).val() || '1');
        $('.preview-wrapper .overlay-video').each(function() { $(this).prop('volume', vol); });
    });
    $(document).on('input change', '#dwMusicVol', function() {
        var vol = parseFloat($(this).val() || '1');
        var $p = $('#bgMusicPlayer');
        if ($p.length) $p.prop('volume', vol);
    });

    // === INIT ===
    if (window.App && window.App.ui && window.App.ui.drawer && window.App.ui.drawer.bind) window.App.ui.drawer.bind();
    if (window.bindEffects) window.bindEffects();
    if (window.App && window.App.ui && window.App.ui.preview && window.App.ui.preview.bindInteractions) window.App.ui.preview.bindInteractions();
    if ($(window).width() > 768) { setTimeout(function(){ window.handleSmartDrawer('base'); }, 200); }
  }
};