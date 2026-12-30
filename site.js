const boutonMenu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
boutonMenu.addEventListener('click', () => {
  boutonMenu.setAttribute('aria-expanded', String(nav.classList.toggle('ouvert')));
});

const sousMenu = document.querySelector('.sous-menu');
document.addEventListener('click', (e) => { if (!sousMenu.contains(e.target)) sousMenu.open = false; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') sousMenu.open = false; });

const formulaire = document.querySelector('#formulaire');
formulaire?.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = formulaire.dataset.email;
  if (!email) {
    document.querySelector('#retour').textContent = 'L’adresse e-mail du site n’est pas encore remplie.';
    return;
  }
  const d = new FormData(formulaire);
  const sujet = encodeURIComponent(`Demande de ${d.get('nom')}`);
  const texte = encodeURIComponent(`${d.get('message')}\n\n${d.get('nom')}\n${d.get('ville')}`);
  location.href = `mailto:${email}?subject=${sujet}&body=${texte}`;
});
