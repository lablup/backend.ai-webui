/* Folds and unfolds the third level of the sidebar. */
(function () {
  "use strict";
  document.addEventListener("click", function (event) {
    var button =
      event.target instanceof Element &&
      event.target.closest(".doc-tree__toggle");
    if (!button) return;
    var list = document.getElementById(button.getAttribute("aria-controls"));
    if (!list) return;
    var open = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(open));
    list.hidden = !open;
  });
})();
