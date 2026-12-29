"Mr,Mrs,Miss,Ms,Madam,Papa,Maame,Dr,Prof,Apostle,Prophet,Prophetess,Archbishop,Bishop,Overseer,Reverend,Pastor,Lady Pastor,Evangelist,Minister,Elder,Presiding Elder,Deacon,Deaconess,Catechist,Brother,Sister,Honourable,Nana"
  .split(",")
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
