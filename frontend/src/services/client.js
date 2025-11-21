window.App = window.App || {};
window.App.api = window.App.api || {};
window.App.api.request = function(opts){ var d = $.Deferred(); $.ajax({ url: opts.url, method: opts.method || 'GET', data: opts.data || null, contentType: opts.contentType || undefined }).done(function(r){ d.resolve(r); }).fail(function(xhr){ d.reject(xhr); }); return d.promise(); };