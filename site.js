document.documentElement.classList.add('js');
const $ = q => document.querySelector(q);
const $$ = q => [...document.querySelectorAll(q)];

// Mobile menu closes when tapping an in-page link
$$('.mob a').forEach(link => {
  link.addEventListener('click', () => {
    const mob = $('.mob');
    if (mob) mob.open = false;
  });
});

// Interactive tabs (Athletes self-talk / Coaches athlete picker)
const tabs = $('.pick .tabs');
if (tabs) {
  const buttons = $$('.pick button');
  const answers = $$('.ans');
  tabs.hidden = false;
  const show = idx => {
    buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === idx)));
    answers.forEach((ans, i) => { ans.hidden = i !== idx; });
  };
  buttons.forEach((btn, i) => { btn.onclick = () => show(i); });
  show(0);
}

// EFT: switch chairs example
const sw = $('#sw');
if (sw) {
  const lines = [
    ['a', 'You blew it. Everyone saw.', 'This is the athlete\u2019s own inner voice, not another person. It is often harsher than we would be with anyone else.'],
    ['b', 'I know. I feel sick about it.', 'Now from the other chair: what is it like to hear that?'],
    ['a', 'I\u2019m scared we\u2019ll mess up again. So I keep on you.', 'Back again. Sometimes there is worry under the criticism.'],
    ['b', 'I get that you\u2019re scared. But I tighten up when you talk to me like that.', 'The athlete starts to answer back.'],
    ['b', 'I need you on my side.', 'And says what is needed. Real sessions take more time, and go their own way.']
  ];
  let idx = 0;
  const chairA = $('.chair.a');
  const chairB = $('.chair.b');
  const cue = $('#cue');
  const ctl = $('.ctl');
  if (ctl) ctl.hidden = false;
  const draw = () => {
    const [who, text, note] = lines[idx];
    const on = who === 'a' ? chairA : chairB;
    const off = who === 'a' ? chairB : chairA;
    if (idx === 0) chairB.querySelector('p').textContent = '\u2026';
    on.querySelector('p').textContent = text;
    on.classList.add('on');
    off.classList.remove('on');
    cue.innerHTML = `<span class="vh">${who === 'a' ? 'The critic' : 'The athlete'} says: ${text}</span> ${note}`;
    sw.textContent = idx === lines.length - 1 ? 'Start again' : lines[idx + 1][0] === who ? 'Keep going' : 'Switch chairs';
  };
  sw.onclick = () => {
    idx = (idx + 1) % lines.length;
    draw();
  };
  draw();
}

// Directors: optional season budget estimator
const range = $('#n');
if (range) {
  const countEl = $('#c');
  const outEl = $('#o');
  const briefEl = $('#brief');
  const param = new URLSearchParams(location.search).get('n');
  if (param) {
    const parsed = parseInt(param, 10);
    if (!Number.isNaN(parsed)) range.value = String(Math.min(60, Math.max(5, parsed)));
  }
  const update = () => {
    const sessions = parseInt(range.value, 10) || 20;
    const money = '$' + (sessions * 175).toLocaleString('en-CA');
    if (countEl) countEl.textContent = String(sessions);
    if (outEl) outEl.textContent = money;
    range.setAttribute('aria-valuetext', `${sessions} sessions, ${money}`);
    if (briefEl) briefEl.href = 'board-brief.html?n=' + sessions;
  };
  range.oninput = update;
  update();
}

// Board brief: read ?n= query parameter
const briefQty = $('#q');
if (briefQty) {
  const param = parseInt(new URLSearchParams(location.search).get('n'), 10);
  const sessions = Number.isNaN(param) ? 20 : Math.min(60, Math.max(5, param));
  const money = '$' + (sessions * 175).toLocaleString('en-CA');
  briefQty.textContent = String(sessions);
  const totalEl = $('#t');
  const motionEl = $('#u');
  if (totalEl) totalEl.textContent = money;
  if (motionEl) motionEl.textContent = money;
  const backLink = $('.sheet-bar a');
  if (backLink) backLink.href = 'directors.html?n=' + sessions;
}

// Print button on printable sheets
const printBtn = $('#print-btn');
if (printBtn) {
  printBtn.onclick = () => window.print();
}

// Contact note helper (runs locally in browser, nothing saved or sent)
const form = $('.msg');
if (form) {
  const roles = {
    parents: ['parent', ['support for my teen athlete', 'fees and insurance', 'a parent session for our club']],
    athletes: ['athlete', ['something on my mind', 'how therapy works', 'the between-session check-in', 'how Emotion-Focused Therapy works']],
    coaches: ['coach', ['a coach session for our club', 'supporting an athlete on my team', 'sharing Jon\u2019s contact card with families']],
    directors: ['club director', ['a parent information session for our club', 'a coach session and family contact sheet', 'questions from our board']]
  };
  const who = $('#who');
  const why = $('#why');
  const note = $('#note');
  const said = $('#said');
  const copyBtn = $('#copy');
  const goLink = $('#go');
  who.innerHTML = Object.entries(roles).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('');
  who.value = roles[form.dataset.role] ? form.dataset.role : 'parents';
  let last = '';
  const write = () => {
    const label = roles[who.value][0];
    const next = `I\u2019m ${label === 'athlete' ? 'an' : 'a'} ${label}. I\u2019d like to book the free 15-minute call to talk about ${why.value}.`;
    if (!last) {
      note.value = `Hi Jon,\n\n${next}\n\nGood times to reach me: \n\nThanks,\n`;
    } else if (note.value.includes(last)) {
      note.value = note.value.replace(last, () => next);
    } else {
      return;
    }
    last = next;
  };
  const fill = (initial = false) => {
    why.innerHTML = roles[who.value][1].map(item => `<option>${item}</option>`).join('');
    if (initial && form.dataset.topic && roles[who.value][1].includes(form.dataset.topic)) {
      why.value = form.dataset.topic;
    }
    write();
  };
  who.onchange = () => fill(false);
  why.onchange = write;
  fill(true);
  form.hidden = false;
  form.onsubmit = e => e.preventDefault();
  copyBtn.onclick = async () => {
    if (goLink) goLink.hidden = false;
    try {
      await navigator.clipboard.writeText(note.value);
      said.textContent = 'Copied. Now open Jon\u2019s Psychology Today page and paste it in.';
    } catch {
      note.focus();
      note.select();
      said.textContent = 'Your note is selected. Copy it, then paste it on Jon\u2019s page.';
    }
  };
}
