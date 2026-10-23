"use strict";

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "vendor-onboarding-session";
const formStartedAt = new Date().toISOString();
let config = null;
let session = null;
let busy = false;

const store = {
  get() { try { return localStorage.getItem(STORAGE_KEY); } catch { return null; } },
  set(v) { try { localStorage.setItem(STORAGE_KEY, v); } catch { /* private mode */ } },
};

async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

function showError(msg) {
  $("error").textContent = msg || "";
  $("error").hidden = !msg;
}

function setBusy(on, label = "Thinking") {
  busy = on;
  $("working").hidden = !on;
  $("working-label").textContent = label;
  document.querySelectorAll("button, textarea").forEach((el) => (el.disabled = on));
}

async function run(label, fn) {
  if (busy) return;
  showError("");
  setBusy(true, label);
  try {
    await fn();
  } catch (err) {
    showError(err.message);
  } finally {
    setBusy(false);
  }
}

// Minimal markdown: headings, bold, italics, lists, quotes, paragraphs.
// Escapes HTML first, so model output can't inject markup.
function renderMarkdown(md) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const inline = (s) =>
    esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|\W)\*(.+?)\*(?=\W|$)/g, "$1<em>$2</em>");
  const out = [];
  let list = null;
  const closeList = () => { if (list) { out.push(`</${list}>`); list = null; } };
  for (const raw of md.split("\n")) {
    const line = raw.trimEnd();
    let m;
    if ((m = line.match(/^(#{1,4})\s+(.*)/))) {
      closeList();
      const level = Math.min(m[1].length + 1, 4);
      out.push(`<h${level}>${inline(m[2])}</h${level}>`);
    } else if ((m = line.match(/^\s*[-*]\s+(.*)/))) {
      if (list !== "ul") { closeList(); out.push("<ul>"); list = "ul"; }
      out.push(`<li>${inline(m[1])}</li>`);
    } else if ((m = line.match(/^\s*\d+[.)]\s+(.*)/))) {
      if (list !== "ol") { closeList(); out.push("<ol>"); list = "ol"; }
      out.push(`<li>${inline(m[1])}</li>`);
    } else if ((m = line.match(/^>\s?(.*)/))) {
      closeList();
      out.push(`<blockquote>${inline(m[1])}</blockquote>`);
    } else if (/^-{3,}$/.test(line)) {
      closeList();
      out.push("<hr>");
    } else if (line.trim()) {
      closeList();
      out.push(`<p>${inline(line)}</p>`);
    } else {
      closeList();
    }
  }
  closeList();
  return out.join("\n");
}

function buildForm() {
  const form = $("intake");
  for (const f of config.form) {
    const wrap = document.createElement("div");
    wrap.className = "field";
    const req = f.required ? ' <span class="req">required</span>' : "";
    const hint = f.hint ? `<small>${f.hint}</small>` : "";
    if (f.type === "multiselect") {
      wrap.innerHTML = `<fieldset><legend>${f.label}${req}</legend>${hint}<div class="chips"></div></fieldset>`;
      const chips = wrap.querySelector(".chips");
      for (const opt of f.options) {
        const label = document.createElement("label");
        label.className = "chip";
        label.innerHTML = `<input type="checkbox" name="${f.name}"> <span></span>`;
        label.querySelector("input").value = opt;
        label.querySelector("span").textContent = opt;
        chips.appendChild(label);
      }
    } else if (f.type === "checkbox") {
      wrap.className = "field consent";
      wrap.innerHTML = `<label><input type="checkbox" name="${f.name}"> <span>${f.label}</span></label>`;
    } else {
      const tag = f.type === "textarea" ? "textarea" : "input";
      const typeAttr = tag === "input" ? ` type="${f.type}"` : ' rows="3"';
      wrap.innerHTML = `<label for="f-${f.name}">${f.label}${req}</label>${hint}<${tag} id="f-${f.name}" name="${f.name}"${typeAttr}></${tag}>`;
    }
    form.appendChild(wrap);
  }
  const submit = document.createElement("button");
  submit.type = "submit";
  submit.textContent = "Start the interview";
  form.appendChild(submit);
  form.addEventListener("submit", onFormSubmit);
}

function readForm() {
  const form = $("intake");
  const data = { form_started_at: formStartedAt };
  for (const f of config.form) {
    if (f.type === "multiselect") {
      data[f.name] = [...form.querySelectorAll(`input[name="${f.name}"]:checked`)].map((i) => i.value);
    } else if (f.type === "checkbox") {
      data[f.name] = form.querySelector(`input[name="${f.name}"]`).checked;
    } else {
      data[f.name] = form.querySelector(`[name="${f.name}"]`).value;
    }
  }
  return data;
}

function onFormSubmit(e) {
  e.preventDefault();
  run("Starting your interview", async () => {
    const data = await api("POST", "/api/sessions", readForm());
    setSession(data);
    if (data.error) showError(data.error);
  });
}

function setSession(data) {
  session = data;
  store.set(data.id);
  const url = new URL(location.href);
  url.searchParams.set("s", data.id);
  history.replaceState(null, "", url);
  render();
}

function render() {
  const stage = session ? session.stage : "form";
  const order = ["form", "interview", "review", "submitted"];
  document.querySelectorAll(".steps li").forEach((li) => {
    const i = order.indexOf(li.dataset.step);
    li.className = i < order.indexOf(stage) ? "done" : i === order.indexOf(stage) ? "current" : "";
  });
  $("form-view").hidden = stage !== "form";
  $("interview-view").hidden = stage !== "interview";
  $("review-view").hidden = stage !== "review";
  $("done-view").hidden = stage !== "submitted";
  if (!session) return;

  if (stage === "interview") {
    const chat = $("chat");
    chat.innerHTML = "";
    for (const t of session.transcript) {
      const div = document.createElement("div");
      div.className = `msg ${t.role}`;
      div.textContent = t.text;
      chat.appendChild(div);
    }
    chat.scrollTop = chat.scrollHeight;
    const total = session.total_questions;
    const q = session.current_question;
    const label = q === 0 ? "Not started" : q <= total ? `Question ${q} of ${total}` : q === total + 1 ? "Last question" : "Finishing up";
    $("progress-label").textContent = label;
    $("progress-fill").style.width = `${Math.min(100, (Math.max(q - 1, 0) / (total + 1)) * 100)}%`;
    const needsStart = session.transcript.length === 0;
    const needsDraft = q > total + 1;
    $("retry").hidden = !(needsStart || needsDraft);
    $("answer").focus();
  }
  if (stage === "review") {
    $("brief").innerHTML = renderMarkdown(session.brief || "");
  }
}

function sendAnswer(text) {
  run("Thinking", async () => {
    const data = await api("POST", `/api/sessions/${session.id}/answer`, { text });
    $("answer").value = "";
    setSession(data);
  });
}

function wireEvents() {
  $("answer-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = $("answer").value.trim();
    if (text) sendAnswer(text);
  });
  $("answer").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      $("answer-form").requestSubmit();
    }
  });
  $("skip").addEventListener("click", () => sendAnswer("Skip this question."));
  $("save-later").addEventListener("click", () => {
    $("resume-link").value = `${location.origin}${location.pathname}?s=${session.id}`;
    $("resume-box").hidden = false;
  });
  $("copy-link").addEventListener("click", () => navigator.clipboard?.writeText($("resume-link").value));
  $("retry").addEventListener("click", () =>
    run("Retrying", async () => {
      const step = session.transcript.length === 0 ? "start" : "draft";
      setSession(await api("POST", `/api/sessions/${session.id}/${step}`));
    }),
  );
  $("revise-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const corrections = $("corrections").value.trim();
    if (!corrections) return showError("Tell us what to correct, or skip straight to submitting.");
    run("Updating the brief", async () => {
      setSession(await api("POST", `/api/sessions/${session.id}/revise`, { corrections }));
      $("corrections").value = "";
    });
  });
  $("submit-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const share = document.querySelector('input[name="share"]:checked')?.value;
    if (!share) return showError("Answer whether Sage may share this brief with his marketers.");
    run("Submitting", async () => {
      setSession(await api("POST", `/api/sessions/${session.id}/submit`, { marketers_may_use: share }));
    });
  });
}

async function init() {
  config = await api("GET", "/api/config");
  $("review-q1").textContent = config.review_questions[0];
  $("review-q2").textContent = config.review_questions[1];
  buildForm();
  wireEvents();
  const fromUrl = new URLSearchParams(location.search).get("s");
  const id = fromUrl || store.get();
  if (id) {
    try {
      session = await api("GET", `/api/sessions/${id}`);
    } catch {
      session = null;
    }
    // A finished session remembered by this browser shouldn't block a new vendor.
    if (session?.stage === "submitted" && !fromUrl) session = null;
  }
  render();
}

init().catch((err) => showError(err.message));
