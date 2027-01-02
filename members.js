// Members page
const get = (k) => read(k, []);
const face = (m) => (m.photo ? `<img class="face" alt="" src="${esc(m.photo)}">` : `<span class="face">${esc(m.first_name[0])}</span>`);
const keyOf = (m) => (m.known_name || m.first_name) + " " + m.last_name;
const contacts = (m) => {
  const n = String(m.phone || "").replace(/[^\d+]/g, "");
  return n ? `<a class="pill" href="tel:${n}">📞 Call</a><a class="pill" href="sms:${n}">💬 SMS</a><a class="pill" href="https://wa.me/${n.replace("+", "")}" target="_blank" rel="noopener">🟢 WhatsApp</a>` : "";
};

function filters() {
  const fill = (id, all, values) => {
    const current = $(id).value;
    $(id).innerHTML = `<option value="">${all}</option>` + [...new Set(values.filter(Boolean))].sort().map((v) => `<option>${esc(v)}</option>`).join("");
    $(id).value = current;
  };
  fill("#dept", "All departments", get("shepherding_members").map((m) => m.department));
  fill("#lead", "All shepherds", get("shepherding_members").map((m) => m.shepherd));
}

function draw() {
  filters();
  const all = get("shepherding_members");
  const text = $("#search").value.trim().toLowerCase();
  const shown = all.filter((m) =>
    (!$("#dept").value || m.department === $("#dept").value) &&
    (!$("#lead").value || m.shepherd === $("#lead").value) &&
    (!$("#type").value || m.status === $("#type").value) &&
    (fullName(m) + " " + m.phone).toLowerCase().includes(text))
    .sort((a, b) => fullName(a).localeCompare(fullName(b)));
  $("#total").textContent = `Showing ${shown.length} of ${all.length} members, A to Z`;
  let letter = "";
  $("#rows").innerHTML = shown.map((m) => {
    const first = m.first_name[0].toUpperCase();
    const heading = first !== letter ? `<h3 class="letter">${esc((letter = first))}</h3>` : "";
    return `${heading}<div class="row"><div class="who-row" role="button" tabindex="0" data-open="${m.id}">${face(m)}<div class="name"><b>${esc(fullName(m))}</b><small>${esc(m.status || "Member")} • Shepherd: ${esc(m.shepherd || "Not assigned")}</small></div></div><div class="acts">${contacts(m)}</div></div>`;
  }).join("") || `<p>${all.length ? "No one matches." : 'No members yet. <a href="register.html">Register a member</a>'}</p>`;
}

const detail = $("#detail");
const card = detail.firstElementChild;
const close = () => (detail.hidden = true);
const FIELDS = [["known_name", "Known name"], ["first_name", "First name *"], ["last_name", "Last name *"], ["other_names", "Other names"], ["phone", "Telephone", "tel"], ["dob", "Date of birth", "date"], ["invited_by", "Invited by"]];

function view(m) {
  detail.hidden = false;
  const info = [["Telephone", m.phones?.join(", ") || m.phone], ["Department", m.department], ["Shepherd", m.shepherd], ["Type", m.status], ["Date of birth", m.dob], ["Invited by", m.invited_by], ["Face consent", m.face_consent ? "Yes" : "No"], ["Registered", new Date(m.id).toLocaleDateString("en-GB")]];
  card.innerHTML = `${face(m)}<h2>${esc(fullName(m))}</h2><dl>${info.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v || "Not added")}</dd>`).join("")}</dl>
    <div class="acts">${contacts(m)}</div><button type="button" class="pill blue" id="edit">✏️ Edit</button><button type="button" class="pill" id="remove">🗑️ Remove member</button><button type="button" class="pill" id="shut">Close</button>`;
  $("#shut").onclick = close;
  $("#edit").onclick = () => edit(m);
  $("#remove").onclick = () => {
    if (!confirm(`Remove ${fullName(m)}? This cannot be undone.`)) return;
    localStorage.setItem("shepherding_members", JSON.stringify(get("shepherding_members").filter((x) => x.id !== m.id)));
    close();
    draw();
    footTotal();
  };
}

function edit(m) {
  card.innerHTML = FIELDS.map(([k, label, type]) => `<label>${label}<input id="e-${k}" type="${type || "text"}" value="${esc(m[k])}"></label>`).join("") +
    `<label>Department<select id="e-department"></select></label><label>Shepherd<select id="e-shepherd"></select></label>
    <label>Type<select id="e-status"><option>Member</option><option>Student</option><option>Visitor</option></select></label>
    <label>Photo<input id="e-photo" type="file" accept="image/*"></label><p id="warn" role="alert"></p>
    <button type="button" class="pill blue" id="keep">✓ Save</button><button type="button" class="pill" id="back">Cancel</button>`;
  fillDepartments($("#e-department"), m.department);
  const leaders = [...new Set(["", ...get("shepherding_leaders").map((l) => l.title + " " + l.name), m.shepherd || ""])];
  $("#e-shepherd").innerHTML = leaders.map((n) => `<option value="${esc(n)}">${esc(n || "No shepherd yet")}</option>`).join("");
  $("#e-shepherd").value = m.shepherd || "";
  $("#e-status").value = m.status || "Member";
  let photo = m.photo;
  $("#e-photo").onchange = async (e) => {
    if (!e.target.files[0]) return;
    const img = await createImageBitmap(e.target.files[0]);
    const side = Math.min(img.width, img.height);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 320;
    canvas.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 320, 320);
    photo = canvas.toDataURL("image/jpeg", 0.8);
  };
  $("#back").onclick = () => view(m);
  $("#keep").onclick = () => {
    const changed = { ...m, photo, department: $("#e-department").value, shepherd: $("#e-shepherd").value, status: $("#e-status").value };
    FIELDS.forEach(([k]) => (changed[k] = $("#e-" + k).value.trim()));
    if (!changed.first_name || !changed.last_name) return ($("#warn").textContent = "⚠️ First and last name are required.");
    if (changed.phone !== m.phone) changed.phones = [changed.phone, ...(m.phones || []).slice(1)].filter(Boolean);
    try {
      localStorage.setItem("shepherding_members", JSON.stringify(get("shepherding_members").map((x) => (x.id === m.id ? changed : x))));
    } catch (e) {
      return ($("#warn").textContent = "⚠️ This device is full. Try without a new photo.");
    }
    // keep past attendance when a name changes
    if (keyOf(m) !== keyOf(changed)) {
      const records = get("shepherding_attendance");
      records.forEach((r) => (r.present = r.present.map((n) => (n === keyOf(m) ? keyOf(changed) : n))));
      localStorage.setItem("shepherding_attendance", JSON.stringify(records));
    }
    view(changed);
    draw();
  };
}

const open = (id) => {
  const m = get("shepherding_members").find((x) => x.id === +id);
  if (m) view(m);
};
$("#rows").onclick = (e) => { const row = e.target.closest("[data-open]"); if (row) open(row.dataset.open); };
$("#rows").onkeydown = (e) => { if (e.key === "Enter" && e.target.dataset.open) open(e.target.dataset.open); };
["#search", "#dept", "#lead", "#type"].forEach((id) => ($(id).oninput = draw));
draw();
open(new URLSearchParams(location.search).get("id"));
