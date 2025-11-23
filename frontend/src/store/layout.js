
window.App = window.App || {};
window.App.state = window.App.state || {};

window.App.state.layout = {
  gather: function() {
    var OUTPUT_W = 1080;
    var OUTPUT_H = 1920;
    
    var layout = {
      overlays: [],
      stickers: [],
      videos: [],
      texts: [],
      layers: []
    };

    var $wrapper = $('.preview-wrapper');
    if (!$wrapper.length) return layout; 

    var rectW = $wrapper[0].getBoundingClientRect();
    var sx = OUTPUT_W / rectW.width;
    var sy = OUTPUT_H / rectW.height;

    // Sort layers by z-index
    var boxesSorted = $('.preview-wrapper .resizable-box').get().sort(function(a, b) {
      var za = parseInt($(a).css('z-index') || '10', 10);
      var zb = parseInt($(b).css('z-index') || '10', 10);
      return za - zb;
    });

    boxesSorted.forEach(function(el) {
      var $box = $(el);
      
      if (window.App.ui.layers && window.App.ui.layers.assignLayerMeta) {
        window.App.ui.layers.assignLayerMeta($box);
      }

      var rectE = $box[0].getBoundingClientRect();
      var x = rectE.left - rectW.left;
      var y = rectE.top - rectW.top;
      var w = rectE.width;
      var h = rectE.height;

      var scaled = {
        x: Math.round(x * sx),
        y: Math.round(y * sy),
        w: Math.round(w * sx),
        h: Math.round(h * sy)
      };

      var $content = $box.find('video.overlay-video, img.overlay-image, .overlay-text').first();

      // --- IMAGE / STICKER ---
      if ($content.is('img.overlay-image')) {
        var role = $content.attr('data-role') || 'overlay';
        var item = {
          type: (role === 'sticker' ? 'sticker' : 'image'),
          role: role,
          src: $content.attr('src'),
          x: scaled.x, y: scaled.y, w: scaled.w, h: scaled.h
        };
        layout.layers.push(item);
        if (role === 'sticker') layout.stickers.push(item);
        else layout.overlays.push(item);

      // --- VIDEO OVERLAY ---
      } else if ($content.hasClass('overlay-video')) {
        var vitem = {
          type: 'video',
          src: $content.attr('src'),
          x: scaled.x, y: scaled.y, w: scaled.w, h: scaled.h
        };
        layout.layers.push(vitem);
        layout.videos.push(vitem);

      // --- TEXT (Placeholder for conversion) ---
      } else if ($content.hasClass('overlay-text')) {
        // Just push a placeholder, real conversion happens in CreateVideo.js
        layout.layers.push({
          type: 'text',
          x: scaled.x, y: scaled.y, w: scaled.w, h: scaled.h,
          content: 'text-placeholder'
        });
      }
    });

    return layout;
  }
};

window.gatherLayout = function() {
  return window.App.state.layout.gather.apply(window.App.state.layout, arguments);
};
