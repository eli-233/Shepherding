// Loading screen: a shepherd walks behind three sheep and out of the scene.
(() => {
  const TIME = 1800; // milliseconds the animation stays on screen

  const sheep = (x) => `<g transform="translate(${x} 0)"><g class="step">
    <path class="leg a" d="M20 62v22M44 62v22"/><path class="leg b" d="M28 62v22M52 62v22"/>
    <path class="wool" d="M14 62q-12-3-7-16-4-14 12-17 7-12 19-5 14-8 22 5 13 3 8 17 6 13-9 16-8 9-21 3-13 8-24-3z"/>
    <path fill="#062f96" d="M58 34q14-8 20 6 4 11-6 14-12 1-14-20z"/></g></g>`;
  const shepherd = `<g class="step">
    <path class="leg a" d="M24 68l-3 18"/><path class="leg b" d="M36 68l5 18"/>
    <path fill="#062f96" d="M20 30q10-8 20 0l8 44H10z"/><circle cx="30" cy="18" r="10" fill="#062f96"/>
    <path d="M58 86V16q0-11 9-9t4 12" fill="none" stroke="#b8901f" stroke-width="4" stroke-linecap="round"/>
    <path d="M36 42l22 6" stroke="#062f96" stroke-width="7" stroke-linecap="round"/></g>`;

  const style = document.createElement("style");
  style.textContent = `
    #loading { display: none !important; }
    #walk { position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center; overflow: hidden; background: rgba(255,255,255,.78); }
    #walk svg { width: min(360px, 88vw); overflow: visible; flex: none; animation: leave ${TIME}ms cubic-bezier(.5,0,.9,.6) forwards; }
    #walk .leg { stroke: #062f96; stroke-width: 5; stroke-linecap: round; transform-box: fill-box; transform-origin: top; animation: swing .45s ease-in-out infinite alternate; }
    #walk .b { animation-direction: alternate-reverse; }
    #walk .wool { fill: #fff; stroke: #062f96; stroke-width: 3; }
    #walk .step { animation: bob .225s ease-in-out infinite alternate; }
    @keyframes swing { from { transform: rotate(18deg); } to { transform: rotate(-18deg); } }
    @keyframes bob { to { transform: translateY(-3px); } }
    @keyframes leave { to { transform: translateX(calc(50vw + 100%)); } }`;
  document.head.append(style);

  let overlay;
  const hide = () => { overlay?.remove(); overlay = null; };
  const show = () => {
    hide();
    overlay = document.createElement("div");
    overlay.id = "walk";
    overlay.setAttribute("role", "status");
    overlay.setAttribute("aria-label", "Loading");
    overlay.innerHTML = `<svg viewBox="0 0 360 92">${shepherd}${sheep(92)}${sheep(182)}${sheep(272)}</svg>`;
    document.body.append(overlay);
  };

  // Every button and link: show the flock first, then carry out the click.
  let replaying = false;
  document.addEventListener("click", (event) => {
    const target = event.target.closest("button, a[href], a[onclick]");
    if (replaying || !target || target.closest(".pw")) return;
    event.preventDefault();
    event.stopPropagation();
    if (overlay) return;
    show();
    setTimeout(() => {
      hide();
      replaying = true;
      target.click();
      replaying = false;
    }, TIME);
  }, true);
  window.addEventListener("pageshow", hide); // clears it when you press Back
})();
