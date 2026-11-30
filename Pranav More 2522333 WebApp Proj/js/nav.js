// Mobile navigation: collapse/expand the menu on small screens.
(function () {
  "use strict";
  var toggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("site-nav");
  if (!toggle || !nav) { return; }

  // Collapse by default only when the toggle button is visible (small screens)
  function syncToViewport() {
    var isSmall = window.getComputedStyle(toggle).display !== "none";
    nav.hidden = isSmall && toggle.getAttribute("aria-expanded") !== "true";
  }

  toggle.addEventListener("click", function () {
    var open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    syncToViewport();
  });

  window.addEventListener("resize", syncToViewport);
  syncToViewport();
})();
