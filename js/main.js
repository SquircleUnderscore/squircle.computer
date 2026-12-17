document.addEventListener("DOMContentLoaded", () => {
  // Webdeck Player popup
  const playerBtn = document.getElementById("open-player-btn");
  if (playerBtn) {
    playerBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.open(
        "webdeck-player/index.html",
        "Web Deck Player",
        "height=250, width=600"
      );
    });
  }

  // Tor .onion popup button & window controls
  const onionWindow = document.getElementById("onion-window");
  const onionMinBtn = document.getElementById("onion-minimize-btn");
  const onionCloseBtn = document.getElementById("onion-close-btn");
  if (onionWindow && onionMinBtn) {
    onionMinBtn.addEventListener("click", () => {
      onionWindow.classList.toggle("minimized");
    });
  }
  if (onionWindow && onionCloseBtn) {
    onionCloseBtn.addEventListener("click", () => {
      onionWindow.classList.add("closed");
    });
  }

  const onionBtn = document.getElementById("open-onion-btn");
  if (onionBtn) {
    onionBtn.addEventListener("click", () => {
      window.open(
        "http://squirclea6fbwc2ovownfqqtsuzhktjggggmcoo6mw2a7vsh3epxe6yd.onion/"
      );
    });
  }

  // Copy helper with Clipboard API and legacy fallback
  function copyText(text, message) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        () => alert(message),
        () => fallbackCopy(text, message)
      );
    } else {
      fallbackCopy(text, message);
    }
  }

  function fallbackCopy(text, message) {
    const tempInput = document.createElement("textarea");
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    tempInput.setSelectionRange(0, 99999);
    document.execCommand("copy");
    document.body.removeChild(tempInput);
    alert(message);
  }

  const copyEmbedBtn = document.getElementById("copy-embed-btn");
  if (copyEmbedBtn) {
    copyEmbedBtn.addEventListener("click", () => {
      const input = document.getElementById("embedCode");
      if (input) copyText(input.value, "button code copied!");
    });
  }

  const copyEmbedSecretBtn = document.getElementById("copy-embed-secret-btn");
  if (copyEmbedSecretBtn) {
    copyEmbedSecretBtn.addEventListener("click", () => {
      const code =
        '<a href="https://squircle.computer"><img src="https://squircle.computer/button2.gif" alt="SquircleComputer"></a>';
      copyText(code, "Secret button copied!");
    });
  }

  // Age counter in seconds
  const ageEl = document.getElementById("age");
  const birthDate = new Date("2009-05-21T00:00:00+02:00");
  function updateAgeInSeconds() {
    if (!ageEl) return;
    const diffInSeconds = (new Date() - birthDate) / 1000;
    ageEl.textContent =
      diffInSeconds.toLocaleString("fr-FR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }) + "s";
  }
  if (ageEl) {
    updateAgeInSeconds();
    setInterval(updateAgeInSeconds, 50);
  }

  // Cat slideshow
  const images = document.querySelectorAll("#slideshow img");
  if (images.length > 1) {
    let current = 0;
    setInterval(() => {
      images[current].classList.remove("active");
      current = (current + 1) % images.length;
      images[current].classList.add("active");
    }, 3000);
  }

  // Silly windows side drawer
  const toggleBtn = document.getElementById("open-btn");
  const sideWindow = document.getElementById("side-window");
  if (toggleBtn && sideWindow) {
    const updateArrow = () => {
      const isOpen = sideWindow.classList.contains("open");
      toggleBtn.textContent = isOpen ? "❮" : "❯";
    };

    toggleBtn.addEventListener("click", () => {
      sideWindow.classList.toggle("open");
      updateArrow();
    });

    updateArrow();
  }

  // Mobile / small viewport warning
  const warning = document.getElementById("mobile-warning");
  function checkScreen() {
    if (!warning) return;
    const isMobileDevice = /Mobi|Android|iPhone|iPad|iPod/i.test(
      navigator.userAgent
    );
    const tooSmall = window.innerWidth < 768;
    warning.style.display = isMobileDevice || tooSmall ? "flex" : "none";
  }
  window.addEventListener("resize", checkScreen);
  checkScreen();
});
