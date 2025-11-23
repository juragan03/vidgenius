window.App = window.App || {};
window.App.api = window.App.api || {};

// Wrapper sederhana untuk AJAX Request
window.App.api.request = function(opts) {
  var d = $.Deferred();

  $.ajax({
    url: opts.url,
    method: opts.method || 'GET',
    data: opts.data || null,
    contentType: opts.contentType || undefined,
    headers: opts.headers || {} // Pastikan headers bisa diteruskan (penting untuk token)
  })
  .done(function(r) {
    d.resolve(r);
  })
  .fail(function(xhr) {
    // Opsional: Global error handling jika diperlukan
    if (xhr.status === 401) {
        // Token expired / Unauthorized
        // location.hash = '#/login'; 
    }
    d.reject(xhr);
  });

  return d.promise();
};