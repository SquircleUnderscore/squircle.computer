(() => {
  const introGif = new Image();
  let started = false;

  const startIntro = () => {
    if (started) return;
    started = true;
    document.documentElement.classList.add("intro-ready");
  };

  introGif.addEventListener("load", startIntro, { once: true });
  introGif.addEventListener("error", startIntro, { once: true });
  introGif.src = "assets/images/ui/intro-overlay.webp";

  if (introGif.complete) {
    startIntro();
  } else {
    setTimeout(startIntro, 3000);
  }
})();
