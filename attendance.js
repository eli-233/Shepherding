// Mark Attendance page
const members = read("shepherding_members", []);
const nameKey = (m) => (m.known_name || m.first_name) + " " + m.last_name;
const settings = read("shepherding_settings", {});
const serviceNames = (settings.serviceDays || []).map((d) => d.name).filter(Boolean);
$("#service").innerHTML = (serviceNames.length ? serviceNames : ["Sunday Service", "Midweek Service"]).map((n) => `<option>${esc(n)}</option>`).join("");
$("#date").value = new Date().toLocaleDateString("en-CA");

let present = {}; // member id -> time marked
let department = "All";
let changed = false;
const sameService = (r) => r.date === $("#date").value && r.service === $("#service").value && (r.session || "First Service") === $("#session").value;

function load() {
  const record = read("shepherding_attendance", []).find(sameService);
  present = {};
  members.forEach((m) => {
    const here = record && (record.ids ? record.ids.includes(m.id) : record.present.includes(nameKey(m)));
    if (here) present[m.id] = (record.times || {})[m.id] || "";
  });
  changed = false;
  $("#tag").textContent = "📅 " + $("#service").value;
  draw();
}

const matches = (m, text) => [m.known_name, m.first_name, m.last_name, m.first_name + " " + m.last_name].some((n) => (n || "").toLowerCase().startsWith(text));
const shown = () => members.filter((m) => (department === "All" || m.department === department) && matches(m, $("#search").value.trim().toLowerCase()));
const face = (m) => (m.photo ? `<img class="face" alt="" src="${esc(m.photo)}">` : `<span class="face">${esc(m.first_name[0])}</span>`);

function draw() {
  const list = shown();
  const departments = ["All", ...new Set(members.map((m) => m.department).filter(Boolean))];
  $("#chips").innerHTML = departments.map((d) => `<span role="button" tabindex="0" data-dept="${esc(d)}" class="${d === department ? "on" : ""}">${esc(d)}</span>`).join("");
  const count = members.filter((m) => m.id in present).length;
  $("#counts").innerHTML = `<span>✅ <b>${count}</b> Present</span><span>❌ <b>${members.length - count}</b> Absent</span><span>👥 <b>${members.length}</b> Expected</span>`;
  $("#rows").innerHTML = list.map((m) => {
    const here = m.id in present;
    return `<div class="row">${face(m)}<div class="name"><b>${esc(m.first_name + " " + m.last_name)}</b><small>${esc(m.known_name ? "Known as " + m.known_name + " • " : "")}${esc(m.department)}<br>${esc(m.phone)}</small></div>
      <small class="state ${here ? "yes" : "no"}">${here ? "✓ Present " + esc(present[m.id]) : "✕ Absent"}</small>
      <div class="switch" data-id="${m.id}"><span role="button" tabindex="0" data-set="1" class="${here ? "yes" : ""}">Present</span><span role="button" tabindex="0" data-set="0" class="${here ? "" : "no"}">Absent</span></div></div>`;
  }).join("") || `<p>${members.length ? "No one matches." : 'No members yet. <a href="register.html">Register a member</a>'}</p>`;
  $("#showing").textContent = `Showing ${list.length} of ${members.length} members`;
}

function mark(id, here) {
  if (!here) delete present[id];
  else if (!(id in present)) present[id] = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  changed = true;
  $("#msg").textContent = "";
}

// Taps on names, filters and search results respond at once
document.querySelector("main").addEventListener("click", (e) => {
  const t = e.target.closest("[data-set], [data-dept], [data-found], #all");
  if (!t) return;
  if (t.dataset.set) mark(+t.parentElement.dataset.id, t.dataset.set === "1");
  else if (t.dataset.dept) department = t.dataset.dept;
  else if (t.dataset.found) { mark(+t.dataset.found, true); $("#search").value = ""; $("#found").innerHTML = ""; }
  else shown().forEach((m) => mark(m.id, true));
  draw();
});
document.querySelector("main").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.matches('span[role="button"]')) e.target.click();
});

$("#search").oninput = () => {
  const text = $("#search").value.trim();
  $("#found").innerHTML = !text ? "" : shown().slice(0, 4).map((m) => `<span role="button" tabindex="0" data-found="${m.id}">${face(m)} ${esc(m.first_name + " " + m.last_name)} <small>mark present</small></span>`).join("");
  draw();
};
["#service", "#session", "#date"].forEach((id) => ($(id).onchange = load));

$("#save").onclick = () => {
  if (!members.length) return;
  const here = members.filter((m) => m.id in present);
  const records = read("shepherding_attendance", []).filter((r) => !sameService(r));
  records.push({ date: $("#date").value, service: $("#service").value, session: $("#session").value, present: here.map(nameKey), ids: here.map((m) => m.id), times: present });
  try { localStorage.setItem("shepherding_attendance", JSON.stringify(records)); }
  catch (e) { $("#msg").textContent = "⚠️ Could not save: this device is full."; return; }
  changed = false;
  $("#msg").textContent = `✅ Saved: ${here.length} present, ${members.length - here.length} absent.`;
};
window.addEventListener("beforeunload", (e) => { if (changed) e.preventDefault(); });
load();
