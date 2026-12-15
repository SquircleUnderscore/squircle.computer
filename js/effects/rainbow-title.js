/****************************
*    Rainbow Text Effect    *
*(c)2003-13 mf2fm web-design*
*  http://www.mf2fm.com/rv  *
* DON'T EDIT BELOW THIS BOX *
****************************/
(() => {
  const speed = 100;
  const glow = 5;
  const raincol = [
    "#ff0000", "#ff5500", "#ffaa00", "#ffff00", "#aaff00", "#55ff00",
    "#00ff00", "#00ff55", "#00ffaa", "#00ffff", "#00aaff", "#0055ff",
    "#0000ff", "#5500ff", "#aa00ff", "#ff00ff", "#ff00aa", "#ff0055",
  ];
  const alink = "https://squircle.computer/";

  let raintxt = "";
  let raincnt = 0;

  function raining() {
    for (let i = 0; i < raintxt.length; i++) {
      const el = document.getElementById("rain" + i);
      if (!el) continue;
      const c = raincol[(i + raincnt) % raincol.length];
      el.style.color = c;
      if (glow) el.style.textShadow = `${c} 0px 0px ${glow}px`;
    }
    raincnt++;
  }

  function regenbogen() {
    const rainbow = document.getElementById("rainbow");
    if (!rainbow || !rainbow.firstChild) return;

    raintxt = rainbow.firstChild.nodeValue || "";
    while (rainbow.childNodes.length) {
      rainbow.removeChild(rainbow.childNodes[0]);
    }
    for (let i = 0; i < raintxt.length; i++) {
      const span = document.createElement("span");
      span.id = "rain" + i;
      span.appendChild(document.createTextNode(raintxt.charAt(i)));
      if (alink) {
        span.style.cursor = "pointer";
        span.addEventListener("click", () => {
          top.location.href = alink;
        });
      }
      rainbow.appendChild(span);
    }
    setInterval(raining, speed);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", regenbogen, { once: true });
  } else {
    regenbogen();
  }
})();
