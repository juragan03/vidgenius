window.App = window.App || {};
window.App.pages = window.App.pages || {};

window.App.pages.profile = {
  render: function() {
    
    // 1. HTML STRUCTURE (Modern Centered Layout)
    var html = `
      <div class="profile-wrapper" style="min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px;">
        
        <div class="profile-container" style="width: 100%; max-width: 480px;">
          
          <!-- Header -->
          <div class="text-center" style="margin-bottom: 30px;">
             <h2 style="font-weight: 700; color: #4a90e2; margin: 0 0 5px;">Pengaturan Akun</h2>
             <p class="text-muted small">Kelola informasi profil Anda</p>
          </div>

          <!-- Profile Card -->
          <div class="panel panel-default" style="border: none; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border-radius: 12px; overflow: hidden; background: #fff;">
            <div class="panel-body" style="padding: 40px 30px;">
              
              <div class="text-center" style="margin-bottom: 25px;">
                <div style="width: 80px; height: 80px; background: #e6f2ff; color: #4a90e2; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 15px; font-size: 32px;">
                  <span class="glyphicon glyphicon-user"></span>
                </div>
                <h4 style="margin:0; font-weight:600; color:#333;">Profil Saya</h4>
              </div>

              <!-- Readonly Fields -->
              <div class="form-group" style="margin-bottom: 20px;">
                <label class="text-muted small" style="font-weight: 500; margin-bottom: 8px;">Nama Lengkap</label>
                <div style="position: relative;">
                  <span class="glyphicon glyphicon-user text-muted" style="position: absolute; left: 15px; top: 14px;"></span>
                  <input id="profileName" type="text" class="form-control" readonly style="height: 45px; padding-left: 40px; background: #f1f1f1; border: 1px solid #eee; color: #666; cursor: not-allowed;">
                </div>
              </div>

              <div class="form-group" style="margin-bottom: 20px;">
                <label class="text-muted small" style="font-weight: 500; margin-bottom: 8px;">Email</label>
                <div style="position: relative;">
                  <span class="glyphicon glyphicon-envelope text-muted" style="position: absolute; left: 15px; top: 14px;"></span>
                  <input id="profileEmail" type="email" class="form-control" readonly style="height: 45px; padding-left: 40px; background: #f1f1f1; border: 1px solid #eee; color: #666; cursor: not-allowed;">
                </div>
              </div>

              <hr style="margin: 25px 0; border-color: #f1f1f1;">

              <!-- Editable Fields -->
              <div class="form-group" style="margin-bottom: 25px;">
                <label class="text-muted small" style="font-weight: 500; margin-bottom: 8px;">Ganti Password</label>
                <div style="position: relative;">
                  <span class="glyphicon glyphicon-lock text-muted" style="position: absolute; left: 15px; top: 14px;"></span>
                  <input id="newPassword" type="password" class="form-control" placeholder="Biarkan kosong jika tidak diubah" style="height: 45px; padding-left: 40px; background: #fff; border: 1px solid #e1e4e8;">
                </div>
                <p class="help-block small" style="margin-bottom:0; font-size:11px; color:#999; margin-top:5px;">Minimal 6 karakter untuk password baru.</p>
              </div>

              <button id="updateProfileBtn" class="btn btn-success btn-block" style="height: 45px; font-weight: 600; font-size: 15px; letter-spacing: 0.5px; box-shadow: 0 4px 12px rgba(40, 167, 69, 0.2); transition: all 0.2s;">
                Simpan Perubahan
              </button>
              
              <div class="text-center" style="margin-top: 15px;">
                <a href="#/dashboard" class="btn btn-link btn-sm" style="text-decoration: none; color: #666;">Kembali ke Dashboard</a>
              </div>

            </div>
          </div>
        </div>
      </div>
    `;

    $('#app').html(html);

    // 2. LOGIC (Fetch Data)
    var t = null; 
    try { t = localStorage.getItem('vg_token'); } catch(e) {}
    
    if (t) { 
      // Tampilkan loading state sementara pada input
      $('#profileName, #profileEmail').val('Memuat...');
      
      $.ajax({ 
        url: '/api/profile', 
        method: 'GET', 
        headers: { 'Authorization': 'Bearer ' + t } 
      })
      .done(function(p) { 
        $('#profileName').val(p.name || ''); 
        $('#profileEmail').val(p.email || ''); 
      })
      .fail(function() { 
        if(window.showToast) window.showToast('Sesi berakhir, silakan login ulang.');
        location.hash = '#/login'; 
      }); 
    } else {
      // Jika tidak ada token, langsung lempar ke login
      location.hash = '#/login';
    }

    // Catatan: Kode asli Anda tidak menyertakan logika klik untuk tombol 'updateProfileBtn'.
    // Tombol tersebut saat ini hanya tersedia secara visual. 
    // Jika Anda memiliki logika update, silakan tambahkan event listener di sini.
  }
};