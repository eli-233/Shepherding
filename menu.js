// Shared menu for the other pages
(() => {
// Shared menu, person and footer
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
const item = ([page, icon, label]) => link(page + ".html", icon, label, page === document.body.dataset.page);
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
  }
});


// bell and More boxes close with their own button
new MutationObserver(() => {
  const box = document.querySelector("#sheet");
  if (box.querySelector(".shut")) return;
  box.insertAdjacentHTML("beforeend", '<button type="button" class="pill shut">Close</button>');
  box.querySelector(".shut").onclick = () => { box.hidden = true; };
}).observe(document.querySelector("#sheet"), { childList: true });

})();
