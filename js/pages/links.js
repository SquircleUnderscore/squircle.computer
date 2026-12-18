const devicesCarousel = document.getElementById("devices-carousel");
if (devicesCarousel && typeof Carousel !== "undefined") {
  new Carousel(devicesCarousel, {
    infinite: true,
  });
}

Fancybox.bind("[data-fancybox]", {
  Thumbs: false,
  Toolbar: {
    display: {
      left: [],
      middle: [],
      right: ["fullscreen", "close"],
    },
  },
});
