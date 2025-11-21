window.App = window.App || {};
window.App.pages = window.App.pages || {};
window.App.pages.dashboard = {
  render: function(){ var html = ''+
    '<div class="row">'+
    '  <div class="col-md-12"><div class="panel panel-default panel-elevated dashboard-panel">'+
    '    <div class="panel-heading">Hasil Render Video</div>'+
    '    <div class="panel-body dashboard-panel-body" style="position:relative; padding-bottom:48px;">'+
    '      <div class="row" id="dashboardVideos"></div>'+
    '      <div class="dash-pagination h-stack" style="justify-content:center;">'+
    '        <button id="dashPrev" class="btn btn-default btn-sm">Prev</button>'+
    '        <span id="dashPageInfo" class="text-muted"></span>'+
    '        <span id="dashPages" class="h-stack"></span>'+
    '        <button id="dashNext" class="btn btn-default btn-sm">Next</button>'+
    '      </div>'+
    '    </div>'+
    '  </div></div></div>'+
    '</div>';
    $('#app').html(html);
    var perPage = 4; var page = 1; var all = [];
    function renderPage(){ var total = all.length; var maxPage = Math.max(1, Math.ceil(total / perPage)); page = Math.max(1, Math.min(page, maxPage)); var start = (page-1)*perPage; var slice = all.slice(start, start + perPage);
      var $dv = $('#dashboardVideos'); $dv.empty();
      slice.forEach(function(it){ var name = it.filename || ((it.url||'').split('/').pop()||'video.mp4'); var card = '<div class="col-sm-3"><div class="panel panel-default panel-elevated gallery-card"><div class="panel-body">'+
        '<div class="thumb-wrapper">'+
        '<video src="'+it.url+'" playsinline loop preload="metadata" class="card-thumb"></video>'+
        '</div>'+
        '<div class="card-actions"></div>'+
        '</div></div></div>'; $dv.append(card); var $last = $dv.children().last(); var $actions = $last.find('.card-actions');
        var aDownload = $('<a class="btn btn-default btn-xs" title="Download"><span class="glyphicon glyphicon-download"></span></a>'); aDownload.attr('href', it.url).attr('download', name);
        var aDelete = $('<a class="btn btn-danger btn-xs btn-delete-final" title="Hapus"><span class="glyphicon glyphicon-trash"></span></a>'); aDelete.attr('data-name', name);
        var aShare = $('<a class="btn btn-default btn-xs btn-share-drive" title="Share ke Google Drive"><span class="glyphicon glyphicon-share"></span></a>'); aShare.attr('data-url', it.url).attr('data-name', name);
        $actions.append(aDownload, aDelete, aShare);
      });
      try { $dv.find('video.card-thumb').each(function(){ try { this.pause(); } catch(e){} }); } catch(e){}
      decorateCards($dv);
      $('#dashPageInfo').text('Halaman '+page+' / '+maxPage);
      $('#dashPrev').prop('disabled', page<=1);
      $('#dashNext').prop('disabled', page>=maxPage);
      var $pages = $('#dashPages'); $pages.empty(); for (var i=1;i<=maxPage;i++){ var b = $('<button class="btn btn-default btn-sm dash-page-btn"></button>'); b.text(i); b.attr('data-page', i); if (i===page) b.addClass('active'); $pages.append(b); }
    }

    function decorateCards($container){ $container.find('.gallery-card').each(function(){ var $card = $(this); var $wrap = $card.find('.thumb-wrapper'); var $vid = $card.find('video.card-thumb'); var src = $vid.attr('src') || ''; var fname = (src.split('/').pop()||''); if (!$wrap.find('.card-play-overlay').length){ var overlay = $('<div class="card-play-overlay"><div class="play-btn"><span class="glyphicon glyphicon-play"></span></div></div>'); $wrap.append(overlay); var $icon = overlay.find('.glyphicon'); function syncIcon(){ try{ var el=$vid.get(0); if(el.paused){ $icon.removeClass('glyphicon-pause').addClass('glyphicon-play'); } else { $icon.removeClass('glyphicon-play').addClass('glyphicon-pause'); } }catch(err){} } overlay.on('click', function(e){ e.preventDefault(); try{ var el=$vid.get(0); el.muted = false; el.volume = 1; if(el.paused){ el.play().catch(function(){}); } else { el.pause(); } syncIcon(); }catch(err){} }); $vid.on('play pause ended', syncIcon); }
      if (!$card.find('.card-actions').length){ var actions = $('<div class="card-actions"></div>'); var aDownload = $('<a class="btn btn-default btn-xs" title="Download"><span class="glyphicon glyphicon-download"></span></a>'); aDownload.attr('href', src).attr('download', fname||'video.mp4'); var aDelete = $('<a class="btn btn-danger btn-xs btn-delete-gallery" title="Hapus"><span class="glyphicon glyphicon-trash"></span></a>'); aDelete.attr('data-kind','videos').attr('data-name', fname); var aShare = $('<a class="btn btn-default btn-xs btn-share-drive" title="Share ke Google Drive"><span class="glyphicon glyphicon-share"></span></a>'); aShare.attr('data-url', src).attr('data-name', fname); actions.append(aDownload, aDelete, aShare); $card.find('.panel-body').append(actions); }
    }); }
    $('#dashPrev').off('click').on('click', function(){ page--; renderPage(); });
    $('#dashNext').off('click').on('click', function(){ page++; renderPage(); });
    $(document).off('click.dash_page').on('click.dash_page', '.dash-page-btn', function(){ var p = parseInt($(this).attr('data-page')||'1',10)||1; page = p; renderPage(); });
    $.get('/api/videos').done(function(items){ all = items || []; renderPage(); });
  }
};
