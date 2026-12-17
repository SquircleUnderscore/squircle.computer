/*
    FILL IN THESE VARIABLES BASED ON THE GUIDE AT https://drawbox.nekoweb.org
    IF YOU HAVE ANY QUESTION, SUGGESTIONS, OR NEED HELP, PLEASE EMAIL ME AT drawbox@jhorn.net OR @MONKEYBATION on DISCORD
*/
const GOOGLE_FORM_ID = "1FAIpQLSe2ipaqPuvK8m91LWirk-JGmUSC9Uz2NjXIS4LzjAkFUuFwog";
const IMGUR_ID = "entry.1356547697";
const NAME_ID = "entry.1420728577";
const GOOGLE_SHEET_ID = "1z5Y9qIryM7CgTJjgnghiYbnpdlsOmG5gKOMbq3yu8Zc";
const DISPLAY_IMAGES = true;

const CLIENT_ID = "b4fb95e0edc434c";
const GOOGLE_SHEET_URL = "https://docs.google.com/spreadsheets/d/" + GOOGLE_SHEET_ID + "/export?format=csv";
const GOOGLE_FORM_URL = "https://docs.google.com/forms/d/e/" + GOOGLE_FORM_ID + "/formResponse";

const canvas = document.getElementById("drawboxcanvas");
const context = canvas.getContext("2d");
context.fillStyle = "white";
context.fillRect(0, 0, canvas.width, canvas.height);

const MAX_HISTORY = 35;
const history = [context.getImageData(0, 0, canvas.width, canvas.height)];
let historyIndex = 0;

let stroke_color = "#000000";
let stroke_width = "4";
let is_drawing = false;

const undoBtn = document.getElementById("undo-btn");
const redoBtn = document.getElementById("redo-btn");

function updateHistoryButtons() {
  if (undoBtn) undoBtn.disabled = historyIndex <= 0;
  if (redoBtn) redoBtn.disabled = historyIndex >= history.length - 1;
}

function saveState() {
  history.length = historyIndex + 1;
  history.push(context.getImageData(0, 0, canvas.width, canvas.height));
  if (history.length > MAX_HISTORY) {
    history.shift();
  }
  historyIndex = history.length - 1;
  updateHistoryButtons();
}

function getCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  const point = event.touches && event.touches.length ? event.touches[0] : event;
  const borderLeft = canvas.clientLeft || 0;
  const borderTop = canvas.clientTop || 0;
  const innerWidth = rect.width - borderLeft * 2;
  const innerHeight = rect.height - borderTop * 2;
  return {
    x: (point.clientX - rect.left - borderLeft) * (canvas.width / innerWidth),
    y: (point.clientY - rect.top - borderTop) * (canvas.height / innerHeight),
  };
}

function start(event) {
  is_drawing = true;
  const { x, y } = getCanvasPoint(event);
  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x + 0.01, y);
  context.strokeStyle = stroke_color;
  context.lineWidth = stroke_width;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.stroke();
  event.preventDefault();
}

function draw(event) {
  if (!is_drawing) return;
  const { x, y } = getCanvasPoint(event);
  context.lineTo(x, y);
  context.strokeStyle = stroke_color;
  context.lineWidth = stroke_width;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.stroke();
  event.preventDefault();
}

function stop(event) {
  if (!is_drawing) return;
  context.stroke();
  context.closePath();
  is_drawing = false;
  saveState();
  if (event && event.cancelable) {
    event.preventDefault();
  }
}

canvas.addEventListener("touchstart", start, { passive: false });
canvas.addEventListener("touchmove", draw, { passive: false });
canvas.addEventListener("touchend", stop, { passive: false });
canvas.addEventListener("mousedown", start, false);
canvas.addEventListener("mousemove", draw, false);
canvas.addEventListener("mouseup", stop, false);
canvas.addEventListener("mouseout", stop, false);

function undoDrawing() {
  if (historyIndex <= 0) return;
  historyIndex--;
  context.putImageData(history[historyIndex], 0, 0);
  updateHistoryButtons();
}

function redoDrawing() {
  if (historyIndex >= history.length - 1) return;
  historyIndex++;
  context.putImageData(history[historyIndex], 0, 0);
  updateHistoryButtons();
}

function clearDrawing() {
  context.fillStyle = "white";
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillRect(0, 0, canvas.width, canvas.height);
  saveState();
}

context.drawImage = function () {
  console.warn("noo >:(");
};

undoBtn?.addEventListener("click", undoDrawing);
redoBtn?.addEventListener("click", redoDrawing);
document.getElementById("clear-btn")?.addEventListener("click", clearDrawing);
document.getElementById("maximize-btn")?.addEventListener("click", () => {
  window.open(window.location.href, "_blank");
});
document.getElementById("stroke-color-input")?.addEventListener("input", (e) => {
  stroke_color = e.target.value;
});
document.getElementById("stroke-width-input")?.addEventListener("input", (e) => {
  stroke_width = e.target.value;
});

window.addEventListener("keydown", (e) => {
  const activeTag = document.activeElement?.tagName;
  if (activeTag === "INPUT" || activeTag === "TEXTAREA") return;
  const key = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && key === "z") {
    e.preventDefault();
    if (e.shiftKey) {
      redoDrawing();
    } else {
      undoDrawing();
    }
  } else if ((e.ctrlKey || e.metaKey) && key === "y") {
    e.preventDefault();
    redoDrawing();
  }
});

updateHistoryButtons();

document.getElementById("submit")?.addEventListener("click", async function () {
  const submitButton = document.getElementById("submit");
  const statusText = document.getElementById("status");
  const authorInput = document.getElementById("author-name-input");
  const authorName = (authorInput?.value || "").trim() || "anonymous";

  submitButton.disabled = true;
  statusText.textContent = "Uploading...";

  const imageData = canvas.toDataURL("image/png");
  const blob = await (await fetch(imageData)).blob();
  const formData = new FormData();
  formData.append("image", blob, "drawing.png");

  try {
    const response = await fetch("https://api.imgur.com/3/image", {
      method: "POST",
      headers: { Authorization: `Client-ID ${CLIENT_ID}` },
      body: formData,
    });

    const data = await response.json();
    if (!data.success) throw new Error("Imgur upload failed");

    const imageUrl = data.data.link;

    const googleFormData = new FormData();
    googleFormData.append(IMGUR_ID, imageUrl);
    if (NAME_ID) {
      googleFormData.append(NAME_ID, authorName);
    }

    await fetch(GOOGLE_FORM_URL, {
      method: "POST",
      body: googleFormData,
      mode: "no-cors",
    });

    statusText.textContent = "Upload successful!";
    alert("Image uploaded and submitted successfully ☻");
    location.reload();
  } catch (error) {
    console.error(error);
    statusText.textContent = "Error uploading image.";
    alert("Error uploading image or submitting to Google Form.");
  } finally {
    submitButton.disabled = false;
  }
});

function parseCsvRow(line) {
  const fields = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      fields.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

async function fetchImages() {
  if (!DISPLAY_IMAGES) {
    return;
  }

  try {
    const response = await fetch(GOOGLE_SHEET_URL);
    const csvText = await response.text();
    const rows = csvText.trim().split(/\r?\n/).slice(1);

    const gallery = document.getElementById("gallery");
    gallery.innerHTML = "";
    rows.reverse().forEach((row) => {
      if (!row.trim()) return;
      const columns = parseCsvRow(row);
      if (columns.length < 2) return;

      const timestamp = columns[0];
      const imgUrl = columns[1];
      const author = columns[2] || "";

      if (imgUrl.startsWith("http")) {
        const div = document.createElement("div");
        div.classList.add("image-container");

        const img = document.createElement("img");
        img.src = imgUrl;
        img.alt = author ? `Drawing by ${author}` : "drawing";
        img.loading = "lazy";

        div.appendChild(img);

        if (author) {
          const authorP = document.createElement("p");
          authorP.className = "drawing-author";
          authorP.textContent = `By: ${author}`;
          div.appendChild(authorP);
        }

        const p = document.createElement("p");
        p.textContent = timestamp;
        div.appendChild(p);

        gallery.appendChild(div);
      }
    });
  } catch (error) {
    console.error("Error fetching images:", error);
    document.getElementById("gallery").textContent = "Failed to load images.";
  }
}

fetchImages();
