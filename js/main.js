/* PairDesigns — site behaviour. No dependencies. */
(() => {
  "use strict";
  const root = document.documentElement;
  root.classList.add("js");
  // Older or low-power phones and laptops get a lighter version: no glass blur, no endless motion
  const nav = window.navigator, conn = nav.connection || {};
  if ((nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || (nav.deviceMemory && nav.deviceMemory <= 4) || conn.saveData)
    root.classList.add("lite");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Navigation: scrolled state, sliding pill, mobile panel ---------- */
  const header = document.querySelector(".site-header");
  let scrolled = null;
  const onScroll = () => { const s = window.scrollY > 8; if (header && s !== scrolled) { scrolled = s; header.classList.toggle("is-scrolled", s); } };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Pill that slides to the hovered/focused link and rests on the current page
  const links = document.querySelector(".nav__links");
  if (links) {
    const pill = links.querySelector(".nav__pill");
    const current = links.querySelector('[aria-current="page"]');
    const moveTo = (el) => {
      if (!el) { pill.style.opacity = "0"; return; }
      pill.style.width = el.offsetWidth + "px";
      pill.style.transform = `translateX(${el.offsetLeft}px)`;
      pill.style.opacity = "1";
    };
    const rest = () => moveTo(current);
    links.querySelectorAll(".nav__link").forEach((a) => {
      a.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && moveTo(a));
      a.addEventListener("focus", () => moveTo(a));
    });
    links.addEventListener("pointerleave", rest);
    links.addEventListener("focusout", (e) => { if (!links.contains(e.relatedTarget)) rest(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(rest); else rest();
    window.addEventListener("resize", rest);
  }

  const toggle = document.querySelector(".nav__toggle");
  const shell = document.querySelector(".nav-shell");
  const panel = document.getElementById("nav-panel");
  if (toggle && panel) {
    const setOpen = (open) => {
      root.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      panel.toggleAttribute("inert", !open);
    };
    setOpen(false);
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && root.classList.contains("nav-open")) { setOpen(false); toggle.focus(); }
    });
    document.addEventListener("pointerdown", (e) => {
      if (root.classList.contains("nav-open") && !shell.contains(e.target)) setOpen(false);
    });
    panel.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    window.matchMedia("(min-width: 960px)").addEventListener("change", (e) => e.matches && setOpen(false));
  }

  /* ---------- Light / dark mode ---------- */
  const themeBtn = document.querySelector(".theme-toggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const saved = () => { try { return localStorage.getItem("pd-theme"); } catch (e) { return null; } };
  const applyTheme = (theme, animate) => {
    if (animate && !reduceMotion) {
      root.classList.add("theme-switching");
      window.setTimeout(() => root.classList.remove("theme-switching"), 400);
    }
    root.setAttribute("data-theme", theme);
    if (themeMeta) themeMeta.content = theme === "dark" ? "#0f0e0c" : "#f6f4ef";
    if (themeBtn) {
      const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
      themeBtn.setAttribute("aria-label", label);
      themeBtn.title = label;
    }
  };
  applyTheme(root.getAttribute("data-theme") || (systemDark.matches ? "dark" : "light"), false);
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next, true);
      try { localStorage.setItem("pd-theme", next); } catch (e) { /* private mode: choice lasts for this page only */ }
    });
  }
  // A subtle hint on the theme button the first time someone arrives (once per visit)
  if (themeBtn && !reduceMotion) {
    let seen = false;
    try { seen = sessionStorage.getItem("pd-theme-hint") === "1"; sessionStorage.setItem("pd-theme-hint", "1"); } catch (e) { /* storage off: show it */ }
    if (!seen) {
      const stop = () => themeBtn.classList.remove("theme-hint");
      window.setTimeout(() => {
        themeBtn.classList.add("theme-hint");
        window.setTimeout(stop, 3700);
      }, 800);
      themeBtn.addEventListener("pointerenter", stop, { once: true });
      themeBtn.addEventListener("focus", stop, { once: true });
    }
  }
  // Follow the device setting until the visitor picks a theme themselves
  systemDark.addEventListener("change", (e) => { if (!saved()) applyTheme(e.matches ? "dark" : "light", true); });

  /* ---------- Animated headline: split into words ---------- */
  document.querySelectorAll("[data-split]").forEach((el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span");
            w.className = "w";
            const inner = document.createElement("span");
            inner.textContent = part;
            inner.style.setProperty("--i", i++);
            w.appendChild(inner);
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    };
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    walk(el);
    [...el.children].forEach((c) => c.setAttribute("aria-hidden", "true"));
    el.classList.add("split");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.classList.add("is-in");
      // Once every word has risen into place, stop clipping so no letter is ever cut off
      window.setTimeout(() => el.classList.add("is-done"), reduceMotion ? 0 : i * 55 + 1200);
    }));
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- Portfolio filter ---------- */
  const filter = document.querySelector("[data-filter]");
  if (filter) {
    const rows = document.querySelectorAll("[data-group]");
    const count = document.querySelector("[data-filter-count]");
    filter.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const value = btn.dataset.value;
      filter.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      let shown = 0;
      rows.forEach((row) => {
        const show = value === "all" || row.dataset.group === value;
        row.hidden = !show;
        if (show) { shown++; row.classList.add("is-in"); }
      });
      if (count) count.textContent = `Showing ${shown} of ${rows.length} designs`;
    });
  }

  /* ---------- Our Work: design viewer (tabs, desktop/mobile switch) ---------- */
  const viewer = document.querySelector(".viewer");
  if (viewer) {
    const tabs = [...viewer.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
    const select = (index, { focus = false, animate = true } = {}) => {
      tabs.forEach((t, i) => {
        const on = i === index;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
        if (on && animate && !reduceMotion) {
          panels[i].classList.remove("is-entering");
          void panels[i].offsetWidth; // restart the entrance animation
          panels[i].classList.add("is-entering");
        }
      });
      if (focus) tabs[index].focus();
      // keep the chosen tab visible in the horizontal strip on smaller screens
      tabs[index].scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
      history.replaceState(null, "", "#" + panels[index].id);
    };
    const start = Math.max(0, panels.findIndex((p) => "#" + p.id === location.hash));
    tabs.forEach((t, i) => {
      panels[i].hidden = i !== start;
      t.addEventListener("click", () => select(i));
      t.addEventListener("keydown", (e) => {
        const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
        let next = null;
        if (e.key in keys) next = (i + keys[e.key] + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        if (next !== null) { e.preventDefault(); select(next, { focus: true }); }
      });
    });
    tabs.forEach((t, i) => { t.setAttribute("aria-selected", String(i === start)); t.tabIndex = i === start ? 0 : -1; });
    if (location.hash && start > 0) {
      viewer.closest("section").scrollIntoView({ block: "start" });
    }

    viewer.querySelectorAll(".device-switch button").forEach((b) => {
      b.addEventListener("click", () => {
        viewer.dataset.device = b.dataset.device;
        viewer.querySelectorAll(".device-switch button").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      });
    });

    // Gallery cards open their design in the viewer
    document.querySelectorAll("[data-select]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = panels.findIndex((p) => p.id === btn.dataset.select);
        if (i < 0) return;
        select(i);
        viewer.closest("section").scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
        tabs[i].focus({ preventScroll: true });
      });
    });
  }

  /* ---------- Quote forms (contact page + home quick enquiry) ---------- */
  // WhatsApp link from the floating button (only present once a number is set in build.py)
  const waFloat = document.querySelector(".wa-float");
  const waLink = waFloat ? waFloat.getAttribute("href") : "";
  document.querySelectorAll("form[data-quote-form]").forEach(initForm);

  function initForm(form) {
    const el = (name) => form.elements.namedItem(name);
    const has = (select, v) => select && v && [...select.options].some((o) => o.value === v);

    // Pre-fill from links such as contact.html?package=business or ?design=harbour-lime
    const params = new URLSearchParams(location.search);
    const pkg = params.get("package");
    if (has(el("package"), pkg)) el("package").value = pkg;
    const design = params.get("design");
    // Only names the page itself lists count (not built-in object keys such as "constructor")
    const card = design && window.PAIR_DESIGNS && Object.prototype.hasOwnProperty.call(window.PAIR_DESIGNS, design) && window.PAIR_DESIGNS[design];
    if (card) {
      if (has(el("design"), design)) el("design").value = design;
      if (has(el("business_type"), card.type)) el("business_type").value = card.type;
      if (el("description") && !el("description").value) {
        el("description").value = `I'm interested in the ${card.name} and would like a similar website for my business.\n\n`;
      }
      const note = document.getElementById("design-note");
      if (note) { note.hidden = false; note.querySelector("b").textContent = card.name; }
    }

    const fields = [...form.querySelectorAll("[data-validate]")];
    const labelOf = (f) => {
      const l = form.querySelector(`label[for="${f.id}"]`);
      return l ? l.firstChild.textContent.trim() : f.name;
    };
    const messages = {
      email: "Enter a valid email address, like name@business.com.",
      phone: "Enter a valid phone number: digits, spaces, +, - and brackets only.",
      minlength: (f) => `Please add a little more detail (at least ${f.getAttribute("minlength")} characters).`,
      maxlength: (f) => `Please shorten this to ${f.getAttribute("maxlength")} characters or fewer.`,
      control: "Please remove the hidden or unusual characters from this field.",
    };

    const validate = (f) => {
      const v = f.value.trim();
      let msg = "";
      if (f.required && !v) msg = f.dataset.msgRequired || "This field is required.";
      else if (v && f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = messages.email;
      else if (v && f.type === "tel" && !/^\+?[\d\s\-().]{7,20}$/.test(v)) msg = messages.phone;
      else if (v && f.hasAttribute("minlength") && v.length < Number(f.getAttribute("minlength"))) msg = messages.minlength(f);
      else if (f.hasAttribute("maxlength") && v.length > Number(f.getAttribute("maxlength"))) msg = messages.maxlength(f);
      else if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(v)) msg = messages.control;
      const wrap = f.closest(".field");
      const err = wrap.querySelector(".field__error span");
      wrap.classList.toggle("has-error", Boolean(msg));
      f.setAttribute("aria-invalid", msg ? "true" : "false");
      if (err) err.textContent = msg;
      return msg;
    };

    fields.forEach((f) => {
      f.addEventListener("blur", () => { if (f.value.trim() || f.dataset.touched) validate(f); f.dataset.touched = "1"; });
      f.addEventListener("input", () => { if (f.closest(".field").classList.contains("has-error")) validate(f); });
      f.addEventListener("change", () => { if (f.tagName === "SELECT") validate(f); });
    });

    const status = form.querySelector(".form-status");
    const showStatus = (kind, html, focus = true) => {
      status.className = `form-status form-status--${kind} is-visible`;
      status.innerHTML = html;
      if (focus) status.focus();
    };
    const svg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
    const icon = {
      ok: svg('<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>'),
      warn: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
      error: svg('<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>'),
    };

    const sep = (label) => (/[?:]$/.test(label) ? label : label + ":");
    // The enquiry as plain text: every filled-in field, labelled as on the form
    const enquiryText = () => fields
      .filter((f) => f.value.trim() && f.name !== "description")
      .map((f) => `${sep(labelOf(f))} ${f.tagName === "SELECT" ? f.selectedOptions[0].textContent : f.value.trim()}`)
      .concat(el("description") ? ["", sep(labelOf(el("description"))), el("description").value.trim()] : [])
      .join("\n");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const problems = fields.map((f) => [f, validate(f)]).filter(([, m]) => m);
      if (problems.length) {
        // Error summary: says what is wrong and links to each field (inline errors stay too)
        const items = problems.map(([f, m]) => `<li><a href="#${f.id}" data-jump="${f.id}">${escapeHtml(labelOf(f))}: ${escapeHtml(m)}</a></li>`).join("");
        const n = problems.length;
        showStatus("error", `${icon.error}<div><strong>Please check ${n === 1 ? "this field" : `these ${n} fields`}.</strong><ul class="form-status__list">${items}</ul></div>`);
        status.querySelectorAll("[data-jump]").forEach((a) => a.addEventListener("click", (ev) => {
          ev.preventDefault(); const f = document.getElementById(a.dataset.jump); f.focus(); f.scrollIntoView({ block: "center" });
        }));
        return;
      }
      if (el("company_website") && el("company_website").value) return; // honeypot: silently ignore bots

      const endpoint = (form.dataset.endpoint || "").trim();
      const btn = form.querySelector('button[type="submit"]');
      const email = el("email").value.trim();

      if (endpoint) {
        // A form service (e.g. Formspree, Web3Forms, Basin) is configured: send for real.
        const data = Object.fromEntries(new FormData(form).entries());
        delete data.company_website;
        data._subject = `Website enquiry: ${data.business_name || data.name || "new request"}`; // email subject (Formspree, Basin)
        data.message = enquiryText(); // the whole enquiry as readable text, as in the email fallback
        btn.setAttribute("aria-busy", "true");
        const label = btn.querySelector(".label");
        const original = label.textContent;
        label.textContent = "Sending…";
        try {
          const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
          if (!res.ok) throw new Error(String(res.status));
          form.reset();
          showStatus("ok", `${icon.ok}<div><strong>Thank you, your enquiry has been sent.</strong> We'll reply to ${escapeHtml(email)} by email.</div>`);
        } catch (err) {
          showStatus("error", `${icon.error}<div><strong>Sorry, your enquiry couldn't be sent.</strong> Please try again, or message us on <a href="${waLink}" target="_blank" rel="noopener">WhatsApp</a>.</div>`);
        } finally {
          btn.removeAttribute("aria-busy");
          label.textContent = original;
        }
        return;
      }

      // No form service connected yet: hand the enquiry to WhatsApp, written out and addressed to us.
      // This is honest about what happens: nothing is sent until they press Send there.
      const business = el("business_name") ? el("business_name").value.trim() : "";
      const text = `Website enquiry: ${business}\n\n${enquiryText()}`;
      const wa = (form.dataset.wa || "").replace(/\D/g, ""), phone = form.dataset.phone || "";
      const href = `https://wa.me/${wa}?text=${encodeURIComponent(text)}`;
      // Open WhatsApp in a new tab. ("noopener" in the features makes window.open return null even when the tab opens,
      // which used to send this page to WhatsApp as well, so cut the link to this page by hand instead.)
      const win = window.open(href, "_blank");
      if (win) win.opener = null; else window.location.href = href; // pop-up blocked: open it here
      showStatus("warn", `${icon.warn}<div><strong>One more step: press Send in WhatsApp.</strong> Your enquiry is written out in a chat to ${escapeHtml(phone)}. It is not sent until you send that message.
        <div class="form-status__actions"><a class="btn btn--sm" href="${href}" target="_blank" rel="noopener">Open WhatsApp again</a><button class="btn btn--sm btn--ghost" type="button" data-copy>Copy my enquiry</button></div>
        <small>No WhatsApp on this device? Copy your enquiry and text it to ${escapeHtml(phone)}, or give us a call.</small></div>`);
      const copyBtn = status.querySelector("[data-copy]");
      copyBtn.addEventListener("click", async () => {
        const full = text;
        try { await navigator.clipboard.writeText(full); copyBtn.textContent = "Copied"; }
        catch (err) {
          const ta = document.createElement("textarea"); ta.value = full; ta.setAttribute("readonly", ""); ta.style.position = "absolute"; ta.style.left = "-9999px";
          document.body.appendChild(ta); ta.select();
          try { document.execCommand("copy"); copyBtn.textContent = "Copied"; } catch (e2) { copyBtn.textContent = "Copy failed: select the text in your form"; }
          ta.remove();
        }
      });
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* ---------- "What we can include" strip ---------- */
  const kit = document.querySelector(".kit");
  if (kit && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const items = [...kit.querySelectorAll(".kit__all li")].map((li) => li.textContent);
    const frame = kit.querySelector(".kit__frame");
    const word = kit.querySelector(".kit__word");
    const count = kit.querySelector(".kit__count");
    const ticks = [...kit.querySelectorAll(".kit__tick")];
    const total = String(items.length).padStart(2, "0");
    let i = 0, paused = false, swap = 0;
    kit.classList.add("is-live");
    const fit = () => { frame.style.width = ""; frame.style.width = frame.offsetWidth + "px"; };
    const mark = () => { count.textContent = `${String(i + 1).padStart(2, "0")} / ${total}`; ticks.forEach((t, n) => { t.classList.toggle("is-on", n === i); t.setAttribute("aria-pressed", String(n === i)); }); };
    mark(); fit();
    const show = (to) => {
      i = to;
      mark();
      word.classList.add("is-out");
      clearTimeout(swap);
      swap = setTimeout(() => {
        word.textContent = items[to];
        const cs = getComputedStyle(frame);
        const target = Math.ceil(word.scrollWidth + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)) + 2;
        frame.style.width = target + "px";
        word.classList.remove("is-out");
      }, 260);
    };
    const next = () => { if (!paused && !document.hidden) show((i + 1) % items.length); };
    let timer = setInterval(next, 2600);
    const jump = (n) => {
      clearInterval(timer);
      if (n !== i) show(n);
      timer = setInterval(next, 2600);
    };
    ticks.forEach((t, n) => t.addEventListener("click", () => jump(n)));
    kit.querySelectorAll(".kit__arrow").forEach((b) => b.addEventListener("click", () => {
      jump((i + Number(b.dataset.step) + items.length) % items.length);
    }));
    kit.addEventListener("focusin", () => (paused = true));
    kit.addEventListener("focusout", () => (paused = false));
    kit.addEventListener("mouseenter", () => (paused = true));
    kit.addEventListener("mouseleave", () => (paused = false));
    window.addEventListener("resize", () => { frame.style.width = "auto"; fit(); });
  }

  /* ---------- Currency: USD by default; BBD (US$1 = BBD $2) or approximate GBP on request ---------- */
  const fmtMoney = (v) => (Number.isInteger(v) ? v.toLocaleString("en-US") : v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  const setCurrency = (cur) => {
    // BBD is stored; USD is half (fixed peg); GBP is a rounded figure worked out at build time
    const val = (el, two) => (cur === "GBP" ? Number(two ? el.dataset.gbp2 : el.dataset.gbp)
      : Number(two ? el.dataset.bbd2 : el.dataset.bbd) * (cur === "BBD" ? 1 : 0.5));
    const sym = cur === "GBP" ? "£" : "$";
    document.querySelectorAll(".money").forEach((el) => {
      const a = sym + fmtMoney(val(el, false));
      if (el.dataset.bare) { el.textContent = a; return; }
      const b = el.dataset.bbd2 ? " – " + sym + fmtMoney(val(el, true)) : "";
      el.textContent = `${cur} ${a}${b}`;
    });
    document.querySelectorAll(".cur").forEach((el) => (el.textContent = cur));
    document.querySelectorAll("option[data-usd]").forEach((o) => (o.textContent = cur === "BBD" ? o.dataset.bbdLabel : cur === "GBP" ? o.dataset.gbpLabel : o.dataset.usd));
    document.querySelectorAll(".cur-switch button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cur === cur)));
  };
  let currency = "USD";
  try { const saved = localStorage.getItem("pd-currency"); if (saved === "BBD" || saved === "GBP") currency = saved; } catch (_) {}
  if (currency !== "USD") setCurrency(currency);
  document.querySelectorAll(".cur-switch button").forEach((b) => b.addEventListener("click", () => {
    currency = b.dataset.cur;
    setCurrency(currency);
    try { localStorage.setItem("pd-currency", currency); } catch (_) {}
  }));

  /* ---------- Year ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
