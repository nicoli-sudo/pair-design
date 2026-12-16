/* Pair Design — site behaviour. No dependencies. */
(() => {
  "use strict";
  const root = document.documentElement;
  root.classList.add("js");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Navigation: scrolled state, sliding pill, mobile panel ---------- */
  const header = document.querySelector(".site-header");
  const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 8);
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

  /* ---------- Contact form ---------- */
  const form = document.getElementById("quote-form");
  if (form) initForm(form);

  function initForm(form) {
    const params = new URLSearchParams(location.search);
    const pkg = params.get("package");
    const design = params.get("design");
    if (pkg && form.package.querySelector(`option[value="${CSS.escape(pkg)}"]`)) form.package.value = pkg;
    if (design) {
      const card = window.PAIR_DESIGNS && window.PAIR_DESIGNS[design];
      if (card) {
        if (form.website_type.querySelector(`option[value="${CSS.escape(card.type)}"]`)) form.website_type.value = card.type;
        if (!form.description.value) {
          form.description.value = `I'm interested in the ${card.name} design from your portfolio and would like a similar website for my business.\n\n`;
        }
        const note = document.getElementById("design-note");
        if (note) { note.hidden = false; note.querySelector("b").textContent = card.name; }
      }
    }

    const fields = [...form.querySelectorAll("[data-validate]")];
    const messages = {
      required: (f) => f.dataset.msgRequired || "This field is required.",
      email: "Enter a valid email address, like name@business.com.",
      phone: "Enter a valid phone number, digits only (spaces, +, - and brackets are fine).",
      minlength: (f) => `Please add a little more detail (at least ${f.getAttribute("minlength")} characters).`,
    };

    const validate = (f) => {
      const v = f.value.trim();
      let msg = "";
      if (f.required && !v) msg = typeof messages.required === "function" ? messages.required(f) : messages.required;
      else if (v && f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = messages.email;
      else if (v && f.type === "tel" && !/^\+?[\d\s\-().]{7,20}$/.test(v)) msg = messages.phone;
      else if (v && f.hasAttribute("minlength") && v.length < Number(f.getAttribute("minlength"))) msg = messages.minlength(f);
      const wrap = f.closest(".field");
      const err = wrap.querySelector(".field__error span");
      wrap.classList.toggle("has-error", Boolean(msg));
      f.setAttribute("aria-invalid", msg ? "true" : "false");
      if (err) err.textContent = msg;
      return !msg;
    };

    fields.forEach((f) => {
      f.addEventListener("blur", () => { if (f.value.trim() || f.dataset.touched) validate(f); f.dataset.touched = "1"; });
      f.addEventListener("input", () => { if (f.closest(".field").classList.contains("has-error")) validate(f); });
      f.addEventListener("change", () => { if (f.tagName === "SELECT") validate(f); });
    });

    const status = document.getElementById("form-status");
    const showStatus = (kind, html, focus = true) => {
      status.className = `form-status form-status--${kind} is-visible`;
      status.innerHTML = html;
      if (focus) status.focus();
    };
    const icon = {
      ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
      warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
      error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>',
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const results = fields.map(validate);
      if (results.includes(false)) {
        const first = fields[results.indexOf(false)];
        const n = results.filter((r) => !r).length;
        showStatus("error", `${icon.error}<div><strong>Please check the highlighted ${n === 1 ? "field" : "fields"}.</strong> ${n} ${n === 1 ? "field needs" : "fields need"} attention.</div>`, false);
        first.focus();
        return;
      }
      if (form.company_website && form.company_website.value) return; // honeypot: silently ignore bots

      const data = Object.fromEntries(new FormData(form).entries());
      delete data.company_website;
      const endpoint = (form.dataset.endpoint || "").trim();
      const btn = form.querySelector('button[type="submit"]');

      if (endpoint) {
        // A form service (e.g. Formspree, Web3Forms, Basin) is configured: send for real.
        btn.setAttribute("aria-busy", "true");
        const label = btn.querySelector(".label");
        const original = label.textContent;
        label.textContent = "Sending…";
        try {
          const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
          if (!res.ok) throw new Error(String(res.status));
          form.reset();
          showStatus("ok", `${icon.ok}<div><strong>Thank you, your quote request has been sent.</strong> We'll reply to ${escapeHtml(data.email)} by email.</div>`);
        } catch (err) {
          showStatus("error", `${icon.error}<div><strong>Sorry, your request couldn't be sent.</strong> Please try again, or email us directly at <a href="mailto:pairdesigns@gmail.com">pairdesigns@gmail.com</a>.</div>`);
        } finally {
          btn.removeAttribute("aria-busy");
          label.textContent = original;
        }
        return;
      }

      // No form service connected yet: hand the enquiry to the visitor's email app.
      const pkgLabel = form.package.selectedOptions[0]?.textContent || data.package;
      const typeLabel = form.website_type.selectedOptions[0]?.textContent || data.website_type;
      const budgetLabel = form.budget.selectedOptions[0]?.textContent || data.budget;
      const body = [
        `Full name: ${data.full_name}`,
        `Business name: ${data.business_name}`,
        `Email: ${data.email}`,
        `Phone: ${data.phone || "Not provided"}`,
        `Type of website: ${typeLabel}`,
        `Package interested in: ${pkgLabel}`,
        `Estimated budget: ${budgetLabel}`,
        "",
        "Project description:",
        data.description,
      ].join("\n");
      const subject = `Quote request: ${data.business_name}`;
      const href = `mailto:pairdesigns@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = href;
      showStatus("warn", `${icon.warn}<div><strong>Almost done: your email app should now be open.</strong> Your enquiry is filled in and addressed to pairdesigns@gmail.com. Press <b>Send</b> in your email app to complete your request. If nothing opened, <a href="${href}">open the email draft</a> or write to <a href="mailto:pairdesigns@gmail.com">pairdesigns@gmail.com</a>.</div>`);
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* ---------- Year ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
