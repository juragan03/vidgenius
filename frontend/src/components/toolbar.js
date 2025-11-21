window.App = window.App || {};
window.App.ui = window.App.ui || {};
window.App.ui.toolbar = {
  bind: function(){ (function initToolsNav(){ var $assets = $('#panelAssets'), $text = $('#panelText'), $layers = $('#panelLayers'), $opts = $('#panelOptions'); function showPanel(sel){ $assets.hide(); $text.hide(); $layers.hide(); $opts.hide(); $(sel).show(); } showPanel('#panelAssets'); $('.tools-nav a').on('click', function(e){ e.preventDefault(); var tgt = $(this).data('target'); $('.tools-nav li').removeClass('active'); $(this).parent().addClass('active'); showPanel(tgt); }); })(); (function initTextSubTabs(){ function showSub(sel){ $('#textTabProps').hide(); $('#textTabBackground').hide(); $(sel).show(); } showSub('#textTabProps'); $('#panelText .subtools-nav a').on('click', function(e){ e.preventDefault(); var tgt = $(this).data('target'); $('#panelText .subtools-nav li').removeClass('active'); $(this).parent().addClass('active'); showSub(tgt); }); })(); }
};

window.bindToolbar = function(){ return window.App.ui.toolbar.bind.apply(window.App.ui.toolbar, arguments); };