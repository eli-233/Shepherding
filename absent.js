// Absent Alerts page
const get = (k) => read(k, []);
const members = get("shepherding_members");
const need = +read("shepherding_settings", {}).absent || 1;
const services = {};
get("shepherding_attendance").forEach((r) => {
  const k = r.date + "|" + r.service;
  services[k] = services[k] || { date: r.date, service: r.service, present: new Set() };
  r.present.forEach((n) => services[k].present.add(n));
});
const list = Object.values(services).sort((a, b) => a.date.localeCompare(b.date));
const last = list[list.length - 1];
const day = (d) => new Date(d + "T12:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const today = () => new Date().toLocaleDateString("en-CA");

const absent = members.map((m) => {
  const key = (m.known_name || m.first_name) + " " + m.last_name;
  const missed = [];
  for (let i = list.length - 1; i >= 0 && list[i].date >= new Date(m.id).toLocaleDateString("en-CA") && !list[i].present.has(key); i--) missed.push(list[i]);
  return { ...m, missed };
}).filter((m) => m.missed.length >= need);
const followed = (m) => get("shepherding_followups").find((f) => f.id === m.id && f.service === last.service && f.last === last.date);
const face = (m) => (m.photo ? `<img class="face" alt="" src="${esc(m.photo)}">` : `<span class="face">${esc(m.first_name[0])}</span>`);
const options = (id, all, values) => ($(id).innerHTML = `<option value="">${all}</option>` + [...new Set(values.filter(Boolean))].map((v) => `<option>${esc(v)}</option>`).join(""));
options("#dept", "All departments", absent.map((m) => m.department));
options("#lead", "All shepherds", absent.map((m) => m.shepherd));

function draw() {
  const todo = absent.filter((m) => !followed(m));
  const weekAgo = new Date(Date.now() - 7 * 864e5).toLocaleDateString("en-CA");
  $("#remind").innerHTML = todo.length ? `🔔 <b>Reminder:</b> ${todo.length} member(s) have not been followed up yet.` : "✅ No one is waiting for follow-up.";
  $("#stats").innerHTML = [["🙍", todo.length, "Need Follow-Up"], ["✅", get("shepherding_followups").filter((f) => f.date > weekAgo).length, "Followed Up This Week"], ["📅", todo.filter((m) => m.missed.length >= 2).length, "Missed 2+ Services"], ["👥", new Set(todo.map((m) => m.department)).size, "Departments Affected"]].map(([i, n, l]) => `<div class="box"><b>${i} ${n}</b>${l}</div>`).join("");
  const text = $("#search").value.trim().toLowerCase();
  const shown = absent.filter((m) =>
    (!$("#status").value || ($("#status").value === "done") === !!followed(m)) &&
    (!$("#dept").value || m.department === $("#dept").value) &&
    (!$("#lead").value || m.shepherd === $("#lead").value) &&
    (fullName(m) + " " + m.phone).toLowerCase().includes(text));
  $("#rows").innerHTML = shown.map((m) => `<div class="row">${face(m)}
    <div class="name"><b>${esc(fullName(m))}</b><small>${esc(m.phone)} • Shepherd: ${esc(m.shepherd || "Not assigned")}</small>
    <small class="missed">Missed ${m.missed.length}: ${m.missed.slice(0, 3).map((s) => day(s.date)).join(", ")}</small></div>
    <span class="status ${followed(m) ? "ok" : ""}">${followed(m) ? "✓ Followed up" : "🕒 Not yet"}</span>
    <div class="acts"><select data-share="${m.id}" aria-label="Share"><option value="">🔗 Share</option><option value="wa">WhatsApp</option><option value="sms">SMS</option><option value="mail">Email</option><option value="more">More apps</option></select>
    <button type="button" class="pill blue" data-follow="${m.id}">✓ Follow up</button></div></div>`).join("")
    || `<p>${last ? "No one to show." : "Save an attendance first, then absent members appear here."}</p>`;
}

$("#rows").addEventListener("change", (e) => {
  const m = absent.find((x) => x.id === +e.target.dataset.share);
  const how = e.target.value;
  e.target.value = "";
  if (!m || !how) return;
  const text = `Please follow up on ${fullName(m)}. Missed ${m.missed.length} service(s). Phone: ${m.phone}`;
  const url = { wa: "https://wa.me/?text=", sms: "sms:?body=", mail: "mailto:?subject=Follow-up&body=" }[how];
  if (url) window.open(url + encodeURIComponent(text), how === "wa" ? "_blank" : "_self");
  else if (navigator.share) navigator.share({ text }).catch(() => {});
  else alert("This device cannot open other apps from here.");
});

$("#rows").addEventListener("click", (e) => {
  const button = e.target.closest("[data-follow]");
  if (!button) return;
  const m = absent.find((x) => x.id === +button.dataset.follow);
  const panel = $("#panel");
  panel.hidden = false;
  panel.innerHTML = `<h3>✅ Mark as Followed Up</h3>${face(m)}<p><b>${esc(fullName(m))}</b></p>
    <label>Method *<select id="method"><option value="">Choose</option><option>Call</option><option>Visit</option><option>WhatsApp</option><option>SMS</option><option>Other</option></select></label>
    <label>Report / Reason *<textarea id="report" maxlength="300" rows="4"></textarea></label>
    <label>Next check-in *<input id="next" type="date" min="${today()}"></label>
    <p id="warn" role="alert" style="color:#c4332b"></p>
    <button type="button" class="pill blue" id="done">✓ Save follow-up</button><button type="button" class="pill" id="cancel">Cancel</button>`;
  $("#cancel").onclick = () => (panel.hidden = true);
  $("#done").onclick = () => {
    const missing = [["method", "the method"], ["report", "a report"], ["next", "the next check-in date"]].filter(([id]) => !$("#" + id).value.trim());
    if (missing.length) {
      $("#warn").textContent = "⚠️ Please add " + missing.map((x) => x[1]).join(", ") + ".";
      $("#" + missing[0][0]).focus();
      return;
    }
    if ($("#next").value < today()) {
      $("#warn").textContent = "⚠️ The next check-in date cannot be in the past.";
      return;
    }
    const all = get("shepherding_followups");
    all.push({ id: m.id, service: last.service, last: last.date, date: today(), method: $("#method").value, report: $("#report").value.trim(), next: $("#next").value });
    localStorage.setItem("shepherding_followups", JSON.stringify(all));
    panel.hidden = true;
    draw();
  };
  panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
});
["#search", "#status", "#dept", "#lead"].forEach((id) => ($(id).oninput = draw));
draw();
