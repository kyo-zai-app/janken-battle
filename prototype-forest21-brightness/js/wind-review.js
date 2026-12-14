/* Evaluation adapter. Deliberately outside the game, enabled at the main
   entrance only. A first opponent fixture does not replace the round logic. */
(() => {
  'use strict';
  const gate = document.getElementById('wind-loading');
  if (tuning.embedded) {gate.remove(); return;}
  const scene = document.getElementById('wind-scene');
  const gearMenu = document.getElementById('arena-toolbox');
  const panel = document.createElement('section');
  panel.id = 'wind-tools';
  panel.setAttribute('aria-label', '背景の比較');
  panel.innerHTML = '<strong>背景の比較</strong><button class="nav" id="wind-toggle" type="button" aria-pressed="true">環境演出：ON</button><div id="wind-cast"></div>';
  const toggle = panel.querySelector('#wind-toggle');
  const cast = panel.querySelector('#wind-cast');
  const castButtons = ['花', '樹木', 'きのこ', '岩'].map((name,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'nav';
    button.dataset.windSpirit = 'E0' + (i+1);
    button.setAttribute('aria-label', name + 'の精');
    button.textContent = name;
    button.addEventListener('click', () => {
      if (model.busy || game.hidden || !model.mode) return;
      // Keep the same hand, count, teacher preferences and random sequence.
      model.foe = i;
      forestActors.show(i,false);
    });
    cast.append(button);
    return button;
  });
  toggle.addEventListener('click', () => {
    if (model.busy || game.hidden) return;
    const enabled = scene.dataset.breeze !== 'on';
    scene.dataset.breeze = enabled ? 'on' : 'off';
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.textContent = '環境演出：' + (enabled ? 'ON' : 'OFF');
  });
  function syncTools() {
    // After the original gear has arranged the production buttons.
    if (gearMenu.lastElementChild !== panel) gearMenu.append(panel);
    castButtons.forEach((b,i) => b.setAttribute('aria-pressed',String(i===model.foe)));
  }
  document.getElementById('gear').addEventListener('click', syncTools);

  async function start() {
    try {
      const ok = await forestActors.preload();
      if (!ok || model.mode || menu.hidden) return;
      enterMode('see',false,2,false);
      model.opponent = 'rock';
      showOpponentPreview(model.opponent);
      syncTools();
      // Unlike a normal mode selection the comparison can be opened with
      // no gesture. Leave the audio engine untouched until a real click.
      document.addEventListener('click',() => {
        if (model.mode && !game.hidden) stageSound.enter();
      },{capture:true,once:true});
    } finally {gate.remove();}
  }
  const watchdog = setTimeout(() => {
    if (!gate.isConnected) return;
    gate.textContent = '';
    const notice = document.createElement('div');
    notice.style.cssText = 'text-align:center;padding:24px';
    notice.textContent = '素材の読み込みに時間がかかっています。';
    const retry = document.createElement('button');
    retry.textContent = '再読み込み';
    retry.style.cssText = 'display:block;margin:16px auto;padding:12px 24px';
    retry.addEventListener('click', () => location.reload());
    notice.append(retry); gate.append(notice);
  }, 15000);
  start().catch(error => { console.error('forest preview startup',error); }).finally(() => clearTimeout(watchdog));
})();
