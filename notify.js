// The notification bell, on every page
(() => {
  const get = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } };
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const esc = (t) => String(t || "").replace(/[&<>"]/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const dateOf = (t) => new Date(t).toLocaleDateString("en-CA");

  function all() {
    const members = get("shepherding_members");
    const services = {};
    get("shepherding_attendance").forEach((r) => {
      const k = r.date + "|" + r.service;
      services[k] = services[k] || { date: r.date, service: r.service, present: new Set() };
      r.present.forEach((n) => services[k].present.add(n));
    });
    const list = Object.values(services).sort((a, b) => a.date.localeCompare(b.date));
    const last = list[list.length - 1];
    const done = get("shepherding_followups");
    const notes = [];
    members.forEach((m) => {
      const key = (m.known_name || m.first_name) + " " + m.last_name;
      let missed = 0;
      for (let i = list.length - 1; i >= 0 && list[i].date >= dateOf(m.id) && !list[i].present.has(key); i--) missed++;
      let need = 1;
      try { need = +JSON.parse(localStorage.getItem("shepherding_settings")).absent || 1; } catch (e) {}
      if (missed >= need && !done.some((f) => f.id === m.id && f.service === last.service && f.last === last.date))
        notes.push({ id: `follow|${m.id}|${last.date}`, icon: "🔔", title: "Needs follow-up", text: `${fullName(m)}, missed ${missed}`, href: "absent.html" });
      if (Date.now() - m.id < 7 * 864e5)
        notes.push({ id: `new|${m.id}`, icon: "🆕", title: "New member registered", text: fullName(m), href: `member.html?id=${m.id}` });
      if (m.dob) {
        const now = new Date(); now.setHours(0, 0, 0, 0);
        const [, mo, d] = m.dob.split("-");
        const next = new Date(now.getFullYear(), mo - 1, d);
        if (next >= now && next - now < 7 * 864e5)
          notes.push({ id: `birthday|${m.id}|${now.getFullYear()}`, icon: "🎂", title: "Birthday this week", text: fullName(m), href: `member.html?id=${m.id}` });
      }
    });
    const dismissed = get("shepherding_dismissed");
    return notes.filter((n) => !dismissed.includes(n.id)).reverse();
  }

  // every page gets a bell in the phone header
  const who = document.querySelector(".phone .who");
  if (who && !document.querySelector("#bell")) who.insertAdjacentHTML("beforebegin", '<button type="button" class="av" id="bell" aria-label="Notifications">🔔</button>');
  const BELLS = '#bell, a[aria-label="Alerts"]';

  const style = document.createElement("style");
  style.textContent = `
    .phone .who { margin-left: 8px; } .phone #bell { margin-left: auto; }
    .count { position: absolute; top: -6px; right: -6px; min-width: 20px; padding: 0 4px; border-radius: 10px; background: #d8433b; color: #fff; font: bold 11px/20px Arial; }
    #notes { position: fixed; z-index: 90; top: calc(64px + env(safe-area-inset-top, 0px)); right: 12px; width: min(360px, calc(100vw - 24px)); max-height: 70vh; overflow: auto; padding: 12px; border-radius: 20px; background: #fff; box-shadow: 0 18px 50px #062f9655; }
    #notes .item { display: flex; gap: 8px; align-items: flex-start; padding: 10px 0; border-top: 1px solid #e8ecf8; }
    #notes .item a { flex: 1; font-size: 13px; } #notes .item b { display: block; font-size: 14px; }
    #notes [role=button] { cursor: pointer; color: #062f96; padding: 0 6px; }`;
  document.head.append(style);

  function count() {
    const seen = get("shepherding_seen");
    const unread = all().filter((n) => !seen.includes(n.id)).length;
    document.querySelectorAll(BELLS).forEach((bell) => {
      bell.style.position = "relative";
      bell.style.overflow = "visible";
      bell.querySelectorAll("b, .count").forEach((x) => x.remove());
      if (unread) bell.insertAdjacentHTML("beforeend", `<span class="count">${unread}</span>`);
    });
  }

  let panel;
  const close = () => { panel?.remove(); panel = null; };
  function draw() {
    const notes = all();
    panel.innerHTML = `<b>🔔 Notifications</b>${notes.length ? ' <span role="button" tabindex="0" data-clear style="float:right">Clear all</span>' : ""}` +
      (notes.map((n) => `<div class="item">${n.icon}<a href="${n.href}"><b>${n.title}</b>${esc(n.text)} ›</a><span role="button" tabindex="0" aria-label="Close" data-close="${esc(n.id)}">✕</span></div>`).join("") || "<p>No new notifications.</p>");
    save("shepherding_seen", [...new Set([...get("shepherding_seen"), ...notes.map((n) => n.id)])]);
    count();
  }

  addEventListener("click", (e) => {
    const bell = e.target.closest(BELLS);
    if (bell) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (panel) return close();
      panel = document.createElement("div");
      panel.id = "notes";
      document.body.append(panel);
      return draw();
    }
    if (!panel) return;
    if (!panel.contains(e.target)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return close();
    }
    const x = e.target.closest("[data-close], [data-clear]");
    if (x) {
      e.stopImmediatePropagation();
      save("shepherding_dismissed", [...get("shepherding_dismissed"), ...(x.dataset.close ? [x.dataset.close] : all().map((n) => n.id))]);
      draw();
    }
  }, true);
  count();
})();
