window.addEventListener("DOMContentLoaded", () => {
  if (!window.location.hash) {
    window.location.hash = "gallery-1";
  }
});

Fancybox.bind("[data-fancybox]", {
  Thumbs: false,
  Toolbar: {
    display: {
      left: [],
      middle: [],
      right: ["download", "fullscreen", "close"],
    },
  },
});
