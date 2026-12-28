const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
let toastTimer;
const STORAGE = { tasks: "oaos.tasks.v1", chat: "oaos.chat.v1" };
const starterTasks = [
  { id: "t1", title: "Projektziele definieren", category: "Projektplanung", priority: "high", done: false },
  { id: "t2", title: "KI-Anbieter evaluieren", category: "Technik", priority: "medium", done: false },
  { id: "t3", title: "Erste Module planen", category: "Produkt", priority: "low", done: false }
];
const views = {
  overview: ["Übersicht", "Guten Tag!", "Was möchtest du heute erledigen?"],
  assistant: ["KI-Assistent", "Dein Assistent.", "Stelle eine Frage oder starte eine Aufgabe."],
  tasks: ["Aufgaben", "Deine Aufgaben.", "Behalte deine nächsten Schritte im Blick."],
  documents: ["Dokumente", "Deine Dokumente.", "Deine Dateien und Unterlagen an einem Ort."],
  automations: ["Automatisierungen", "Arbeitsabläufe.", "Plane wiederkehrende Aufgaben und Workflows."],
  integrations: ["Integrationen", "Alles verbunden?", "Verwalte deine externen Dienste und KI-Anbieter."],
  settings: ["Einstellungen", "Dein Workspace.", "Passe Open Assistant OS an deine Bedürfnisse an."]
};
function readStore(key, fallback) {
  try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; }
  catch { return fallback; }
}
let tasks = readStore(STORAGE.tasks, starterTasks);
let history = readStore(STORAGE.chat, []);
function persist() {
  try {
    localStorage.setItem(STORAGE.tasks, JSON.stringify(tasks));
    localStorage.setItem(STORAGE.chat, JSON.stringify(history.slice(-40)));
  } catch { toast("Browser-Speicher ist nicht verfügbar."); }
}
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}
function setView(key) {
  const view = views[key] || views.overview;
  $("#crumb").textContent = view[0];
  $("#pageTitle").innerHTML = view[1] + " <span>✦</span>";
  $("#pageSubtitle").textContent = view[2];
  $$(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.view === key));
  if (key === "assistant") openChat();
  else if (key !== "overview" && key !== "tasks") toast(view[0] + " — dieser Bereich folgt in einer späteren Ausbaustufe.");
  $("#sidebar").classList.remove("open");
}
$$("[data-view]").forEach(button => button.addEventListener("click", () => setView(button.dataset.view)));
$("#menuToggle").addEventListener("click", () => $("#sidebar").classList.toggle("open"));

function openChat(prompt) {
  const dialog = $("#chatDialog");
  if (!dialog.open) dialog.showModal();
  if (prompt) { $("#chatPrompt").value = prompt; $("#chatPrompt").focus(); }
}
$("#closeChat").addEventListener("click", () => $("#chatDialog").close());

function renderChat() {
  const box = $("#chatMessages");
  box.replaceChildren();
  if (!history.length) {
    const welcome = document.createElement("div");
    welcome.className = "assistant-message";
    welcome.textContent = "Hallo! Ich bin dein Open Assistant. Stelle mir eine Frage. Verbinde zuerst einen KI-Anbieter über die .env-Datei, damit ich echte Antworten liefern kann.";
    box.append(welcome);
  }
  history.forEach(message => {
    const bubble = document.createElement("div");
    bubble.className = message.role === "user" ? "user-message" : "assistant-message";
    bubble.textContent = message.content;
    box.append(bubble);
  });
  box.scrollTop = box.scrollHeight;
}
async function sendMessage(value) {
  const content = value.trim();
  if (!content) return;
  history.push({ role: "user", content });
  persist();
  renderChat();
  $("#chatPrompt").value = "";
  const typing = document.createElement("div");
  typing.className = "assistant-message";
  typing.textContent = "Denke nach …";
  typing.id = "assistantTyping";
  $("#chatMessages").append(typing);
  $("#chatMessages").scrollTop = $("#chatMessages").scrollHeight;
  $("#chatForm").querySelector("button").disabled = true;
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.slice(-20) })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Die Anfrage ist fehlgeschlagen.");
    history.push({ role: "assistant", content: data.answer });
    persist();
    await refreshStatus();
  } catch (error) {
    history.push({ role: "assistant", content: "Ich konnte gerade keine Antwort abrufen. " + error.message + " Starte die App über „npm start“ und prüfe deine .env-Konfiguration." });
    persist();
  } finally {
    $("#chatForm").querySelector("button").disabled = false;
    renderChat();
  }
}
$("#heroForm").addEventListener("submit", event => {
  event.preventDefault();
  const prompt = $("#heroPrompt").value;
  if (!prompt.trim()) return;
  openChat();
  sendMessage(prompt);
  $("#heroPrompt").value = "";
});
$("#chatForm").addEventListener("submit", event => {
  event.preventDefault();
  sendMessage($("#chatPrompt").value);
});
$$("[data-prompt]").forEach(button => button.addEventListener("click", () => {
  openChat();
  sendMessage(button.dataset.prompt);
}));

function renderTasks() {
  const list = $("#taskList");
  list.replaceChildren();
  tasks.forEach(task => {
    const row = document.createElement("label");
    row.className = "task-row";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = task.done;
    input.setAttribute("aria-label", task.title + " erledigt");
    input.addEventListener("change", () => {
      task.done = input.checked;
      persist();
      renderTasks();
      toast(task.done ? "Aufgabe erledigt" : "Aufgabe wieder geöffnet");
    });
    const check = document.createElement("span");
    check.className = "task-check";
    const copy = document.createElement("span");
    copy.className = "task-text";
    const title = document.createElement("b");
    title.textContent = task.title;
    const meta = document.createElement("small");
    meta.textContent = task.category;
    copy.append(title, meta);
    const priority = document.createElement("span");
    priority.className = "priority " + task.priority;
    priority.textContent = ({ high: "Hoch", medium: "Mittel", low: "Normal" })[task.priority] || "Normal";
    row.append(input, check, copy, priority);
    list.append(row);
  });
  const remaining = tasks.filter(task => !task.done).length;
  $("#taskCount").textContent = remaining;
  const badge = document.querySelector('.nav-item[data-view="tasks"] em');
  if (badge) badge.textContent = remaining;
}
$("#newTask").addEventListener("click", () => {
  const title = window.prompt("Wie lautet deine neue Aufgabe?");
  if (!title?.trim()) return;
  tasks.unshift({ id: crypto.randomUUID?.() || String(Date.now()), title: title.trim(), category: "Neu hinzugefügt", priority: "low", done: false });
  persist();
  renderTasks();
  toast("Aufgabe gespeichert");
});

async function refreshStatus() {
  const word = $("#aiStatus");
  const detail = $("#aiStatusDetail");
  const top = $("#systemStatus");
  try {
    const response = await fetch("/api/status");
    if (!response.ok) throw new Error("Backend nicht erreichbar");
    const status = await response.json();
    word.textContent = status.configured ? "Konfiguriert" : "Setup";
    detail.textContent = status.configured ? status.label + " · " + status.model : "KI-Anbieter noch nicht konfiguriert";
    top.innerHTML = "<i></i> " + (status.configured ? "KI konfiguriert" : "Backend bereit");
    top.classList.toggle("connected", status.configured);
  } catch {
    word.textContent = "Offline";
    detail.textContent = "Starte das Backend mit npm start";
    top.textContent = "Backend nicht verbunden";
    top.classList.remove("connected");
  }
}
renderTasks();
renderChat();
refreshStatus();
