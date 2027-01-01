// THE ONE PLACE for titles and departments. Every page reads these two lists.
// Remove a line to take it out. To add one, copy a line and keep the quotes and comma.

window.TITLES = [
  "Dr",
  "Rev. Dr",
  "Prof",
  "Mr",
  "Mrs",
  "Miss",
  "Ms",
  "Prophet",
  "Prophetess",
  "Patriarch",
  "Archbishop",
  "Bishop",
  "Presiding Bishop",
  "General Overseer",
  "Overseer",
  "Reverend",
  "Reverend Minister",
  "Senior Pastor",
  "Head Pastor",
  "Associate Pastor",
  "Assistant Pastor",
  "Resident Pastor",
  "Youth Pastor",
  "Pastor",
  "Lady Pastor",
  "Superintendent",
  "Moderator",
  "Chairman",
  "Very Reverend",
  "Right Reverend",
  "Most Reverend",
  "Osofo",
  "Osofo Maame",
  "Evangelist",
  "Missionary",
  "Teacher",
  "Sir",
  "Madam",
  "Lady",
  "Papa",
  "Maame",
  "Daddy",
  "Mummy",
  "Auntie",
  "Uncle",
  "Brother",
  "Sister",
  "Nana",
  "Togbe",
  "Mama",
  "Alhaji",
  "Hajia",
  "Chief",
  "Honourable",
  "His Excellency",
  "Her Excellency",
  "Engineer",
  "Lawyer",
  "Justice",
  "Captain",
  "Major",
  "Colonel",
  "General",
  "Inspector",
  "Apostle",
  "Chief Apostle",
  "Minister",
  "Father",
  "Chaplain",
  "Presiding Elder",
  "Elder",
  "Lady Elder",
  "Deacon",
  "Deaconess",
  "Catechist",
  "Lay Preacher",
  "Steward",
  "Shepherd",
];

window.DEPARTMENTS = {
  "Children": "👶",
  "Teens": "🧑",
  "Youth": "👥",
  "Campus Ministry": "🎓",
  "Men": "👨",
  "Women": "👩",
  "Choir": "🎵",
  "Instrumentalists": "🎸",
  "Dance": "💃",
  "Drama": "🎭",
  "Media and Publicity(IT)": "📷📢💻",
  "Sound and Technical": "🎚️",
  "Finance": "💰",
  "Accounts and Audit": "🧮",
  "Administration": "🗂️",
  "Ushering": "🤝",
  "Protocol": "🛡️",
  "Security": "👮",
  "Transport and Parking": "🚗",
  "Greeters and Hospitality": "🚪",
  "Visitation": "👋",
  "Evangelism": "📣",
  "Follow-Up": "🕊️",
  "New Converts": "🌱",
  "Bible Study": "📖",
  "Discipleship": "✝️",
  "Prayer": "🙏",
  "Missions": "🌍",
  "Welfare": "❤️",
  "Medical": "🩺",
  "Counselling": "💬",
  "Cell Groups": "🏠",
  "Sanctuary Keeping and Sanitation": "🧹",
  "Decoration": "🌸",
  "Catering": "🍲",
  "Maintenance and Projescts": "🔧🏗️",
  "Interpretation": "🌐",
  "Leadership": "👑",
};

// Fills a department drop-down. "Add department" is always the last option.
window.fillDepartments = (select, current, first = "Not Yet in a Department") => {
  let saved = [];
  try { saved = (JSON.parse(localStorage.getItem("shepherding_departments")) || []).map((d) => d.name); } catch (e) {}
  const seen = new Set();
  const names = [...Object.keys(DEPARTMENTS), ...saved, current].filter((n) => {
    const key = String(n || "").trim().toLowerCase();
    return key && n !== first && !seen.has(key) && seen.add(key);
  });
  select.replaceChildren(new Option(first, first), ...names.map((n) => new Option((DEPARTMENTS[n] || "🏷️") + " " + n, n)), new Option("➕ Add department", "__add"));
  select.value = current || first;
  select.dataset.first = first;
  select.dataset.last = select.value;
};

document.addEventListener("change", (e) => {
  const select = e.target;
  if (!select.dataset || select.dataset.first === undefined) return;
  if (select.value !== "__add") { select.dataset.last = select.value; return; }
  const name = (prompt("New department name:") || "").trim();
  if (!name) { select.value = select.dataset.last; return; }
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem("shepherding_departments")) || []; } catch (err) {}
  const match = [...Object.keys(DEPARTMENTS), ...saved.map((d) => d.name)].find((n) => n.toLowerCase() === name.toLowerCase());
  if (!match) { saved.push({ name, days: [] }); localStorage.setItem("shepherding_departments", JSON.stringify(saved)); }
  fillDepartments(select, match || name, select.dataset.first);
  select.dispatchEvent(new Event("change", { bubbles: true }));
});
