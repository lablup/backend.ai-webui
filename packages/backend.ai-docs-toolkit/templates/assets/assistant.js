/*
 * Question panel. It sends the question, the page address and the language to
 * the configured endpoint, and shows what comes back.
 *
 * The answer is untrusted: it is only ever added as text nodes, and only
 * http(s) addresses become links. Request and answer formats: ADR 0072.
 */
(function () {
  "use strict";
  var panel = document.querySelector("[data-assistant]");
  var opener = document.querySelector("[data-assistant-open]");
  if (!panel || !opener || !window.fetch || !window.TextDecoder) return;

  var t = JSON.parse(panel.dataset.strings);
  var endpoint = new URL(panel.dataset.endpoint, location.origin);
  var timeoutMs = Number(panel.dataset.timeout) * 1000;
  var MAX_ANSWER = 40000;
  var MAX_SOURCES = 10;
  var MAX_KEPT = 10;
  var STORE = "docs-assistant";

  var find = function (name) {
    return panel.querySelector("[data-assistant-" + name + "]");
  };
  var log = find("log");
  var status = find("status");
  var form = find("form");
  var send = find("send");
  var clear = find("clear");
  var input = form.querySelector("textarea");
  var intro = log.firstElementChild;
  var turns = [];
  var running = null;

  find("host").textContent = t.sentTo.replace(
    "{host}",
    endpoint.origin === location.origin ? t.thisSite : endpoint.host,
  );

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /* An address the panel may link to, or null. */
  function safeUrl(value) {
    if (typeof value !== "string") return null;
    try {
      var url = new URL(value, location.href);
      return /^https?:$/.test(url.protocol) && !url.username && !url.password
        ? url
        : null;
    } catch (e) {
      return null;
    }
  }

  function anchor(url, text) {
    var a = el("a", "", text);
    a.href = url.href;
    if (url.origin !== location.origin) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.appendChild(el("span", "sr-only", " (" + t.newTab + ")"));
    }
    return a;
  }

  /* `code`, **bold** and [name](address); everything else stays as written. */
  function inline(parent, text) {
    var pattern = /`([^`\n]+)`|\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\(([^()\s]+)\)/g;
    var last = 0;
    var m;
    while ((m = pattern.exec(text))) {
      parent.append(text.slice(last, m.index));
      var url = m[4] && safeUrl(m[4]);
      if (m[1]) parent.appendChild(el("code", "", m[1]));
      else if (m[2]) parent.appendChild(el("strong", "", m[2]));
      else if (url) parent.appendChild(anchor(url, m[3]));
      else parent.append(m[0]);
      last = pattern.lastIndex;
    }
    parent.append(text.slice(last));
  }

  /* Paragraphs, lists and fenced code of a small Markdown subset. */
  function renderAnswer(box, text) {
    box.replaceChildren();
    var block = null;
    var code = null;
    text.split(/\r?\n/).forEach(function (line) {
      if (/^\s*```/.test(line)) {
        code = code ? null : box.appendChild(el("pre"));
        block = null;
        return;
      }
      if (code) {
        code.append(line + "\n");
        return;
      }
      if (!line.trim()) {
        block = null;
        return;
      }
      var item = /^\s*(?:([-*])|(\d{1,9})[.)])\s+(.*)$/.exec(line);
      var tag = item ? (item[1] ? "UL" : "OL") : "P";
      if (!block || block.tagName !== tag) {
        block = box.appendChild(el(tag.toLowerCase()));
        /* A blank line or a code block ends a list; the next one goes on. */
        if (tag === "OL") block.start = Number(item[2]);
      } else if (!item) {
        block.append("\n");
      }
      inline(
        item ? block.appendChild(el("li")) : block,
        item ? item[3] : line.replace(/^#{1,6}\s+/, ""),
      );
    });
  }

  function cleanSources(sources) {
    if (!Array.isArray(sources)) return [];
    return sources
      .map(function (source) {
        var url = source && safeUrl(source.url);
        if (!url) return null;
        var title = typeof source.title === "string" && source.title.trim();
        return { url: url.href, title: (title || url.href).slice(0, 200) };
      })
      .filter(Boolean)
      .slice(0, MAX_SOURCES);
  }

  function renderTurn(turn) {
    var node = el("section", "assistant__turn");
    node.appendChild(el("h3", "assistant__label", t.you));
    node.appendChild(el("p", "assistant__question", turn.question));
    node.appendChild(el("h3", "assistant__label", t.answer));
    var view = {
      node: node,
      wait: node.appendChild(el("p", "assistant__wait", t.waiting)),
      answer: node.appendChild(el("div", "assistant__answer")),
      end: node.appendChild(el("div")),
    };
    log.appendChild(node);
    return view;
  }

  /* The end of an answer: what went wrong, if anything, and the sources. */
  function finishTurn(view, turn) {
    view.wait.remove();
    renderAnswer(view.answer, turn.answer);
    view.end.replaceChildren();
    if (turn.note) {
      var isError = turn.note !== "stopped" && turn.note !== "empty";
      view.end.appendChild(
        el(
          "p",
          "assistant__note" + (isError ? " assistant__note--error" : ""),
          t[turn.note],
        ),
      );
      var retry = el("button", "assistant__retry", t.retry);
      retry.type = "button";
      retry.addEventListener("click", function () {
        if (running) return;
        turns.splice(turns.indexOf(turn), 1);
        view.node.remove();
        /* The button is gone; Escape works while the focus is in the panel. */
        panel.focus();
        ask(turn.question);
      });
      view.end.appendChild(retry);
    }
    if (turn.sources.length) {
      var box = el("div", "assistant__sources");
      box.appendChild(el("h3", "assistant__label", t.sources));
      var list = box.appendChild(el("ol"));
      turn.sources.forEach(function (source) {
        var url = safeUrl(source.url);
        if (url)
          list.appendChild(el("li")).appendChild(anchor(url, source.title));
      });
      view.end.appendChild(box);
    }
  }

  function save() {
    try {
      sessionStorage.setItem(STORE, JSON.stringify(turns.slice(-MAX_KEPT)));
    } catch (e) {
      /* Storage can be off; the conversation then ends with the page. */
    }
  }

  function restore() {
    var saved;
    try {
      saved = JSON.parse(sessionStorage.getItem(STORE));
    } catch (e) {
      return;
    }
    if (!Array.isArray(saved)) return;
    saved.forEach(function (raw) {
      if (!raw || typeof raw.question !== "string") return;
      var turn = {
        question: raw.question,
        answer: typeof raw.answer === "string" ? raw.answer : "",
        sources: cleanSources(raw.sources),
        note: typeof t[raw.note] === "string" ? raw.note : null,
      };
      turns.push(turn);
      finishTurn(renderTurn(turn), turn);
    });
    updateControls();
  }

  function updateControls() {
    intro.hidden = turns.length > 0;
    clear.hidden = turns.length === 0 || Boolean(running);
    send.textContent = running ? t.stop : t.send;
  }

  /* One event of a text/event-stream answer. Returns true at the end. */
  function applyEvent(name, data, turn) {
    if (name === "delta") {
      if (typeof data.text === "string") turn.answer += data.text;
    } else if (name === "sources") {
      turn.sources = cleanSources(data.sources);
    } else if (name === "error") {
      turn.note = "failed";
      return true;
    }
    return name === "done";
  }

  async function readStream(response, turn, onProgress) {
    var reader = response.body.getReader();
    var decoder = new TextDecoder();
    var buffer = "";
    for (;;) {
      var part = await reader.read();
      buffer += decoder.decode(part.value || new Uint8Array(), {
        stream: !part.done,
      });
      var events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop();
      for (var i = 0; i < events.length; i++) {
        var name = "message";
        var data = [];
        events[i].split(/\r?\n/).forEach(function (line) {
          if (line.startsWith("event:")) name = line.slice(6).trim();
          else if (line.startsWith("data:")) {
            data.push(line.slice(5).replace(/^ /, ""));
          }
        });
        var value = data.length ? JSON.parse(data.join("\n")) : {};
        if (
          applyEvent(name, value || {}, turn) ||
          turn.answer.length > MAX_ANSWER
        ) {
          return;
        }
      }
      onProgress();
      if (part.done) {
        turn.note = "cutOff";
        return;
      }
    }
  }

  async function ask(question) {
    var turn = { question: question, answer: "", sources: [], note: null };
    turns.push(turn);
    var view = renderTurn(turn);
    var controller = new AbortController();
    var reason = "stopped";
    var timer;
    /* Counts from the last sign of the answer, so a long one can finish. */
    var keepAlive = function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        reason = "timeout";
        controller.abort();
      }, timeoutMs);
    };
    /* At most once per frame, however small the pieces of the answer are. */
    var frame = 0;
    var draw = function () {
      frame = 0;
      var atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 60;
      if (turn.answer) view.wait.hidden = true;
      renderAnswer(view.answer, turn.answer);
      if (atEnd) log.scrollTop = log.scrollHeight;
    };
    running = controller;
    updateControls();
    log.setAttribute("aria-busy", "true");
    status.textContent = t.waiting;
    log.scrollTop = log.scrollHeight;
    keepAlive();
    try {
      var response = await fetch(endpoint.href, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream, application/json",
        },
        /* No cookies and no page address beyond what the body states. */
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: controller.signal,
        body: JSON.stringify({
          question: question,
          page: {
            url: location.origin + location.pathname + location.hash,
            title: document.title,
          },
          language: document.documentElement.lang,
        }),
      });
      if (!response.ok) {
        turn.note = response.status === 429 ? "busy" : "failed";
      } else if (
        /^text\/event-stream/i.test(response.headers.get("Content-Type"))
      ) {
        await readStream(response, turn, function () {
          keepAlive();
          if (!frame) frame = requestAnimationFrame(draw);
        });
      } else {
        var body = await response.json();
        turn.answer =
          body && typeof body.answer === "string" ? body.answer : "";
        turn.sources = cleanSources(body && body.sources);
      }
      if (!turn.note && !turn.answer.trim()) turn.note = "empty";
      if (!turn.note && turn.answer.length > MAX_ANSWER) turn.note = "tooLong";
    } catch (e) {
      turn.note = controller.signal.aborted ? reason : "failed";
    }
    clearTimeout(timer);
    /* Nothing more is read, whatever ended the answer. */
    controller.abort();
    cancelAnimationFrame(frame);
    turn.answer = turn.answer.slice(0, MAX_ANSWER);
    running = null;
    /* Cleared in the meantime. */
    if (!turns.includes(turn)) return;
    finishTurn(view, turn);
    log.removeAttribute("aria-busy");
    status.textContent = turn.note ? t[turn.note] : t.done;
    updateControls();
    save();
  }

  /* The first block of the text that the header does not cover. */
  function blockInView() {
    var top = panel.getBoundingClientRect().top;
    var blocks = document.querySelectorAll(
      ":is(.doc-main, .welcome) :is(h1, h2, h3, h4, p, li, pre, table, img)",
    );
    return Array.prototype.find.call(blocks, function (block) {
      return block.getBoundingClientRect().bottom > top;
    });
  }

  function setOpen(open) {
    panel.hidden = false;
    var block = window.scrollY > 0 && blockInView();
    var before = block && block.getBoundingClientRect().top;
    panel.hidden = !open;
    opener.setAttribute("aria-expanded", String(open));
    document.body.toggleAttribute("data-assistant-open", open);
    /* The text can wrap differently now; keep the reader at the same place. */
    if (block) {
      window.scrollBy(0, block.getBoundingClientRect().top - before);
    }
    if (open) input.focus();
    else opener.focus();
  }

  /* A key that belongs to a Korean or Japanese composition. Safari ends the
     composition before the Enter that accepts it; only keyCode 229 tells. */
  function isComposing(event) {
    return event.isComposing || event.keyCode === 229;
  }

  /* The labelled key; its place on the keyboard counts for other scripts only. */
  function isKeyI(event) {
    return /^\p{Script=Latin}$/u.test(event.key)
      ? event.key.toLowerCase() === "i"
      : event.code === "KeyI";
  }

  opener.addEventListener("click", function () {
    setOpen(panel.hidden);
  });
  find("close").addEventListener("click", function () {
    setOpen(false);
  });
  clear.addEventListener("click", function () {
    turns = [];
    log.replaceChildren(intro);
    status.textContent = "";
    updateControls();
    save();
    input.focus();
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (running) {
      running.abort();
      return;
    }
    var question = input.value.trim();
    if (!question) return;
    input.value = "";
    ask(question);
  });
  input.addEventListener("keydown", function (event) {
    if (event.key !== "Enter" || event.shiftKey || isComposing(event)) return;
    event.preventDefault();
    if (!running) form.requestSubmit();
  });
  document.addEventListener("keydown", function (event) {
    if (isComposing(event)) return;
    if (event.key === "Escape" && panel.contains(document.activeElement)) {
      setOpen(false);
    } else if (
      (event.metaKey || event.ctrlKey) &&
      !event.altKey &&
      !event.shiftKey &&
      isKeyI(event)
    ) {
      event.preventDefault();
      setOpen(panel.hidden);
    }
  });

  var footer = document.querySelector(".site-footer__groups");
  if (footer) {
    footer.style.setProperty(
      "--assistant-footer-groups",
      footer.children.length,
    );
  }
  restore();
  opener.hidden = false;
})();
