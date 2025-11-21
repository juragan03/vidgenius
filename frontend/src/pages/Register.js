window.App = window.App || {};
window.App.pages = window.App.pages || {};
window.App.pages.register = {
  render: function(){ var html = ''+
    '<div class="auth-center">'+
    '  <div class="form-card">'+
    '    <div class="panel panel-default panel-elevated">'+
    '      <div class="panel-heading"><h2 class="auth-title">Buat Akun VidGenius</h2></div>'+
    '      <div class="panel-body">'+
    '        <div class="form-group"><label>Nama</label><input id="regName" type="text" class="form-control" placeholder="Nama" autocomplete="name"></div>'+
    '        <div class="form-group"><label>Email</label><input id="regEmail" type="email" class="form-control" placeholder="you@example.com" autocomplete="email"></div>'+
    '        <div class="form-group"><label>Password</label><input id="regPassword" type="password" class="form-control" placeholder="Password" autocomplete="new-password"></div>'+
    '        <div class="form-group"><label>Kode Registrasi</label><input id="regCode" type="text" class="form-control" placeholder="Kode (ADMIN untuk admin)" autocomplete="one-time-code"></div>'+
    '        <button id="registerBtn" class="btn btn-primary" style="width:100%;">Daftar</button>'+
    '      </div>'+
    '    </div>'+
    '    <div style="text-align:center; margin-top:10px;">Sudah punya akun? <a href="#/login">Masuk di sini</a>.</div>'+
    '  </div>'+
    '</div>';
    $('#app').html(html);
    $('#registerBtn').off('click').on('click', function(){ var $btn=$(this); if($btn.prop('disabled')) return; var name=$('#regName').val(); var email=$('#regEmail').val(); var password=$('#regPassword').val(); var code=$('#regCode').val(); $('.form-error').remove(); var ok=true; if(!name){ ok=false; $('#regName').after('<div class="form-error">Nama wajib diisi</div>'); } if(!email){ ok=false; $('#regEmail').after('<div class="form-error">Email wajib diisi</div>'); } else if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(email))){ ok=false; $('#regEmail').after('<div class="form-error">Email tidak valid</div>'); } if(!password){ ok=false; $('#regPassword').after('<div class="form-error">Password wajib diisi</div>'); } else if(String(password).length<6){ ok=false; $('#regPassword').after('<div class="form-error">Minimal 6 karakter</div>'); } if(!code){ ok=false; $('#regCode').after('<div class="form-error">Kode wajib diisi</div>'); } if(!ok){ if(window.showToast) window.showToast('Periksa kembali form'); return; } $btn.addClass('loading'); $btn.prop('disabled', true); $.ajax({ url:'/api/register', method:'POST', contentType:'application/json', data: JSON.stringify({ name:name, email:email, password:password, code:code }) }).done(function(r){ try{ localStorage.setItem('vg_token', r.token); localStorage.setItem('vg_user', JSON.stringify(r.user)); }catch(e){} location.hash = '#/dashboard'; }).fail(function(xhr){ var msg=(xhr.responseJSON&&xhr.responseJSON.error)?xhr.responseJSON.error:'Gagal daftar'; if(window.showToast) window.showToast(msg); }).always(function(){ $btn.prop('disabled', false); $btn.removeClass('loading'); }); });
  }
};
