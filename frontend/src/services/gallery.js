window.App = window.App || {};
window.App.apiGallery = {
  list: function(type){ var token=null; try{ token = localStorage.getItem('vg_token'); }catch(e){} var url = '/api/uploads?type=' + encodeURIComponent(type) + (token ? ('&token=' + encodeURIComponent(token)) : ''); return window.App.api.request({ url: url, method: 'GET' }); }
};