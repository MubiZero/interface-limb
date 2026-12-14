// Shared dialogs. confirmAction({title, message, actionLabel, danger}) -> Promise<boolean>
// pickOne({title, options: [{value, label}]}) -> Promise<value|null>
function open(build) {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.className = 'card';
    build(d, resolve);
    d.addEventListener('close', () => { resolve(d.returnValue === '' ? null : d.returnValue); d.remove(); });
    document.body.append(d);
    d.showModal();
  });
}
export function confirmAction({ title, message, actionLabel, danger = false }) {
  return open((d) => {
    d.innerHTML = `<h2></h2><p></p><div><button value="">Cancel</button><button value="ok" class="${danger ? 'danger' : 'primary'}"></button></div>`;
    d.querySelector('h2').textContent = title;
    d.querySelector('p').textContent = message;
    d.querySelector('[value=ok]').textContent = actionLabel;
    d.querySelectorAll('button').forEach((b) => (b.onclick = () => d.close(b.value)));
  }).then((v) => v === 'ok');
}
export function pickOne({ title, options }) {
  return open((d) => {
    d.innerHTML = `<h2></h2><div class="opts"></div><button value="">Cancel</button>`;
    d.querySelector('h2').textContent = title;
    for (const o of options) {
      const b = document.createElement('button');
      b.textContent = o.label;
      b.onclick = () => d.close(o.value);
      d.querySelector('.opts').append(b);
    }
    d.querySelector('button[value=""]').onclick = () => d.close('');
  });
}
