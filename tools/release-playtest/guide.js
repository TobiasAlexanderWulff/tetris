const sections = ['runde', 'ton', 'notizen'];
const areas = [
  'Hochformat und Gesten',
  'Pause und Querformat',
  'Spielende und Neustart',
  'Handylautsprecher',
  'Kopfhörer',
];
const key = 'release-test:m6:v2.0.0';
/** Find a control on the local playtest page. */
const $ = (id) => document.getElementById(id);
const tracks = [...document.querySelectorAll('audio')];
const device = $('device'),
  notes = $('notes'),
  report = $('report'),
  statusLine = $('status');
const answers = new Map();

/** Keep optional feedback on this device. A denied storage permission still permits copying. */
function save() {
  report.hidden = true;
  statusLine.textContent = '';
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        device: device.value,
        notes: notes.value,
        answers: Object.fromEntries(answers),
      }),
    );
  } catch {
    statusLine.textContent = 'Speichern ist blockiert. Kopiere deine Notizen vor dem Verlassen.';
  }
}

/** Restore only known text and ratings, never a successful result by default. */
function initialize() {
  let fields = {};
  try {
    fields = JSON.parse(localStorage.getItem(key)) ?? {};
  } catch {}
  device.value = typeof fields.device === 'string' ? fields.device : '';
  notes.value = typeof fields.notes === 'string' ? fields.notes : '';
  for (const name of areas) {
    const row = document.createElement('div'),
      label = document.createElement('b'),
      group = document.createElement('div');
    row.className = 'choice';
    label.textContent = name;
    group.className = 'toggle';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', name);
    const choices = ['Offen', 'Passt', 'Problem'];
    answers.set(name, choices.includes(fields.answers?.[name]) ? fields.answers[name] : 'Offen');
    for (const choice of choices) {
      const button = document.createElement('button');
      button.textContent = choice;
      button.setAttribute('aria-pressed', String(choice === answers.get(name)));
      button.onclick = () => {
        answers.set(name, choice);
        for (const candidate of group.children)
          candidate.setAttribute('aria-pressed', String(candidate === button));
        save();
      };
      group.append(button);
    }
    row.append(label, group);
    $('checks').append(row);
  }
  device.oninput = notes.oninput = save;
}

/** Only play one example at a time, and only after the user presses play. */
function silence() {
  for (const track of tracks) track.pause();
}

/** Use the hash for back navigation without changing the game URL. */
function show() {
  const requested = location.hash.slice(1);
  const current = sections.includes(requested) ? requested : 'runde';
  silence();
  for (const section of sections) $(section).hidden = section !== current;
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === '#' + current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (location.hash) document.querySelector('nav').scrollIntoView();
}

/** Provide a selectable fallback for mobile browsers without clipboard access over local HTTP. */
async function copyFeedback() {
  report.value = [
    'Spieltest v2.0.0 · M6',
    device.value.trim() || 'Gerät offen',
    ...Array.from(answers, ([area, answer]) => area + ' – ' + answer),
    notes.value.trim(),
  ]
    .join('\n')
    .trim();
  report.hidden = false;
  report.focus();
  report.select();
  report.setSelectionRange(0, report.value.length);
  let copied = false;
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(report.value);
      copied = true;
    } else copied = document.execCommand('copy');
  } catch {}
  statusLine.textContent = copied
    ? 'Kopiert. Du kannst den Text jetzt im Chat einfügen.'
    : 'Der Text ist markiert. Wähle Kopieren und füge ihn im Chat ein.';
}
for (const track of tracks)
  track.onplay = () => {
    for (const other of tracks) if (track !== other) other.pause();
  };
for (const button of document.querySelectorAll('[data-mix]'))
  button.onclick = () => {
    silence();
    for (const choice of document.querySelectorAll('[data-mix]'))
      choice.setAttribute('aria-pressed', String(choice === button));
    $('pieces').src =
      button.dataset.mix === 'mit'
        ? '/check/m5-mit-steinmotiven.mp3'
        : '/check/m5-ohne-steinmotive.mp3';
    $('pieces').load();
  };
$('copy').onclick = copyFeedback;
window.addEventListener('hashchange', show);
window.addEventListener('pagehide', silence);
initialize();
show();
