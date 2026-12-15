(() => {
  const userId = "871735378837667880";
  const lanyardUrl = `https://api.lanyard.rest/v1/users/${userId}`;
  const usernameEl = document.getElementById("username");

  function setPresence(status) {
    let emoji = "⚫️";
    let className = "status-offline";
    let label = "OFFLINE!";

    switch (status) {
      case "online":
        emoji = "🟢";
        className = "status-online";
        label = "ONLINE!";
        break;
      case "idle":
        emoji = "🟠";
        className = "status-idle";
        label = "IDLE!";
        break;
      case "dnd":
        emoji = "🔴";
        className = "status-dnd";
        label = "DND!";
        break;
      case "offline":
      default:
        emoji = "⚫️";
        className = "status-offline";
        label = "OFFLINE!";
        break;
    }

    if (usernameEl) {
      usernameEl.innerHTML = `I'm ${emoji} <span class="${className}">${label}</span>`;
    }
  }

  async function fetchStatus() {
    try {
      const res = await fetch(lanyardUrl);
      if (!res.ok) throw new Error("Network error");
      const data = await res.json();
      if (!data.success) throw new Error("API error");
      const presence = data.data.discord_status || "offline";
      setPresence(presence);
    } catch (e) {
      setPresence("offline");
      if (usernameEl) {
        usernameEl.textContent = "Unable to fetch status";
      }
    }
  }

  fetchStatus();
  setInterval(fetchStatus, 5000);
})();
