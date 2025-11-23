window.App = window.App || {};
window.App.apiGallery = {
  
  list: function(type) {
    var token = null;
    
    // Cek Token di LocalStorage
    try { 
      token = localStorage.getItem('vg_token'); 
    } catch(e) {}
    
    // Susun URL
    var url = '/api/uploads?type=' + encodeURIComponent(type);
    
    // Tambahkan token jika ada
    if (token) {
      url += '&token=' + encodeURIComponent(token);
    }
    
    // Kirim Request menggunakan helper API yang sudah ada
    return window.App.api.request({ 
      url: url, 
      method: 'GET' 
    });
  }

};