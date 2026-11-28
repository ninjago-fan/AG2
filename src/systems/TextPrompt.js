// A text box drawn over the game, for typing a trader code or a skin name.
// It is a real HTML input, so the iPad's on-screen keyboard comes up.
//   TextPrompt.open({ title, placeholder, maxLength, onDone(text), onCancel() })
// While it is open the game's keyboard keys are switched off.
const TextPrompt = {
  el: null,

  open(opts) {
    this.close();
    const game = window.game;
    if (game && game.input && game.input.keyboard) game.input.keyboard.enabled = false;
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;'
      + 'background:rgba(0,0,0,0.55);z-index:10;font-family:monospace;';
    const box = document.createElement('div');
    box.style.cssText = 'background:#10101c;border:3px solid #b44cff;padding:18px 20px;color:#ffe080;'
      + 'text-align:center;max-width:90vw;image-rendering:pixelated;';
    const title = document.createElement('div');
    title.textContent = opts.title || '';
    title.style.cssText = 'font-size:18px;margin-bottom:12px;letter-spacing:1px;';
    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = opts.maxLength || 24;
    input.placeholder = opts.placeholder || '';
    input.autocomplete = 'off';
    input.autocapitalize = 'off';
    input.spellcheck = false;
    input.style.cssText = 'font-size:20px;padding:6px 10px;width:260px;max-width:70vw;background:#0b0b14;'
      + 'color:#ffffff;border:2px solid #8a8aaa;outline:none;font-family:monospace;';
    const row = document.createElement('div');
    row.style.cssText = 'margin-top:14px;display:flex;gap:12px;justify-content:center;';
    const button = (label, color, fn) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.style.cssText = `font-size:16px;padding:6px 16px;background:${color};color:#fff;border:2px solid #fff;font-family:monospace;cursor:pointer;`;
      b.addEventListener('click', fn);
      return b;
    };
    const done = () => { const v = input.value; this.close(); if (opts.onDone) opts.onDone(v); };
    const cancel = () => { this.close(); if (opts.onCancel) opts.onCancel(); };
    row.append(button('OK', '#3d9a45', done), button('CANCEL', '#9e2835', cancel));
    input.addEventListener('keydown', e => {
      e.stopPropagation();
      if (e.key === 'Enter') done();
      else if (e.key === 'Escape') cancel();
    });
    box.append(title, input, row);
    wrap.append(box);
    document.body.append(wrap);
    this.el = wrap;
    setTimeout(() => input.focus(), 30);
  },

  close() {
    if (this.el) this.el.remove();
    this.el = null;
    const game = window.game;
    if (game && game.input && game.input.keyboard) {
      game.input.keyboard.enabled = true;
      // Forget keys that were held when the box opened.
      game.scene.getScenes(true).forEach(sc => sc.input && sc.input.keyboard && sc.input.keyboard.resetKeys());
    }
  },
};
