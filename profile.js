// Profile card for the signed-in person. Details stay on this device.
(() => {
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
  };
  const esc = (t) => String(t || "").replace(/[&<>"]/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const user = read("shepherding_user", { title: "", name: "Friend" });
  const all = read("shepherding_profiles", {});
  const id = user.name.trim().toLowerCase();
  const me = all[id] || {};
  const LANGUAGES = "English,Twi,Fante,Ga,Ewe,Dagbani,Hausa,Nzema,Dangme,Dagaare,Frafra,Gonja,Kasem,Yoruba,Igbo,French,Spanish,Portuguese,Arabic,Chinese,Swahili".split(",");
  const TOWNS = "Accra,Adenta,Achimota,Ashaiman,Aburi,Bolgatanga,Cape Coast,Dansoman,Dome,East Legon,Ejisu,Elmina,Goaso,Ho,Hohoe,Kasoa,Keta,Koforidua,Kumasi,Lapaz,Madina,Mampong,Nkawkaw,Nsawam,Obuasi,Osu,Sekondi,Spintex,Sunyani,Swedru,Takoradi,Tamale,Tarkwa,Techiman,Tema,Teshie,Wa,Weija,Winneba,Yendi".split(",");
  const fields = [
    ["nickname", "Nickname", "text"], ["phone", "Telephone", "tel"],
    ["email", "Email", "email"], ["department", "Department", "text"], ["languages", "Languages spoken", "text"],
    ["dob", "Date of birth", "date"], ["address", "Residence", "text"],
  ];

  const style = document.createElement("style");
  style.textContent = `
    #profile { position: fixed; inset: 0; z-index: 100; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(3, 20, 80, .35); }
    #profile .card { position: relative; width: min(380px, 100%); max-height: 100%; overflow: auto; padding: 22px; border-radius: 24px; background: rgba(255, 255, 255, .9); box-shadow: 0 18px 50px #0005; text-align: center; animation: grow .45s cubic-bezier(.2, 1.2, .4, 1); }
    @keyframes grow { from { transform: translate(var(--x), var(--y)) scale(.08); opacity: 0; } }
    #profile .photo { width: 110px; height: 110px; margin: 0 auto; border-radius: 50%; border: 3px solid #c9a22e; object-fit: cover; display: flex; align-items: center; justify-content: center; font-size: 44px; color: #062f96; background: #fff; }
    #profile h2 { font: 24px Georgia, serif; color: #062f96; margin: 10px 0 2px; }
    #profile dl { display: grid; grid-template-columns: auto 1fr; gap: 8px 14px; text-align: left; font-size: 14px; }
    #profile dt { color: #5a6894; } #profile dd { margin: 0; overflow-wrap: anywhere; }
    #profile label { display: block; text-align: left; font-size: 13px; margin-top: 8px; }
    #profile input { width: 100%; font-size: 16px; padding: 9px; border: 1px solid #c5cfe8; border-radius: 10px; box-sizing: border-box; }
    #profile button { width: 100%; padding: 12px; margin-top: 10px; border-radius: 30px; border: 1px solid #062f96; background: #fff; color: #062f96; }
    #profile button.main { background: #062f96; color: #fff; }
    `;
  document.head.append(style);

  const picture = () => me.photo
    ? `<img class="photo" alt="" src="${esc(me.photo)}">`
    : `<div class="photo">${esc(user.name[0])}</div>`;
  const paintAvatars = () => document.querySelectorAll(".who").forEach((a) => {
    a.innerHTML = me.photo ? `<img alt="" src="${esc(me.photo)}">` : esc(user.name[0]);
  });

  let box;
  const close = () => { box?.remove(); box = null; };
  const card = () => box.firstElementChild;

  function view() {
    const church = localStorage.getItem("shepherding_church") || "Your Church";
    const branch = localStorage.getItem("shepherding_branch");
    card().innerHTML = `${picture()}
      <h2>${esc(user.title + " " + user.name)}${me.nickname ? ` (${esc(me.nickname)})` : ""}</h2>
      <div>${esc(church)}${branch ? " • " + esc(branch) : ""}</div>
      <dl>${fields.slice(1).map(([k, label]) => `<dt>${label}</dt><dd>${esc(me[k]) || "Not added"}</dd>`).join("")}</dl>
      <button class="edit">✏️ Edit profile</button><button class="main out">Sign out</button><button class="x">Close</button>`;
    card().querySelector(".x").onclick = close;
    card().querySelector(".edit").onclick = edit;
    card().querySelector(".out").onclick = () => { location.href = "index.html"; };
  }

  function edit() {
    card().innerHTML = `${picture()}<label>Photo (take or upload)<input type="file" accept="image/*"></label>
      <label>Title<select id="p-title">${TITLES.map((t) => `<option ${t === user.title ? "selected" : ""}>${t}</option>`).join("")}</select></label><label>Full name<input id="p-name" value="${esc(user.name)}"></label>
      ${fields.map(([k, label, type]) => k === "department" || k === "languages"
        ? `<label>${label}<select id="p-${k}"><option value="">Choose</option>${(k === "department" ? [] : LANGUAGES).map((o) => `<option value="${o}" ${o === me[k] ? "selected" : ""}>${DEPARTMENTS[o] || ""} ${o}</option>`).join("")}</select></label>`
        : `<label>${label}<input id="p-${k}" type="${type}" value="${esc(me[k])}"></label>`).join("")}
      <button class="main save">Save</button><button class="cancel">Cancel</button>`;
    fillDepartments(document.getElementById("p-department"), me.department, "Choose");
    suggest(document.getElementById("p-address"), () => TOWNS);
    let photo = me.photo;
    card().querySelector("[type=file]").onchange = async (e) => {
      if (!e.target.files[0]) return;
      const img = await createImageBitmap(e.target.files[0]);
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 320;
      canvas.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 320, 320);
      photo = canvas.toDataURL("image/jpeg", 0.8);
      card().querySelector(".photo").outerHTML = `<img class="photo" alt="" src="${photo}">`;
    };
    card().querySelector(".cancel").onclick = view;
    card().querySelector(".save").onclick = () => {
      fields.forEach(([k]) => { me[k] = document.getElementById("p-" + k).value.trim().replace(/^Choose$/, ""); });
      me.photo = photo;
      user.title = document.getElementById("p-title").value;
      user.name = document.getElementById("p-name").value.trim() || user.name;
      localStorage.setItem("shepherding_user", JSON.stringify(user));
      all[user.name.toLowerCase()] = me;
      try { localStorage.setItem("shepherding_profiles", JSON.stringify(all)); }
      catch (e) { alert("This device has no room to save the photo."); return; }
      location.reload();
    };
  }

  window.showProfile = (from) => {
    close();
    box = document.createElement("div");
    box.id = "profile";
    box.innerHTML = '<div class="card" role="dialog" aria-label="Profile"></div>';
    const r = from.getBoundingClientRect();
    card().style.setProperty("--x", r.left + r.width / 2 - innerWidth / 2 + "px");
    card().style.setProperty("--y", r.top + r.height / 2 - innerHeight / 2 + "px");
    document.body.append(box);
    view();
  };
  paintAvatars();
})();
