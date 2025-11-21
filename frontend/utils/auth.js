window.App = window.App || {};
window.App.auth = {
  getToken: function(){ try { return localStorage.getItem('vg_token'); } catch(e){ return null; } },
  getUser: function(){ try { var s = localStorage.getItem('vg_user'); return s ? JSON.parse(s) : null; } catch(e){ return null; } },
  isAuthenticated: function(){ return !!this.getToken(); },
  logout: function(){ try{ localStorage.removeItem('vg_token'); localStorage.removeItem('vg_user'); }catch(e){} location.hash = '#/login'; }
};