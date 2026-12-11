import {mount, byId, panel, messagePanel, icon} from './ui.js';

// No live entry point, outbound actions, map links or device permissions here.
mount(true, ui => {
  const {t, lang} = ui;
  byId('exit').onclick = () => {
    panel(t.exit, `<p>${t.caution}</p><a class="action" href="./#${lang}">${t.confirm}</a>`, ui);
  };
  byId('call').onclick = () => panel(t.mockCall, `<p>${t.rehearsal}</p>`, ui);
  function practise(withLocation) {
    const view = messagePanel(ui, withLocation, `
      <button class="blue" id="simulate">${icon('Share2')}${t.mockShare}</button>`);
    view.locate.onclick = () => {
      view.setSnapshot(t.mockPoint);
      view.clear.hidden = false;
      view.fix.textContent = t.mockPoint;
    };
    view.clear.onclick = () => {
      view.setSnapshot('');
      view.clear.hidden = true;
      view.fix.textContent = t.cleared;
      view.locate.focus();
    };
    byId('simulate').onclick = () => { view.feedback.textContent = t.mockDone; };
  }
  byId('friends').onclick = () => practise(false);
  byId('location').onclick = () => practise(true);
});
