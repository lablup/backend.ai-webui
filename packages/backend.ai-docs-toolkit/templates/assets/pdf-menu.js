/* The header's PDF menu, a menu button (APG) over links: the browser follows
   the link itself. */
(function () {
  "use strict";
  var wrapper = document.querySelector("[data-pdf-menu]");
  if (!wrapper) return;
  var trigger = wrapper.querySelector("button");
  var menu = wrapper.querySelector('[role="menu"]');
  var items = menu.querySelectorAll('[role="menuitem"]');

  function onOutsidePointer(e) {
    if (!wrapper.contains(e.target)) close(false);
  }

  function open(index) {
    // The navigation drawer would cover the menu; a click on its scrim closes it.
    if (document.body.classList.contains("bai-drawer-open")) {
      document.querySelector(".bai-scrim").click();
    }
    // So would the question panel, at the widths where assistant.css lays it on top.
    if (
      document.body.hasAttribute("data-assistant-open") &&
      window.matchMedia("(max-width: 1180px)").matches
    ) {
      document.querySelector("[data-assistant-close]").click();
    }
    menu.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    // The language list closes when it loses the focus.
    items[index].focus();
    document.addEventListener("pointerdown", onOutsidePointer, true);
  }

  function close(refocus) {
    if (menu.hidden) return;
    // Before hiding: a hidden element that has the focus drops it.
    if (refocus) trigger.focus();
    menu.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    document.removeEventListener("pointerdown", onOutsidePointer, true);
  }

  trigger.addEventListener("click", function () {
    if (menu.hidden) open(0);
    else close(true);
  });
  trigger.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    open(e.key === "ArrowDown" ? 0 : items.length - 1);
  });
  menu.addEventListener("keydown", function (e) {
    var current = Array.prototype.indexOf.call(items, e.target);
    var next = {
      ArrowDown: (current + 1) % items.length,
      ArrowUp: (current + items.length - 1) % items.length,
      Home: 0,
      End: items.length - 1,
    }[e.key];
    if (next !== undefined) {
      e.preventDefault();
      items[next].focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close(true);
    } else if (e.key === " ") {
      e.preventDefault();
      e.target.click();
    } else if (e.key === "Tab") {
      // The browser then moves on from the button.
      close(true);
    }
  });
  menu.addEventListener("click", function (e) {
    if (e.target.closest('[role="menuitem"]')) close(true);
  });
  wrapper.addEventListener("focusout", function (e) {
    if (e.relatedTarget && !wrapper.contains(e.relatedTarget)) close(false);
  });
})();
