const PAGES=["shell.js","attendance.js","attendance.css","register.css","register.js","profile.js","dashboard.css","dashboard.js","images/dash-1.jpg","images/dash-2.png","loader.js","signin.css","signin.js","images/logo.png","images/background-phone.jpg","images/background-wide.jpg","absent.html", "attendance.html", "dashboard.html", "departments.html", "index.html", "leaders.html", "member.html", "members.html", "register.html", "settings.html"];
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open("shep").then(x=>x.put(e.request,c));return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));});
self.addEventListener("install",e=>e.waitUntil(caches.open("shep").then(c=>c.addAll(PAGES))));
