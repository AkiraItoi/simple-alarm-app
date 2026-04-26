const clockEl = document.getElementById("clock");
const setterEl = document.getElementById("setter");
const alarmInput = document.getElementById("alarmTime");
const setBtn = document.getElementById("setBtn");
const statusEl = document.getElementById("status");
const stopBtn = document.getElementById("stopBtn");

let alarmTime = null;
let audioCtx = null;
let beepTimer = null;
let triggered = false;

function pad(n) {
  return String(n).padStart(2, "0");
}

function updateClock() {
  const now = new Date();
  clockEl.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  if (alarmTime && !triggered) {
    if (
      now.getHours() === alarmTime.h &&
      now.getMinutes() === alarmTime.m &&
      now.getSeconds() === 0
    ) {
      ringAlarm();
    }
  }
}

function startBeep() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  const playBeep = () => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.02);
    gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.4);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.4);
  };
  playBeep();
  beepTimer = setInterval(playBeep, 700);
}

function stopBeep() {
  if (beepTimer) {
    clearInterval(beepTimer);
    beepTimer = null;
  }
}

function ringAlarm() {
  triggered = true;
  statusEl.textContent = "⏰ 時間です！";
  statusEl.classList.remove("active");
  statusEl.classList.add("ringing");
  stopBtn.classList.remove("hidden");
  setBtn.disabled = true;
  startBeep();
}

setterEl.addEventListener("submit", (e) => {
  e.preventDefault();
  const value = alarmInput.value;
  if (!value) return;
  const [h, m] = value.split(":").map(Number);
  alarmTime = { h, m };
  triggered = false;
  statusEl.textContent = `セット中: ${pad(h)}:${pad(m)}`;
  statusEl.classList.add("active");
  statusEl.classList.remove("ringing");
  stopBtn.classList.add("hidden");
  setBtn.disabled = false;
});

stopBtn.addEventListener("click", () => {
  stopBeep();
  alarmTime = null;
  triggered = false;
  statusEl.textContent = "アラームは設定されていません";
  statusEl.classList.remove("active", "ringing");
  stopBtn.classList.add("hidden");
  setBtn.disabled = false;
});

updateClock();
setInterval(updateClock, 1000);
