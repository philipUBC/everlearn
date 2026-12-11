import {languages, scenarios, translate} from './words.js';

export const byId = id => document.getElementById(id);
export const icon = name => `<svg aria-hidden="true" focusable="false"><use href="./icons.svg#${name}"></use></svg>`;

// Only fixed interface copy is templated. Location and messages use textContent.
export function panel(title, content, {t, practice}, full = false) {
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-labelledby', 'panel-title');
  dialog.classList.toggle('full', full);
  dialog.innerHTML = `
    <div class="panel-head">
      <h2 id="panel-title">${practice ? t.training + ' · ' : ''}${title}</h2>
      <button id="close" autofocus>${icon('X')}${t.close}</button>
    </div>
    <div class="panel-body">${content}</div>`;
  document.body.append(dialog);
  byId('close').onclick = () => dialog.close();
  dialog.addEventListener('close', () => dialog.remove(), {once:true});
  dialog.showModal();
  return dialog;
}

export function choices(column) {
  return scenarios.map((row, index) => `<option value="${index}">${row[column]}</option>`).join('');
}

export function messagePanel(ui, withLocation, controls) {
  const {t, practice, column} = ui;
  const dialog = panel(withLocation ? t.location : t.friends, `
    <label for="situation">${t.situation}</label>
    <select id="situation" autocomplete="off"><option value="">${t.general}</option>${choices(column)}</select>
    <p>${practice ? t.simulation : t.snapshot}</p>
    <div class="actions">
      <button id="locate" class="green">${icon('LocateFixed')}${practice ? t.mockLocate : t.locate}</button>
      <button id="clear" hidden>${icon('Trash2')}${t.clear}</button>
    </div>
    <p role="status" id="fix"></p>
    <h3>${t.preview}</h3>
    <div id="preview" tabindex="0" translate="no" aria-live="polite"></div>
    ${controls}
    <p role="status" id="feedback"></p>`, ui);
  const preview = byId('preview');
  const feedback = byId('feedback');
  const situation = byId('situation');
  let snapshot = '';
  function render() {
    const row = scenarios[situation.value];
    const chinese = column === 1 ? '我需要帮助！请尽快联系我。' : '我需要幫助！請盡快聯絡我。';
    const prefix = practice ? '[練習 / PRACTICE ONLY]\n' : '';
    const zh = document.createElement('span');
    zh.lang = column === 1 ? 'zh-Hans' : 'zh-Hant';
    zh.textContent = (row ? row[column === 1 ? 1 : 0] : '') + chinese;
    const en = document.createElement('span');
    en.lang = 'en';
    en.textContent = (row ? row[2] + ' ' : '') + 'Please help me. Contact me as soon as possible.';
    preview.replaceChildren(prefix, zh, '\n', en, snapshot);
    feedback.textContent = '';
  }
  situation.onchange = render;
  render();
  return {
    dialog, preview, feedback, locate: byId('locate'), clear: byId('clear'), fix: byId('fix'),
    setSnapshot(text) {
      snapshot = text ? '\n\n' + text : '';
      render();
    }
  };
}

function tile(id, symbol, title, hint, color = '') {
  return `<button class="tile ${color}" id="${id}">
    <span class="symbol">${icon(symbol)}</span>
    <span><strong>${title}</strong><span class="hint">${hint}</span></span>
  </button>`;
}

export function mount(practice, bind) {
  if (window.self !== window.top) {
    document.body.replaceChildren();
    return;
  }
  let lang = languages.find(code => code === location.hash.slice(1)) || 'zh-Hant';
  let large = false;
  function render() {
    const column = languages.indexOf(lang);
    const t = translate(lang);
    const ui = {practice, t, column, lang};
    const heading = practice ? t.training : t.main;
    document.title = 'EverLearn SOS · ' + heading;
    document.documentElement.lang = lang;
    document.body.innerHTML = `
      <header>
        <div class="wrap bar">
          <div class="brand">${icon('BookOpen')}<span>知學</span> EverLearn <b>SOS</b></div>
          <div class="tools">
            <button id="size" aria-pressed="${large}" aria-label="${large ? 'A− ' + t.standard : 'A+ ' + t.enlarge}">A${large ? '−' : '+'}</button>
            <label class="language">${icon('Globe')}
              <select id="language" aria-label="${t.language}" autocomplete="off">
                <option lang="zh-Hant" value="zh-Hant">繁體中文</option>
                <option lang="zh-Hans" value="zh-Hans">简体中文</option>
                <option lang="en" value="en">English</option>
              </select>${icon('ChevronDown')}
            </label>
            ${practice ? `<button id="exit">${icon('X')}${t.exit}</button>` :
              `<a id="practice" href="./practice.html#${lang}">${icon('GraduationCap')}${t.practice}</a>`}
          </div>
        </div>
      </header>
      <main class="wrap">
        <div class="intro">
          <div><div class="place">${icon(practice ? 'GraduationCap' : 'MapPin')}${practice ? t.practice : t.place}</div>
            <h1>${heading}</h1>
            <p>${practice ? t.simulation : t.intro}</p>
          </div>
          <img src="./harbour.webp" width="1280" height="225" alt="">
        </div>
        <p id="offline" role="status" hidden>${t.off}</p>
        ${practice ? '<button class="emergency" id="call">' : '<a class="emergency" href="tel:911">'}
          <span class="handset">${icon('PhoneCall')}</span>
          <span class="dial">${practice ? t.mockCall : t.dial}</span>
          <span class="call-detail"><strong>${t.services}</strong><span>${practice ? t.simulation : t.phone}</span></span>
        ${practice ? '</button>' : '</a>'}
        <div class="primary-grid">
          ${tile('friends', 'Users', t.friends, t.friendsHint, 'blue')}
          ${tile('location', 'MapPin', t.location, t.locationHint, 'green')}
        </div>
        ${practice ? '' : `
          <h2 class="section-title">${t.more}</h2>
          <div class="secondary-grid">
            ${tile('card', 'MessageSquareText', t.card, t.cardHint)}
            ${tile('alarm', 'Siren', t.alarm, t.alarmHint)}
            ${tile('resources', 'Headphones', t.resources, t.resourcesHint)}
          </div>`}
      </main>
      <footer class="wrap">
        <div class="notice">${icon('ShieldCheck')}<div><strong>${practice ? t.simulation : t.local}</strong><p>${t.note}</p></div></div>
        ${practice ? '' : `<div class="links">
          <button id="guide">${icon('CircleHelp')}${t.privacy}</button>
          <button id="qr">${icon('QrCode')}${t.qr}</button>
          <a href="../${lang.toLowerCase()}/">${icon('BookOpen')}${t.back}</a>
        </div>`}
      </footer>`;
    byId('language').value = lang;
    byId('language').onchange = event => {
      lang = event.target.value;
      render();
      byId('language').focus();
    };
    byId('size').onclick = event => {
      large = !large;
      document.documentElement.classList.toggle('large', large);
      event.currentTarget.setAttribute('aria-pressed', String(large));
      event.currentTarget.setAttribute('aria-label', large ? 'A− ' + t.standard : 'A+ ' + t.enlarge);
      event.currentTarget.textContent = large ? 'A−' : 'A+';
    };
    bind(ui);
    updateNetwork();
  }
  function updateNetwork() {
    byId('offline').hidden = navigator.onLine || practice;
  }
  window.addEventListener('online', updateNetwork);
  window.addEventListener('offline', updateNetwork);
  window.addEventListener('pagehide', () => document.querySelector('dialog')?.close());
  render();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js', {scope: './'}).catch(() => {
      // The site remains usable online. The guide reports offline readiness.
    });
  }
}
