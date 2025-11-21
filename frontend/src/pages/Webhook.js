// G:\aplikasi tempel\tempel\vidgenius-app\frontend\src\pages\Webhook.js
window.App = window.App || {};
window.App.pages = window.App.pages || {};

window.App.pages.webhook = {
    render: function() {
        const t = localStorage.getItem('vg_token');
        if (!t) { 
            location.hash = '#/login'; 
            return; 
        }
        const content = `
            <div class="container mt-4">
                <h2 class="mb-3">📤 Kirim Data ke Webhook</h2>
                <div class="card">
                    <div class="card-body">
                        <form id="sendWebhookForm">
                            <div class="mb-3">
                                <label class="form-label">URL Webhook Tujuan</label>
                                <input type="url" class="form-control" id="targetWebhookUrl" required 
                                       placeholder="https://your-webhook-endpoint.com/webhook">
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Video</label>
                                <div class="input-group">
                                    <input type="text" class="form-control" id="videoUrl" placeholder="Belum dipilih" readonly>
                                    <button class="btn btn-outline-secondary" type="button" id="selectVideoBtn">
                                        <i class="fas fa-plus"></i> Add
                                    </button>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Gambar</label>
                                <div class="input-group">
                                    <input type="text" class="form-control" id="imageUrl" placeholder="Belum dipilih" readonly>
                                    <button class="btn btn-outline-secondary" type="button" id="pickImageFromGalleryBtn">
                                        <i class="fas fa-images"></i> Add
                                    </button>
                                    <button class="btn btn-outline-secondary" type="button" id="uploadImageBtn">
                                        <i class="fas fa-upload"></i> Upload
                                    </button>
                                </div>
                                <input type="file" id="imageFileInput" accept="image/*" style="display: none;">
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Text</label>
                                <input type="text" class="form-control" id="textContent" 
                                       placeholder="Teks yang akan dikirim">
                            </div>
                            <div class="d-flex gap-2">
                                <button type="submit" class="btn btn-primary">
                                    <i class="fas fa-paper-plane"></i> Kirim Data
                                </button>
                                <button type="button" class="btn btn-outline-secondary" id="clearFormBtn">
                                    <i class="fas fa-eraser"></i> Bersihkan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
            <div class="modal fade" id="videoSelectionModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Pilih Video dari Dashboard</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div id="galleryPickHint" class="text-muted" style="margin-bottom:8px;">Pilih satu item</div>
                            <div id="dashboardVideoGrid" class="row" style="margin:0 -8px; max-height:60vh; overflow:auto;">
                                <div class="col-12 text-center">
                                    <div class="spinner-border" role="status"><span class="visually-hidden">Loading...</span></div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Tutup</button>
                        </div>
                    </div>
                </div>
            </div>
            <div id="galleryActionModal" class="modal fade" tabindex="-1" role="dialog" aria-hidden="true"><div class="modal-dialog modal-sm"><div class="modal-content"><div class="modal-header"><h4 class="modal-title">Pilih dari Gallery</h4></div><div class="modal-body" style="display:flex; flex-wrap:wrap; gap:8px;"><button id="gaBase" class="btn btn-default btn-icon" title="Base"><span class="glyphicon glyphicon-film"></span></button><button id="gaImages" class="btn btn-default btn-icon" title="Images"><span class="glyphicon glyphicon-picture"></span></button></div><div class="modal-footer"><button class="btn btn-default" data-dismiss="modal">Tutup</button></div></div></div></div>
            <div id="galleryPickModal" class="modal fade" tabindex="-1" role="dialog" aria-hidden="true"><div class="modal-dialog"><div class="modal-content"><div class="modal-header"><h4 class="modal-title">Pilih dari Gallery</h4></div><div class="modal-body"><div id="galleryPickHint" class="text-muted" style="margin-bottom:8px;"></div><div id="galleryPickGrid" class="row" style="margin:0 -8px; max-height:60vh; overflow:auto;"></div></div><div class="modal-footer"><button type="button" class="btn btn-default" data-dismiss="modal">Tutup</button><button id="galleryPickConfirmBtn" type="button" class="btn btn-primary">Tambahkan</button></div></div></div></div>
        `;
        $('#app').html(content);
        this.attachEvents();
    },
    
    loadWebhooks: function() {
        const t = localStorage.getItem('vg_token');
        $.ajax({
            url: '/api/webhooks',
            method: 'GET',
            headers: { 'Authorization': 'Bearer ' + t }
        }).done((webhooks) => {
            this.renderWebhooks(webhooks);
        }).fail(() => {
            $('#webhooksList').html('<tr><td colspan="7" class="text-center text-danger">Gagal memuat webhooks</td></tr>');
        });
    },
    
    renderWebhooks: function(webhooks) {
        if (!webhooks.length) {
            $('#webhooksList').html('<tr><td colspan="7" class="text-center">Belum ada webhook yang dibuat</td></tr>');
            return;
        }
        
        const html = webhooks.map(w => `
            <tr>
                <td><strong>${w.name}</strong></td>
                <td><code class="small">${w.url}</code></td>
                <td>
                    <span class="badge bg-info">${w.events.join('</span> <span class="badge bg-info">')}</span>
                </td>
                <td>
                    <span class="badge bg-${w.active ? 'success' : 'secondary'}">
                        ${w.active ? 'Active' : 'Inactive'}
                    </span>
                </td>
                <td>
                    <span class="badge bg-primary">${w.triggerCount || 0}</span>
                </td>
                <td>
                    ${w.lastTriggered ? 
                        '<small class="text-muted">' + new Date(w.lastTriggered).toLocaleString() + '</small>' : 
                        '<small class="text-muted">Never</small>'
                    }
                </td>
                <td>
                    <button class="btn btn-sm btn-outline-success test-webhook me-1" data-id="${w.id}" title="Test Webhook">
                        <i class="fas fa-play"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary edit-webhook me-1" data-id="${w.id}" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger delete-webhook" data-id="${w.id}" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
        
        $('#webhooksList').html(html);
    },
    
    attachEvents: function() {
        $('#sendWebhookForm').submit((e) => {
            e.preventDefault();
            this.sendWebhookData();
        });
        $('#clearFormBtn').click(() => {
            $('#sendWebhookForm')[0].reset();
        });
        $('#selectVideoBtn').click(() => {
            this.loadVideos();
            $('#videoSelectionModal').modal('show');
        });
        $(document).on('click', '.select-video-item', (e) => {
            const videoUrl = $(e.currentTarget).data('url');
            $('#videoUrl').val(videoUrl);
            try { $('#videoSelectionModal').modal('hide'); } catch(e){}
        });
        $('#pickImageFromGalleryBtn').click(() => {
            $('#galleryActionModal').modal('show');
        });
        $(document).off('click.gaImages').on('click.gaImages', '#gaImages', () => {
            if (window.openGalleryPicker) {
                window.openGalleryPicker('image', false, 1, (urls) => {
                    if (urls && urls.length) $('#imageUrl').val(urls[0]);
                });
            }
            try { $('#galleryActionModal').modal('hide'); } catch(e){}
        });
        $(document).off('click.gaBase').on('click.gaBase', '#gaBase', () => {
            $('#galleryActionModal').modal('hide');
            this.loadVideos();
            $('#videoSelectionModal').modal('show');
        });
        $('#uploadImageBtn').click(() => {
            $('#imageFileInput').click();
        });
        $('#imageFileInput').change((e) => {
            this.handleImageUpload(e.target.files[0]);
        });
    },
    
    showModal: function(webhook = null) {
        $('#webhookForm')[0].reset();
        $('#webhookModalTitle').text(webhook ? 'Edit Webhook' : 'Tambah Webhook');
        
        if (webhook) {
            $('#webhookName').val(webhook.name);
            $('#webhookUrl').val(webhook.url);
            $('#webhookSecret').val(webhook.secret || '');
            
            // Check events
            $('.form-check-input').prop('checked', false);
            webhook.events.forEach(event => {
                $(`.form-check-input[value="${event}"]`).prop('checked', true);
            });
            
            $('#saveWebhookBtn').data('id', webhook.id);
        } else {
            $('#saveWebhookBtn').removeData('id');
        }
        
        $('#webhookModal').modal('show');
    },
    
    saveWebhook: function() {
        const t = localStorage.getItem('vg_token');
        const id = $('#saveWebhookBtn').data('id');
        const events = [];
        $('.form-check-input:checked').each(function() {
            events.push($(this).val());
        });
        
        if (!events.length) {
            alert('Pilih minimal satu event!');
            return;
        }
        
        const data = {
            name: $('#webhookName').val(),
            url: $('#webhookUrl').val(),
            events: events,
            secret: $('#webhookSecret').val()
        };
        
        const method = id ? 'PUT' : 'POST';
        const url = id ? `/api/webhooks/${id}` : '/api/webhooks';
        
        $.ajax({
            url: url,
            method: method,
            headers: { 'Authorization': 'Bearer ' + t },
            contentType: 'application/json',
            data: JSON.stringify(data)
        }).done(() => {
            $('#webhookModal').modal('hide');
            this.loadWebhooks();
            if (window.showToast) {
                window.showToast('Webhook berhasil disimpan');
            } else {
                alert('Webhook berhasil disimpan');
            }
        }).fail((xhr) => {
            const error = xhr.responseJSON?.error || 'Gagal menyimpan webhook';
            alert(error);
        });
    },
    
    testWebhook: function(id) {
        const t = localStorage.getItem('vg_token');
        const btn = $(`.test-webhook[data-id="${id}"]`);
        
        // Disable button and show loading
        btn.prop('disabled', true).html('<i class="fas fa-spinner fa-spin"></i>');
        
        $.ajax({
            url: `/api/webhooks/${id}/test`,
            method: 'POST',
            headers: { 'Authorization': 'Bearer ' + t }
        }).done(() => {
            if (window.showToast) {
                window.showToast('Test webhook berhasil dikirim');
            } else {
                alert('Test webhook berhasil dikirim');
            }
            setTimeout(() => this.loadWebhooks(), 1000);
        }).fail(() => {
            alert('Gagal mengirim test webhook');
            // Re-enable button
            btn.prop('disabled', false).html('<i class="fas fa-play"></i>');
        });
    },
    
    editWebhook: function(id) {
        const t = localStorage.getItem('vg_token');
        $.ajax({
            url: `/api/webhooks/${id}`,
            method: 'GET',
            headers: { 'Authorization': 'Bearer ' + t }
        }).done((webhook) => {
            this.showModal(webhook);
        }).fail(() => {
            alert('Gagal memuat data webhook');
        });
    },
    
    deleteWebhook: function(id) {
        if (!confirm('Yakin ingin menghapus webhook ini?')) return;
        
        const t = localStorage.getItem('vg_token');
        $.ajax({
            url: `/api/webhooks/${id}`,
            method: 'DELETE',
            headers: { 'Authorization': 'Bearer ' + t }
        }).done(() => {
            if (window.showToast) {
                window.showToast('Webhook berhasil dihapus');
            } else {
                alert('Webhook berhasil dihapus');
            }
            this.loadWebhooks();
        }).fail(() => {
            alert('Gagal menghapus webhook');
        });
    },
    
    sendWebhookData: function() {
        const t = localStorage.getItem('vg_token');
        const targetUrl = $('#targetWebhookUrl').val();
        const videoUrl = $('#videoUrl').val();
        const imageUrl = $('#imageUrl').val();
        const text = $('#textContent').val();

        if (!t) {
            alert('Silakan login terlebih dahulu');
            location.hash = '#/login';
            return;
        }
        if (!targetUrl) {
            alert('URL webhook tujuan harus diisi!');
            return;
        }
        if (!videoUrl) {
            alert('Video belum dipilih');
            return;
        }

        const data = {
            video: videoUrl,
            image: imageUrl,
            text: text,
            timestamp: new Date().toISOString(),
            userId: this.getUserIdFromToken(t)
        };

        const submitBtn = $('#sendWebhookForm button[type="submit"]');
        const originalText = submitBtn.html();
        submitBtn.prop('disabled', true).html('<i class="fas fa-spinner fa-spin"></i> Mengirim...');

        $.ajax({
            url: '/api/send-to-n8n',
            method: 'POST',
            headers: { 'Authorization': 'Bearer ' + t },
            contentType: 'application/json',
            data: JSON.stringify({ targetUrl: targetUrl, videoUrl: videoUrl, imageUrl: imageUrl, text: text }),
            timeout: 30000
        }).done((resp) => {
            var statusInfo = (resp && typeof resp.status !== 'undefined') ? (' (status: ' + resp.status + (resp.fallback ? ', fallback' : '') + ')') : '';
            if (window.showToast) {
                window.showToast('Data berhasil dikirim ke webhook' + statusInfo);
            } else {
                alert('Data berhasil dikirim ke webhook' + statusInfo);
            }
            $('#sendWebhookForm')[0].reset();
        }).fail((xhr, status, error) => {
            let errorMessage = 'Gagal mengirim data ke webhook';
            if (xhr && xhr.status === 401) {
                errorMessage = 'Unauthorized: token tidak valid atau belum login';
            } else if (status === 'timeout') {
                errorMessage = 'Request timeout - webhook tidak merespons dalam 30 detik';
            } else if (xhr.responseJSON && xhr.responseJSON.error) {
                errorMessage = xhr.responseJSON.error + (typeof xhr.responseJSON.status !== 'undefined' ? (' (status: ' + xhr.responseJSON.status + ')') : '') + (xhr.responseJSON.body ? (' - ' + xhr.responseJSON.body) : '');
            } else if (xhr.status === 0) {
                errorMessage = 'Tidak dapat terhubung ke webhook URL';
            }
            alert(errorMessage);
        }).always(() => {
            submitBtn.prop('disabled', false).html(originalText);
        });
    },
    
    getUserIdFromToken: function(token) {
        try {
            // Simple JWT payload extraction (assuming token is JWT)
            const payload = token.split('.')[1];
            const decoded = JSON.parse(atob(payload));
            return decoded.userId || decoded.id || Date.now(); // Fallback to timestamp
        } catch (e) {
            return Date.now(); // Fallback to timestamp
        }
    },
    
    loadVideos: function() {
        const t = localStorage.getItem('vg_token');
        $('#dashboardVideoGrid').html('<div class="col-12 text-center"><div class="spinner-border" role="status"><span class="visually-hidden">Loading...</span></div></div>');
        
        $.ajax({
            url: '/api/videos',
            method: 'GET',
            headers: { 'Authorization': 'Bearer ' + t }
        }).done((videos) => {
            this.renderVideoList(videos);
        }).fail(() => {
            $('#dashboardVideoGrid').html('<div class="col-12 text-center text-danger">Gagal memuat daftar video</div>');
        });
    },
    
    renderVideoList: function(videos) {
        if (!videos || !videos.length) {
            $('#dashboardVideoGrid').html('<div class="col-12 text-center text-muted">Belum ada video yang dibuat</div>');
            return;
        }
        const html = videos.map(video => {
            const u = video.url || video.downloadUrl || '';
            const name = (video.title || (u.split('/').pop()||''));
            return (
                '<div class="col-sm-3">'
              +   '<div class="pick-card select-video-item" data-url="'+u+'" style="cursor:pointer;">'
              +     '<video src="'+u+'" muted playsinline loop preload="metadata" class="pick-thumb"></video>'
              +     '<div class="pick-meta">'+name+'</div>'
              +   '</div>'
              + '</div>'
            );
        }).join('');
        $('#dashboardVideoGrid').html(html);
        $('#dashboardVideoGrid').find('video').each(function(){ try { this.play().catch(function(){}); } catch(e){} });
    },
    
    handleImageUpload: function(file) {
        if (!file) return;
        
        if (!file.type.startsWith('image/')) {
            alert('File harus berupa gambar!');
            return;
        }
        
        if (file.size > 10 * 1024 * 1024) { // 10MB limit
            alert('Ukuran file tidak boleh lebih dari 10MB!');
            return;
        }
        
        const t = localStorage.getItem('vg_token');
        const formData = new FormData();
        formData.append('file', file);
        formData.append('kind', 'image');
        
        // Show loading state
        const uploadBtn = $('#uploadImageBtn');
        const originalHtml = uploadBtn.html();
        uploadBtn.prop('disabled', true).html('<i class="fas fa-spinner fa-spin"></i> Uploading...');
        
        $.ajax({
            url: '/api/upload',
            method: 'POST',
            headers: { 'Authorization': 'Bearer ' + t },
            data: formData,
            processData: false,
            contentType: false,
            timeout: 60000
        }).done((response) => {
            if (response.url) {
                $('#imageUrl').val(response.url);
                if (window.showToast) {
                    window.showToast('Gambar berhasil diupload');
                } else {
                    alert('Gambar berhasil diupload');
                }
            } else {
                alert('Gagal mendapatkan URL gambar');
            }
        }).fail((xhr) => {
            const error = xhr.responseJSON?.error || 'Gagal upload gambar';
            alert(error);
        }).always(() => {
            uploadBtn.prop('disabled', false).html(originalHtml);
            // Reset file input
            $('#imageFileInput').val('');
        });
    }
};
