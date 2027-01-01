// Shared helpers and the loading screen. Loaded at the top of every page.
(() => {
window.TITLES = "Mr,Mrs,Miss,Ms,Mx,Sir,Madam,Lady,Dame,Papa,Maame,Daddy,Mummy,Auntie,Uncle,Brother,Sister,Nana,Togbe,Mama,Alhaji,Hajia,Chief,Honourable,His Excellency,Her Excellency,Dr,Rev. Dr,Prof,Engineer,Lawyer,Justice,Captain,Major,Colonel,General,Inspector,Apostle,Chief Apostle,Prophet,Prophetess,Patriarch,Archbishop,Bishop,Presiding Bishop,General Overseer,Overseer,Superintendent,Moderator,Chairman,Very Reverend,Right Reverend,Most Reverend,Reverend,Reverend Minister,Senior Pastor,Head Pastor,Associate Pastor,Assistant Pastor,Resident Pastor,Youth Pastor,Pastor,Lady Pastor,Osofo,Osofo Maame,Evangelist,Missionary,Teacher,Minister,Father,Monsignor,Canon,Venerable,Vicar,Curate,Chaplain,Presiding Elder,Elder,Lady Elder,Deacon,Deaconess,Catechist,Lay Preacher,Steward,Shepherd".split(",");
window.DEPARTMENTS = {"Children": "👶", "Teens": "🧑", "Youth": "👥", "Campus Ministry": "🎓", "Men": "👨", "Women": "👩", "Couples": "💑", "Singles": "💍", "Seniors": "👴", "Widows": "💐", "Choir": "🎵", "Praise and Worship": "🎤", "Instrumentalists": "🎸", "Dance": "💃", "Drama": "🎭", "Media": "📷", "Sound and Technical": "🎚️", "IT": "💻", "Secretariat": "📝", "Finance": "💰", "Accounts and Audit": "🧮", "Administration": "🗂️", "Ushering": "🤝", "Protocol": "🛡️", "Security": "👮", "Transport and Parking": "🚗", "Greeters and Hospitality": "🚪", "Visitation": "👋", "New Converts": "🌱", "Bible Study": "📖", "Discipleship": "✝️", "Prayer": "🙏", "Evangelism": "📣", "Missions": "🌍", "Welfare": "❤️", "Medical": "🩺", "Counselling": "💬", "Follow-Up": "🕊️", "Cell Groups": "🏠", "Sanctuary Keeping": "🧹", "Decoration": "🌸", "Catering": "🍲", "Maintenance": "🔧", "Projects": "🏗️", "Sports": "⚽", "Interpretation": "🌐", "Education": "📚", "Publicity": "📢", "Leadership": "👑"};
window.fullName = (m) => [m.first_name, m.last_name, m.other_names].filter(Boolean).join(" ") + (m.known_name ? ` (${m.known_name})` : "") + (m.department && !/^Not Yet/.test(m.department) ? " - " + m.department : "");
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } };
window.footTotal = () => {
  const foot = document.querySelector("#foot");
  if (!foot) return;
  const names = new Set(read("shepherding_members").map((m) => (m.first_name + " " + m.last_name).toLowerCase()));
  const extra = read("shepherding_leaders").filter((l) => !names.has(String(l.name).toLowerCase())).length;
  foot.textContent = foot.textContent.split("; Total")[0] + "; Total members: " + (read("shepherding_members").length + extra);
};
// suggestions under a box as you type
window.suggest = (input, items) => {
  const box = document.createElement("div");
  box.style.cssText = "background:#fff;border-radius:10px;box-shadow:0 6px 18px #0002;text-align:left;font-weight:normal";
  input.after(box);
  input.setAttribute("autocomplete", "off");
  input.addEventListener("input", () => {
    const t = input.value.trim().toLowerCase();
    box.replaceChildren(...(t ? items().filter((n) => n.toLowerCase().includes(t)).slice(0, 5) : []).map((n) => {
      const row = document.createElement("div");
      row.textContent = n;
      row.style.cssText = "padding:8px 10px;cursor:pointer";
      row.onclick = (e) => { e.preventDefault(); input.value = n; box.replaceChildren(); };
      return row;
    }));
  });
};

const sheep = (x) => `<g transform="translate(${x} 0)"><g class="step">
    <path class="leg a" d="M20 62v22M44 62v22"/><path class="leg b" d="M28 62v22M52 62v22"/>
    <path class="wool" d="M14 62q-12-3-7-16-4-14 12-17 7-12 19-5 14-8 22 5 13 3 8 17 6 13-9 16-8 9-21 3-13 8-24-3z"/>
    <path fill="#062f96" d="M58 34q14-8 20 6 4 11-6 14-12 1-14-20z"/></g></g>`;
  const shepherd = `<g class="step">
    <path class="leg a" d="M24 68l-3 18"/><path class="leg b" d="M36 68l5 18"/>
    <path fill="#062f96" d="M20 30q10-8 20 0l8 44H10z"/><circle cx="30" cy="18" r="10" fill="#062f96"/>
    <path d="M58 86V16q0-11 9-9t4 12" fill="none" stroke="#b8901f" stroke-width="4" stroke-linecap="round"/>
    <path d="M36 42l22 6" stroke="#062f96" stroke-width="7" stroke-linecap="round"/></g>`;

  const style = document.createElement("style");
  style.textContent = `
    #loading { display: none !important; }
    #walk { position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center; overflow: hidden; background: rgba(255,255,255,.78); }
    #walk svg { width: min(360px, 88vw); overflow: visible; flex: none; animation: leave 1.6s ease-in-out infinite alternate; }
    #walk .leg { stroke: #062f96; stroke-width: 5; stroke-linecap: round; transform-box: fill-box; transform-origin: top; animation: swing .45s ease-in-out infinite alternate; }
    #walk .b { animation-direction: alternate-reverse; }
    #walk .wool { fill: #fff; stroke: #062f96; stroke-width: 3; }
    #walk .step { animation: bob .225s ease-in-out infinite alternate; }
    @keyframes swing { from { transform: rotate(18deg); } to { transform: rotate(-18deg); } }
    @keyframes bob { to { transform: translateY(-3px); } }
    @keyframes leave { to { transform: translateX(30px); } }`;
  document.head.append(style);
// a tap outside the More or bell box closes it, without pressing what is behind
addEventListener("click", (e) => {
  const sheet = document.querySelector("#sheet");
  if (!sheet || sheet.hidden || !e.isTrusted || sheet.contains(e.target) || e.target.closest('#bell, .who, a[href="#more"]')) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  sheet.hidden = true;
}, true);
let overlay, timer;
const hide = () => { clearTimeout(timer); overlay?.remove(); overlay = null; };
const show = () => {
  if (overlay) return;
  overlay = document.createElement("div");
  overlay.id = "walk";
  overlay.setAttribute("aria-label", "Loading");
  overlay.innerHTML = `<svg viewBox="0 0 360 92">${shepherd}${sheep(92)}${sheep(182)}${sheep(272)}</svg>`;
  document.documentElement.append(overlay);
};
// a page opened from another page keeps the flock walking until it has fully loaded
if (sessionStorage.getItem("walking")) show();
addEventListener("load", () => { sessionStorage.removeItem("walking"); hide(); });
addEventListener("pageshow", (e) => e.persisted && hide());
addEventListener("DOMContentLoaded", footTotal);
addEventListener("beforeunload", (e) => {
  if (e.defaultPrevented) return hide();
  clearTimeout(timer);
  sessionStorage.setItem("walking", "1");
  show();
});
let replaying = false;
document.addEventListener("click", (event) => {
  const target = event.target.closest("button, a[href]");
  if (replaying || !target || target.closest(".pw")) return;
  event.preventDefault();
  event.stopPropagation();
  if (overlay) return;
  show();
  requestAnimationFrame(() => setTimeout(() => {
    replaying = true;
    target.click();
    replaying = false;
    timer = setTimeout(hide, 400);
  }, 30));
}, true);
})();
