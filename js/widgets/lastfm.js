// This script is under the MIT license (https://max.nekoweb.org/resources/license.txt)
(() => {
  const USERNAME = "polosteor";
  const BASE_URL = `https://lastfm-last-played.biancarosa.com.br/${USERNAME}/latest-song`;

  const getTrack = async () => {
    try {
      const request = await fetch(BASE_URL);
      if (!request.ok) return;
      const json = await request.json();
      if (!json || !json.track) return;

      const isPlaying = json.track["@attr"]?.nowplaying || false;
      const titleWidget = document.querySelector(".titlewidget");
      const contentBox = document.querySelector(".music .content");
      const listeningEl = document.getElementById("listening");

      if (contentBox) contentBox.style.display = "block";

      if (titleWidget) {
        if (isPlaying) {
          titleWidget.innerHTML = `
            Now Listening to
            <img src="assets/images/icons/qvamiy.gif" alt="">:
          `;
        } else {
          titleWidget.innerHTML = `
            Last song played
            <img src="assets/images/icons/m5dg8b.gif" alt="">:
          `;
        }
      }

      if (listeningEl) {
        listeningEl.innerHTML = `
          <a href="${json.track.url}" target="_blank" rel="noopener noreferrer">
            <img src="${json.track.image[3]["#text"]}" alt="Album cover">
          </a>
          <div id="trackInfo">
            <p id="artistName">${json.track.artist["#text"]}</p>
            <h3 id="trackName">${json.track.name}</h3>
          </div>
        `;
      }
    } catch (err) {
      console.error("Failed to load Last.fm track:", err);
    }
  };

  getTrack();
  setInterval(getTrack, 10000);
})();
