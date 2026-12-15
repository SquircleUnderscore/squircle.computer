/*****************************
*JavaScript Love Heart Cursor*
*  (c)2013+ mf2fm web-design *
*   http://www.mf2fm.com/rv  *
*  DON'T EDIT BELOW THIS BOX *
*****************************/
(() => {
  const colours = ["#f00", "#f06", "#f0f", "#f6f", "#f39", "#f9c"];
  const minisize = 16;
  const maxisize = 28;
  const hearts = 66;
  const overOrUnder = "over";

  let x = 400;
  let ox = 400;
  let y = 300;
  let oy = 300;
  let swide = 800;
  let shigh = 600;
  let sleft = 0;
  let sdown = 0;
  const herz = [];
  const herzx = [];
  const herzy = [];
  const herzs = [];
  let kiss = null;

  function createDiv(height, width) {
    const div = document.createElement("div");
    div.style.position = "absolute";
    div.style.height = height;
    div.style.width = width;
    div.style.overflow = "hidden";
    div.style.backgroundColor = "transparent";
    return div;
  }

  function setScroll() {
    if (typeof window.pageYOffset === "number") {
      sdown = window.pageYOffset;
      sleft = window.pageXOffset;
    } else if (document.body && (document.body.scrollTop || document.body.scrollLeft)) {
      sdown = document.body.scrollTop;
      sleft = document.body.scrollLeft;
    } else if (document.documentElement && (document.documentElement.scrollTop || document.documentElement.scrollLeft)) {
      sleft = document.documentElement.scrollLeft;
      sdown = document.documentElement.scrollTop;
    } else {
      sdown = 0;
      sleft = 0;
    }
  }

  function setWidth() {
    let swMin = 999999;
    let shMin = 999999;

    if (document.documentElement && document.documentElement.clientWidth) {
      if (document.documentElement.clientWidth > 0) swMin = document.documentElement.clientWidth;
      if (document.documentElement.clientHeight > 0) shMin = document.documentElement.clientHeight;
    }
    if (typeof window.innerWidth === "number" && window.innerWidth) {
      if (window.innerWidth > 0 && window.innerWidth < swMin) swMin = window.innerWidth;
      if (window.innerHeight > 0 && window.innerHeight < shMin) shMin = window.innerHeight;
    }
    if (document.body && document.body.clientWidth) {
      if (document.body.clientWidth > 0 && document.body.clientWidth < swMin) swMin = document.body.clientWidth;
      if (document.body.clientHeight > 0 && document.body.clientHeight < shMin) shMin = document.body.clientHeight;
    }
    if (swMin === 999999 || shMin === 999999) {
      swMin = 800;
      shMin = 600;
    }
    swide = swMin;
    shigh = shMin;
  }

  function breakMyHeart(i) {
    let t;
    herz[i].firstChild.nodeValue = String.fromCharCode(9676);
    herz[i].style.fontWeight = "bold";
    herzy[i] = false;
    for (t = herzs[i]; t <= maxisize; t++) {
      const size = t;
      setTimeout(() => {
        herz[i].style.fontSize = size + "px";
      }, 60 * (t - herzs[i]));
    }
    setTimeout(() => {
      herz[i].style.visibility = "hidden";
    }, 60 * (t - herzs[i]));
  }

  function blowMeAKiss(i) {
    herzy[i] -= herzs[i] / minisize + (i % 2);
    herzx[i] += ((i % 5) - 2) / 5;
    if (
      herzy[i] < sdown - herzs[i] ||
      herzx[i] < sleft - herzs[i] ||
      herzx[i] > sleft + swide - herzs[i]
    ) {
      herz[i].style.visibility = "hidden";
      herzy[i] = false;
    } else if (herzs[i] > minisize + 2 && Math.random() < 0.5 / hearts) {
      breakMyHeart(i);
    } else {
      if (Math.random() < maxisize / herzy[i] && herzs[i] < maxisize) {
        herz[i].style.fontSize = ++herzs[i] + "px";
      }
      herz[i].style.top = herzy[i] + "px";
      herz[i].style.left = herzx[i] + "px";
    }
  }

  function herzle() {
    if (Math.abs(x - ox) > 1 || Math.abs(y - oy) > 1) {
      ox = x;
      oy = y;
      for (let c = 0; c < hearts; c++) {
        if (herzy[c] === false) {
          herz[c].firstChild.nodeValue = String.fromCharCode(9829);
          herzx[c] = x - minisize / 2;
          herzy[c] = y - minisize;
          herz[c].style.left = herzx[c] + "px";
          herz[c].style.top = herzy[c] + "px";
          herz[c].style.fontSize = minisize + "px";
          herz[c].style.fontWeight = "normal";
          herz[c].style.visibility = "visible";
          herzs[c] = minisize;
          break;
        }
      }
    }
    for (let c = 0; c < hearts; c++) {
      if (herzy[c] !== false) blowMeAKiss(c);
    }
    setTimeout(herzle, 40);
  }

  function pucker() {
    ox = -1;
    oy = -1;
    kiss = setTimeout(pucker, 100);
  }

  function mwah() {
    if (!document.body) return;
    for (let i = 0; i < hearts; i++) {
      const heart = createDiv("auto", "auto");
      heart.style.visibility = "hidden";
      heart.style.zIndex = overOrUnder === "over" ? "1001" : "0";
      heart.style.color = colours[i % colours.length];
      heart.style.pointerEvents = "none";
      heart.style.opacity = 0.75;
      heart.appendChild(document.createTextNode(String.fromCharCode(9829)));
      document.body.appendChild(heart);
      herz[i] = heart;
      herzy[i] = false;
    }
    setScroll();
    setWidth();
    herzle();
  }

  document.addEventListener("mousemove", (e) => {
    y = e.pageY;
    x = e.pageX;
  });
  document.addEventListener("mousedown", pucker);
  document.addEventListener("mouseup", () => {
    clearTimeout(kiss);
  });
  window.addEventListener("resize", setWidth);
  window.addEventListener("scroll", setScroll);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mwah, { once: true });
  } else {
    mwah();
  }
})();
