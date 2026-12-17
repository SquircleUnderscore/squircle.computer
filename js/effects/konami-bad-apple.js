(() => {
  const sequence = [
    "ArrowUp",
    "ArrowUp",
    "ArrowDown",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "ArrowLeft",
    "ArrowRight",
    "b",
    "a",
  ];
  let position = 0;

  function activateBadApple() {
    const bg = document.getElementById("background");
    const video = document.getElementById("bg-video");
    const content = document.getElementById("content");

    if (bg) bg.style.display = "none";
    if (video) {
      if (!video.src && video.dataset.src) {
        video.src = video.dataset.src;
        video.load();
      }
      video.style.display = "block";
      video.play().catch(() => {});
    }
    if (content) content.classList.add("transparent");
  }

  document.addEventListener("keydown", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === sequence[position]) {
      position++;
      if (position === sequence.length) {
        position = 0;
        activateBadApple();
      }
    } else {
      position = key === sequence[0] ? 1 : 0;
    }
  });
})();
