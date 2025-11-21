window.App = window.App || {};
window.App.pages = window.App.pages || {};
window.App.pages.login = {
  render: function(){ var html = ''+
    '<div class="auth-center">'+
    '  <div class="form-card">'+
    '    <div class="panel panel-default panel-elevated">'+
    '      <div class="panel-heading"><h2 class="auth-title">Masuk ke Akun VidGenius</h2></div>'+
    '      <div class="panel-body">'+
    '        <div class="form-group"><label>Email</label><input id="loginEmail" type="email" class="form-control" placeholder="you@example.com" autocomplete="email"></div>'+
    '        <div class="form-group"><label>Password</label><input id="loginPassword" type="password" class="form-control" placeholder="Password" autocomplete="current-password"></div>'+
    '        <button id="loginBtn" class="btn btn-primary" style="width:100%;">Masuk</button>'+
    '      </div>'+
    '    </div>'+
    '    <div style="text-align:center; margin-top:10px;">Belum punya akun? <a href="#/register">Daftar di sini</a>.</div>'+
    '  </div>'+
    '</div>';
    $('#app').html(html);
    $('#loginBtn').off('click').on('click', function(){ var $btn=$(this); if($btn.prop('disabled')) return; var email = $('#loginEmail').val(); var password = $('#loginPassword').val(); var ok=true; $('.form-error').remove(); if (!email || !password) { ok=false; } if(email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(email))){ ok=false; $('#loginEmail').after('<div class="form-error">Email tidak valid</div>'); } if(!ok){ if (window.showToast) window.showToast('Lengkapi form'); return; } $btn.addClass('loading'); $btn.prop('disabled', true); $.ajax({ url: '/api/login', method: 'POST', contentType: 'application/json', data: JSON.stringify({ email: email, password: password }) }).done(function(r){ try { localStorage.setItem('vg_token', r.token); localStorage.setItem('vg_user', JSON.stringify(r.user)); } catch(e){} location.hash = '#/dashboard'; }).fail(function(xhr){ var msg = (xhr.responseJSON && xhr.responseJSON.error) ? xhr.responseJSON.error : 'Gagal login'; if (window.showToast) window.showToast(msg); }).always(function(){ $btn.prop('disabled', false); $btn.removeClass('loading'); }); });
  }
};
