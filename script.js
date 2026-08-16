const ULTRON_BRAIN_URL =
  "https://script.google.com/macros/s/AKfycbya1cHKoAdEW49ma7usntYcYd0hzhxDAvHVz2v9wDw1yeduorlUD0db2Y34ADmDh7Oo6Q/exec";

const input = document.getElementById("input");
const send = document.getElementById("send");
const mic = document.getElementById("mic");
const chat = document.getElementById("chat");

function addMessage(name, text, type) {
  const message = document.createElement("div");

  message.className = `message ${type}`;

  message.innerHTML = `
    <strong>${name}</strong>
    <p>${escapeHTML(text)}</p>
  `;

  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
}

function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

async function ultronBrain(text) {
  try {
    const response = await fetch(ULTRON_BRAIN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify({
        message: text
      })
    });

    const data = await response.json();

    return data.answer || "ULTRON received no response.";

  } catch (error) {
    console.error(error);
    return "ULTRON cannot connect to his AI brain.";
  }
}

async function sendMessage() {
  const text = input.value.trim();

  if (!text) return;

  addMessage("YOU", text, "user");

  input.value = "";

  addMessage("ULTRON", "Thinking... 🧠", "bot");

  const messages = document.querySelectorAll(".message");
  const thinkingMessage = messages[messages.length - 1];

  const answer = await ultronBrain(text);

  thinkingMessage.remove();

  addMessage("ULTRON", answer, "bot");

  speak(answer);
}

send.addEventListener("click", sendMessage);

input.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    sendMessage();
  }
});

function speak(text) {
  if ("speechSynthesis" in window) {
    const speech = new SpeechSynthesisUtterance(text);

    speech.rate = 0.95;
    speech.pitch = 0.8;

    speechSynthesis.speak(speech);
  }
}

if ("webkitSpeechRecognition" in window) {
  const recognition = new webkitSpeechRecognition();

  recognition.lang = "en-US";
  recognition.continuous = false;

  mic.addEventListener("click", () => {
    recognition.start();
    mic.textContent = "🔴";
  });

  recognition.onresult = (event) => {
    input.value = event.results[0][0].transcript;
    mic.textContent = "🎙️";
    sendMessage();
  };

  recognition.onend = () => {
    mic.textContent = "🎙️";
  };
} else {
  mic.addEventListener("click", () => {
    alert("Voice input is not supported in this browser.");
  });
}

function updateClock() {
  document.getElementById("clock").textContent =
    new Date().toLocaleTimeString();
}

setInterval(updateClock, 1000);
updateClock();