window.App = window.App || {};
window.App.pages = window.App.pages || {};
window.App.pages.profile = {
  render: function(){ var html = ''+
    '<div class="row"><div class="col-sm-6 col-sm-offset-3">'+
    '<div class="panel panel-default panel-elevated"><div class="panel-heading">Profil</div><div class="panel-body">'+
    '<div class="form-group"><label>Nama</label><input id="profileName" type="text" class="form-control" readonly></div>'+
    '<div class="form-group"><label>Email</label><input id="profileEmail" type="email" class="form-control" readonly></div>'+
    '<div class="form-group"><label>Password Baru</label><input id="newPassword" type="password" class="form-control" placeholder="Password baru"></div>'+
    '<button id="updateProfileBtn" class="btn btn-success">Update Profil</button>'+
    '</div></div>'+
    '</div></div>';
    $('#app').html(html);
    var t=null; try{ t = localStorage.getItem('vg_token'); }catch(e){}
    if (t) { $.ajax({ url:'/api/profile', method:'GET', headers:{ 'Authorization':'Bearer '+t } }).done(function(p){ $('#profileName').val(p.name||''); $('#profileEmail').val(p.email||''); }).fail(function(){ location.hash = '#/login'; }); }
  }
};
