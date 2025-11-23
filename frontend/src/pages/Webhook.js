window.App = window.App || {};
window.App.pages = window.App.pages || {};

window.App.pages.webhook = {
    render: function() {
        const t = localStorage.getItem('vg_token');
        if (!t) { 
            location.hash = '#/login'; 
            return; 
        }

        // 1. HTML STRUCTURE (Modern Layout)
        const content = `
            <div class="webhook-wrapper" style="padding: 20px 0;">
                <div class="container" style="max-width: 800px;">
                    
                    <div class="text-center" style="margin-bottom: 30px;">
                        <h3 style="font-weight: 700; color: #2c3e50; margin: 0 0 5px;">Webhook Integration</h3>
                        <p class="text-muted small">Kirim hasil video dan data ke layanan eksternal (n8n, Zapier, dll)</p>
                    </div>

                    <div class="panel panel-default" style="border: none; box-shadow: 0 2px 15px rgba(0,0,0,0.05); border-radius: 8px; background: #fff;">
                        <div class="panel-heading" style="background: #fff; border-bottom: 1px solid #f0f0f0; padding: 15px 20px;">
                            <h4 style="margin: 0; font-weight: 600; color: #333;">
                                <i class="glyphicon glyphicon-send" style="margin-right: 8px; color: #4a90e2;"></i> Kirim Data
                            </h4>
                        </div>
                        <div class="panel-body" style="padding: 30px;">
                            
                            <form id="sendWebhookForm">
                                
                                <div class="form-group">
                                    <label class="text-muted small" style="font-weight: 500;">URL Webhook Tujuan</label>
                                    <div style="position: relative;">
                                        <span class="glyphicon glyphicon-link text-muted" style="position: absolute; left: 12px; top: 11px; z-index: 2;"></span>
                                        <input type="url" class="form-control" id="targetWebhookUrl" required 
                                            placeholder="https://your-webhook-endpoint.com/webhook"
                                            style="padding-left: 34px; height: 40px;">
                                    </div>
                                </div>

                                <div class="form-group">
                                    <label class="text-muted small" style="font-weight: 500;">Video</label>
                                    <div class="input-group">
                                        <input type="text" class="form-control" id="videoUrl" placeholder="Pilih video dari dashboard..." readonly style="height: 40px; background: #f9f9f9;">
                                        <span class="input-group-btn">
                                            <button class="btn btn-default" type="button" id="selectVideoBtn" style="height: 40px; border-color: #ccc;">
                                                <i class="glyphicon glyphicon-film"></i> Pilih
                                            </button>
                                        </span>
                                    </div>
                                </div>

                                <div class="form-group">
                                    <label class="text-muted small" style="font-weight: 500;">Gambar (Thumbnail/Cover)</label>
                                    <div class="input-group">
                                        <input type="text" class="form-control" id="imageUrl" placeholder="Pilih atau upload gambar..." readonly style="height: 40px; background: #f9f9f9;">
                                        <div class="input-group-btn">
                                            <button class="btn btn-default" type="button" id="pickImageFromGalleryBtn" title="Galeri" style="height: 40px; border-color: #ccc;">
                                                <i class="glyphicon glyphicon-picture"></i> Galeri
                                            </button>
                                            <button class="btn btn-default" type="button" id="uploadImageBtn" title="Upload Baru" style="height: 40px; border-color: #ccc;">
                                                <i class="glyphicon glyphicon-upload"></i> Upload
                                            </button>
                                        </div>
                                    </div>
                                    <input type="file" id="imageFileInput" accept="image/*" style="display: none;">
                                </div>

                                <div class="form-group">
                                    <label class="text-muted small" style="font-weight: 500;">Pesan / Teks Tambahan</label>
                                    <textarea class="form-control" id="textContent" rows="3" placeholder="Tulis pesan opsional..." style="resize: vertical;"></textarea>
                                </div>

                                <hr style="margin: 25px 0; border-color: #f0f0f0;">

                                <div style="display: flex; gap: 10px; justify-content: flex-end;">
                                    <button type="button" class="btn btn-default" id="clearFormBtn" style="min-width: 100px;">
                                        Reset
                                    </button>
                                    <button type="submit" class="btn btn-primary" style="min-width: 140px; font-weight: 600; box-shadow: 0 4px 12px rgba(74, 144, 226, 0.2);">
                                        <i class="glyphicon glyphicon-paperclip"></i> Kirim Data
                                    </button>
                                </div>

                            </form>
                        </div>
                    </div>

                </div>
            </div>

            <div id="videoSelectionModal" class="modal fade" tabindex="-1" role="dialog">
                <div class="modal-dialog modal-lg" role="document">
                    <div class="modal-content">
                        <div class="modal-header">
                            <button type="button" class="close" data-dismiss="modal">&times;</button>
                            <h4 class="modal-title">Pilih Video dari Dashboard</h4>
                        </div>
                        <div class="modal-body" style="background: #f9f9f9; max-height: 60vh; overflow-y: auto;">
                            <div id="dashboardVideoGrid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 15px; padding: 10px;">
                                <div class="text-center" style="grid-column: 1/-1; padding: 20px;">
                                    <span class="glyphicon glyphicon-refresh spin-icon"></span> Memuat video...
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-default" data-dismiss="modal">Batal</button>
                        </div>
                    </div>
                </div>
            </div>

            <div id="galleryActionModal" class="modal fade" tabindex="-1" role="dialog" style="display:none;"></div>
            <div id="galleryPickModal" class="modal fade" tabindex="-1" role="dialog" style="display:none;"></div>
            
            <style>
                .spin-icon { animation: spin 1s infinite linear; }
                @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                .select-video-item { transition: transform 0.2s, box-shadow 0.2s; border: 2px solid transparent; }
                .select-video-item:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
                .select-video-item.selected { border-color: #4a90e2; background: #e6f2ff; }
            </style>
        `;

        $('#app').html(content);
        this.attachEvents();
    },

    // 2. EVENT LISTENERS
    attachEvents: function() {
        // Form Submit
        $('#sendWebhookForm').off('submit').on('submit', (e) => {
            e.preventDefault();
            this.sendWebhookData();
        });

        // Clear Button
        $('#clearFormBtn').off('click').on('click', () => {
            $('#sendWebhookForm')[0].reset();
            $('#videoUrl').val('');
            $('#imageUrl').val('');
        });

        // Video Selection
        $('#selectVideoBtn').off('click').on('click', () => {
            this.loadVideos();
            $('#videoSelectionModal').modal('show');
        });

        // Video Item Click (Delegation)
        $(document).off('click', '.select-video-item').on('click', '.select-video-item', (e) => {
            const $item = $(e.currentTarget);
            const videoUrl = $item.data('url');
            
            $('#videoUrl').val(videoUrl);
            $('#videoSelectionModal').modal('hide');
            
            // Visual Feedback
            if (window.showToast) window.showToast('Video dipilih');
        });

        // Image Picker (Gallery)
        $('#pickImageFromGalleryBtn').off('click').on('click', () => {
            if (window.openGalleryPicker) {
                window.openGalleryPicker('image', false, 1, (urls) => {
                    if (urls && urls.length) $('#imageUrl').val(urls[0]);
                });
            } else {
                alert('Fitur galeri tidak tersedia.');
            }
        });

        // Image Upload (Local)
        $('#uploadImageBtn').off('click').on('click', () => {
            $('#imageFileInput').click();
        });

        $('#imageFileInput').off('change').on('change', (e) => {
            this.handleImageUpload(e.target.files[0]);
        });
    },

    // 3. CORE FUNCTIONS
    sendWebhookData: function() {
        const t = localStorage.getItem('vg_token');
        const targetUrl = $('#targetWebhookUrl').val().trim();
        const videoUrl = $('#videoUrl').val().trim();
        const imageUrl = $('#imageUrl').val().trim();
        const text = $('#textContent').val().trim();

        if (!t) {
            location.hash = '#/login';
            return;
        }
        if (!targetUrl) {
            alert('URL webhook tujuan wajib diisi!');
            return;
        }
        if (!videoUrl) {
            alert('Video belum dipilih!');
            return;
        }

        const submitBtn = $('#sendWebhookForm button[type="submit"]');
        const originalText = submitBtn.html();
        submitBtn.prop('disabled', true).html('<span class="glyphicon glyphicon-refresh spin-icon"></span> Mengirim...');

        $.ajax({
            url: '/api/send-to-n8n',
            method: 'POST',
            headers: { 'Authorization': 'Bearer ' + t },
            contentType: 'application/json',
            data: JSON.stringify({ 
                targetUrl: targetUrl, 
                videoUrl: videoUrl, 
                imageUrl: imageUrl, 
                text: text 
            }),
            timeout: 30000
        }).done((resp) => {
            const statusInfo = (resp && typeof resp.status !== 'undefined') ? (' (Status: ' + resp.status + ')') : '';
            if (window.showToast) {
                window.showToast('Berhasil terkirim!' + statusInfo);
            } else {
                alert('Berhasil terkirim!' + statusInfo);
            }
            // Optional: Clear form after success
            // $('#sendWebhookForm')[0].reset();
        }).fail((xhr, status) => {
            let errorMessage = 'Gagal mengirim data';
            if (status === 'timeout') {
                errorMessage = 'Request Timeout (30s). Webhook lambat merespon.';
            } else if (xhr.responseJSON && xhr.responseJSON.error) {
                errorMessage = xhr.responseJSON.error;
            }
            alert(errorMessage);
        }).always(() => {
            submitBtn.prop('disabled', false).html(originalText);
        });
    },

    loadVideos: function() {
        const t = localStorage.getItem('vg_token');
        const $grid = $('#dashboardVideoGrid');
        
        $grid.html('<div class="text-center" style="grid-column:1/-1; padding:20px;"><span class="glyphicon glyphicon-refresh spin-icon"></span> Memuat...</div>');
        
        $.ajax({
            url: '/api/videos',
            method: 'GET',
            headers: { 'Authorization': 'Bearer ' + t }
        }).done((videos) => {
            this.renderVideoList(videos);
        }).fail(() => {
            $grid.html('<div class="text-center text-danger" style="grid-column:1/-1; padding:20px;">Gagal memuat daftar video.</div>');
        });
    },

    renderVideoList: function(videos) {
        const $grid = $('#dashboardVideoGrid');
        
        if (!videos || !videos.length) {
            $grid.html('<div class="text-center text-muted" style="grid-column:1/-1; padding:20px;">Belum ada video di dashboard.</div>');
            return;
        }

        const html = videos.map(video => {
            const u = video.url || video.downloadUrl || '';
            const name = (video.title || (u.split('/').pop() || 'video.mp4'));
            // Shorten name
            const shortName = name.length > 20 ? name.substring(0, 17) + '...' : name;

            return `
                <div class="select-video-item panel panel-default" data-url="${u}" style="border-radius: 6px; overflow: hidden; cursor: pointer; margin-bottom:0;">
                    <div style="aspect-ratio: 16/9; background: #000; position: relative;">
                        <video src="${u}" preload="metadata" style="width: 100%; height: 100%; object-fit: cover;"></video>
                        <div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.1);">
                            <span class="glyphicon glyphicon-play-circle" style="color: #fff; font-size: 24px; text-shadow: 0 2px 4px rgba(0,0,0,0.5);"></span>
                        </div>
                    </div>
                    <div style="padding: 8px 10px; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: center; background: #fff;">
                        ${shortName}
                    </div>
                </div>
            `;
        }).join('');
        
        $grid.html(html);
    },

    handleImageUpload: function(file) {
        if (!file) return;
        
        if (!file.type.startsWith('image/')) {
            alert('File harus berupa gambar!');
            return;
        }
        if (file.size > 5 * 1024 * 1024) { 
            alert('Maksimal ukuran file 5MB');
            return;
        }
        
        const t = localStorage.getItem('vg_token');
        const formData = new FormData();
        formData.append('file', file);
        formData.append('kind', 'image');
        
        const $btn = $('#uploadImageBtn');
        const originalIcon = $btn.html();
        $btn.prop('disabled', true).html('<i class="glyphicon glyphicon-refresh spin-icon"></i>');
        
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
                if(window.showToast) window.showToast('Upload berhasil');
            }
        }).fail((xhr) => {
            const err = xhr.responseJSON?.error || 'Gagal upload';
            alert(err);
        }).always(() => {
            $btn.prop('disabled', false).html(originalIcon);
            $('#imageFileInput').val(''); // Reset input
        });
    }
};