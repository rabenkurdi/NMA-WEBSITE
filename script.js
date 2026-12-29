const API = "https://YOUR-BACKEND-URL.example.com"; // URL-ێ Backend-ێ خۆ ل Koyeb/Render دانە

const i18n = {
  bad: {
    title: "پەنێلێ بۆتی",
    subtitle: "کۆنترۆڵا سێرڤەری ب 4 زمانان",
    selectServer: "سێرڤەرێ هەلبژارتی",
    online: "ئۆنلاین:",
    nick: "ناڤێ بۆتی د سێرڤەری دا",
    prefix: "پێرفێکس (Prefix)",
    logch: "چەنالێ لۆگان (ID)",
    antilink: "ڕێگرییا لینک (Anti-Link)"
  },
  sor: {
    title: "پانێڵی بۆت",
    subtitle: "کۆنترۆڵی سێرڤەر بە ٤ زمان",
    selectServer: "سێرڤەری هەڵبژێردراو",
    online: "ئۆنلاین:",
    nick: "ناوی بۆت لە سێرڤەر",
    prefix: "پێرفێکس (Prefix)",
    logch: "کەناڵی لۆگەکان (ID)",
    antilink: "دژە لینک (Anti-Link)"
  },
  kmr: {
    title: "Panela Botê",
    subtitle: "Kontrolkirina serverê bi 4 zimanan",
    selectServer: "Servera hilbijartî",
    online: "Serhêl:",
    nick: "Navê botê di serverê de",
    prefix: "Pêşgir (Prefix)",
    logch: "Kanala logan (ID)",
    antilink: "Astengkirina lînkê"
  },
  de: {
    title: "Bot-Dashboard",
    subtitle: "Serversteuerung in 4 Sprachen",
    selectServer: "Ausgewählter Server",
    online: "Online:",
    nick: "Bot-Nickname im Server",
    prefix: "Prefix",
    logch: "Log-Kanal (ID)",
    antilink: "Link-Schutz"
  }
};

const LOG_NAMES = [
  "Leave Message","Leave Server","Join Member","Message Delete","Message Edit",
  "Bulk Delete","Role Create","Role Delete","Role Update","Channel Create",
  "Channel Delete","Channel Update","Member Ban","Member Unban","Member Kick",
  "Voice Join","Voice Leave","Voice Move","Nickname Change","Invite Create",
  "Invite Delete","Emoji Update","Sticker Update","Thread Create","Moderation Action"
];

const appEl = document.getElementById("app");
const outputEl = document.getElementById("output");
const serverSelect = document.getElementById("serverSelect");
document.getElementById("loginBtn").href = `${API}/auth/login`;

const logsContainer = document.getElementById("logsContainer");
LOG_NAMES.forEach((name, idx) => {
  const div = document.createElement("div");
  div.className = "stat";
  div.innerHTML = `<label>${idx + 1}. ${name}<input data-log="${name}" placeholder="Channel ID" /></label>`;
  logsContainer.appendChild(div);
});

function setLang(lang, dir) {
  const d = i18n[lang] || i18n.bad;
  appEl.setAttribute("dir", dir);
  document.querySelectorAll(".lang-btn").forEach(b => b.classList.toggle("active", b.dataset.lang === lang));
  document.getElementById("t-title").textContent = d.title;
  document.getElementById("t-subtitle").textContent = d.subtitle;
  document.getElementById("t-select-server").textContent = d.selectServer;
  document.getElementById("t-online").textContent = d.online;
  document.getElementById("t-nick").textContent = d.nick;
  document.getElementById("t-prefix").textContent = d.prefix;
  document.getElementById("t-logch").textContent = d.logch;
  document.getElementById("t-antilink").textContent = d.antilink;
}

document.querySelectorAll(".lang-btn").forEach(btn => {
  btn.addEventListener("click", () => setLang(btn.dataset.lang, btn.dataset.dir));
});

document.getElementById("menuBtn").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("hide");
});

document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b === btn));
    ["servers","info","bot","modules","logs","cv"].forEach(id => {
      document.getElementById("tab-" + id).classList.toggle("hide", id !== tab && id !== "servers");
    });
    if (tab === "info") loadGuildStats();
  });
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("session_token");
  outputEl.textContent = "Logged out.";
});

function getToken() {
  const urlToken = new URLSearchParams(location.search).get("token");
  if (urlToken) localStorage.setItem("session_token", urlToken);
  return localStorage.getItem("session_token");
}

async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { ...options, headers });
  return res.json();
}

async function loadGuilds() {
  const token = getToken();
  if (!token) return;
  try {
    const guilds = await apiFetch("/api/guilds");
    if (Array.isArray(guilds) && guilds.length) {
      serverSelect.innerHTML = guilds.map(g => `<option value="${g.id}">${g.name}</option>`).join("");
      loadGuildStats();
    }
  } catch (e) {
    outputEl.textContent = "Demo mode (Backend not connected yet).";
  }
}

async function loadGuildStats() {
  const guildId = serverSelect.value;
  try {
    const data = await apiFetch(`/api/guild/${guildId}`);
    document.getElementById("st-members").textContent = data.members ?? "-";
    document.getElementById("st-online").textContent = data.online ?? "-";
    document.getElementById("st-cats").textContent = data.categories ?? "-";
    document.getElementById("st-text").textContent = data.textChannels ?? "-";
    document.getElementById("st-voice").textContent = data.voiceChannels ?? "-";
    document.getElementById("st-roles").textContent = data.roles ?? "-";
    document.getElementById("onlineCount").textContent = data.online ?? "0";
    outputEl.textContent = JSON.stringify(data, null, 2);
  } catch {
    outputEl.textContent = JSON.stringify({ guildId, mode: "demo" }, null, 2);
  }
}

serverSelect.addEventListener("change", loadGuildStats);

document.getElementById("botForm").addEventListener("submit", async e => {
  e.preventDefault();
  const payload = {
    nickname: document.getElementById("botNick").value.trim(),
    prefix: document.getElementById("botPrefix").value.trim(),
    logChannelId: document.getElementById("logChannelId").value.trim(),
    antiLink: document.getElementById("antiLink").checked
  };
  outputEl.textContent = JSON.stringify(payload, null, 2);
  try {
    await apiFetch(`/api/guild/${serverSelect.value}/bot`, { method: "POST", body: JSON.stringify(payload) });
  } catch {}
});

document.getElementById("modulesForm").addEventListener("submit", async e => {
  e.preventDefault();
  const payload = {
    welcomeImage: document.getElementById("welcomeImg").value.trim(),
    autoRole: document.getElementById("autoRole").value.trim(),
    embedMessage: document.getElementById("embedMsg").value.trim()
  };
  outputEl.textContent = JSON.stringify(payload, null, 2);
  try {
    await apiFetch(`/api/guild/${serverSelect.value}/modules`, { method: "POST", body: JSON.stringify(payload) });
  } catch {}
});

document.getElementById("saveLogsBtn").addEventListener("click", async () => {
  const logs = {};
  document.querySelectorAll("[data-log]").forEach(inp => {
    logs[inp.dataset.log] = inp.value.trim();
  });
  outputEl.textContent = JSON.stringify({ logs }, null, 2);
  try {
    await apiFetch(`/api/guild/${serverSelect.value}/logs`, { method: "POST", body: JSON.stringify({ logs }) });
  } catch {}
});

document.getElementById("cvForm").addEventListener("submit", async e => {
  e.preventDefault();
  const payload = {
    guildId: serverSelect.value,
    name: document.getElementById("cvName").value.trim(),
    age: Number(document.getElementById("cvAge").value),
    location: document.getElementById("cvLoc").value.trim(),
    phone: document.getElementById("cvPhone").value.trim(),
    telegram: document.getElementById("cvTg").value.trim(),
    snapchat: document.getElementById("cvSnap").value.trim()
  };
  outputEl.textContent = JSON.stringify(payload, null, 2);
  try {
    await apiFetch("/api/cv", { method: "POST", body: JSON.stringify(payload) });
  } catch {}
});

loadGuilds();
