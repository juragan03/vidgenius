window.App = window.App || {};
window.App.pages = window.App.pages || {};

window.App.pages.login = {
  render: function() {
    
    // --- [PENTING] AKTIFKAN MODE BERSIH ---
    // Tambahkan class ini agar header & sidebar hilang
    $('body').addClass('auth-mode');

    // HTML STRUCTURE
    var html = `
      <div class="login-wrapper" style="width: 100%; display: flex; align-items: center; justify-content: center; padding: 20px;">
        <div class="login-container" style="width: 100%; max-width: 420px;">
          
          <!-- Brand Header -->
          <div class="text-center" style="margin-bottom: 30px;">
             <h2 style="font-weight: 700; color: #4a90e2; margin: 0 0 5px;">VidGenius</h2>
             <p class="text-muted small">Masuk untuk mengelola video Anda</p>
          </div>

          <!-- Login Card -->
          <div class="panel panel-default" style="border: none; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border-radius: 12px; overflow: hidden; background: #fff;">
            <div class="panel-body" style="padding: 40px 30px;">
              
              <h4 style="margin: 0 0 25px; font-weight: 600; color: #333; text-align: center;">Selamat Datang Kembali</h4>
              
              <div class="form-group" style="margin-bottom: 20px;">
                <label class="text-muted small" style="font-weight: 500; margin-bottom: 8px;">Alamat Email</label>
                <div style="position: relative;">
                  <span class="glyphicon glyphicon-envelope text-muted" style="position: absolute; left: 15px; top: 14px;"></span>
                  <input id="loginEmail" type="email" class="form-control" placeholder="nama@email.com" autocomplete="email" style="height: 45px; padding-left: 40px; background: #f9f9f9; border: 1px solid #eee;">
                </div>
              </div>
              
              <div class="form-group" style="margin-bottom: 25px;">
                <label class="text-muted small" style="font-weight: 500; margin-bottom: 8px;">Password</label>
                <div style="position: relative;">
                   <span class="glyphicon glyphicon-lock text-muted" style="position: absolute; left: 15px; top: 14px;"></span>
                   <input id="loginPassword" type="password" class="form-control" placeholder="••••••••" autocomplete="current-password" style="height: 45px; padding-left: 40px; background: #f9f9f9; border: 1px solid #eee;">
                </div>
              </div>
              
              <button id="loginBtn" class="btn btn-primary btn-block" style="height: 45px; font-weight: 600; font-size: 15px; letter-spacing: 0.5px; box-shadow: 0 4px 12px rgba(74, 144, 226, 0.3); transition: all 0.2s;">
                Masuk Sekarang
              </button>

            </div>
          </div>
          
          <!-- Footer Links -->
          <div class="text-center" style="margin-top: 25px;">
            <p class="text-muted">
              Belum punya akun? 
              <a href="#/register" style="color: #4a90e2; font-weight: 600; text-decoration: none;">Daftar Gratis</a>
            </p>
          </div>

        </div>
      </div>
      
      <style>
        .btn.loading { opacity: 0.7; cursor: not-allowed; }
        .spin-icon { animation: spin 1s infinite linear; display: inline-block; margin-right: 8px; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      </style>
    `;

    $('#app').html(html);

    // LOGIC & INTERACTION
    $('#loginBtn').off('click').on('click', function() {
      var $btn = $(this);
      if ($btn.prop('disabled')) return;

      var email = $('#loginEmail').val().trim();
      var password = $('#loginPassword').val();
      
      $('.form-error-msg').remove();
      $('input').css('border-color', '#eee');
      
      if (!email || !password) {
         if(window.showToast) window.showToast('Lengkapi email dan password');
         return;
      }

      var originalText = $btn.text();
      $btn.addClass('loading').prop('disabled', true).html('<span class="glyphicon glyphicon-refresh spin-icon"></span> Memproses...');

      $.ajax({
        url: '/api/login',
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({ email: email, password: password })
      })
      .done(function(r) {
        try {
          localStorage.setItem('vg_token', r.token);
          localStorage.setItem('vg_user', JSON.stringify(r.user));
        } catch (e) {}
        
        if (window.showToast) window.showToast('Login berhasil!');
        
        // --- [PENTING] MATIKAN MODE BERSIH ---
        // Supaya header muncul lagi di dashboard
        $('body').removeClass('auth-mode');
        
        setTimeout(function(){ location.hash = '#/dashboard'; }, 500);
      })
      .fail(function(xhr) {
        var msg = (xhr.responseJSON && xhr.responseJSON.error) ? xhr.responseJSON.error : 'Gagal login. Periksa email/password.';
        if (window.showToast) window.showToast(msg);
        $btn.prop('disabled', false).removeClass('loading').text(originalText);
      });
    });
    
    $('#loginPassword').on('keypress', function(e) {
      if(e.which === 13) $('#loginBtn').click();
    });
  }
};