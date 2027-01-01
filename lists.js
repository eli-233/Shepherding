// THE ONE PLACE for titles and departments. Every page reads these two lists.
// Remove a line to take it out. To add one, copy a line and keep the quotes and comma.

window.TITLES = [
  "Mr",
  "Mrs",
  "Miss",
  "Ms",
  "Mx",
  "Sir",
  "Madam",
  "Lady",
  "Dame",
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
  "Dr",
  "Rev. Dr",
  "Prof",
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
  "Prophet",
  "Prophetess",
  "Patriarch",
  "Archbishop",
  "Bishop",
  "Presiding Bishop",
  "General Overseer",
  "Overseer",
  "Superintendent",
  "Moderator",
  "Chairman",
  "Very Reverend",
  "Right Reverend",
  "Most Reverend",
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
  "Osofo",
  "Osofo Maame",
  "Evangelist",
  "Missionary",
  "Teacher",
  "Minister",
  "Father",
  "Monsignor",
  "Canon",
  "Venerable",
  "Vicar",
  "Curate",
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
  "Couples": "💑",
  "Singles": "💍",
  "Seniors": "👴",
  "Widows": "💐",
  "Choir": "🎵",
  "Praise and Worship": "🎤",
  "Instrumentalists": "🎸",
  "Dance": "💃",
  "Drama": "🎭",
  "Media": "📷",
  "Sound and Technical": "🎚️",
  "IT": "💻",
  "Secretariat": "📝",
  "Finance": "💰",
  "Accounts and Audit": "🧮",
  "Administration": "🗂️",
  "Ushering": "🤝",
  "Protocol": "🛡️",
  "Security": "👮",
  "Transport and Parking": "🚗",
  "Greeters and Hospitality": "🚪",
  "Visitation": "👋",
  "New Converts": "🌱",
  "Bible Study": "📖",
  "Discipleship": "✝️",
  "Prayer": "🙏",
  "Evangelism": "📣",
  "Missions": "🌍",
  "Welfare": "❤️",
  "Medical": "🩺",
  "Counselling": "💬",
  "Follow-Up": "🕊️",
  "Cell Groups": "🏠",
  "Sanctuary Keeping": "🧹",
  "Decoration": "🌸",
  "Catering": "🍲",
  "Maintenance": "🔧",
  "Projects": "🏗️",
  "Sports": "⚽",
  "Interpretation": "🌐",
  "Education": "📚",
  "Publicity": "📢",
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
