
window.App = window.App || {};
window.App.utils = window.App.utils || {};

window.App.utils.text = {

  // --- Konversi String Warna ke HEX (#RRGGBB) ---
  colorToHex: function(s) {
    try {
      var str = String(s || '').trim();
      if (!str) return '#ffffff';
      
      if (str[0] === '#') {
        if (str.length === 4) {
          var r = str[1], g = str[2], b = str[3];
          return '#' + r + r + g + g + b + b;
        }
        return str;
      }
      
      var m = str.match(/rgba?\(([^)]+)\)/i);
      if (m) {
        var parts = m[1].split(',');
        var r = Math.max(0, Math.min(255, parseInt(parts[0], 10) || 0));
        var g = Math.max(0, Math.min(255, parseInt(parts[1], 10) || 0));
        var b = Math.max(0, Math.min(255, parseInt(parts[2], 10) || 0));
        var hex = ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
        return '#' + hex;
      }
      return '#ffffff';
    } catch (e) {
      return '#ffffff';
    }
  },

  // --- Render Text & Background to Canvas Blob (WYSIWYG) ---
  renderTextToCanvas: function(opts) {
    return new Promise(function(resolve) {
      var canvas = document.createElement('canvas');
      var ctx = canvas.getContext('2d');
      
      // 1. Setup Ukuran Canvas
      var w = opts.width || 100;
      var h = opts.height || 100;
      canvas.width = w;
      canvas.height = h;
      
      ctx.clearRect(0, 0, w, h);
      
      // 2. Gambar Background
      if (opts.bgType && opts.bgType !== 'none') {
        var bgHex = opts.bgColor || '#000000';
        var rgb = window.App.utils.text.hexToRgb(bgHex);
        var op = (typeof opts.bgOpacity !== 'undefined') ? opts.bgOpacity : 0.4;
        
        ctx.fillStyle = 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + op + ')';
        
        var radius = (opts.bgType === 'rounded') ? 20 : 0; // Hardcoded radius like CSS
        
        // Draw Rounded Rect Logic
        ctx.beginPath();
        ctx.moveTo(radius, 0);
        ctx.lineTo(w - radius, 0);
        ctx.quadraticCurveTo(w, 0, w, radius);
        ctx.lineTo(w, h - radius);
        ctx.quadraticCurveTo(w, h, w - radius, h);
        ctx.lineTo(radius, h);
        ctx.quadraticCurveTo(0, h, 0, h - radius);
        ctx.lineTo(0, radius);
        ctx.quadraticCurveTo(0, 0, radius, 0);
        ctx.closePath();
        ctx.fill();
      }
      
      // 3. Gambar Teks
      ctx.fillStyle = opts.color || '#ffffff';
      var fontSize = opts.fontSize || 24;
      ctx.font = fontSize + 'px ' + (opts.font || 'sans-serif');
      ctx.textBaseline = 'middle'; // Memudahkan vertical centering
      
      // Padding & Wrap Logic
      var padX = 8; 
      var maxWidth = Math.max(10, w - (padX * 2));
      
      // Helper Wrap Text
      var words = (opts.text || '').split(/\s+/);
      var lines = [];
      var currentLine = words[0] || '';

      for (var i = 1; i < words.length; i++) {
          var word = words[i];
          var width = ctx.measureText(currentLine + " " + word).width;
          if (width < maxWidth) {
              currentLine += " " + word;
          } else {
              lines.push(currentLine);
              currentLine = word;
          }
      }
      lines.push(currentLine);
      
      // Vertical Align Center
      var lineHeight = fontSize * 1.2;
      var totalTextHeight = lines.length * lineHeight;
      var startY = (h / 2) - (totalTextHeight / 2) + (lineHeight / 2); // Start Y for first line (baseline middle)
      
      lines.forEach(function(line, idx) {
          var textWidth = ctx.measureText(line).width;
          var x = padX; // Default Left
          
          if (String(opts.align).toLowerCase() === 'center') {
              x = (w - textWidth) / 2;
          } else if (String(opts.align).toLowerCase() === 'right') {
              x = w - padX - textWidth;
          }
          
          var y = startY + (idx * lineHeight);
          ctx.fillText(line, x, y);
      });
      
      // 4. Export Blob
      canvas.toBlob(function(blob) {
        resolve(blob);
      }, 'image/png');
    });
  },

  // --- Helper Utils ---
  hexToRgb: function(hex) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h.split('').map(function(c) { return c + c; }).join('');
    var bigint = parseInt(h || '000000', 16);
    return { r: (bigint >> 16) & 255, g: (bigint >> 8) & 255, b: bigint & 255 };
  },
  
  parseCssColorToRgba: function(str) {
    var s = String(str || '').trim();
    if (!s) return { r: 0, g: 0, b: 0, a: 0 };
    var m = s.match(/^rgba\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([0-9.]+)\)$/i);
    if (m) return { r: parseInt(m[1], 10), g: parseInt(m[2], 10), b: parseInt(m[3], 10), a: parseFloat(m[4]) };
    var m2 = s.match(/^rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)$/i);
    if (m2) return { r: parseInt(m2[1], 10), g: parseInt(m2[2], 10), b: parseInt(m2[3], 10), a: 1 };
    return window.App.utils.text.hexToRgb(window.App.utils.text.colorToHex(s));
  },
  
  applyTextBackground: function($text, type, colorHex, opacity) {
    $text.removeClass('bg-box bg-rounded');
    if (!type || type === 'none') {
      $text.css('background', 'transparent');
      return;
    }
    var rgb = window.App.utils.text.hexToRgb(colorHex || '#000000');
    var bg = 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + (isFinite(opacity) ? opacity : 0.4) + ')';
    $text.css('background', bg);
    if (type === 'box') $text.addClass('bg-box');
    else if (type === 'rounded') $text.addClass('bg-rounded');
  }
};
