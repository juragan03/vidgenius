window.App = window.App || {};
window.App.ui = window.App.ui || {};
window.App.ui.modal = {
  /**
   * Menampilkan modal loading statis (#generateModal).
   * Menghapus penanganan aria-hidden manual yang menyebabkan konflik.
   */
  showLoading: function(){ 
    try { 
      // Memanggil fungsi modal Bootstrap
      $('#generateModal').modal({ backdrop: 'static', keyboard: false }); 
    } catch(e){} 
  },
  
  /**
   * Menyembunyikan modal loading.
   */
  hideLoading: function(){ 
    try { 
      // Menyembunyikan modal
      $('#generateModal').modal('hide'); 
    } catch(e){} 
  }
};

window.showLoading = function(){ return window.App.ui.modal.showLoading(); };
window.hideLoading = function(){ return window.App.ui.modal.hideLoading(); };