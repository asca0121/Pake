// 腾讯文档：在原窗口打开文档，不开新窗口
// 做法：去掉文档链接的 target="_blank"，并把站内 window.open 改成当前窗口跳转。
// 只处理 docs.qq.com 站内文档链接，站外链接和登录弹窗不动。
(function () {
  if (window.__tencentDocsSameWindow) return;
  window.__tencentDocsSameWindow = true;

  var DOC_PATH = /^\/(doc|sheet|slide|form|mind|flow|board|pdf|txt)\b/;

  function isDocUrl(href) {
    try {
      var u = new URL(href, location.href);
      return u.origin === location.origin && DOC_PATH.test(u.pathname);
    } catch (e) {
      return false;
    }
  }

  function fixAnchor(a) {
    if (a.tagName === 'A' && a.getAttribute('target') === '_blank' && isDocUrl(a.href)) {
      a.removeAttribute('target');
    }
  }

  function fixTree(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('a[target="_blank"]').forEach(fixAnchor);
  }

  fixTree(document);

  // 文档列表是动态渲染的，后续出现的链接也要处理
  new MutationObserver(function (mutations) {
    mutations.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (n.nodeType !== 1) return;
        if (n.tagName === 'A') fixAnchor(n);
        else fixTree(n);
      });
    });
  }).observe(document.documentElement, { childList: true, subtree: true });

  // 兜底：页面脚本用 window.open 打开站内文档时，改成当前窗口跳转
  var origOpen = window.open.bind(window);
  window.open = function (url, target, features) {
    try {
      if (typeof url === 'string' && isDocUrl(url)) {
        location.href = new URL(url, location.href).href;
        return window;
      }
    } catch (e) {}
    return origOpen(url, target, features);
  };
})();
