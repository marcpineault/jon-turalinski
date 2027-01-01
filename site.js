document.documentElement.classList.add('js');
const $ = q => document.querySelector(q);
const $$ = q => [...document.querySelectorAll(q)];

// Mobile menu: close on link click, Escape, focus exit, or outside click
const mob = $('.mob');
if (mob) {
  const summary = mob.querySelector('summary');
  $$('.mob a').forEach(link => {
    link.addEventListener('click', () => { mob.open = false; });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mob.open) {
      mob.open = false;
      if (summary) summary.focus();
    }
  });
  mob.addEventListener('focusout', e => {
    if (mob.open && e.relatedTarget && !mob.contains(e.relatedTarget)) {
      mob.open = false;
    }
  });
  document.addEventListener('click', e => {
    if (mob.open && !mob.contains(e.target)) {
      mob.open = false;
    }
  });
}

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

// Print button on printable sheets (hidden until JS loads)
const printBtn = $('#print-btn');
if (printBtn) {
  printBtn.hidden = false;
  printBtn.onclick = () => window.print();
}

// Contact note helper (runs locally in browser, nothing saved or sent)
const form = $('.msg');
if (form) {
  const roles = {
    parents: ['parent', ['support for my teen', 'fees and insurance', 'a parent talk for our club']],
    athletes: ['athlete', ['talking with Jon', 'how therapy works', 'how EFT works', 'the check-in tool']],
    coaches: ['coach', ['a coach talk for our club', 'supporting an athlete', 'the coach card']],
    directors: ['club director', ['a parent talk for our club', 'a coach talk for our club', 'questions from our board']]
  };
  const who = $('#who');
  const why = $('#why');
  const note = $('#note');
  const said = $('#said');
  const copyBtn = $('#copy');
  const resetBtn = $('#reset-note');
  const goLink = $('#go');
  const defaultStatus = 'Change anything you like. Nothing you type here is saved or sent.';
  let custom = false;

  who.innerHTML = Object.entries(roles).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('');
  who.value = roles[form.dataset.role] ? form.dataset.role : 'parents';

  const template = () => {
    const label = roles[who.value][0];
    const line = `I\u2019m ${label === 'athlete' ? 'an' : 'a'} ${label}. I\u2019d like to request a free 15-minute call about ${why.value}.`;
    return `Hi Jon,\n\n${line}\n\nGood times to reach me: \n\nThanks,\n`;
  };

  const applyTemplate = () => {
    note.value = template();
    custom = false;
    if (resetBtn) resetBtn.hidden = true;
    said.textContent = defaultStatus;
  };

  const fillTopics = (initial = false) => {
    why.innerHTML = roles[who.value][1].map(item => `<option>${item}</option>`).join('');
    if (initial && form.dataset.topic && roles[who.value][1].includes(form.dataset.topic)) {
      why.value = form.dataset.topic;
    }
    if (custom) {
      said.textContent = 'Your custom note was kept. Choose Reset note to use the new selection.';
    } else {
      applyTemplate();
    }
  };

  who.onchange = () => fillTopics(false);
  why.onchange = () => {
    if (custom) {
      said.textContent = 'Your custom note was kept. Choose Reset note to use the new selection.';
    } else {
      applyTemplate();
    }
  };
  note.addEventListener('input', () => {
    custom = true;
    if (resetBtn) resetBtn.hidden = false;
    said.textContent = defaultStatus;
  });
  if (resetBtn) {
    resetBtn.onclick = () => {
      applyTemplate();
      note.focus();
    };
  }

  fillTopics(true);
  form.hidden = false;
  form.onsubmit = e => e.preventDefault();
  copyBtn.onclick = async () => {
    if (goLink) goLink.hidden = false;
    try {
      await navigator.clipboard.writeText(note.value);
      said.textContent = 'Copied. Open Jon\u2019s Psychology Today page and paste it in.';
    } catch {
      note.focus();
      note.select();
      said.textContent = 'Your note is selected. Copy it, then paste it on Jon\u2019s page.';
    }
  };
}
