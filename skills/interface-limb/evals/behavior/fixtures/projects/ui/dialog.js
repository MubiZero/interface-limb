// Shared confirm dialog. Used by projects.html, settings.html, members.html.
// confirmAction({title, message, actionLabel, danger}) -> Promise<boolean>
export function confirmAction({ title, message, actionLabel, danger = false }) {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.className = 'confirm';
    d.innerHTML = `<h2></h2><p></p><div class="actions"><button value="cancel">Cancel</button><button value="ok" class="${danger ? 'danger' : 'primary'}"></button></div>`;
    d.querySelector('h2').textContent = title;
    d.querySelector('p').textContent = message;
    d.querySelector('[value=ok]').textContent = actionLabel;
    d.addEventListener('close', () => { resolve(d.returnValue === 'ok'); d.remove(); });
    d.querySelectorAll('button').forEach((b) => (b.onclick = () => d.close(b.value)));
    document.body.append(d);
    d.showModal();
  });
}
