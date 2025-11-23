window.App = window.App || {};
window.App.pages = window.App.pages || {};

window.App.pages.register = {
  render: function() {
    
    // 1. AKTIFKAN MODE BERSIH (Fullscreen)
    $('body').addClass('auth-mode');

    // 2. HTML STRUCTURE (Compact Layout)
    var html = `
      <div class="register-wrapper" style="position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; background: #f4f6f9; z-index: 9999;">
        
        <div class="register-container" style="width: 100%; max-width: 380px; padding: 15px;">
          
          <!-- Brand (Logo) -->
          <div class="text-center" style="margin-bottom: 15px;">
             <h3 style="font-weight: 700; color: #4a90e2; margin: 0; font-size: 24px;">VidGenius</h3>
          </div>

          <!-- Card -->
          <div class="panel panel-default" style="border: none; box-shadow: 0 10px 30px rgba(0,0,0,0.08); border-radius: 10px; background: #fff; overflow: hidden;">
            <div class="panel-body" style="padding: 25px 30px;">
              
              <h5 class="text-center" style="margin: 0 0 20px; font-weight: 600; color: #555;">Buat Akun Baru</h5>
              
              <!-- Input Nama -->
              <div class="form-group" style="margin-bottom: 12px;">
                <div style="position: relative;">
                  <span class="glyphicon glyphicon-user text-muted" style="position: absolute; left: 12px; top: 10px; font-size: 12px;"></span>
                  <input id="regName" type="text" class="form-control" placeholder="Nama Lengkap" autocomplete="name" style="height: 36px; padding-left: 34px; font-size: 13px;">
                </div>
              </div>

              <!-- Input Email -->
              <div class="form-group" style="margin-bottom: 12px;">
                <div style="position: relative;">
                  <span class="glyphicon glyphicon-envelope text-muted" style="position: absolute; left: 12px; top: 10px; font-size: 12px;"></span>
                  <input id="regEmail" type="email" class="form-control" placeholder="Email" autocomplete="email" style="height: 36px; padding-left: 34px; font-size: 13px;">
                </div>
              </div>
              
              <!-- Input Password -->
              <div class="form-group" style="margin-bottom: 12px;">
                <div style="position: relative;">
                   <span class="glyphicon glyphicon-lock text-muted" style="position: absolute; left: 12px; top: 10px; font-size: 12px;"></span>
                   <input id="regPassword" type="password" class="form-control" placeholder="Password (Min. 6)" autocomplete="new-password" style="height: 36px; padding-left: 34px; font-size: 13px;">
                </div>
              </div>

              <!-- Input Kode -->
              <div class="form-group" style="margin-bottom: 20px;">
                <div style="position: relative;">
                   <span class="glyphicon glyphicon-tag text-muted" style="position: absolute; left: 12px; top: 10px; font-size: 12px;"></span>
                   <input id="regCode" type="text" class="form-control" placeholder="Kode Akses (ADMIN)" autocomplete="off" style="height: 36px; padding-left: 34px; font-size: 13px;">
                </div>
              </div>
              
              <!-- Tombol -->
              <button id="registerBtn" class="btn btn-primary btn-block" style="height: 40px; font-weight: 600; font-size: 14px; box-shadow: 0 4px 12px rgba(74, 144, 226, 0.2);">
                Daftar Sekarang
              </button>

              <!-- Footer Link -->
              <div class="text-center" style="margin-top: 15px; font-size: 12px; color: #888;">
                Sudah punya akun? <a href="#/login" style="color: #4a90e2; font-weight: 600; text-decoration: none;">Masuk</a>
              </div>

            </div>
          </div>
        </div>
      </div>

      <style>
        .form-error-msg { font-size: 11px; color: #dc3545; margin-top: 2px; margin-left: 2px; }
        .btn.loading { opacity: 0.7; cursor: wait; pointer-events: none; }
      </style>
    `;

    $('#app').html(html);

    // 3. LOGIC (Validasi & API)
    $('#registerBtn').off('click').on('click', function() {
      var $btn = $(this);
      if ($btn.prop('disabled')) return;

      var name = $('#regName').val().trim();
      var email = $('#regEmail').val().trim();
      var password = $('#regPassword').val();
      var code = $('#regCode').val().trim();

      // Reset Error Visual
      $('.form-error-msg').remove();
      $('input').css('border-color', '#e1e4e8');
      var ok = true;

      if (!name) { ok = false; showError('#regName', 'Nama wajib diisi'); }
      if (!email) { ok = false; showError('#regEmail', 'Email wajib diisi'); }
      if (!password || password.length < 6) { ok = false; showError('#regPassword', 'Min. 6 karakter'); }
      if (!code) { ok = false; showError('#regCode', 'Kode wajib diisi'); }

      function showError(sel, msg) {
        $(sel).css('border-color', '#dc3545').closest('.form-group').append('<div class="form-error-msg">'+msg+'</div>');
      }

      if (!ok) {
        $('.panel').addClass('shake');
        setTimeout(function(){ $('.panel').removeClass('shake'); }, 300);
        return;
      }

      // Loading State
      var originalText = $btn.text();
      $btn.addClass('loading').prop('disabled', true).html('<span class="glyphicon glyphicon-refresh spin-icon"></span>');

      $.ajax({
        url: '/api/register',
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({ name: name, email: email, password: password, code: code })
      })
      .done(function(r) {
        try {
          localStorage.setItem('vg_token', r.token);
          localStorage.setItem('vg_user', JSON.stringify(r.user));
        } catch (e) {}
        
        if(window.showToast) window.showToast('Pendaftaran Berhasil');
        
        // Matikan mode auth sebelum pindah
        $('body').removeClass('auth-mode');
        setTimeout(function(){ location.hash = '#/dashboard'; }, 500);
      })
      .fail(function(xhr) {
        var msg = (xhr.responseJSON && xhr.responseJSON.error) ? xhr.responseJSON.error : 'Gagal mendaftar.';
        if(window.showToast) window.showToast(msg);
        $btn.prop('disabled', false).removeClass('loading').text(originalText);
      });
    });
  }
};