// Progressive enhancement for Jon Turalinski's public practice website.
// Zero external dependencies; everything works cleanly with JavaScript disabled.

(function () {
  document.documentElement.classList.add("js");

  // 1. Mobile navigation drawer: close on link click, Escape, focus exit, or outside click
  var mob = document.querySelector(".mob");
  if (mob) {
    var summary = mob.querySelector("summary");
    mob.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mob.open = false;
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mob.open) {
        mob.open = false;
        if (summary) summary.focus();
      }
    });
    mob.addEventListener("focusout", function (e) {
      if (mob.open && e.relatedTarget && !mob.contains(e.relatedTarget)) {
        mob.open = false;
      }
    });
    document.addEventListener("click", function (e) {
      if (mob.open && !mob.contains(e.target)) {
        mob.open = false;
      }
    });
  }

  // 2. Interactive tabs (Athletes self-talk / Coaches athlete picker)
  var tabs = document.querySelector(".pick .tabs");
  if (tabs) {
    var buttons = Array.prototype.slice.call(document.querySelectorAll(".pick button"));
    var answers = Array.prototype.slice.call(document.querySelectorAll(".ans"));
    tabs.hidden = false;
    function show(idx) {
      buttons.forEach(function (btn, i) {
        btn.setAttribute("aria-pressed", String(i === idx));
      });
      answers.forEach(function (ans, i) {
        ans.hidden = i !== idx;
      });
    }
    buttons.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        show(i);
      });
    });
    show(0);
  }

  // 3. EFT: two-chair interactive walkthrough
  var sw = document.getElementById("sw");
  if (sw) {
    var lines = [
      ["a", "You blew it. Everyone saw.", "This is the athlete\u2019s own inner voice, not another person. It is often harsher than we would be with anyone else."],
      ["b", "I know. I feel sick about it.", "Now from the other chair: what is it like to hear that?"],
      ["a", "I\u2019m scared we\u2019ll mess up again. So I keep on you.", "Back again. Sometimes there is worry under the criticism."],
      ["b", "I get that you\u2019re scared. But I tighten up when you talk to me like that.", "The athlete starts to answer back."],
      ["b", "I need you on my side.", "And says what is needed. Real sessions take more time, and go their own way."],
    ];
    var idx = 0;
    var chairA = document.querySelector(".chair.a");
    var chairB = document.querySelector(".chair.b");
    var cue = document.getElementById("cue");
    var ctl = document.querySelector(".ctl");
    if (ctl) ctl.hidden = false;
    function drawChair() {
      var item = lines[idx];
      var who = item[0];
      var text = item[1];
      var note = item[2];
      var on = who === "a" ? chairA : chairB;
      var off = who === "a" ? chairB : chairA;
      if (idx === 0 && chairB) chairB.querySelector("p").textContent = "\u2026";
      if (on) {
        on.querySelector("p").textContent = text;
        on.classList.add("on");
      }
      if (off) off.classList.remove("on");
      if (cue) {
        cue.textContent = (who === "a" ? "The critic: " : "The athlete: ") + note;
      }
      sw.textContent =
        idx === lines.length - 1
          ? "Start again"
          : lines[idx + 1][0] === who
            ? "Keep going"
            : "Switch chairs";
    }
    sw.addEventListener("click", function () {
      idx = (idx + 1) % lines.length;
      drawChair();
    });
    drawChair();
  }

  // 4. Interactive 3-tap Check-in preview on /check-in (local only, saves nothing)
  var sandbox = document.querySelector("[data-checkin-sandbox]");
  if (sandbox) {
    var steps = [
      {
        eyebrow: "Sleep · 1 of 3",
        q: "How rested do you feel?",
        opts: ["Well rested", "Rested", "Okay", "Tired", "Exhausted"],
      },
      {
        eyebrow: "Stress · 2 of 3",
        q: "How stressed do you feel?",
        opts: ["Calm", "Mostly calm", "In between", "Stressed", "Very stressed"],
      },
      {
        eyebrow: "My goal · 3 of 3",
        q: "Ten minutes of breathing before bed",
        opts: ["Done", "Partly", "Didn't do it"],
      },
    ];
    var stepIdx = 0;
    var picked = [];
    var progFill = sandbox.querySelector("[data-sb-prog]");
    var eyebrowEl = sandbox.querySelector("[data-sb-eyebrow]");
    var titleEl = sandbox.querySelector("[data-sb-title]");
    var optsWrap = sandbox.querySelector("[data-sb-opts]");
    var resetBtn = sandbox.querySelector("[data-sb-reset]");
    var liveEl = sandbox.querySelector("[data-sb-live]");
    var capEl = document.querySelector("[data-sb-caption]");
    if (capEl) capEl.textContent = "Interactive preview. Tap any option; nothing is saved or sent.";
    if (titleEl) titleEl.setAttribute("tabindex", "-1");

    function renderSandbox(shouldFocus) {
      if (!optsWrap || !titleEl || !eyebrowEl) return;
      if (stepIdx >= steps.length) {
        if (progFill) progFill.style.width = "100%";
        eyebrowEl.textContent = "Preview complete";
        titleEl.textContent = "That’s the whole check-in.";
        if (liveEl) liveEl.textContent = "Preview complete. Nothing was saved or sent.";
        optsWrap.innerHTML = "";
        picked.forEach(function (entry) {
          var row = document.createElement("div");
          row.className = "sandbox-opt is-picked";
          row.textContent = entry.label + ": " + entry.val;
          optsWrap.appendChild(row);
        });
        if (resetBtn) resetBtn.hidden = false;
        if (shouldFocus) titleEl.focus({ preventScroll: true });
        return;
      }
      var cur = steps[stepIdx];
      if (progFill) progFill.style.width = Math.round(((stepIdx + 1) / steps.length) * 100) + "%";
      eyebrowEl.textContent = cur.eyebrow;
      titleEl.textContent = cur.q;
      if (liveEl && shouldFocus) liveEl.textContent = cur.eyebrow + ". " + cur.q;
      optsWrap.innerHTML = "";
      cur.opts.forEach(function (label) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "sandbox-opt";
        b.textContent = label;
        b.addEventListener("click", function () {
          picked.push({ label: cur.eyebrow.split(" · ")[0], val: label });
          stepIdx++;
          renderSandbox(true);
        });
        optsWrap.appendChild(b);
      });
      if (resetBtn) resetBtn.hidden = stepIdx === 0;
      if (shouldFocus) titleEl.focus({ preventScroll: true });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        stepIdx = 0;
        picked = [];
        renderSandbox(true);
      });
    }
    renderSandbox(false);
  }

  // 5. Dynamic topic list on /book when role changes
  var bookRole = document.getElementById("book-role");
  var bookTopic = document.getElementById("book-topic");
  if (bookRole && bookTopic) {
    var topicMap = {
      parent: [
        "Support for my teen athlete",
        "Fees and insurance coverage",
        "Parent talk for our club",
        "General question",
      ],
      athlete: [
        "Talking with Jon (1-to-1)",
        "How therapy and EFT work",
        "The daily check-in app",
        "Privacy and consent",
      ],
      coach: [
        "Coach education session for our club",
        "Supporting an athlete safely",
        "One-page coach card",
      ],
      club_director: [
        "Parent information session for our club",
        "Coach session for our club",
        "Questions from our board",
      ],
    };
    function syncBookTopics() {
      var list = topicMap[bookRole.value] || topicMap.parent;
      var cur = bookTopic.value;
      bookTopic.innerHTML = "";
      list.forEach(function (t) {
        var opt = document.createElement("option");
        opt.value = t;
        opt.textContent = t;
        if (t === cur) opt.selected = true;
        bookTopic.appendChild(opt);
      });
    }
    bookRole.addEventListener("change", syncBookTopics);
    syncBookTopics();
  }

  // 6. Print button on printable sheets
  var printBtn = document.getElementById("print-btn");
  if (printBtn) {
    printBtn.hidden = false;
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }
})();
