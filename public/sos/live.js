import {mount, byId, icon, panel, messagePanel, choices} from './ui.js';
import {scenarios} from './words.js';

function contact(ui, withLocation) {
  const {t, lang} = ui;
  const canShare = typeof navigator.share === 'function';
  const view = messagePanel(ui, withLocation, `
    <div class="actions">
      ${canShare ? `<button class="blue" id="share">${icon('Share2')}${t.choose}</button>` : ''}
      <button id="copy">${icon('Copy')}${t.copy}</button>
    </div>
    <p>${canShare ? '' : t.noShare + ' '}${t.shareInfo}</p>`);
  const {dialog, locate, clear, fix, feedback, preview} = view;
  let generation = 0;
  let deadline;

  function finish() {
    generation++;
    clearTimeout(deadline);
    locate.disabled = false;
    locate.innerHTML = icon('LocateFixed') + t.locate;
  }
  function forget() {
    finish();
    view.setSnapshot('');
    clear.hidden = true;
    fix.textContent = t.cleared;
  }
  clear.onclick = () => {
    forget();
    locate.focus();
  };
  dialog.addEventListener('close', forget, {once:true});
  locate.onclick = () => {
    forget();
    const request = generation;
    locate.disabled = true;
    locate.textContent = t.fetching;
    clear.hidden = false;
    fix.textContent = t.fetching;
    function failed(error) {
      if (!dialog.open || request !== generation) return;
      finish();
      clear.hidden = true;
      const reason = {1:t.denied, 3:t.timeout}[error.code] || t.missing;
      fix.textContent = reason + ' ' + t.alternative;
    }
    function found({coords, timestamp}) {
      if (!dialog.open || request !== generation) return;
      finish();
      const lat = coords.latitude.toFixed(6);
      const lon = coords.longitude.toFixed(6);
      const accuracy = '±' + Math.ceil(coords.accuracy) + ' m';
      const time = new Date(timestamp);
      fix.textContent = `${t.coords}: ${lat}, ${lon}\n${t.when}: ${time.toLocaleString(lang)}\n${t.accuracy}: ${accuracy}`;
      view.setSnapshot(`位置快照 / Location snapshot · ${time.toISOString()} · ${accuracy}\n` +
        `https://www.openstreetmap.org/#map=18/${lat}/${lon}`);
    }
    // Some browsers exclude time waiting for permission from the API timeout.
    deadline = setTimeout(() => failed({code:3}), 20000);
    try {
      navigator.geolocation.getCurrentPosition(found, failed, {
        maximumAge: 0, timeout: 12000, enableHighAccuracy: true
      });
    } catch {
      failed({code:2});
    }
  };

  if (canShare) byId('share').onclick = async () => {
    try {
      await navigator.share({text: preview.textContent});
      feedback.textContent = t.check;
    } catch (error) {
      feedback.textContent = error.name === 'AbortError' ? t.cancel : t.noShare;
    }
  };
  byId('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(preview.textContent);
      feedback.textContent = t.copied;
    } catch {
      if (!dialog.open) return;
      preview.focus();
      window.getSelection()?.selectAllChildren(preview);
      feedback.textContent = t.manual;
    }
  };
}

function englishCard(ui) {
  const {t, column} = ui;
  const dialog = panel(t.card, `
    <div class="card-options">
      <label>${t.voice}<select id="voice" autocomplete="off">
        <option value="Cantonese">${t.cantonese}</option><option value="Mandarin">${t.mandarin}</option>
      </select></label>
      <label>${t.situation}<select id="need" autocomplete="off">
        <option value="">${t.basic}</option>${choices(column)}
      </select></label>
    </div>
    <div class="english" lang="en" translate="no" aria-live="polite">
      <strong>PLEASE HELP ME.</strong>
      <span id="request"></span>
      <span id="spoken"></span>
    </div>
    <button class="blue" id="speak">${icon('Volume2')}${t.speak}</button>
    <p role="status" id="speech-status"></p>`, ui, true);
  const voice = byId('voice');
  const need = byId('need');
  const speak = byId('speak');
  const status = byId('speech-status');
  const synth = window.speechSynthesis;
  let active;
  function stop() {
    if (active) {
      active = null;
      synth.cancel();
    }
    speak.innerHTML = icon('Volume2') + t.speak;
  }
  function update() {
    stop();
    byId('request').textContent = need.value === '' ? 'Please call 911.' : scenarios[need.value][2];
    byId('spoken').textContent = 'I speak ' + voice.value + '.';
  }
  voice.onchange = need.onchange = update;
  update();
  function localEnglish() {
    return synth?.getVoices().find(v => v.localService && /^en(-|_|$)/i.test(v.lang));
  }
  function available() {
    speak.hidden = !window.SpeechSynthesisUtterance || !localEnglish();
    status.textContent = speak.hidden ? t.silent : '';
  }
  available();
  synth?.addEventListener('voiceschanged', available);
  speak.onclick = () => {
    if (active) return stop();
    const selected = localEnglish();
    if (!selected) return available();
    const text = [...dialog.querySelector('.english').children].map(el => el.textContent).join(' ');
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = selected;
    utterance.lang = selected.lang;
    utterance.rate = 0.85;
    utterance.onend = utterance.onerror = event => {
      if (active !== utterance) return;
      active = null;
      stop();
      if (event.type === 'error') status.textContent = t.silent;
    };
    active = utterance;
    status.textContent = '';
    speak.innerHTML = icon('Square') + t.stop;
    synth.speak(utterance);
  };
  dialog.addEventListener('close', () => {
    stop();
    synth?.removeEventListener('voiceschanged', available);
  }, {once:true});
}

function alarm(ui) {
  const {t} = ui;
  const dialog = panel(t.alarm, `
    <p>${t.warn}</p>
    <button id="start" class="danger">${icon('Siren')}${t.start}</button>
    <button id="stop" class="stop" hidden>${icon('Square')}${t.stop}</button>
    <p role="status" id="sound-status"></p>`, ui);
  const start = byId('start');
  const stop = byId('stop');
  const status = byId('sound-status');
  let audio;
  function silence() {
    audio?.close().catch(() => {});
    audio = null;
    stop.hidden = true;
    start.hidden = false;
  }
  stop.onclick = () => {
    silence();
    start.focus();
  };
  start.onclick = async () => {
    status.textContent = '';
    start.hidden = true;
    stop.hidden = false;
    stop.focus();
    try {
      const context = new AudioContext();
      audio = context;
      await context.resume();
      if (audio !== context || !dialog.open) return;
      const tone = context.createOscillator();
      const volume = context.createGain();
      volume.gain.value = 0.22;
      tone.frequency.value = 850;
      const sweep = context.createOscillator();
      sweep.frequency.value = 1.6;
      const depth = context.createGain();
      depth.gain.value = 260;
      sweep.connect(depth).connect(tone.frequency);
      tone.connect(volume).connect(context.destination);
      sweep.start();
      tone.start();
    } catch {
      silence();
      status.textContent = t.audioError;
    }
  };
  function stopWhenHidden() {
    if (document.hidden) silence();
  }
  document.addEventListener('visibilitychange', stopWhenHidden);
  dialog.addEventListener('close', () => {
    silence();
    document.removeEventListener('visibilitychange', stopWhenHidden);
  }, {once:true});
}

function resources(ui) {
  const {t, column} = ui;
  const vpd = 'https://vpd.ca/report-a-crime/';
  const services = [
    [t.services, '911', vpd],
    [['溫哥華警方非緊急報案','温哥华警方非紧急报案','Vancouver Police · non-emergency'][column], '604-717-3321', vpd],
    [['溫哥華仇恨事件舉報（非緊急）','温哥华仇恨事件举报（非紧急）','Vancouver Police · hate incidents (non-emergency)'][column], '604-717-3321', vpd + 'report-a-hate-crime/', null, t.hate],
    [['大溫運輸警察（非緊急）','大温运输警察（非紧急）','Metro Vancouver Transit Police · non-emergency'][column], '604-515-8300', 'https://transitpolice.ca/contact-us/', '877777'],
    ['VictimLinkBC · ' + ['24 小時多語支援','24 小时多语言支持','24/7 multilingual support'][column], '1-800-563-0808', 'https://www2.gov.bc.ca/gov/content/justice/criminal-justice/victims-of-crime/victimlinkbc', '1-800-563-0808']
  ];
  const sms = ['短訊','短信','Text'][column];
  const rows = services.map(([name, phone, url, text, detail]) => `
    <li><a href="${url}" rel="noreferrer noopener" target="_blank">${name}</a>
      ${detail ? `<p>${detail}</p>` : ''}
      <div class="actions"><a href="tel:${phone.replaceAll('-', '')}">${icon('Phone')}${phone}</a>
        ${text ? `<a href="sms:${text.replaceAll('-', '')}">${sms} ${text}</a>` : ''}
      </div>
    </li>`);
  panel(t.resources, `<p>${t.intro}</p><ul class="services">${rows.join('')}</ul>`, ui);
}

function showOfflineStatus(dialog, t) {
  const status = byId('ready');
  const workers = navigator.serviceWorker;
  if (!workers || !window.MessageChannel) {
    status.textContent = t.notReady;
    return;
  }
  const channel = new MessageChannel();
  const timeout = setTimeout(() => finish(false), 8000);
  function finish(ready) {
    clearTimeout(timeout);
    channel.port1.close();
    workers.removeEventListener('controllerchange', check);
    status.textContent = ready ? t.ready : t.notReady;
  }
  function check() {
    const worker = workers.controller;
    if (worker?.scriptURL !== new URL('./sw.js', location.href).href) return;
    workers.removeEventListener('controllerchange', check);
    worker.postMessage({type: 'check-offline', online: navigator.onLine}, [channel.port2]);
  }
  channel.port1.onmessage = event => finish(event.data === true);
  dialog.addEventListener('close', () => finish(false), {once: true});
  workers.addEventListener('controllerchange', check);
  check();
}

mount(false, ui => {
  const {t} = ui;
  byId('friends').onclick = () => contact(ui, false);
  byId('location').onclick = () => contact(ui, true);
  byId('card').onclick = () => englishCard(ui);
  byId('alarm').onclick = () => alarm(ui);
  byId('resources').onclick = () => resources(ui);
  byId('qr').onclick = () => panel(t.qr, `
    <p>${t.qrInfo}</p><img class="qr" alt="EverLearn SOS" src="./qr.png">
    <p>https://philipubc.github.io/everlearn/sos/</p>`, ui);
  byId('guide').onclick = () => {
    const dialog = panel(t.privacy, `
      <p>${t.guideCall}</p><p>${t.guideShare}</p>
      <p>${t.local} ${t.guideLimit}</p><p>${t.note}</p>
      <h3>${t.install}</h3><p>${t.guideInstall}</p>
      <p role="status" id="ready">${t.checking}</p>`, ui);
    showOfflineStatus(dialog, t);
  };
});
