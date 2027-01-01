const P = {
    home: "M3 11l9-8 9 8M5 10v10h14V10",
    add: "M9 4a4 4 0 100 8 4 4 0 000-8M2 21c0-8 14-8 14 0M19 8v6M16 11h6",
    check: "M6 4h12v17H6zM9 2h6v4H9zM9 13l2 2 4-4",
    bell: "M6 17V10a6 6 0 0112 0v7l2 2H4zM10 22h4",
    group:
      "M9 5a3 3 0 100 6 3 3 0 000-6M3 20c0-7 12-7 12 0M16 6a3 3 0 010 5M17 15q4 0 4 5",
    person: "M12 4a4 4 0 100 8 4 4 0 000-8M4 21c0-8 16-8 16 0",
    star: "M12 3l3 6 6 1-4 4 1 7-6-3-6 3 1-7-4-4 6-1z",
    gear: "M12 8a4 4 0 100 8 4 4 0 000-8M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3",
    more: "M5 12h.1M12 12h.1M19 12h.1",
    search: "M10 3a7 7 0 100 14 7 7 0 000-14M15 15l6 6",
  },
  ic = (n) => `<svg class="i" viewBox="0 0 24 24"><path d="${P[n]}"/></svg>`,
  $ = (s) => document.querySelector(s),
  all = (s, f) => document.querySelectorAll(s).forEach(f);
const get = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(k)) || d;
    } catch (e) {
      return d;
    }
  },
  esc = (t) =>
    String(t).replace(/[&<>"]/g, (c) => "&#" + c.charCodeAt(0) + ";");
const user = get("shepherding_user", { title: "", name: "Friend" }),
  cfg = get("shepherding_settings", {}),
  br = (cfg.branches || [])[0] || {
    name: localStorage.getItem("shepherding_branch") || "Main Branch",
    nick: "",
  };
const mother =
    cfg.mother || localStorage.getItem("shepherding_church") || "Your Church",
  who = user.title + " " + user.name.trim().split(/\s+/)[0];
// Real records saved by the other pages
const members = get("shepherding_members", []),
  records = get("shepherding_attendance", []),
  done = get("shepherding_followups", []);
const keyOf = (m) => (m.known_name || m.first_name) + " " + m.last_name,
  full = (m) => esc(fullName(m));
// one entry per date and service, oldest first
const services = {};
records.forEach((r) => {
  const k = r.date + "|" + r.service;
  services[k] = services[k] || {
    date: r.date,
    service: r.service,
    present: new Set(),
  };
  r.present.forEach((n) => services[k].present.add(n));
});
const list = Object.values(services).sort((a, b) =>
  a.date.localeCompare(b.date),
);
const came = (s) =>
    s ? members.filter((m) => s.present.has(keyOf(m))).length : 0,
  last = list[list.length - 1],
  prev = list[list.length - 2];
const joined = (m) => new Date(m.id).toLocaleDateString("en-CA");
const missed = members
  .map((m) => {
    let n = 0;
    for (
      let i = list.length - 1;
      i >= 0 && list[i].date >= joined(m) && !list[i].present.has(keyOf(m));
      i--
    )
      n++;
    return { m, n };
  })
  .filter((x) => x.n);
const need = +cfg.absent || 1,
  follow = missed.filter(
    (x) =>
      x.n >= need &&
      !done.some(
        (f) =>
          f.id === x.m.id && f.service === last.service && f.last === last.date,
      ),
  );
all(
  ".branch",
  (e) => (e.textContent = br.name + (br.nick ? " - " + br.nick : "")),
);
all(".full", (e) => (e.textContent = who));
all(".mother", (e) => (e.textContent = mother));
all(".who", (e) => (e.textContent = user.name[0]));
all(".church", (e) =>
  cfg.logo && cfg.logo.startsWith("data:image")
    ? (e.innerHTML = `<img alt="Church logo" src="${esc(cfg.logo)}">`)
    : (e.textContent = "⛪"),
);
$("#br").textContent = br.name;
$("#nick").textContent = br.nick || "";
$("#foot").textContent =
  `${mother} — ${br.name}${br.nick ? " - " + br.nick : ""} — Shepherding System v1.0`;
function tick() {
  const d = new Date(),
    h = d.getHours();
  $("#hi").textContent =
    h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  $("#now").textContent =
    d.toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }) +
    ", " +
    d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  $("#live").textContent = navigator.onLine ? "● Live" : "○ Offline";
  const on = (cfg.serviceDays || [{ day: 0 }, { day: 3 }]).map((x) => x.day);
  $("#days").innerHTML = [..."SMTWTFS"]
    .map((l, i) => {
      const x = new Date(d);
      x.setDate(d.getDate() - d.getDay() + i);
      return `<a href="settings.html" class="${i === d.getDay() ? "t" : on.includes(i) ? "s" : ""}">${l}<b>${x.getDate()}</b></a>`;
    })
    .join("");
}
tick();
setInterval(tick, 15000);
const total = members.length,
  now = came(last),
  before = came(prev),
  gone = last ? total - now : 0,
  diff = prev ? gone - (total - before) : 0;
const rate = total && last ? Math.round((now / total) * 100) : 0,
  change = prev && total ? rate - Math.round((before / total) * 100) : 0,
  urgent = follow.filter((x) => x.n >= 3).length;
const month = new Date().toLocaleDateString("en-CA").slice(0, 7),
  fresh = members.filter((m) => joined(m).startsWith(month));
const today = last && last.date === new Date().toLocaleDateString("en-CA"),
  when = today ? "Today" : "Last Service";
const arrow = (v) => (v > 0 ? "↑" : v < 0 ? "↓" : "→"),
  tone = (good) => (good ? "#11823b" : "#c4332b");
$("#stats").innerHTML = [
  [
    "group",
    "Total Members",
    total,
    `↑ +${fresh.length} this month`,
    "members",
    "#1b55d9",
    tone(true),
  ],
  [
    "check",
    "Present " + when,
    now,
    last ? `${rate}% attendance ${arrow(change)}` : "no attendance yet",
    "attendance",
    "#168a4a",
    tone(change >= 0),
  ],
  [
    "person",
    "Absent " + when,
    gone,
    prev
      ? `${diff > 0 ? "+" : ""}${diff} from last service ${arrow(diff)} · view list`
      : "view list",
    "absent",
    "#d8433b",
    tone(diff <= 0),
  ],
  [
    "bell",
    "Needs Follow-Up",
    follow.length,
    `🟠 ${urgent} urgent`,
    "absent",
    "#c98a0a",
    "#946200",
  ],
]
  .map(
    (c) =>
      `<a class="box st" href="${c[4]}.html" style="--c:${c[5]}"><span class="ico">${ic(c[0])}</span><span class="tx"><span class="lb">${c[1]}</span><b>${c[2]}</b><small style="color:${c[6]}">${c[3]}</small></span></a>`,
  )
  .join("");
$("#bars").innerHTML =
  list
    .slice(-6)
    .map(
      (s) =>
        `<div>${came(s)}<i style="height:${total ? Math.round((came(s) / total) * 135) : 0}px"></i>${new Date(s.date + "T12:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</div>`,
    )
    .join("") || "<p>Mark attendance to see the chart.</p>";
const two = follow.filter((x) => x.n >= 2).length;
const birthdays = members.filter((m) => {
  if (!m.dob) return false;
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  const [, mo, d] = m.dob.split("-");
  const next = new Date(t.getFullYear(), mo - 1, d);
  if (next < t) next.setFullYear(t.getFullYear() + 1);
  return next - t < 7 * 864e5;
});
const notes = [];
const waiting = follow.filter((x) => x.n < 3);
if (waiting.length)
  notes.push([
    "🔔",
    `${waiting.length} member(s) need follow-up`,
    waiting.map((x) => full(x.m)).slice(0, 3).join(", "),
    "absent",
  ]);
if (two)
  notes.push([
    "🔔",
    `${two} member(s) absent for 2+ services`,
    "Follow-up recommended",
    "absent",
  ]);
follow
  .filter((x) => x.n >= 3)
  .forEach((x) =>
    notes.push([
      "🔴",
      `${full(x.m)} missed ${x.n} services`,
      "Needs shepherding",
      "absent",
    ]),
  );
fresh
  .slice(-2)
  .forEach((m) =>
    notes.push(["ℹ️", "New member registered", full(m), "members"]),
  );
if (birthdays.length)
  notes.push([
    "🎂",
    "Birthday this week",
    birthdays.map(full).join(", "),
    "members",
  ]);
// the number on the bell counts only notifications that have not been opened yet
const seen = get("shepherding_seen", []);
const ids = notes.map((x) => x[1] + "|" + x[2] + "|" + (last ? last.date : ""));
const unread = ids.filter((id) => !seen.includes(id)).length;
$("#bn").textContent = unread || "";
$("#badge").textContent = unread || "";
const markSeen = () => {
  localStorage.setItem("shepherding_seen", JSON.stringify(ids));
  $("#bn").textContent = "";
  $("#badge").textContent = "";
};
document.querySelector('a[aria-label="Alerts"]')?.addEventListener("click", markSeen);
$("#alerts").innerHTML =
  notes
    .map(
      (x) =>
        `<a class="al" href="${x[3]}.html">${x[0]} <b>${x[1]}</b><br><small>${x[2]} ›</small></a>`,
    )
    .join("") || "<p>No alerts yet.</p>";
$("#q").oninput = (e) => {
  const t = e.target.value.trim().toLowerCase();
  $("#res").innerHTML = !t
    ? ""
    : members
        .map((m) => {
          const i = [m.known_name, m.first_name, m.last_name].findIndex((n) =>
            (n || "").toLowerCase().startsWith(t),
          );
          return i < 0
            ? ""
            : `<a href="member.html?id=${m.id}">👤 ${full(m)} <small>(${["Known name", "First name", "Last name"][i]})</small></a>`;
        })
        .join("") || "<div>No members found</div>";
};
const link = (h, i, l, c = "") =>
  `<a href="${h}" class="${c}">${ic(i)}<span>${l}</span></a>`;
$("#side").innerHTML = [
  ["dashboard", "home", "Dashboard"],
  ["register", "add", "Register Member"],
  ["members", "group", "Members"],
  ["attendance", "check", "Mark Attendance"],
  ["absent", "bell", "Absent Alerts"],
  ["departments", "group", "Departments"],
  ["leaders", "star", "Leaders"],
  ["settings", "gear", "Settings"],
]
  .map((x, i) => link(x[0] + ".html", x[1], x[2], i ? "" : "on"))
  .join("");
$("#tabs").innerHTML =
  link("dashboard.html", "home", "Dashboard") +
  link("register.html", "add", "Register Member") +
  link("attendance.html", "check", "Mark Attendance") +
  link("#more", "more", "More");
const sheet = $("#sheet"),
  open = (h) => {
    sheet.innerHTML = h;
    sheet.hidden = false;
  };
$("#bell").onclick = (e) => {
  e.stopPropagation();
  markSeen();
  open(
    "<b>🔔 Notifications</b>" +
      ($("#alerts").innerHTML || "<span>No new alerts</span>"),
  );
};
let opener = null;
document.addEventListener("click", (e) => {
  const tapped = e.target.closest('.who, #bell, a[href="#more"]');
  if (tapped && tapped === opener && !sheet.hidden) {
    e.preventDefault();
    e.stopImmediatePropagation();
    sheet.hidden = true;
    return;
  }
  if (tapped) opener = tapped;
}, true);
document.addEventListener("click", (e) => {
  const a = e.target.closest("a,.who");
  if (!a) {
    
    return;
  }
  if (a.matches(".who")) {
    sheet.hidden = true;
    showProfile(a);
  } else if (a.getAttribute("href") === "#more") {
    e.preventDefault();
    open(
      link("members.html", "group", "Members") +
        link("absent.html", "bell", "Absent Alerts") +
        link("departments.html", "group", "Departments") +
        link("leaders.html", "star", "Leaders") +
        link("settings.html", "gear", "Settings"),
    );
  }
});

// bell and More boxes close with their own button
new MutationObserver(() => {
  const box = document.querySelector("#sheet");
  if (box.querySelector(".shut")) return;
  box.insertAdjacentHTML("beforeend", '<button type="button" class="pill shut">Close</button>');
  box.querySelector(".shut").onclick = () => { box.hidden = true; };
}).observe(document.querySelector("#sheet"), { childList: true });
