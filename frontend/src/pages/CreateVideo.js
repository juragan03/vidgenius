window.App = window.App || {};
window.App.pages = window.App.pages || {};
window.App.pages.createVideo = {
  render: function(){ var html = ''+
    '<div class="row">'+
    '  <div class="col-md-12">'+
    '    <div id="cvHeader" class="panel panel-default panel-elevated"><div class="panel-body">'+
    '      <div class="form-inline" style="display:flex; gap:12px; align-items:center;">'+
    '        <input id="videoName" type="text" class="form-control input-sm" placeholder="Nama video" style="max-width:320px; flex:0 0 320px;">'+
    '        <select id="finalDurationSelect" class="form-control input-sm" style="max-width:160px; flex:0 0 160px;">'+
    '          <option value="" disabled selected>Durasi…</option><option value="8">8 detik</option><option value="10">10 detik</option><option value="15">15 detik</option>'+ 
    '        </select>'+ 
    '      </div>'+ 
    '    </div></div>'+ 
    '  </div>'+ 
    '</div>'+ 
    '<div class="row">'+
    '  <div class="col-md-2">'+
    '    <div id="toolsPanel" class="panel panel-default panel-elevated"><div class="panel-body">'+
    '      <div class="tool-sidebar" style="display:flex; flex-direction:column; gap:8px;">'+
      '        <button id="iconBaseLocal" class="tool-item" title="Base" onclick="window.openDrawer && window.openDrawer(\'base\')" style="height:60px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px;"><span class="glyphicon glyphicon-film"></span><div>Base</div></button>'+
      '        <button id="iconOverlayLocal" class="tool-item" title="Overlay" onclick="window.openDrawer && window.openDrawer(\'overlay\')" style="height:60px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px;"><span class="glyphicon glyphicon-facetime-video"></span><div>Overlay</div></button>'+
      '        <button id="iconImagesLocal" class="tool-item" title="Images" onclick="window.openDrawer && window.openDrawer(\'images\')" style="height:60px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px;"><span class="glyphicon glyphicon-picture"></span><div>Images</div></button>'+
      '        <button id="iconStickersLocal" class="tool-item" title="Stickers" onclick="window.openDrawer && window.openDrawer(\'stickers\')" style="height:60px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px;"><span class="glyphicon glyphicon-tag"></span><div>Stickers</div></button>'+
      '        <button id="iconMusicLocal" class="tool-item" title="Music" onclick="window.openDrawer && window.openDrawer(\'music\')" style="height:60px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px;"><span class="glyphicon glyphicon-music"></span><div>Music</div></button>'+
      '        <button id="iconText" class="tool-item" title="Text" onclick="window.openDrawer && window.openDrawer(\'text\')" style="height:60px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px;"><span class="glyphicon glyphicon-font"></span><div>Text</div></button>'+
      '        <button id="iconLayers" class="tool-item" title="Layers" onclick="window.openDrawer && window.openDrawer(\'layers\')" style="height:60px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px;"><span class="glyphicon glyphicon-align-justify"></span><div>Layers</div></button>'+
    '      </div>'+
    '    </div></div>'+ 
    '  </div>'+ 
    '  <div class="col-md-4">'+
    '    <div id="drawerPanel" class="panel panel-default panel-elevated"><div class="panel-body">'+
    '      <div class="drawer-wrap" style="position:relative; height:100%;">'+
    '        <div id="editDrawer" class="edit-drawer" style="display:block;"><div class="drawer-content"></div></div>'+
    '      </div>'+
    '    </div></div>'+
    '  </div>'+ 
    '  <div class="col-md-6">'+
      '    <div id="previewPanel" class="panel panel-default panel-elevated">'+
      ''+
      '      <div class="panel-body">'+
      '        <div class="preview-stage"><div class="preview-wrapper">'+
      '              <video id="previewVideo" class="preview-base" style="display:none; background:#000;" muted loop playsinline></video>'+
      '              <div id="previewEmptyMessage" class="preview-empty">Belum ada konten.<br>Unggah video dasar atau tambahkan overlay untuk mulai.</div>'+
      '            </div></div>'+
      '        <div class="preview-controls" style="display:flex; justify-content:center; gap:8px; margin-top:8px;">'+
      '              <button id="playPreviewBtn" class="btn btn-primary btn-sm"><span class="glyphicon glyphicon-play"></span></button>'+
      '              <button id="createVideoBtn" class="btn btn-success btn-sm">Generate</button>'+
      '        </div>'+
      ''+
      ''+
      '      </div>'+
      '    </div>'+
      '  </div>'+
      '</div>'+
    '<div id="generateModal" class="modal fade" tabindex="-1" role="dialog" aria-hidden="true"><div class="modal-dialog modal-sm"><div class="modal-content"><div class="modal-header"><h4 class="modal-title">Membuat Video…</h4></div><div class="modal-body" style="text-align:center;"><span class="glyphicon glyphicon-refresh glyphicon-refresh-animate"></span><p style="margin-top:8px">Proses generate sedang berjalan, mohon tunggu.</p></div></div></div></div>'+
    '<div id="galleryActionModal" class="modal fade" tabindex="-1" role="dialog" aria-hidden="true"><div class="modal-dialog modal-sm"><div class="modal-content"><div class="modal-header"><h4 class="modal-title">Pilih dari Gallery</h4></div><div class="modal-body" style="display:flex; flex-wrap:wrap; gap:8px;"><button id="gaBase" class="btn btn-default btn-icon" title="Base"><span class="glyphicon glyphicon-film"></span></button><button id="gaOverlay" class="btn btn-default btn-icon" title="Overlay"><span class="glyphicon glyphicon-facetime-video"></span></button><button id="gaImages" class="btn btn-default btn-icon" title="Images"><span class="glyphicon glyphicon-picture"></span></button><button id="gaStickers" class="btn btn-default btn-icon" title="Stickers"><span class="glyphicon glyphicon-tag"></span></button><button id="gaMusic" class="btn btn-default btn-icon" title="Music"><span class="glyphicon glyphicon-music"></span></button></div><div class="modal-footer"><button class="btn btn-default" data-dismiss="modal">Tutup</button></div></div></div></div>'+
    '<div id="galleryPickModal" class="modal fade" tabindex="-1" role="dialog" aria-hidden="true"><div class="modal-dialog"><div class="modal-content"><div class="modal-header"><h4 class="modal-title">Pilih dari Gallery</h4></div><div class="modal-body"><div id="galleryPickHint" class="text-muted" style="margin-bottom:8px;"></div><div id="galleryPickGrid" class="row" style="margin:0 -8px; max-height:60vh; overflow:auto;"></div></div><div class="modal-footer"><button type="button" class="btn btn-default" data-dismiss="modal">Tutup</button><button id="galleryPickConfirmBtn" type="button" class="btn btn-primary">Tambahkan</button></div></div></div></div>';
    $('#app').html(html);
    if (!window.openDrawer) { window.openDrawer = function(){ return window.App.ui.drawer.open.apply(window.App.ui.drawer, arguments); }; }
    window.openDrawer = (function(orig){ return function(type){ if (type === 'text') { var $d = $('#editDrawer'); var $c = $d.find('.drawer-content'); var htmlT = ''+
          '<div class="form-group" style="margin-bottom:8px;"><button id="dwAddTextBtn" class="btn btn-primary btn-block">Tambahkan kotak teks</button></div>'+
          '<div class="form-group"><label>Teks</label><input id="dwText" type="text" class="form-control" value=""></div>'+
          '<div class="form-group"><label>Font</label><select id="dwFont" class="form-control"><option>Roboto</option><option>Lato</option></select></div>'+
          '<div class="form-group"><label>Size</label><input id="dwSize" type="number" class="form-control" value="24"></div>'+
          '<div class="form-group"><label>Color</label><input id="dwColor" type="color" class="form-control" value="#1e40af"></div>'+
          '<div class="form-group"><label>Alignment</label><select id="dwAlign" class="form-control"><option>Left</option><option selected>Center</option><option>Right</option></select></div>'+
          '<div class="form-group"><label>Background</label><div style="display:flex; gap:8px;"><select id="dwBgType" class="form-control" style="max-width:160px;"><option value="none">Tidak Ada</option><option value="box">Kotak</option><option value="rounded">Melengkung</option></select><input id="dwBgColor" type="color" class="form-control" value="#000000" style="max-width:140px;"></div></div>'+
          '<div class="form-group"><label>Opacity</label><input id="dwBgOpacity" type="range" class="form-control" min="0" max="1" step="0.05" value="0.4"></div>';
        $c.html(htmlT);
        $('#dwAddTextBtn').off('click').on('click', function(){ if (typeof addOverlayText==='function'){ var txt=($('#dwText').val()||'Teks'); var font=($('#dwFont').val()||'Roboto'); var size=parseInt($('#dwSize').val()||'24',10)||24; var color=($('#dwColor').val()||'#1e40af'); var align=($('#dwAlign').val()||'Center'); var bgType=($('#dwBgType').val()||'none'); var bgColor=($('#dwBgColor').val()||'#000000'); var bgOpacity=parseFloat($('#dwBgOpacity').val()||'0.4'); addOverlayText(txt,font,size,color,align,bgType,bgColor,bgOpacity); } });
        $d.css('display','block'); $d.show();
        return; }
      return orig ? orig.apply(window.App.ui.drawer, [type]) : null; } })(window.App && window.App.ui && window.App.ui.drawer && window.App.ui.drawer.open);
    if (window.App && window.App.ui && window.App.ui.drawer && window.App.ui.drawer.bind) { window.App.ui.drawer.bind(); }
    if (window.bindEffects) window.bindEffects();
    if (window.App && window.App.ui && window.App.ui.preview && window.App.ui.preview.bindInteractions) { window.App.ui.preview.bindInteractions(); }
    
    try { window.openDrawer('base'); } catch(e){}
    setTimeout(function(){ try { window.openDrawer('base'); } catch(e){} }, 30);
  }
};
