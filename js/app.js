(function () {
  "use strict";

  var KEY = "shiftsage.demo.v1";
  var engine = window.ShiftSageEngine;
  var seedApi = window.ShiftSageSeed;
  var state;
  var storageOk = true;
  var ui = {
    sidebar: false,
    libraryQuery: "",
    checklistShift: "opening",
    quizResult: null,
    lastLesson: "",
    photos: {}
  };
  var announce = "";
  var focusSelector = "";
  var caret = null;
  var scrollMode = "keep";
  var toastTimer = 0;

  var TITLES = {
    chat: "Crew Chat",
    library: "SOP Library",
    lessons: "Micro-lessons & Quizzes",
    checklists: "Shift Checklists",
    team: "Team & Onboarding",
    gaps: "Knowledge Gaps",
    settings: "Settings"
  };

  var CATEGORY = { recipe: "Recipe", allergen: "Allergen", procedure: "Procedure" };
  var SHIFTS = [
    { id: "opening", label: "Opening" },
    { id: "mid", label: "Mid-shift" },
    { id: "closing", label: "Closing" }
  ];

  function fv(form, name) {
    var el = form.elements[name];
    return el ? String(el.value || "").trim() : "";
  }

  function fc(form, name) {
    var el = form.elements[name];
    return !!(el && el.checked);
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function uid(prefix) {
    return prefix + "-" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  }

  function dayKey(date) {
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, "0");
    var d = String(date.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function formatWhen(iso) {
    var d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  }

  function formatDay(date) {
    return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  }

  function pct(n) {
    var v = Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
    return v + "%";
  }

  function hashStr(text) {
    var h = 2166136261;
    var s = String(text);
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function normQuestion(text) {
    return String(text || "").toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();
  }

  function firstSentence(text) {
    var clean = String(text || "").trim();
    var match = clean.match(/^[\s\S]*?[.!?](\s|$)/);
    return (match ? match[0] : clean).trim();
  }

  function words(text) {
    var parts = String(text || "").trim().split(/\s+/);
    return parts[0] ? parts.length : 0;
  }

  function personById(id) {
    return state.staff.filter(function (p) { return p.id === id; })[0] || null;
  }

  function placeById(id) {
    return state.locations.filter(function (l) { return l.id === id; })[0] || state.locations[0];
  }

  function managerFor(locationId) {
    return state.staff.filter(function (p) { return p.kind === "manager" && p.locationId === locationId; })[0]
      || state.staff.filter(function (p) { return p.kind === "owner"; })[0]
      || null;
  }

  function placeLabel(person) {
    if (!person || person.locationId === "all") return "Both cafes";
    var place = placeById(person.locationId);
    return place ? place.name : "Unassigned";
  }

  function initials(name) {
    return String(name || "?").split(/\s+/).slice(0, 2).map(function (part) { return part.charAt(0); }).join("").toUpperCase();
  }

  function lessonSeconds(sop) {
    var count = (sop.sections || []).reduce(function (sum, section) { return sum + words(section.body); }, 0);
    return Math.max(45, Math.round(count / 2.5));
  }

  function lessonLabel(seconds) {
    if (seconds < 90) return "60-second lesson";
    var mins = Math.max(1, Math.round(seconds / 60));
    return mins + "-minute lesson";
  }

  function route() {
    var raw = "";
    try { raw = decodeURIComponent((location.hash || "").replace(/^#/, "")); } catch (err) { raw = ""; }
    var parts = raw.split("/").filter(Boolean);
    var view = parts[0] || "chat";
    var allowed = Object.keys(TITLES);
    return {
      view: allowed.indexOf(view) === -1 ? "chat" : view,
      arg: parts[1] || "",
      extra: parts[2] || ""
    };
  }

  function enabledChannels() {
    return ["whatsapp", "sms", "slack"].filter(function (id) { return state.channels[id]; });
  }

  function channelName(id) {
    return { whatsapp: "WhatsApp", sms: "SMS", slack: "Slack" }[id] || id;
  }

  function activeChannel() {
    var enabled = enabledChannels();
    if (enabled.indexOf(state.channel) === -1) return enabled[0] || "";
    return state.channel;
  }

  function buildQuestions(base) {
    return base.script.map(function (item, index) {
      var result = engine.answer(item.text, base.sops);
      var answered = !!result.answered;
      var safety = !!result.safety;
      var when = new Date();
      when.setDate(when.getDate() - item.daysAgo);
      when.setHours(8 + (index % 9), (index * 11) % 60, 0, 0);
      return {
        id: "q-seed-" + (index + 1),
        text: item.text,
        channel: item.channel,
        staffId: item.staffId,
        locationId: item.locationId,
        at: when.toISOString(),
        answered: answered,
        say: result.say || "",
        sopId: result.sopId || "",
        citation: result.citation || "",
        safety: safety,
        escalated: !answered || safety,
        reason: !answered && safety ? "safety-gap" : safety ? "safety" : !answered ? "unanswered" : "",
        acked: index < base.script.length - 4,
        draftSopId: ""
      };
    });
  }

  function buildCompletions(base) {
    var completions = {};
    for (var ago = 0; ago < 7; ago++) {
      var date = new Date();
      date.setDate(date.getDate() - ago);
      var day = dayKey(date);
      base.locations.forEach(function (loc) {
        ["opening", "mid", "closing"].forEach(function (shift, si) {
          var items = base.templates[shift];
          var ratio;
          if (ago === 0) {
            var todayMap = {
              "loc-maple": { opening: 1, mid: 4 / 6, closing: 0 },
              "loc-river": { opening: 5 / 8, mid: 2 / 6, closing: 0 }
            };
            ratio = todayMap[loc.id][shift];
          } else {
            var baseRatio = loc.id === "loc-maple" ? 0.86 : 0.74;
            ratio = Math.min(1, Math.max(0.5, baseRatio - ((ago + si) % 3) * 0.06));
          }
          var n = Math.round(items.length * ratio);
          if (!n) return;
          var rec = {};
          items.forEach(function (item, i) {
            if (i < n) rec[item.id] = { done: true, photoName: item.photo ? "placeholder" : "", at: date.toISOString() };
          });
          completions[day + "|" + loc.id + "|" + shift] = rec;
        });
      });
    }
    return completions;
  }

  function buildThread(questions) {
    var welcomeAt = questions.length ? questions[Math.max(0, questions.length - 4)].at : new Date().toISOString();
    var thread = [{
      id: "m-welcome",
      role: "bot",
      kind: "welcome",
      text: "Ask from the Hearth & Rye SOPs. I cite the section. Allergens and food-safety temperatures also go to the shift manager.",
      at: welcomeAt
    }];
    [
      { text: "Does the pesto have nuts?", staffId: "st-jonah" }
    ].forEach(function (pick) {
      var found = null;
      questions.forEach(function (q) {
        if (q.text === pick.text && q.staffId === pick.staffId && q.locationId === "loc-river") found = q;
      });
      if (!found) return;
      thread.push({ id: uid("m"), role: "user", text: found.text, at: found.at, staffId: found.staffId, channel: found.channel });
      thread.push({
        id: uid("m"),
        role: "bot",
        at: found.at,
        channel: found.channel,
        locationId: found.locationId,
        say: found.say,
        answered: found.answered,
        sopId: found.sopId,
        citation: found.citation,
        safety: found.safety,
        escalated: found.escalated,
        reason: found.reason,
        questionId: found.id
      });
    });
    return thread;
  }

  function freshState() {
    var base = seedApi.base();
    base.staff.forEach(function (person) {
      person.quizzes = {};
      if (person.startedDaysAgo != null) {
        var started = new Date();
        started.setDate(started.getDate() - person.startedDaysAgo);
        person.started = started.toISOString();
        delete person.startedDaysAgo;
      }
    });
    var jonah = base.staff.filter(function (p) { return p.id === "st-jonah"; })[0];
    var chris = base.staff.filter(function (p) { return p.id === "st-chris"; })[0];
    ["sop-hands", "sop-matrix", "sop-pesto", "sop-cold"].forEach(function (id) {
      jonah.quizzes[id] = { score: 2, total: 2, passed: true, at: new Date().toISOString() };
    });
    ["sop-hands", "sop-matrix"].forEach(function (id) {
      chris.quizzes[id] = { score: 2, total: 2, passed: true, at: new Date().toISOString() };
    });
    var questions = buildQuestions(base);
    return {
      version: 1,
      brand: base.brand,
      locations: base.locations,
      path: base.path,
      sops: base.sops,
      matrix: base.matrix,
      templates: base.templates,
      staff: base.staff,
      channels: base.channels,
      channel: "whatsapp",
      askerId: base.askerId,
      locationId: base.locationId,
      questions: questions,
      completions: buildCompletions(base),
      thread: buildThread(questions)
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return freshState();
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1 || !parsed.sops || !parsed.staff || !parsed.templates) return freshState();
      return parsed;
    } catch (err) {
      return freshState();
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      storageOk = true;
    } catch (err) {
      storageOk = false;
      toast("This browser blocked saving. The demo will reset on refresh.");
    }
  }

  function toast(message) {
    var el = document.getElementById("toast");
    el.hidden = false;
    el.textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 3200);
  }

  function sopById(id) {
    return state.sops.filter(function (sop) { return sop.id === id; })[0] || null;
  }

  function hireProgress(person) {
    if (!person || person.kind !== "new") return null;
    var total = state.path.length;
    var done = state.path.filter(function (id) {
      return person.quizzes && person.quizzes[id] && person.quizzes[id].passed;
    }).length;
    return { done: done, total: total, pct: total ? Math.round(done / total * 100) : 0 };
  }

  function completionFor(locId, day, shift) {
    var items = state.templates[shift] || [];
    var rec = (state.completions || {})[day + "|" + locId + "|" + shift] || {};
    var done = 0;
    var photos = 0;
    var photoSlots = 0;
    items.forEach(function (item) {
      if (rec[item.id] && rec[item.id].done) done++;
      if (item.photo) {
        photoSlots++;
        if (rec[item.id] && rec[item.id].photoName) photos++;
      }
    });
    return { items: items, rec: rec, done: done, total: items.length, photos: photos, photoSlots: photoSlots };
  }

  function dayCompletion(locId, day) {
    var done = 0;
    var total = 0;
    SHIFTS.forEach(function (shift) {
      var part = completionFor(locId, day, shift.id);
      done += part.done;
      total += part.total;
    });
    return { done: done, total: total, pct: total ? Math.round(done / total * 100) : 0 };
  }

  function escalationText(msg) {
    var manager = managerFor(msg.locationId);
    var place = placeById(msg.locationId);
    var who = manager ? manager.name + " · " + place.name : "the shift manager";
    if (!msg.answered && msg.safety) {
      return "No SOP covers this, and it looks safety-critical. Do not guess. Escalated to " + who + ".";
    }
    if (msg.safety) {
      return "Escalated to " + who + ". Allergen and food-safety questions always reach a person.";
    }
    if (!msg.answered) {
      return "No SOP covers this, so nothing was guessed. Escalated to " + who + ", and logged on Knowledge Gaps.";
    }
    return "";
  }

  function renderMsg(msg) {
    if (msg.role === "user") {
      var who = personById(msg.staffId);
      return '<div class="msg user"><span class="meta">' + esc(who ? who.name : "Crew") + " · " + esc(channelName(msg.channel)) + "</span>" + esc(msg.text) + "</div>";
    }
    if (msg.kind === "welcome") {
      return '<div class="msg bot"><span class="meta">ShiftSage</span>' + esc(msg.text) + "</div>";
    }
    var cite = "";
    if (msg.answered && msg.citation) {
      cite = '<div class="cite-line">Cited from <button type="button" class="linkish" data-action="goto-sop" data-sop="' + esc(msg.sopId) + '">' + esc(msg.citation) + "</button></div>";
    }
    var escBox = msg.escalated ? '<div class="esc-box">' + esc(escalationText(msg)) + "</div>" : "";
    var body = msg.answered ? esc(msg.say) : "I don't have this in the Hearth & Rye SOPs.";
    return '<div class="msg bot"><span class="meta">ShiftSage · ' + esc(formatWhen(msg.at)) + "</span>" + body + cite + escBox + "</div>";
  }

  function viewChat() {
    var place = placeById(state.locationId);
    var channel = activeChannel();
    var chips = [
      "How long do we proof the brioche?",
      "Does the pesto have nuts?",
      "What temperature do we cold-hold tuna salad?",
      "How hot should a latte be steamed?",
      "What's the guest wifi password?"
    ];
    var askerOptions = state.staff.map(function (p) {
      return '<option value="' + esc(p.id) + '"' + (p.id === state.askerId ? " selected" : "") + ">" + esc(p.name) + " · " + esc(p.role) + "</option>";
    }).join("");
    var channelButtons = ["whatsapp", "sms", "slack"].map(function (id) {
      var on = !!state.channels[id];
      var pressed = channel === id ? "true" : "false";
      return '<button type="button" class="chip" data-action="channel" data-channel="' + id + '" aria-pressed="' + pressed + '"' + (on ? "" : " disabled") + ">" + esc(channelName(id)) + (on ? "" : " · off") + "</button>";
    }).join("");
    var openEsc = state.questions.filter(function (q) { return q.escalated && !q.acked; }).slice().reverse().slice(0, 6);
    var escList = openEsc.length ? openEsc.map(function (q) {
      var who = personById(q.staffId);
      return "<li><strong>" + esc(q.text) + "</strong><br><span class=\"fine\">" + esc(who ? who.name : "Crew") + " · " + esc(placeById(q.locationId).name) + " · " + esc(formatWhen(q.at)) + "</span><br>" +
        '<button type="button" class="btn btn-secondary" data-action="ack" data-qid="' + esc(q.id) + '">Mark seen by manager</button></li>';
    }).join("") : "<li>No open escalations. New allergen, food-safety, and unanswered questions show up here.</li>";
    var disabled = channel ? "" : " disabled";
    return '<p class="lede-app">Simulated ' + esc(channel ? channelName(channel) : "channel") + " for " + esc(place.name) + ". Answers come only from the SOP library. Hearth &amp; Rye is fictional.</p>" +
      '<div class="chat-layout"><div class="device"><div class="device-screen">' +
      '<div class="device-head"><strong>' + esc(place.name) + " · crew</strong><span>" + esc(channel ? channelName(channel) + " · simulated" : "No channel turned on") + "</span></div>" +
      '<div class="chat-log" id="chat-log" role="log" aria-label="Crew chat">' + state.thread.map(renderMsg).join("") + "</div>" +
      '<form class="composer" id="chat-form"><input id="chat-input" name="q" maxlength="400" placeholder="Ask about a recipe, allergen, or checklist" aria-label="Question for the crew chat"' + disabled + ">" +
      '<button class="btn btn-primary" type="submit"' + disabled + ">Send</button></form></div></div>" +
      '<div class="stack-gap"><section class="panel"><h2>Try a question</h2><div class="chips">' +
      chips.map(function (q) { return '<button type="button" class="chip" data-action="ask" data-question="' + esc(q) + '">' + esc(q) + "</button>"; }).join("") +
      "</div></section>" +
      '<section class="panel"><h2>Asking as</h2><label>Crew member<select id="asker-switch">' + askerOptions + "</select></label>" +
      '<p class="fine">Channel in this demo</p><div class="chips">' + channelButtons + "</div>" +
      '<p class="fine">WhatsApp, SMS, and Slack are simulated. Nothing is sent. Turn a channel off under Settings.</p></section>' +
      '<section class="panel"><h2>Open escalations</h2><ul class="stack-gap">' + escList + "</ul></section></div></div>";
  }

  function filteredSops() {
    var q = ui.libraryQuery.trim().toLowerCase();
    return state.sops.filter(function (sop) {
      if (!q) return true;
      var blob = (sop.title + " " + (sop.keywords || []).join(" ") + " " + (sop.sections || []).map(function (s) { return s.heading + " " + s.body; }).join(" ")).toLowerCase();
      return blob.indexOf(q) !== -1;
    });
  }

  function viewLibrary(r) {
    var matrixMode = r.arg === "matrix";
    var groups = { allergen: [], recipe: [], procedure: [] };
    filteredSops().forEach(function (sop) {
      var key = groups[sop.category] ? sop.category : "procedure";
      groups[key].push(sop);
    });
    var selected = !matrixMode ? (sopById(r.arg) || filteredSops()[0] || null) : null;
    var list = ["allergen", "recipe", "procedure"].map(function (key) {
      if (!groups[key].length) return "";
      var items = groups[key].map(function (sop) {
        var current = selected && selected.id === sop.id ? ' aria-current="true"' : "";
        return '<a class="doc-link" href="#library/' + esc(sop.id) + '"' + current + "><strong>" + esc(sop.title) + "</strong><small>" + esc(CATEGORY[sop.category] || "Procedure") + " · " + esc(sop.updated || "") + "</small></a>";
      }).join("");
      return "<h2>" + esc(CATEGORY[key]) + "</h2>" + items;
    }).join("");
    var detail = "";
    if (matrixMode) {
      detail = viewMatrix();
    } else if (!selected) {
      detail = '<section class="panel"><h2>No documents yet</h2><p>Paste an SOP to give the crew something to ask about.</p></section>';
    } else {
      var sections = (selected.sections || []).map(function (section) {
        return "<h3>" + esc(section.heading) + "</h3><p>" + esc(section.body) + "</p>";
      }).join("");
      var flags = (selected.allergen ? '<span class="pill warn">Allergen</span> ' : "") + (selected.safety ? '<span class="pill warn">Food safety</span>' : "");
      detail = '<article class="panel prose"><div class="row-between"><div><p class="pill">' + esc(CATEGORY[selected.category] || "Procedure") + "</p><h2>" + esc(selected.title) + "</h2><p class=\"fine\">" + esc(selected.owner || "Library") + " · " + esc(selected.updated || "") + "</p>" + flags + "</div>" +
        '<div class="chips"><button type="button" class="btn btn-secondary" data-action="edit-sop" data-sop="' + esc(selected.id) + '">Edit</button>' +
        '<button type="button" class="btn btn-secondary" data-action="delete-sop" data-sop="' + esc(selected.id) + '">Delete</button></div></div>' +
        sections + "<p class=\"fine\">Keywords the matcher uses: " + esc((selected.keywords || []).join(", ") || "none yet") + ".</p></article>";
    }
    return '<p class="lede-app">Recipes, procedures, and the allergen matrix for ' + esc(state.brand.name) + ". Paste text to add one. The crew chat only answers from these documents.</p>" +
      '<div class="tabs" style="margin-bottom:12px"><a class="btn ' + (matrixMode ? "btn-secondary" : "btn-primary") + '" href="#library">Documents</a><a class="btn ' + (matrixMode ? "btn-primary" : "btn-secondary") + '" href="#library/matrix">Allergen matrix</a></div>' +
      (matrixMode ? "" : '<form id="paste-form" class="panel stack-gap" style="margin-bottom:16px"><h2>Paste an SOP</h2><div class="library" style="align-items:start"><div><label>Title<input name="title" placeholder="Optional. The first heading is used if you leave this blank."></label><label>Category<select name="category"><option value="procedure">Procedure</option><option value="recipe">Recipe</option><option value="allergen">Allergen</option></select></label></div><label>Text<textarea name="body" required placeholder="Proofing:&#10;Shaped brioche proofs 45–60 minutes at 75–78°F.&#10;&#10;Bake:&#10;375°F for 14–16 minutes."></textarea></label></div><button class="btn btn-primary" type="submit">Add to library</button></form>') +
      (matrixMode ? detail : '<div class="library"><div class="doc-list"><label class="sr-only" for="sop-search">Search SOPs</label><input id="sop-search" placeholder="Search title or text" value="' + esc(ui.libraryQuery) + '">' + (list || "<p>No documents match that search.</p>") + "</div>" + detail + "</div>");
  }

  function viewMatrix() {
    var rows = state.matrix.map(function (row) {
      return "<tr><td>" + esc(row.item) + "</td><td>" + esc(row.contains) + "</td><td>" + esc(row.notes) + "</td><td>" +
        '<button type="button" class="btn btn-secondary" data-action="edit-matrix" data-mid="' + esc(row.id) + '">Edit</button> ' +
        '<button type="button" class="btn btn-secondary" data-action="delete-matrix" data-mid="' + esc(row.id) + '">Delete</button></td></tr>';
    }).join("");
    return '<section class="panel"><h2>Allergen matrix</h2><p class="fine">Crew should read this chart, not guess. If a guest asks about an item that is not listed, the allergen SOP says to get the shift manager.</p>' +
      '<div class="table-wrap"><table><thead><tr><th>Item</th><th>Contains</th><th>Notes</th><th>Actions</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
      '<form id="matrix-form" class="stack-gap" style="margin-top:16px"><h3>Add a row</h3><label>Item<input name="item" required></label><label>Contains<input name="contains" required placeholder="Tree nuts, Milk"></label><label>Notes<textarea name="notes" required></textarea></label><button class="btn btn-primary" type="submit">Add row</button></form></section>';
  }

  function arrange(correct, wrongs, seed) {
    var options = (wrongs || []).filter(Boolean).slice(0, 3);
    while (options.length < 3) options.push("That line is not in this SOP.");
    var choices = options.slice();
    var slot = hashStr(seed) % 4;
    choices.splice(slot, 0, correct);
    return { choices: choices, answer: slot };
  }

  function quizFor(sop) {
    if (sop.facts && sop.facts.length) {
      return sop.facts.map(function (fact, index) {
        var packed = arrange(fact.correct, fact.wrong, sop.id + ":" + index);
        return { q: fact.prompt, choices: packed.choices, answer: packed.answer, explain: fact.correct };
      });
    }
    var sentence = firstSentence((sop.sections[0] && sop.sections[0].body) || sop.title);
    var titles = state.sops.filter(function (item) { return item.id !== sop.id; }).map(function (item) { return item.title; });
    var wrongTitles = titles.slice(0, 3);
    while (wrongTitles.length < 3) wrongTitles.push("A document that is not in this library");
    var line = arrange(sentence, [
      "Skip this step when the line is busy.",
      "Ask the guest to choose the temperature.",
      "There is no written standard for this."
    ], sop.id + ":line");
    var which = arrange(sop.title, wrongTitles, sop.id + ":title");
    return [
      { q: "Which line is written in this SOP?", choices: line.choices, answer: line.answer, explain: sentence },
      { q: "Which document is this lesson from?", choices: which.choices, answer: which.answer, explain: sop.title }
    ];
  }

  function viewLessons(r) {
    var selected = sopById(r.arg);
    var cards = state.sops.map(function (sop) {
      var seconds = lessonSeconds(sop);
      var onPath = state.path.indexOf(sop.id) !== -1;
      return '<a class="doc-link" href="#lessons/' + esc(sop.id) + '"><strong>' + esc(sop.title) + "</strong><small>" + esc(lessonLabel(seconds)) + " · " + esc(CATEGORY[sop.category] || "Procedure") + (onPath ? " · New-hire path" : "") + "</small></a>";
    }).join("");
    var reader = '<section class="panel"><h2>Pick a lesson</h2><p>Lessons are generated from the SOP sections. Quizzes use the checks written into each document, or two questions built from the text if you pasted a new one.</p></section>';
    if (selected) {
      var seconds = lessonSeconds(selected);
      var points = (selected.sections || []).slice(0, 3).map(function (section) {
        return "<li>" + esc(firstSentence(section.body)) + "</li>";
      }).join("");
      var body = (selected.sections || []).map(function (section) {
        return "<h3>" + esc(section.heading) + "</h3><p>" + esc(section.body) + "</p>";
      }).join("");
      if (r.extra === "quiz") reader = quizBlock(selected);
      else reader = '<article class="panel prose"><p class="pill good">' + esc(lessonLabel(seconds)) + '</p><h2>' + esc(selected.title) + "</h2><p>Generated from this SOP. Read it once, then take the quiz.</p><ul>" + points + "</ul>" + body +
        '<p><a class="btn btn-primary" href="#lessons/' + esc(selected.id) + '/quiz">Take the quiz</a></p></article>';
    }
    return '<p class="lede-app">New hires on the path: handwashing, allergen matrix, pesto, cold holding, espresso, opening, and guest recovery. Pass a quiz to move the progress bar.</p>' +
      '<div class="library"><div class="doc-list">' + cards + "</div>" + reader + "</div>";
  }

  function quizBlock(sop) {
    var questions = quizFor(sop);
    var staffOptions = state.staff.map(function (p) {
      var selected = (ui.quizStaff || state.askerId) === p.id ? " selected" : "";
      return '<option value="' + esc(p.id) + '"' + selected + ">" + esc(p.name) + " · " + esc(p.role) + "</option>";
    }).join("");
    if (ui.quizResult && ui.quizResult.sopId === sop.id) {
      var result = ui.quizResult;
      var review = questions.map(function (q, i) {
        var pick = result.picks[i];
        var right = pick === q.answer;
        return "<li class=\"" + (right ? "mark-good" : "mark-bad") + "\" style=\"list-style:none;padding:8px;border-radius:10px;margin-top:8px\"><strong>" + esc(q.q) + "</strong><br>Your answer: " + esc(pick == null ? "Blank" : q.choices[pick]) + "<br>From the SOP: " + esc(q.explain) + "</li>";
      }).join("");
      var passed = result.score === result.total;
      return '<section class="panel"><h2>Score: ' + result.score + " / " + result.total + "</h2><p>" + (passed ? "Passed. The lesson is marked complete for the crew member you chose." : "Not a pass yet. The pass mark on these short quizzes is every question. The explanation is the line from the SOP.") + "</p><ol>" + review + '</ol><button type="button" class="btn btn-secondary" data-action="retake" data-sop="' + esc(sop.id) + '">Retake</button></section>';
    }
    var blocks = questions.map(function (q, i) {
      var options = q.choices.map(function (choice, n) {
        return '<label class="quiz-option"><input type="radio" name="qq-' + i + '" value="' + n + '" required> <span>' + esc(choice) + "</span></label>";
      }).join("");
      return "<fieldset><legend>" + (i + 1) + ". " + esc(q.q) + "</legend>" + options + "</fieldset>";
    }).join("");
    return '<form id="quiz-form" class="panel stack-gap" data-sop="' + esc(sop.id) + '"><h2>Quiz · ' + esc(sop.title) + '</h2><label>Record this quiz for<select id="quiz-staff" name="staff">' + staffOptions + "</select></label>" + blocks +
      '<p id="quiz-error" class="form-error" hidden></p><button class="btn btn-primary" type="submit">Submit quiz</button></form>';
  }

  function viewChecklists() {
    var day = dayKey(new Date());
    var place = placeById(state.locationId);
    var shift = ui.checklistShift;
    if (["opening", "mid", "closing"].indexOf(shift) === -1) shift = "opening";
    var part = completionFor(state.locationId, day, shift);
    var tabs = SHIFTS.map(function (item) {
      return '<button type="button" class="chip" data-action="shift" data-shift="' + item.id + '" aria-pressed="' + (item.id === shift ? "true" : "false") + '">' + esc(item.label) + "</button>";
    }).join("");
    var rows = part.items.map(function (item) {
      var rec = part.rec[item.id] || {};
      var photoKey = day + "|" + state.locationId + "|" + shift + "|" + item.id;
      var preview = ui.photos[photoKey] ? '<img alt="" src="' + esc(ui.photos[photoKey]) + '">' : "";
      var proof = rec.photoName ? '<span class="proof">' + preview + (rec.photoName === "placeholder" ? "Photo proof placeholder" : "Photo proof: " + esc(rec.photoName)) + "</span>" : "";
      return '<div class="check"><input id="check-' + esc(item.id) + '" type="checkbox" data-check="' + esc(item.id) + '"' + (rec.done ? " checked" : "") + '><div><label for="check-' + esc(item.id) + '">' + esc(item.text) + "</label><p>" + esc(item.detail || "") + "</p>" +
        (item.photo ? '<div class="photo-row"><label class="btn btn-secondary">Attach photo proof<input class="sr-only" type="file" accept="image/*" data-photo="' + esc(item.id) + '"></label>' + proof + "</div>" : "") +
        "</div></div>";
    }).join("");
    return '<p class="lede-app">Today at ' + esc(place.name) + " · " + esc(new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })) + ". " + part.done + " of " + part.total + " checked on this shift. Photo slots store a file name in this demo, not the image.</p>" +
      '<div class="chips" style="margin-bottom:12px">' + tabs + "</div>" +
      '<section class="panel">' + rows + "</section>";
  }

  function viewTeam() {
    var cards = state.staff.map(function (person) {
      var progress = hireProgress(person);
      var bar = progress ? '<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + progress.pct + '" aria-label="' + esc(person.name) + ' onboarding"><span style="width:' + pct(progress.pct) + '"></span></div><p class="fine">' + progress.done + " of " + progress.total + " new-hire lessons passed</p>" : '<p class="fine">Not on the new-hire path.</p>';
      var remove = person.kind === "owner" ? "" : '<button type="button" class="btn btn-secondary" data-action="remove-staff" data-staff="' + esc(person.id) + '">Remove</button>';
      var path = "";
      if (progress) {
        path = "<ul>" + state.path.map(function (id) {
          var sop = sopById(id);
          var passed = person.quizzes && person.quizzes[id] && person.quizzes[id].passed;
          return "<li>" + (passed ? "Passed" : "Not yet") + " · " + esc(sop ? sop.title : id) + "</li>";
        }).join("") + "</ul>";
      }
      return '<article class="panel"><div class="row-between"><div class="person"><div class="avatar" aria-hidden="true">' + esc(initials(person.name)) + '</div><div><h2 style="margin:0;font-size:1.2rem">' + esc(person.name) + "</h2><p class=\"fine\" style=\"margin:0\">" + esc(person.role) + " · " + esc(placeLabel(person)) + (person.started ? " · started " + esc(formatWhen(person.started)) : "") + "</p></div></div>" + remove + "</div>" + bar + path + "</article>";
    }).join("");
    var locOptions = state.locations.map(function (loc) {
      return '<option value="' + esc(loc.id) + '">' + esc(loc.name) + "</option>";
    }).join("");
    return '<p class="lede-app">Eight people at the sample cafes, including two new hires. Quizzes you submit in Micro-lessons update these bars.</p>' +
      '<div class="stack-gap">' + cards +
      '<form id="staff-form" class="panel stack-gap"><h2>Add someone</h2><label>Name<input name="name" required></label><label>Role<input name="role" required placeholder="Barista"></label><label>Location<select name="location">' + locOptions + '</select></label><label>Path<select name="kind"><option value="new">New hire, track the 7-lesson path</option><option value="crew">Crew, not on the new-hire path</option><option value="manager">Shift manager</option></select></label><button class="btn btn-primary" type="submit">Add to team</button></form></div>';
  }

  function groupedQuestions() {
    var map = {};
    state.questions.forEach(function (q) {
      var key = normQuestion(q.text);
      if (!map[key]) map[key] = { text: q.text, count: 0, answered: 0, unanswered: [] };
      map[key].count++;
      if (q.answered) map[key].answered++;
      if (!q.answered && !q.draftSopId) map[key].unanswered.push(q);
    });
    return Object.keys(map).map(function (key) { return map[key]; }).sort(function (a, b) { return b.count - a.count; });
  }

  function viewGaps() {
    var groups = groupedQuestions();
    var top = groups.slice(0, 6);
    var max = top.length ? top[0].count : 1;
    var bars = top.map(function (g) {
      var width = Math.round(g.count / max * 100);
      return "<li><span>" + esc(g.text) + '</span><span class="track" aria-hidden="true"><span style="width:' + pct(width) + '"></span></span><span>' + g.count + "</span></li>";
    }).join("");
    var gaps = groups.filter(function (g) { return g.unanswered.length; });
    var gapRows = gaps.length ? gaps.map(function (g) {
      var latest = g.unanswered[g.unanswered.length - 1];
      return "<tr><td>" + esc(g.text) + "</td><td>" + g.unanswered.length + "</td><td>" + esc(formatWhen(latest.at)) + "</td><td>" +
        '<button type="button" class="btn btn-primary" data-action="draft-sop" data-qid="' + esc(latest.id) + '">Create SOP from this</button></td></tr>';
    }).join("") : "<tr><td colspan=\"4\">No open gaps. Unanswered questions land here.</td></tr>";
    var drafted = state.questions.filter(function (q) { return !q.answered && q.draftSopId; }).length;
    var today = dayKey(new Date());
    var locBars = state.locations.map(function (loc) {
      var stat = dayCompletion(loc.id, today);
      return "<li><span>" + esc(loc.name) + '</span><span class="track" aria-hidden="true"><span style="width:' + pct(stat.pct) + '"></span></span><span>' + stat.pct + "% · " + stat.done + "/" + stat.total + "</span></li>";
    }).join("");
    var days = "";
    for (var ago = 0; ago < 7; ago++) {
      var date = new Date();
      date.setDate(date.getDate() - ago);
      var key = dayKey(date);
      var cells = state.locations.map(function (loc) {
        var stat = dayCompletion(loc.id, key);
        return "<td>" + stat.pct + "%</td>";
      }).join("");
      days += "<tr><th scope=\"row\">" + esc(ago === 0 ? "Today" : formatDay(date)) + "</th>" + cells + "</tr>";
    }
    var heads = state.locations.map(function (loc) { return "<th>" + esc(loc.name) + "</th>"; }).join("");
    var hires = state.staff.filter(function (p) { return p.kind === "new"; }).map(function (p) {
      var progress = hireProgress(p);
      return "<li><span>" + esc(p.name) + '</span><span class="track" aria-hidden="true"><span style="width:' + pct(progress.pct) + '"></span></span><span>' + progress.done + "/" + progress.total + "</span></li>";
    }).join("");
    var escalated = state.questions.filter(function (q) { return q.escalated; }).length;
    var unanswered = state.questions.filter(function (q) { return !q.answered && !q.draftSopId; }).length;
    return '<p class="lede-app">Counts below are from the sample question history on this browser, plus anything you ask in Crew Chat. They are not industry statistics.</p>' +
      '<div class="stats" style="margin-bottom:16px"><div class="stat"><b>' + state.questions.length + '</b>Questions logged</div><div class="stat"><b>' + unanswered + '</b>Still unanswered</div><div class="stat"><b>' + escalated + '</b>Escalated</div><div class="stat"><b>' + drafted + '</b>Turned into a draft</div></div>' +
      '<div class="split even">' +
      '<section class="panel"><h2>Most-asked questions</h2><ul class="bars">' + bars + "</ul></section>" +
      '<section class="panel"><h2>Checklist completion today</h2><ul class="bars">' + locBars + "</ul><p class=\"fine\">All three shifts, " + esc(new Date().toLocaleDateString("en-US", { month: "long", day: "numeric" })) + ".</p></section></div>" +
      '<section class="panel" style="margin-top:16px"><h2>Questions the library could not answer</h2><div class="table-wrap"><table><thead><tr><th>Question</th><th>Times</th><th>Latest</th><th></th></tr></thead><tbody>' + gapRows + "</tbody></table></div></section>" +
      '<div class="split" style="margin-top:16px">' +
      '<section class="panel"><h2>Checklist completion by location</h2><div class="table-wrap"><table><thead><tr><th>Day</th>' + heads + "</tr></thead><tbody>" + days + "</tbody></table></div></section>" +
      '<section class="panel"><h2>New-hire progress</h2><ul class="bars">' + hires + "</ul></section></div>";
  }

  function viewSettings() {
    var channels = ["whatsapp", "sms", "slack"].map(function (id) {
      var on = !!state.channels[id];
      return '<div class="channel-row"><div><strong>' + esc(channelName(id)) + '</strong><div class="fine">Simulated · coming soon. ' + (on ? "Shown in Crew Chat." : "Hidden in Crew Chat.") + '</div></div>' +
        '<button type="button" class="switch" data-action="toggle-channel" data-channel="' + id + '" aria-pressed="' + (on ? "true" : "false") + '" aria-label="' + esc(channelName(id)) + ' simulated channel"></button></div>';
    }).join("");
    var locs = state.locations.map(function (loc, i) {
      return '<label>' + (i === 0 ? "First cafe" : "Second cafe") + '<input name="loc-' + esc(loc.id) + '" value="' + esc(loc.name) + '" required></label>';
    }).join("");
    return '<p class="lede-app">Channels are switches for this demo. A live WhatsApp, SMS, or Slack connection is not wired up.</p>' +
      (storageOk ? "" : '<p class="form-error">Saving is blocked in this browser. Reset will not stick after a refresh.</p>') +
      '<form id="settings-form" class="panel stack-gap"><h2>Workspace</h2><label>Brand name<input name="brand" value="' + esc(state.brand.name) + '" required></label>' + locs +
      '<button class="btn btn-primary" type="submit">Save names</button></form>' +
      '<section class="panel" style="margin-top:16px"><h2>Channels</h2>' + channels + "</section>" +
      '<section class="panel" style="margin-top:16px"><h2>Demo data</h2><p>Reset restores the fictional Hearth &amp; Rye SOPs, staff, checklists, and question history on this browser. Waitlist notes on the marketing page are left as they are.</p><button type="button" class="btn btn-clay" data-action="reset-demo">Reset demo data</button></section>';
  }

  function render() {
    var r = route();
    if (ui.lastLesson !== (r.view === "lessons" ? r.arg + "/" + r.extra : "")) {
      if (r.view !== "lessons" || (ui.quizResult && ui.quizResult.sopId !== r.arg)) ui.quizResult = null;
      ui.lastLesson = r.view === "lessons" ? r.arg + "/" + r.extra : "";
    }
    document.getElementById("view-title").textContent = TITLES[r.view];
    document.getElementById("side-brand-name").textContent = state.brand.name;
    document.title = TITLES[r.view] + " · ShiftSage";
    document.querySelectorAll("[data-nav]").forEach(function (link) {
      if (link.getAttribute("data-nav") === r.view) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    var sel = document.getElementById("location-switch");
    sel.innerHTML = state.locations.map(function (loc) {
      return '<option value="' + esc(loc.id) + '">' + esc(loc.name) + "</option>";
    }).join("");
    if (!state.locations.some(function (loc) { return loc.id === state.locationId; })) state.locationId = state.locations[0].id;
    sel.value = state.locationId;
    document.getElementById("shell").classList.toggle("nav-open", ui.sidebar);
    var menu = document.querySelector("[data-action='menu']");
    if (menu) menu.setAttribute("aria-expanded", ui.sidebar ? "true" : "false");
    var main = document.getElementById("main");
    var previous = main.scrollTop;
    var html = "";
    if (r.view === "chat") html = viewChat();
    else if (r.view === "library") html = viewLibrary(r);
    else if (r.view === "lessons") html = viewLessons(r);
    else if (r.view === "checklists") html = viewChecklists();
    else if (r.view === "team") html = viewTeam();
    else if (r.view === "gaps") html = viewGaps();
    else html = viewSettings();
    main.innerHTML = html;
    if (scrollMode === "bottom") {
      var log = document.getElementById("chat-log");
      if (log) log.scrollTop = log.scrollHeight;
    } else if (scrollMode === "top") main.scrollTop = 0;
    else main.scrollTop = previous;
    scrollMode = "keep";
    if (focusSelector) {
      var el = document.querySelector(focusSelector);
      if (el) {
        el.focus({ preventScroll: true });
        if (caret != null && el.setSelectionRange) el.setSelectionRange(caret, caret);
      }
      focusSelector = "";
      caret = null;
    }
    if (announce) {
      document.getElementById("live").textContent = announce;
      announce = "";
    }
  }

  function openDialog(html) {
    var dialog = document.getElementById("dialog");
    if (dialog.open) dialog.close();
    dialog.innerHTML = html;
    dialog.showModal();
  }

  function closeDialog() {
    var dialog = document.getElementById("dialog");
    if (dialog.open) dialog.close();
  }

  function sectionFields(sections) {
    return (sections || [{ id: uid("sec"), heading: "Guidance", body: "" }]).map(function (section) {
      return '<fieldset class="section-edit"><label>Heading<input name="heading" data-id="' + esc(section.id) + '" value="' + esc(section.heading) + '"></label><label>Section text<textarea name="body">' + esc(section.body) + "</textarea></label>" +
        '<button type="button" class="btn btn-secondary" data-action="remove-section">Remove section</button></fieldset>';
    }).join("");
  }

  function sopDialog(sop, mode, question) {
    var title = sop ? sop.title : (question ? question.text.replace(/\?+$/, "") : "");
    var category = sop ? sop.category : "procedure";
    var keywords = sop ? (sop.keywords || []).join(", ") : keywordsFrom(question ? question.text : "");
    var sections = sop ? sop.sections : [{ id: uid("sec"), heading: "Guidance", body: "" }];
    openDialog('<form id="sop-form" class="dialog-card" data-mode="' + mode + '" data-id="' + esc(sop ? sop.id : "") + '" data-qid="' + esc(question ? question.id : "") + '">' +
      '<h2 id="dialog-title">' + (mode === "edit" ? "Edit SOP" : "New SOP") + "</h2>" +
      (question ? "<p>From the unanswered question: <strong>" + esc(question.text) + "</strong>. Write the answer crew should see next time.</p>" : "") +
      '<label>Title<input name="title" required value="' + esc(title) + '"></label>' +
      '<label>Category<select name="category">' + ["procedure", "recipe", "allergen"].map(function (key) {
        return '<option value="' + key + '"' + (key === category ? " selected" : "") + ">" + CATEGORY[key] + "</option>";
      }).join("") + "</select></label>" +
      '<label><input type="checkbox" name="allergen"' + (sop && sop.allergen ? " checked" : "") + '> Mark as an allergen document</label>' +
      '<label><input type="checkbox" name="safety"' + (sop && sop.safety ? " checked" : "") + '> Mark as food-safety critical</label>' +
      '<label>Keywords, comma separated<input name="keywords" value="' + esc(keywords) + '"></label>' +
      '<div id="section-fields">' + sectionFields(sections) + "</div>" +
      '<button type="button" class="btn btn-secondary" data-action="add-section">Add section</button>' +
      '<p id="sop-error" class="form-error" hidden></p>' +
      '<div class="chips"><button class="btn btn-primary" type="submit">Save SOP</button><button class="btn btn-secondary" type="button" data-action="close-dialog">Cancel</button></div></form>');
  }

  function keywordsFrom(text) {
    var seen = [];
    String(text || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).forEach(function (word) {
      if (word.length < 4 || seen.indexOf(word) !== -1) return;
      seen.push(word);
    });
    return seen.slice(0, 8).join(", ");
  }

  function parseSections(text) {
    var lines = String(text || "").replace(/\r/g, "").split("\n");
    var sections = [];
    var current = { heading: "Guidance", lines: [] };
    function push() {
      var body = current.lines.join("\n").trim();
      if (body) sections.push({ id: uid("sec"), heading: current.heading, body: body });
    }
    lines.forEach(function (line) {
      var md = line.match(/^#{1,3}\s+(.+)/);
      var colon = line.match(/^([A-Za-z][^:]{2,70}):\s*$/);
      var heading = md ? md[1].trim() : colon ? colon[1].trim() : "";
      if (heading) {
        push();
        current = { heading: heading, lines: [] };
      } else current.lines.push(line);
    });
    push();
    if (!sections.length && String(text || "").trim()) {
      sections.push({ id: uid("sec"), heading: "Guidance", body: String(text).trim() });
    }
    return sections;
  }

  function confirmBox(title, body, action, payload) {
    openDialog('<form class="dialog-card" id="confirm-form"><h2 id="dialog-title">' + esc(title) + "</h2><p>" + esc(body) + "</p>" +
      '<div class="chips"><button class="btn btn-clay" type="submit" data-action="confirm" data-confirm="' + esc(action) + '" data-payload="' + esc(payload || "") + '">Confirm</button>' +
      '<button class="btn btn-secondary" type="button" data-action="close-dialog">Cancel</button></div></form>');
  }

  function ask(text) {
    var question = String(text || "").trim();
    if (!question) return;
    var channel = activeChannel();
    if (!channel) {
      announce = "Turn on a simulated channel in Settings.";
      toast(announce);
      render();
      return;
    }
    if (!personById(state.askerId)) state.askerId = state.staff[0].id;
    var result = engine.answer(question, state.sops);
    var answered = !!result.answered;
    var safety = !!result.safety;
    var reason = !answered && safety ? "safety-gap" : safety ? "safety" : !answered ? "unanswered" : "";
    var entry = {
      id: uid("q"),
      text: question,
      channel: channel,
      staffId: state.askerId,
      locationId: state.locationId,
      at: new Date().toISOString(),
      answered: answered,
      say: result.say || "",
      sopId: result.sopId || "",
      citation: result.citation || "",
      safety: safety,
      escalated: !answered || safety,
      reason: reason,
      acked: false,
      draftSopId: ""
    };
    state.questions.push(entry);
    state.thread.push({ id: uid("m"), role: "user", text: question, at: entry.at, staffId: entry.staffId, channel: channel });
    state.thread.push({
      id: uid("m"),
      role: "bot",
      at: entry.at,
      channel: channel,
      locationId: entry.locationId,
      say: entry.say,
      answered: answered,
      sopId: entry.sopId,
      citation: entry.citation,
      safety: safety,
      escalated: entry.escalated,
      reason: reason,
      questionId: entry.id
    });
    state.channel = channel;
    save();
    scrollMode = "bottom";
    focusSelector = "#chat-input";
    announce = answered ? entry.say + " Cited from " + entry.citation : "No SOP covers that. Escalated to the shift manager.";
    render();
  }

  function readSopForm(form) {
    var headings = [].slice.call(form.querySelectorAll("[name='heading']"));
    var bodies = [].slice.call(form.querySelectorAll("[name='body']"));
    var sections = [];
    headings.forEach(function (heading, index) {
      var body = bodies[index] ? bodies[index].value.trim() : "";
      if (!body && !(heading.value || "").trim()) return;
      sections.push({ id: heading.getAttribute("data-id") || uid("sec"), heading: heading.value.trim() || "Guidance", body: body });
    });
    return {
      id: form.getAttribute("data-id") || "",
      qid: form.getAttribute("data-qid") || "",
      mode: form.getAttribute("data-mode"),
      title: fv(form, "title"),
      category: fv(form, "category") || "procedure",
      keywords: fv(form, "keywords").split(",").map(function (part) { return part.trim(); }).filter(Boolean),
      allergen: fc(form, "allergen") || fv(form, "category") === "allergen",
      safety: fc(form, "safety") || fv(form, "category") === "allergen",
      sections: sections.filter(function (section) { return section.body; })
    };
  }

  function onClick(event) {
    var btn = event.target.closest("[data-action]");
    if (!btn) return;
    var action = btn.getAttribute("data-action");
    if (action === "menu") {
      ui.sidebar = !ui.sidebar;
      render();
      return;
    }
    if (action === "close-menu") {
      ui.sidebar = false;
      render();
      return;
    }
    if (action === "close-dialog") {
      closeDialog();
      return;
    }
    if (action === "ask") {
      ask(btn.getAttribute("data-question"));
      return;
    }
    if (action === "channel") {
      if (btn.disabled) return;
      state.channel = btn.getAttribute("data-channel");
      save();
      render();
      return;
    }
    if (action === "ack") {
      var qid = btn.getAttribute("data-qid");
      state.questions.forEach(function (q) { if (q.id === qid) q.acked = true; });
      save();
      toast("Marked seen.");
      render();
      return;
    }
    if (action === "goto-sop") {
      location.hash = "#library/" + btn.getAttribute("data-sop");
      return;
    }
    if (action === "shift") {
      ui.checklistShift = btn.getAttribute("data-shift");
      render();
      return;
    }
    if (action === "edit-sop") {
      sopDialog(sopById(btn.getAttribute("data-sop")), "edit", null);
      return;
    }
    if (action === "delete-sop") {
      var victim = sopById(btn.getAttribute("data-sop"));
      confirmBox("Delete this SOP?", victim ? victim.title + " will leave the library on this browser." : "Delete this document?", "delete-sop", btn.getAttribute("data-sop"));
      return;
    }
    if (action === "draft-sop") {
      var source = state.questions.filter(function (q) { return q.id === btn.getAttribute("data-qid"); })[0];
      if (source) sopDialog(null, "create", source);
      return;
    }
    if (action === "add-section") {
      var wrap = document.getElementById("section-fields");
      if (!wrap) return;
      var field = document.createElement("fieldset");
      field.className = "section-edit";
      field.innerHTML = '<label>Heading<input name="heading" data-id="' + esc(uid("sec")) + '" value="Section"></label><label>Section text<textarea name="body"></textarea></label><button type="button" class="btn btn-secondary" data-action="remove-section">Remove section</button>';
      wrap.appendChild(field);
      return;
    }
    if (action === "remove-section") {
      var fieldset = btn.closest("fieldset");
      var parent = document.getElementById("section-fields");
      if (fieldset && parent && parent.querySelectorAll("fieldset").length > 1) fieldset.remove();
      return;
    }
    if (action === "edit-matrix") {
      var row = state.matrix.filter(function (item) { return item.id === btn.getAttribute("data-mid"); })[0];
      if (!row) return;
      openDialog('<form id="matrix-edit-form" class="dialog-card" data-id="' + esc(row.id) + '"><h2 id="dialog-title">Edit matrix row</h2><label>Item<input name="item" required value="' + esc(row.item) + '"></label><label>Contains<input name="contains" required value="' + esc(row.contains) + '"></label><label>Notes<textarea name="notes" required>' + esc(row.notes) + '</textarea></label><div class="chips"><button class="btn btn-primary" type="submit">Save row</button><button class="btn btn-secondary" type="button" data-action="close-dialog">Cancel</button></div></form>');
      return;
    }
    if (action === "delete-matrix") {
      confirmBox("Delete this matrix row?", "Crew will no longer see it in the allergen chart.", "delete-matrix", btn.getAttribute("data-mid"));
      return;
    }
    if (action === "remove-staff") {
      var member = personById(btn.getAttribute("data-staff"));
      confirmBox("Remove this person?", member ? member.name + " will leave the team list on this browser." : "Remove?", "remove-staff", btn.getAttribute("data-staff"));
      return;
    }
    if (action === "toggle-channel") {
      var id = btn.getAttribute("data-channel");
      state.channels[id] = !state.channels[id];
      if (!state.channels[state.channel]) state.channel = activeChannel();
      save();
      render();
      return;
    }
    if (action === "reset-demo") {
      confirmBox("Reset demo data?", "This restores Hearth & Rye sample SOPs, staff, checklists, and question history on this browser. Waitlist notes on the marketing page stay.", "reset", "");
      return;
    }
    if (action === "retake") {
      ui.quizResult = null;
      render();
      return;
    }
    if (action === "confirm") {
      event.preventDefault();
      runConfirm(btn.getAttribute("data-confirm"), btn.getAttribute("data-payload"));
    }
  }

  function runConfirm(action, payload) {
    if (action === "reset") {
      Object.keys(ui.photos).forEach(function (key) { URL.revokeObjectURL(ui.photos[key]); });
      ui.photos = {};
      state = freshState();
      save();
      closeDialog();
      toast("Demo data restored.");
      scrollMode = "top";
      render();
      return;
    }
    if (action === "delete-sop") {
      state.sops = state.sops.filter(function (sop) { return sop.id !== payload; });
      save();
      closeDialog();
      if (location.hash.indexOf(payload) !== -1) location.hash = "#library";
      else render();
      toast("SOP removed.");
      return;
    }
    if (action === "delete-matrix") {
      state.matrix = state.matrix.filter(function (row) { return row.id !== payload; });
      save();
      closeDialog();
      render();
      return;
    }
    if (action === "remove-staff") {
      state.staff = state.staff.filter(function (p) { return p.id !== payload; });
      if (!personById(state.askerId) && state.staff[0]) state.askerId = state.staff[0].id;
      save();
      closeDialog();
      render();
    }
  }

  function onSubmit(event) {
    var form = event.target;
    if (form.id === "chat-form") {
      event.preventDefault();
      var input = document.getElementById("chat-input");
      ask(input.value);
      return;
    }
    if (form.id === "paste-form") {
      event.preventDefault();
      var body = fv(form, "body");
      if (body.length < 40) {
        toast("Paste at least a short paragraph so crew have something to read.");
        return;
      }
      var sections = parseSections(body);
      var title = fv(form, "title") || (sections[0] ? sections[0].heading : "Untitled SOP");
      if (title === "Guidance" && sections[0]) title = sections[0].body.slice(0, 64);
      var category = fv(form, "category") || "procedure";
      state.sops.unshift({
        id: uid("sop"),
        title: title,
        category: category,
        updated: "Added in this demo",
        owner: "You",
        keywords: keywordsFrom(title + " " + body).split(", ").filter(Boolean),
        allergen: category === "allergen",
        safety: category === "allergen",
        sections: sections,
        replies: [],
        facts: []
      });
      save();
      toast("SOP added.");
      location.hash = "#library/" + state.sops[0].id;
      return;
    }
    if (form.id === "sop-form") {
      event.preventDefault();
      var data = readSopForm(form);
      var error = document.getElementById("sop-error");
      var total = data.sections.reduce(function (n, section) { return n + section.body.length; }, 0);
      if (!data.title || !data.sections.length || total < 40) {
        error.hidden = false;
        error.textContent = "Add a title and at least a short section (40 characters) so the answer is real.";
        return;
      }
      if (!data.keywords.length) data.keywords = keywordsFrom(data.title).split(", ").filter(Boolean);
      if (data.mode === "edit") {
        var existing = sopById(data.id);
        if (existing) {
          existing.title = data.title;
          existing.category = data.category;
          existing.keywords = data.keywords;
          existing.allergen = data.allergen;
          existing.safety = data.safety;
          existing.sections = data.sections;
          existing.updated = "Edited in this demo";
        }
      } else {
        var created = {
          id: uid("sop"),
          title: data.title,
          category: data.category,
          updated: "Added in this demo",
          owner: "You",
          keywords: data.keywords,
          allergen: data.allergen,
          safety: data.safety,
          sections: data.sections,
          replies: [],
          facts: []
        };
        state.sops.unshift(created);
        if (data.qid) {
          var source = state.questions.filter(function (q) { return q.id === data.qid; })[0];
          var key = source ? normQuestion(source.text) : "";
          state.questions.forEach(function (q) {
            if (!q.answered && !q.draftSopId && normQuestion(q.text) === key) q.draftSopId = created.id;
          });
        }
      }
      save();
      closeDialog();
      toast("SOP saved. Ask the question again in Crew Chat to try the match.");
      render();
      return;
    }
    if (form.id === "matrix-form") {
      event.preventDefault();
      state.matrix.push({ id: uid("mx"), item: fv(form, "item"), contains: fv(form, "contains"), notes: fv(form, "notes") });
      save();
      toast("Row added.");
      render();
      return;
    }
    if (form.id === "matrix-edit-form") {
      event.preventDefault();
      var mid = form.getAttribute("data-id");
      state.matrix.forEach(function (row) {
        if (row.id !== mid) return;
        row.item = fv(form, "item");
        row.contains = fv(form, "contains");
        row.notes = fv(form, "notes");
      });
      save();
      closeDialog();
      render();
      return;
    }
    if (form.id === "quiz-form") {
      event.preventDefault();
      var sop = sopById(form.getAttribute("data-sop"));
      if (!sop) return;
      var questions = quizFor(sop);
      var picks = [];
      var missing = false;
      var score = 0;
      questions.forEach(function (q, i) {
        var picked = form.querySelector("input[name='qq-" + i + "']:checked");
        if (!picked) { missing = true; picks.push(null); return; }
        var value = Number(picked.value);
        picks.push(value);
        if (value === q.answer) score++;
      });
      var quizError = document.getElementById("quiz-error");
      if (missing) {
        quizError.hidden = false;
        quizError.textContent = "Answer every question before submitting.";
        return;
      }
      var staffId = fv(form, "staff");
      var person = personById(staffId);
      if (person) {
        person.quizzes = person.quizzes || {};
        var prev = person.quizzes[sop.id];
        person.quizzes[sop.id] = {
          score: prev ? Math.max(prev.score, score) : score,
          total: questions.length,
          passed: score === questions.length || !!(prev && prev.passed),
          at: new Date().toISOString()
        };
      }
      ui.quizStaff = staffId;
      ui.quizResult = { sopId: sop.id, score: score, total: questions.length, picks: picks };
      save();
      announce = "Quiz score " + score + " of " + questions.length + ".";
      render();
      return;
    }
    if (form.id === "staff-form") {
      event.preventDefault();
      var kind = fv(form, "kind") || "crew";
      state.staff.push({
        id: uid("st"),
        name: fv(form, "name"),
        role: fv(form, "role"),
        locationId: kind === "owner" ? "all" : fv(form, "location"),
        kind: kind,
        quizzes: {},
        started: kind === "new" ? new Date().toISOString() : ""
      });
      save();
      toast("Added to the team.");
      scrollMode = "top";
      render();
      return;
    }
    if (form.id === "settings-form") {
      event.preventDefault();
      state.brand.name = fv(form, "brand") || state.brand.name;
      state.locations.forEach(function (loc) {
        var named = fv(form, "loc-" + loc.id);
        if (named) loc.name = named;
      });
      save();
      toast("Names saved.");
      render();
      return;
    }
    if (form.id === "confirm-form") event.preventDefault();
  }

  function onChange(event) {
    var target = event.target;
    if (target.id === "location-switch") {
      state.locationId = target.value;
      save();
      render();
      return;
    }
    if (target.id === "asker-switch") {
      state.askerId = target.value;
      save();
      return;
    }
    if (target.id === "quiz-staff") {
      ui.quizStaff = target.value;
      return;
    }
    if (target.id === "sop-search") {
      ui.libraryQuery = target.value;
      caret = target.selectionStart;
      focusSelector = "#sop-search";
      render();
      return;
    }
    if (target.hasAttribute("data-check")) {
      var itemId = target.getAttribute("data-check");
      var day = dayKey(new Date());
      var key = day + "|" + state.locationId + "|" + ui.checklistShift;
      state.completions[key] = state.completions[key] || {};
      var rec = state.completions[key][itemId] || { done: false, photoName: "" };
      rec.done = target.checked;
      rec.at = new Date().toISOString();
      state.completions[key][itemId] = rec;
      save();
      focusSelector = "#check-" + itemId;
      render();
      return;
    }
    if (target.hasAttribute("data-photo")) {
      var file = target.files && target.files[0];
      if (!file) return;
      if (file.type && file.type.indexOf("image/") !== 0) {
        toast("Choose an image file.");
        return;
      }
      var photoId = target.getAttribute("data-photo");
      var photoDay = dayKey(new Date());
      var photoKey = photoDay + "|" + state.locationId + "|" + ui.checklistShift;
      state.completions[photoKey] = state.completions[photoKey] || {};
      var photoRec = state.completions[photoKey][photoId] || { done: false, photoName: "" };
      photoRec.photoName = file.name || "photo";
      photoRec.done = true;
      photoRec.at = new Date().toISOString();
      state.completions[photoKey][photoId] = photoRec;
      var blobKey = photoKey + "|" + photoId;
      if (ui.photos[blobKey]) URL.revokeObjectURL(ui.photos[blobKey]);
      ui.photos[blobKey] = URL.createObjectURL(file);
      save();
      toast("Photo proof saved as a placeholder name.");
      render();
    }
  }

  function init() {
    if (!engine || !seedApi) {
      document.getElementById("main").textContent = "The demo scripts did not load.";
      return;
    }
    state = load();
    if (!state.thread) state.thread = [];
    if (!state.completions) state.completions = {};
    if (!state.channels) state.channels = { whatsapp: true, sms: true, slack: true };
    render();
    document.body.addEventListener("click", onClick);
    document.body.addEventListener("submit", onSubmit);
    document.body.addEventListener("change", onChange);
    document.body.addEventListener("input", function (event) {
      if (event.target.id === "sop-search") onChange(event);
    });
    window.addEventListener("hashchange", function () {
      ui.sidebar = false;
      scrollMode = "top";
      focusSelector = "#view-title";
      render();
      window.scrollTo(0, 0);
    });
    var dialog = document.getElementById("dialog");
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  }

  init();
})();
