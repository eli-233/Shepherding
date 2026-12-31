// Register Member page
const $ = (s) => document.querySelector(s);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const esc = (t) => String(t || "").replace(/[&<>"]/g, (c) => "&#" + c.charCodeAt(0) + ";");

// Side menu, bottom menu, person and footer
const ICONS = {
  home: "M3 11l9-8 9 8M5 10v10h14V10",
  add: "M9 4a4 4 0 100 8 4 4 0 000-8M2 21c0-8 14-8 14 0M19 8v6M16 11h6",
  group: "M9 5a3 3 0 100 6 3 3 0 000-6M3 20c0-7 12-7 12 0M16 6a3 3 0 010 5M17 15q4 0 4 5",
  check: "M6 4h12v17H6zM9 2h6v4H9zM9 13l2 2 4-4",
  bell: "M6 17V10a6 6 0 0112 0v7l2 2H4zM10 22h4",
  star: "M12 3l3 6 6 1-4 4 1 7-6-3-6 3 1-7-4-4 6-1z",
  gear: "M12 8a4 4 0 100 8 4 4 0 000-8M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3",
  more: "M5 12h.1M12 12h.1M19 12h.1",
};
const link = (href, icon, label, on) =>
  `<a href="${href}" class="${on ? "on" : ""}"><svg class="i" viewBox="0 0 24 24"><path d="${ICONS[icon]}"/></svg><span>${label}</span></a>`;
const MENU = [["dashboard", "home", "Dashboard"], ["register", "add", "Register Member"], ["members", "group", "Members"], ["attendance", "check", "Mark Attendance"], ["absent", "bell", "Absent Alerts"], ["departments", "group", "Departments"], ["leaders", "star", "Leaders"], ["settings", "gear", "Settings"]];
const item = ([page, icon, label]) => link(page + ".html", icon, label, page === "register");
$("#side").innerHTML = MENU.map(item).join("");
$("#tabs").innerHTML = [MENU[0], MENU[1], MENU[3]].map(item).join("") + link("#more", "more", "More");

const user = read("shepherding_user", { title: "", name: "Friend" });
document.querySelector(".full").textContent = user.title + " " + user.name.split(" ")[0];
const church = localStorage.getItem("shepherding_church") || "Your Church";
const branch = localStorage.getItem("shepherding_branch") || "Main Branch";
$("#foot").textContent = `${church} — ${branch} — Shepherding System v1.0`;
$("#live").textContent = navigator.onLine ? "● Live" : "○ Offline";

const sheet = $("#sheet");
document.addEventListener("click", (e) => {
  const a = e.target.closest("a, .who");
  if (a && a.matches(".who")) showProfile(a);
  else if (a && a.getAttribute("href") === "#more") {
    e.preventDefault();
    sheet.hidden = !sheet.hidden;
    sheet.innerHTML = MENU.filter((m, i) => ![0, 1, 3].includes(i)).map(item).join("");
  } else if (!sheet.contains(e.target)) sheet.hidden = true;
});

// Lists
const DEFAULT_DEPARTMENTS = Object.keys(DEPARTMENTS);
function drawDepartments(selected) {
  const saved = read("shepherding_departments", []).map((d) => d.name);
  const names = ["Not Yet in a Department", ...new Set([...DEFAULT_DEPARTMENTS, ...saved])];
  const emoji = DEPARTMENTS;
  $("#department").innerHTML = names.map((n) => `<option value="${esc(n)}">${emoji[n] || "🏷️"} ${esc(n)}</option>`).join("");
  if (selected) $("#department").value = selected;
  $("#chips").innerHTML = names.map((n) => `<span role="button" tabindex="0" data-name="${esc(n)}">${esc(n)}</span>`).join("");
  markChip();
}
function markChip() {
  document.querySelectorAll("#chips span").forEach((c) => c.classList.toggle("on", c.dataset.name === $("#department").value));
}
$("#department").onchange = markChip;
$("#chips").onclick = $("#chips").onkeydown = (e) => {
  const name = e.target.dataset.name;
  if (!name || (e.key && e.key !== "Enter")) return;
  $("#department").value = name;
  markChip();
};
drawDepartments();
const leaders = read("shepherding_leaders", []).map((l) => l.title + " " + l.name);
$("#shepherd").innerHTML = '<option value="">No shepherd yet</option>' + leaders.map((n) => `<option>${esc(n)}</option>`).join("");
const members = () => read("shepherding_members", []);
suggest($("#invited"), () => [...leaders, ...members().map((m) => m.first_name + " " + m.last_name)]);

$("#addDept").onclick = () => {
  const name = (prompt("New department name:") || "").trim();
  if (!name) return;
  const saved = read("shepherding_departments", []);
  if (!saved.some((d) => d.name.toLowerCase() === name.toLowerCase())) saved.push({ name, days: [] });
  localStorage.setItem("shepherding_departments", JSON.stringify(saved));
  drawDepartments(name);
};

// Phone numbers
const CODES = ["🇬🇭 +233", "🇳🇬 +234", "🇨🇮 +225", "🇹🇬 +228", "🇧🇫 +226", "🇧🇯 +229", "🇳🇪 +227", "🇲🇱 +223", "🇸🇳 +221", "🇬🇲 +220", "🇬🇳 +224", "🇸🇱 +232", "🇱🇷 +231", "🇨🇻 +238", "🇨🇲 +237", "🇬🇦 +241", "🇨🇬 +242", "🇨🇩 +243", "🇦🇴 +244", "🇹🇩 +235", "🇰🇪 +254", "🇺🇬 +256", "🇹🇿 +255", "🇷🇼 +250", "🇧🇮 +257", "🇪🇹 +251", "🇸🇸 +211", "🇸🇩 +249", "🇸🇴 +252", "🇿🇦 +27", "🇳🇦 +264", "🇧🇼 +267", "🇿🇼 +263", "🇿🇲 +260", "🇲🇼 +265", "🇲🇿 +258", "🇱🇸 +266", "🇸🇿 +268", "🇲🇬 +261", "🇲🇺 +230", "🇪🇬 +20", "🇱🇾 +218", "🇹🇳 +216", "🇩🇿 +213", "🇲🇦 +212", "🇺🇸 +1", "🇨🇦 +1", "🇯🇲 +1876", "🇹🇹 +1868", "🇲🇽 +52", "🇧🇷 +55", "🇦🇷 +54", "🇨🇴 +57", "🇨🇱 +56", "🇵🇪 +51", "🇬🇧 +44", "🇮🇪 +353", "🇫🇷 +33", "🇩🇪 +49", "🇮🇹 +39", "🇪🇸 +34", "🇵🇹 +351", "🇳🇱 +31", "🇧🇪 +32", "🇨🇭 +41", "🇦🇹 +43", "🇸🇪 +46", "🇳🇴 +47", "🇩🇰 +45", "🇫🇮 +358", "🇵🇱 +48", "🇨🇿 +420", "🇬🇷 +30", "🇷🇴 +40", "🇭🇺 +36", "🇺🇦 +380", "🇷🇺 +7", "🇹🇷 +90", "🇮🇱 +972", "🇯🇴 +962", "🇱🇧 +961", "🇸🇦 +966", "🇦🇪 +971", "🇶🇦 +974", "🇰🇼 +965", "🇴🇲 +968", "🇧🇭 +973", "🇮🇳 +91", "🇵🇰 +92", "🇧🇩 +880", "🇱🇰 +94", "🇳🇵 +977", "🇨🇳 +86", "🇭🇰 +852", "🇯🇵 +81", "🇰🇷 +82", "🇵🇭 +63", "🇻🇳 +84", "🇹🇭 +66", "🇲🇾 +60", "🇸🇬 +65", "🇮🇩 +62", "🇦🇺 +61", "🇳🇿 +64", "🇫🇯 +679", "🇵🇬 +675"];
function addPhone() {
  const first = !$("#phones").children.length;
  $("#phones").insertAdjacentHTML("beforeend",
    `<label>${first ? "Mobile Number for SMS *" : "Another number"}<span class="num"><select aria-label="Country code">${CODES.map((c) => `<option>${c}</option>`).join("")}</select><input type="tel" placeholder="24 123 4567"></span></label>`);
}
addPhone();
$("#addPhone").onclick = addPhone;
const numbers = () => [...$("#phones").children].map((row) => {
  const digits = row.querySelector("input").value.replace(/\D/g, "").replace(/^0/, "");
  return digits && row.querySelector("select").value.split(" ")[1] + digits;
}).filter(Boolean);

// Photo, shrunk so it fits on the device
let photo = "";
$("#photo").onchange = async (e) => {
  if (!e.target.files[0]) return;
  const img = await createImageBitmap(e.target.files[0]);
  const side = Math.min(img.width, img.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 320;
  canvas.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 320, 320);
  photo = canvas.toDataURL("image/jpeg", 0.8);
  $("#preview").style.backgroundImage = `url(${photo})`;
  $("#preview").textContent = "";
};

$("#save").onclick = () => {
  const value = (id) => $("#" + id).value.trim();
  const phones = numbers();
  if (!value("first") || !value("last") || !phones.length) {
    $("#msg").textContent = "⚠️ Please enter the first name, last name and mobile number.";
    return;
  }
  const all = members();
  all.push({
    id: Date.now(), known_name: value("known"), first_name: value("first"), last_name: value("last"),
    other_names: value("other"), phone: phones[0], phones, photo, face_consent: $("#consent").checked,
    invited_by: value("invited"), department: value("department"), shepherd: value("shepherd"), dob: value("dob"),
    status: $('[name="type"]:checked').value,
  });
  try { localStorage.setItem("shepherding_members", JSON.stringify(all)); }
  catch (e) { $("#msg").textContent = "⚠️ This device is full. Try saving without a photo."; return; }
  const saved = fullName(all[all.length - 1]);
  document.querySelectorAll(".grid input").forEach((i) => (i.value = ""));
  $("#phones").innerHTML = ""; addPhone();
  drawDepartments();
  $("#consent").checked = false; photo = "";
  $("#preview").style.backgroundImage = ""; $("#preview").textContent = "👤";
  const note = $("#msg");
  note.textContent = `✅ ${saved} has been registered.`;
  note.style.cssText = "opacity:1;transition:none";
  footTotal();
  clearTimeout(note.timer);
  note.timer = setTimeout(() => {
    note.style.cssText = "opacity:0;transition:opacity 1s";
    note.timer = setTimeout(() => { note.textContent = ""; note.style.cssText = ""; }, 1000);
  }, 9000);
};
