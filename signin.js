"Mr,Mrs,Miss,Ms,Mx,Sir,Madam,Lady,Dame,Papa,Maame,Daddy,Mummy,Auntie,Uncle,Brother,Sister,Nana,Togbe,Mama,Alhaji,Hajia,Chief,Honourable,His Excellency,Her Excellency,Dr,Rev. Dr,Prof,Engineer,Lawyer,Justice,Captain,Major,Colonel,General,Inspector,Apostle,Chief Apostle,Prophet,Prophetess,Patriarch,Archbishop,Bishop,Presiding Bishop,General Overseer,Overseer,Superintendent,Moderator,Chairman,Very Reverend,Right Reverend,Most Reverend,Reverend,Reverend Minister,Senior Pastor,Head Pastor,Associate Pastor,Assistant Pastor,Resident Pastor,Youth Pastor,Pastor,Lady Pastor,Osofo,Osofo Maame,Evangelist,Missionary,Teacher,Minister,Father,Monsignor,Canon,Venerable,Vicar,Curate,Chaplain,Presiding Elder,Elder,Lady Elder,Deacon,Deaconess,Catechist,Lay Preacher,Steward,Shepherd".split(",")
  .forEach((t) => title.add(new Option(t)));
title.add(new Option("Other", "other"));
const K =
  "secure,care,soul,welcome,title,yours,name,church,email,pass,forgot,signin,bio,admin,reg,soon,fp,face".split(
    ",",
  );
const L = {
  en: "Secure Login|Care for His people|Care for every soul. Guidance for every flock.|Welcome back|Title|Type your title|Full name|Church name|Email address|Password|Forgot password?|Sign In|Or continue with|Contact Church Admin|Register your church|This will work once the online accounts are set up.|Fingerprint|Face",
  fr: "Connexion sécurisée|Prendre soin de son peuple|Soin de chaque âme. Un guide pour chaque troupeau.|Bon retour|Titre|Saisissez votre titre|Nom complet|Nom de l’église|Adresse e-mail|Mot de passe|Mot de passe oublié ?|Se connecter|Ou continuer avec|Contacter l’administrateur|Inscrire votre église|Disponible une fois les comptes en ligne créés.|Empreinte|Visage",
  es: "Acceso seguro|Cuidando a su pueblo|Cuidado para cada alma. Guía para cada rebaño.|Bienvenido de nuevo|Título|Escriba su título|Nombre completo|Nombre de la iglesia|Correo electrónico|Contraseña|¿Olvidó su contraseña?|Iniciar sesión|O continuar con|Contactar al administrador|Registre su iglesia|Funcionará cuando existan las cuentas en línea.|Huella|Rostro",
  pt: "Acesso seguro|Cuidando do povo dele|Cuidado para cada alma. Orientação para cada rebanho.|Bem-vindo de volta|Título|Digite seu título|Nome completo|Nome da igreja|E-mail|Senha|Esqueceu a senha?|Entrar|Ou continuar com|Falar com o administrador|Registrar sua igreja|Funcionará quando as contas online forem criadas.|Digital|Rosto",
  ar: "تسجيل دخول آمن|رعاية شعبه|رعاية لكل نفس وإرشاد لكل قطيع|مرحبًا بعودتك|اللقب|اكتب لقبك|الاسم الكامل|اسم الكنيسة|البريد الإلكتروني|كلمة المرور|هل نسيت كلمة المرور؟|تسجيل الدخول|أو تابع باستخدام|اتصل بمسؤول الكنيسة|سجّل كنيستك|سيعمل هذا بعد إعداد الحسابات على الإنترنت.|البصمة|الوجه",
};
let cur = "en";
const w = (k) => L[cur].split("|")[K.indexOf(k)];
function tr(l) {
  cur = l;
  document.documentElement.lang = l;
  document.documentElement.dir = l == "ar" ? "rtl" : "ltr";
  document
    .querySelectorAll("[data-t]")
    .forEach((e) => (e.textContent = w(e.dataset.t)));
  document
    .querySelectorAll("[data-p]")
    .forEach((e) => (e.placeholder = w(e.dataset.p)));
  msg.textContent = "";
}
function soon() {
  msg.textContent = w("soon");
}

// Test version: opens the dashboard. Real password checking comes with the online accounts.
function signIn() {
  const value = (key) =>
    document.querySelector(`[data-p="${key}"]`).value.trim();
  const chosenTitle =
    title.value === "other" ? other.value.trim() : title.value;
  if (!chosenTitle || !value("name") || !value("church")) {
    msg.textContent =
      "Please choose a title and enter your name and church name.";
    return;
  }
  localStorage.setItem("shepherding_church", value("church"));
  localStorage.setItem(
    "shepherding_user",
    JSON.stringify({ title: chosenTitle, name: value("name") }),
  );
  location.href = "dashboard.html";
}

// John 10:11 in each language
const VERSES = {
  "en": "“I am the good shepherd. The good shepherd lays down his life for the sheep.” John 10:11",
  "fr": "« Je suis le bon berger. Le bon berger donne sa vie pour ses brebis. » Jean 10:11 (Louis Segond 1910)",
  "es": "«Yo soy el buen pastor: el buen pastor su vida da por las ovejas.» Juan 10:11 (Reina-Valera 1909)",
  "pt": "“Eu sou o bom Pastor; o bom Pastor dá a sua vida pelas ovelhas.” João 10:11 (Almeida)",
  "ar": "«أنا هو الراعي الصالح، والراعي الصالح يبذل نفسه عن الخراف» يوحنا ١٠:١١ (فان دايك)"
};
lang.addEventListener("change", () => {
  document.querySelector('[data-t="verse"]').textContent = VERSES[lang.value];
});

// Small icons beside the language menu and each field
const ICONS = {
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  person: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c0-4 3-6 8-6s8 2 8 6",
  church: "M12 2v5M10 4h4M5 21v-9l7-5 7 5v9M3 21h18M10 21v-4a2 2 0 0 1 4 0v4",
  email: "M3 6h18v12H3zM3 7l9 7 9-7",
  lock: "M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3",
};
function addIcon(element, name) {
  const box = document.createElement("span");
  box.className = "field";
  element.before(box);
  box.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
  box.append(element);
}
addIcon(lang, "globe");
addIcon(title, "person");
[["name", "person"], ["church", "church"], ["email", "email"], ["pass", "lock"]].forEach(
  ([field, icon]) => addIcon(document.querySelector(`[data-p="${field}"]`), icon),
);

// The test-version note in each language
const NOTES = {
  en: "Test version: your password is not checked or saved yet.",
  fr: "Version d’essai : le mot de passe n’est pas encore vérifié ni enregistré.",
  es: "Versión de prueba: la contraseña aún no se verifica ni se guarda.",
  pt: "Versão de teste: a senha ainda não é verificada nem salva.",
  ar: "نسخة تجريبية: لا يتم التحقق من كلمة المرور أو حفظها بعد.",
};
const note = document.querySelector(".card .c:last-child");
document.querySelector(".top select").addEventListener("change", (event) => {
  note.textContent = NOTES[event.target.value];
});
