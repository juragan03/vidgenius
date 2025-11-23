window.App = window.App || {};
window.App.router = {
  start: function(){ function dispatch(){ var t=null; try{ t=localStorage.getItem('vg_token'); }catch(e){}
      if (!location.hash) { var p = location.pathname.replace(/[\\]+/g,'/'); var m = (p.match(/\/([^\/]+)\.html$/) || [,''])[1]; if (m === 'gallery') location.hash = '#/gallery'; else if (m === 'create-video') location.hash = '#/create-video'; else if (m === 'login') location.hash = '#/login'; else if (m === 'register') location.hash = '#/register'; else if (m === 'dashboard') location.hash = '#/dashboard'; else if (m === 'profile') location.hash = '#/profile'; else if (m === 'webhook') location.hash = '#/webhook'; else { location.hash = t ? '#/dashboard' : '#/login'; } }
      var h = (location.hash || (t ? '#/dashboard' : '#/login')).replace(/^#\/?/, ''); var needAuth = (h==='dashboard'||h==='create-video'||h==='gallery'||h==='profile'||h==='webhook'); if (needAuth && !t) { location.hash = '#/login'; return; }
      try {
        document.body.classList.toggle('dashboard-mode', h==='dashboard');
        document.body.classList.toggle('auth-mode', (h==='login'||h==='register'));
      } catch(e){}
      if (!window.App.pages) window.App.pages = {}; if (h === 'login' && window.App.pages.login && window.App.pages.login.render) { window.App.pages.login.render(); return; } if (h === 'register' && window.App.pages.register && window.App.pages.register.render) { window.App.pages.register.render(); return; } if (h === 'dashboard' && window.App.pages.dashboard && window.App.pages.dashboard.render) { window.App.pages.dashboard.render(); return; } if (h === 'create-video' && window.App.pages.createVideo && window.App.pages.createVideo.render) { window.App.pages.createVideo.render(); return; } if (h === 'gallery' && window.App.pages.gallery && window.App.pages.gallery.render) { window.App.pages.gallery.render(); return; } if (h === 'profile' && window.App.pages.profile && window.App.pages.profile.render) { window.App.pages.profile.render(); return; } if (h === 'webhook' && window.App.pages.webhook && window.App.pages.webhook.render) { window.App.pages.webhook.render(); return; } if (window.App.pages.dashboard && window.App.pages.dashboard.render) { window.App.pages.dashboard.render(); } }
    window.addEventListener('hashchange', dispatch);
    dispatch();
  }
};