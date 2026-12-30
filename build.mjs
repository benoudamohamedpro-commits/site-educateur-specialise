// Fabrique les pages du site à partir de infos.json.
// Une info vide s'affiche comme un trou à remplir. Lancer : node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const lire = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const infos = JSON.parse(lire('infos.json'));

const TROUS = {
  nom: 'PRÉNOM NOM', initiales: 'LOGO', metier: 'ÉDUCATEUR / ÉDUCATRICE SPÉCIALISÉ(E)',
  annee_diplome: 'ANNÉE DU DIPLÔME', annees_experience: 'NB', nombre_familles: 'NB', note_google: 'NOTE',
  delai_reponse: 'DÉLAI', parcours: 'VOTRE PARCOURS EN 2 OU 3 PHRASES', annonce: 'VOTRE ANNONCE DU MOMENT',
  departement: 'DÉPARTEMENT', ville: 'VILLE', ville_2: 'VILLE 2', ville_3: 'VILLE 3', ville_4: 'VILLE 4',
  ville_5: 'VILLE 5', ville_6: 'VILLE 6', rayon_km: 'NB', telephone: 'TÉLÉPHONE', email: 'E-MAIL',
  horaires: 'JOURS ET HORAIRES', tarif: 'TARIF', duree_seance: 'DURÉE', frais_deplacement: 'FRAIS DE DÉPLACEMENT',
  adresse: 'ADRESSE', siret: 'NUMÉRO SIRET', assurance: 'ASSURANCE RC PRO', mediateur: 'MÉDIATEUR DE LA CONSOMMATION',
};
for (const n of [1, 2, 3, 4]) {
  TROUS[`avis_${n}_texte`] = `VRAI AVIS CLIENT ${n}`;
  TROUS[`avis_${n}_auteur`] = 'PRÉNOM + INITIALE';
}
for (const n of [1, 2, 3]) {
  TROUS[`article_${n}_titre`] = `TITRE DE L'ARTICLE ${n}`;
  TROUS[`article_${n}_resume`] = 'RÉSUMÉ EN UNE PHRASE';
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rempli = (k) => String(infos[k] ?? '').trim();
const resteDesTrous = Object.keys(TROUS).some((k) => !rempli(k));

function remplacer(texte, enHtml) {
  return texte.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in TROUS)) throw new Error(`Info inconnue : ${k}`);
    const v = rempli(k);
    if (v) return esc(v);
    return enHtml ? `<span class="trou">[${esc(TROUS[k])}]</span>` : esc(`[${TROUS[k]}]`);
  });
}

const photo = (cle, legende, classe = '') => rempli(cle)
  ? `<img class="photo ${classe}" src="${esc(rempli(cle))}" alt="${esc(legende)}">`
  : `<div class="photo photo-vide ${classe}"><span>[PHOTO]<small>${esc(legende)}</small></span></div>`;

const ICONES = {
  maison: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  bulle: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  soleil: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  bouclier: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
};
const icone = (n) => `<span class="icone"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONES[n]}</svg></span>`;

const SERVICES = [
  {
    url: 'accompagnement-domicile.html', nom: 'Aide éducative à domicile', icone: 'maison', photo: 'photo_domicile',
    court: 'Des repères clairs à la maison, des routines qui tiennent et des journées plus calmes pour votre enfant.',
    title: 'Éducateur à domicile | Aide éducative pour votre enfant',
    h1: 'Une aide éducative <em>chez vous</em>, au rythme de votre enfant',
    intro: 'Je viens à la maison, là où les difficultés se vivent vraiment. On part de votre quotidien pour trouver ce qui aide votre enfant à avancer.',
    pour: ['Troubles du spectre de l’autisme (TSA)', 'TDAH et difficultés d’attention', 'Troubles dys et devoirs difficiles', 'Colères, opposition, crises répétées', 'Manque d’autonomie au quotidien', 'Attente d’une place en structure'],
    gains: [['Des repères', 'Un planning visuel et des routines simples que toute la famille peut suivre.'], ['De l’autonomie', 'S’habiller, manger, ranger : on avance par petites étapes.'], ['Moins de tensions', 'On repère ce qui déclenche les crises pour agir plus tôt.']],
    faq: [['Mon enfant doit-il avoir un diagnostic ?', 'Non. On part des difficultés que vous voyez à la maison, avec ou sans diagnostic.'], ['Dois-je être présent pendant la séance ?', 'Un adulte responsable reste au domicile. Votre place pendant la séance se décide ensemble.']],
  },
  {
    url: 'soutien-parentalite.html', nom: 'Soutien aux parents', icone: 'bulle', photo: 'photo_parentalite',
    court: 'Un moment pour parler de ce qui coince, prendre du recul et repartir avec des idées à essayer.',
    title: 'Soutien à la parentalité | Conseils pour les parents',
    h1: 'Un soutien pour les parents, <em>sans leçon de morale</em>',
    intro: 'Être parent peut fatiguer et faire douter. Je vous écoute, puis on cherche ensemble des solutions qui vous ressemblent.',
    pour: ['Disputes qui reviennent tous les jours', 'Difficulté à poser des limites', 'Désaccords entre parents', 'Séparation ou famille recomposée', 'Écrans, sommeil, repas', 'Adolescent qui se ferme'],
    gains: [['Du recul', 'Mettre des mots sur la situation et comprendre ce qui se joue.'], ['Des outils', 'Des façons de faire concrètes, à tester entre deux rendez-vous.'], ['De la confiance', 'Retrouver votre place de parent, à votre manière.']],
    faq: [['Mon enfant doit-il être là ?', 'Pas forcément. Certains rendez-vous se font entre adultes, d’autres en famille.'], ['Est-ce une thérapie ?', 'Non. C’est un soutien éducatif. Si un suivi médical ou psychologique semble utile, je vous le dis.']],
  },
  {
    url: 'repit-aidants.html', nom: 'Relais pour les aidants', icone: 'soleil', photo: 'photo_repit',
    court: 'Je reste auprès de votre proche pendant que vous prenez du temps pour vous, l’esprit tranquille.',
    title: 'Répit des aidants | Relais à domicile pour souffler',
    h1: 'Prenez du temps pour vous, <em>je prends le relais</em>',
    intro: 'Aider un proche chaque jour demande beaucoup. Je passe du temps avec lui pour que vous puissiez vous reposer, sortir ou régler vos affaires.',
    pour: ['Parents d’un enfant en situation de handicap', 'Proches d’un adulte dépendant', 'Aidants sans solution de garde adaptée', 'Fatigue installée depuis longtemps', 'Rendez-vous médicaux à honorer', 'Besoin de temps pour la fratrie'],
    gains: [['Du repos', 'Quelques heures à vous, prévues à l’avance.'], ['Une présence adaptée', 'Des activités choisies selon les goûts et les besoins de votre proche.'], ['Un suivi', 'Un retour simple sur le moment passé, à chaque visite.']],
    faq: [['Peut-on se rencontrer avant ?', 'Oui. On fait d’abord connaissance avec votre proche, en votre présence.'], ['Faites-vous des soins médicaux ?', 'Non. Les soins restent assurés par les professionnels de santé.']],
  },
  {
    url: 'harcelement-scolaire.html', nom: 'Harcèlement à l’école', icone: 'bouclier', photo: 'photo_harcelement',
    court: 'Écouter votre enfant, l’aider à reprendre confiance et préparer les échanges avec l’école.',
    title: 'Harcèlement scolaire | Aide pour l’enfant et ses parents',
    h1: 'Harcèlement à l’école : <em>votre enfant n’est pas seul</em>',
    intro: 'Quand l’école fait peur, toute la famille souffre. J’aide votre enfant à parler, à se reconstruire, et je vous aide à agir.',
    pour: ['Moqueries ou insultes répétées', 'Mise à l’écart du groupe', 'Cyberharcèlement', 'Maux de ventre avant l’école', 'Refus d’aller en classe', 'Perte de confiance en soi'],
    gains: [['Une parole libérée', 'Un cadre calme pour raconter, sans pression.'], ['Une confiance retrouvée', 'Des exercices pour s’affirmer et demander de l’aide.'], ['Un lien avec l’école', 'Je vous aide à préparer les rendez-vous et à garder une trace des faits.']],
    faq: [['Qui appeler en urgence ?', 'Le 3018 est le numéro national contre le harcèlement et le cyberharcèlement. En cas de danger immédiat, appelez le 17 ou le 112.'], ['Pouvez-vous parler à l’école ?', 'Oui, si vous êtes d’accord. Le contenu de l’échange est décidé avec vous.']],
  },
];

const ETAPES = [
  ['On se parle', 'Vous m’expliquez ce qui se passe, au téléphone ou en visio.'],
  ['Je viens vous voir', 'On se rencontre chez vous pour faire connaissance.'],
  ['On écrit un plan', 'Objectifs, rythme et tarif sont notés noir sur blanc.'],
  ['On avance', 'Les séances démarrent et on fait le point régulièrement.'],
];

const FAQ = [
  ['Comment prendre contact ?', 'Par téléphone au {{telephone}} ou par e-mail à {{email}}. Je réponds sous {{delai_reponse}}.'],
  ['Quel est le tarif ?', 'La séance de {{duree_seance}} coûte {{tarif}}. Frais de déplacement : {{frais_deplacement}}.'],
  ['Faut-il passer par la MDPH ?', 'Non, vous pouvez me contacter directement. Pour savoir si une aide financière est possible, renseignez-vous auprès de la MDPH de votre département.'],
  ['Où vous déplacez-vous ?', 'Autour de {{ville}}, dans un rayon de {{rayon_km}} km. Plus loin, on en parle ensemble.'],
  ['Et si cela ne nous convient pas ?', 'On en discute librement et on ajuste. Si un autre professionnel est mieux placé, je vous le dis.'],
];

const entete = (sur, titre, texte = '') => `<div class="entete"><p class="sur">${sur}</p><h2>${titre}</h2>${texte ? `<p>${texte}</p>` : ''}</div>`;
const liste = (l) => `<ul class="coches">${l.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const faq = (l) => `<section><div class="cadre etroit">${entete('Questions', 'Vos questions, <em>mes réponses</em>')}
${l.map(([q, r]) => `<details class="question"><summary>${q}</summary><p>${r}</p></details>`).join('\n')}</div></section>`;
const etapes = () => `<section><div class="cadre">${entete('Le déroulé', 'Du premier appel <em>aux séances</em>', 'Un chemin simple, et rien n’est décidé sans vous.')}
<ol class="grille quatre">${ETAPES.map(([t, d], i) => `<li class="carte"><span class="numero">0${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div></section>`;
const cartes = (l) => `<div class="grille ${l.length === 4 ? 'quatre' : 'trois'}">${l.map((s) => `<a class="carte lien" href="${s.url}">${icone(s.icone)}<h3>${s.nom}</h3><p>${s.court}</p><span class="suite">En savoir plus →</span></a>`).join('')}</div>`;
const avis = () => `<section class="fonce"><div class="cadre">${entete('{{note_google}} sur Google', 'La parole <em>aux familles</em>')}
<div class="grille deux">${[1, 2, 3, 4].map((n) => `<figure class="avis"><blockquote>{{avis_${n}_texte}}</blockquote><figcaption>{{avis_${n}_auteur}}</figcaption></figure>`).join('')}</div></div></section>`;
const secteur = () => `<section><div class="cadre">${entete('Zone de déplacement', 'Je me déplace autour de <em>{{ville}}</em>', 'Jusqu’à {{rayon_km}} km autour de {{ville}}, dans le département {{departement}}.')}
<ul class="villes">${['ville', 'ville_2', 'ville_3', 'ville_4', 'ville_5', 'ville_6'].map((v) => `<li>{{${v}}}</li>`).join('')}</ul></div></section>`;
const articles = () => `<div class="grille trois">${[1, 2, 3].map((n) => `<article class="carte article">${photo(`photo_article_${n}`, `Image de l’article ${n}`)}<h3>{{article_${n}_titre}}</h3><p>{{article_${n}_resume}}</p></article>`).join('')}</div>`;
const appel = () => `<section><div class="cadre"><div class="appel"><h2>Parlons de votre situation</h2><p>Un premier échange suffit souvent pour y voir plus clair.</p><a class="bouton clair" href="contact.html">Me contacter</a></div></div></section>`;
const hero = (sur, h1, texte, cle, legende, bulle, second) => `<section class="hero"><div class="cadre duo"><div><p class="sur">${sur}</p><h1>${h1}</h1><p class="chapo">${texte}</p>
<div class="actions"><a class="bouton" href="contact.html">Prendre contact</a>${second}</div></div>
<div class="visuel">${photo(cle, legende)}<p class="bulle">${bulle}</p></div></div></section>`;

const pages = {
  'index.html': {
    title: '{{metier}} à domicile | {{ville}}',
    desc: '{{nom}}, {{metier}} près de {{ville}} : aide éducative à domicile, soutien aux parents, relais des aidants, harcèlement scolaire.',
    corps: hero('{{metier}} · {{departement}}', 'Avancer ensemble, <em>un pas après l’autre</em>', 'Je m’appelle {{nom}}. J’accompagne à domicile les enfants, les adolescents et leurs familles autour de {{ville}}.', 'photo_accueil', 'Votre photo principale', '<strong>Une question ?</strong> Réponse sous {{delai_reponse}}', '<a class="texte" href="#profil">Faire connaissance ↓</a>')
      + `<section class="chiffres"><div class="cadre grille quatre">${[['nombre_familles', 'familles suivies'], ['note_google', 'note Google'], ['annees_experience', 'ans d’expérience'], ['rayon_km', 'km autour de {{ville}}']].map(([k, t]) => `<p><strong>{{${k}}}</strong>${t}</p>`).join('')}</div></section>`
      + `<section><div class="cadre">${entete('Mes services', 'Comment je peux <em>vous aider</em>', 'Chaque famille est différente. On choisit ensemble ce qui vous sera le plus utile.')}${cartes(SERVICES)}</div></section>`
      + `<section class="pale"><div class="cadre">${entete('Pour qui ?', 'Vous vous reconnaissez <em>peut-être ici</em>')}${liste(['<strong>Votre enfant a un TSA, un TDAH ou un trouble dys</strong> et la maison devient difficile à gérer.', '<strong>Vous êtes à bout de forces</strong> et vous ne savez plus quoi essayer.', '<strong>Vous aidez un proche</strong> tous les jours, sans jamais faire de pause.', '<strong>Votre enfant subit du harcèlement</strong> et ne veut plus aller en classe.', '<strong>Vous attendez une place</strong> en SESSAD ou en IME.', '<strong>Vous élevez vos enfants seul(e)</strong> et vous cherchez un appui.'])}</div></section>`
      + etapes()
      + `<section class="pale" id="profil"><div class="cadre duo">${photo('photo_profil', 'Votre portrait')}<div><p class="sur">Mon profil</p><h2>{{nom}}, <em>{{metier}}</em></h2><p>Diplôme d’État obtenu en {{annee_diplome}}, {{annees_experience}} ans d’expérience.</p><p>{{parcours}}</p>${liste(['Je me déplace chez vous', 'Les objectifs sont écrits avec vous', 'Vous gardez le même interlocuteur'])}<a class="bouton" href="qui-suis-je.html">Lire mon parcours</a></div></div></section>`
      + secteur()
      + `<section><div class="cadre">${entete('Conseils', 'À lire <em>en famille</em>')}${articles()}</div></section>`
      + avis() + faq(FAQ) + appel(),
  },
  'qui-suis-je.html': {
    title: '{{nom}} | {{metier}} à {{ville}}',
    desc: 'Parcours, diplôme et façon de travailler de {{nom}}, {{metier}} près de {{ville}}.',
    corps: hero('Mon profil', 'Le métier d’éducateur spécialisé, <em>et mon parcours</em>', 'Je suis {{nom}}, {{metier}}. J’interviens directement auprès des familles, chez elles.', 'photo_profil', 'Votre portrait', '<strong>Diplôme d’État</strong> {{annee_diplome}}', '')
      + `<section class="pale"><div class="cadre etroit"><h2>Mon parcours</h2><p>{{parcours}}</p>${liste(['Diplôme d’État d’éducateur spécialisé : {{annee_diplome}}', 'Expérience : {{annees_experience}} ans', 'Assurance professionnelle : {{assurance}}'])}</div></section>`
      + `<section><div class="cadre etroit"><h2>Que veut dire « en libéral » ?</h2><p>Je travaille à mon compte. Vous me contactez directement et nous décidons ensemble du rythme, des objectifs et de la durée.</p><p>Avec votre accord, je peux échanger avec l’école, le médecin ou les autres personnes qui suivent votre enfant.</p></div></section>`
      + `<section class="pale"><div class="cadre">${entete('Mes services', 'Ce que je <em>propose</em>')}${cartes(SERVICES)}</div></section>`
      + etapes() + secteur() + appel(),
  },
  'conseils.html': {
    title: 'Conseils aux parents | Blog éducatif',
    desc: 'Des conseils simples pour les parents et les aidants, par {{nom}}, {{metier}}.',
    corps: `<section class="simple"><div class="cadre"><p class="sur">Conseils</p><h1>Des idées simples <em>pour le quotidien</em></h1><p class="chapo">Des articles courts pour les parents et les aidants.</p></div></section><section><div class="cadre"><h2 class="cache">Les articles</h2>${articles()}</div></section>${appel()}`,
  },
  'contact.html': {
    title: 'Contact | {{metier}} à {{ville}}',
    desc: 'Contacter {{nom}}, {{metier}} près de {{ville}}, par téléphone ou par e-mail.',
    corps: `<section class="simple"><div class="cadre"><p class="sur">Contact</p><h1>Expliquez-moi <em>votre situation</em></h1><p class="chapo">Quelques mots suffisent. Je vous réponds sous {{delai_reponse}}.</p></div></section>
<section><div class="cadre duo haut"><div><h2>Mes coordonnées</h2><dl class="coordonnees"><dt>Téléphone</dt><dd>${rempli('telephone') ? `<a href="tel:${esc(rempli('telephone').replace(/[^\d+]/g, ''))}">{{telephone}}</a>` : '{{telephone}}'}</dd><dt>E-mail</dt><dd>${rempli('email') ? `<a href="mailto:${esc(rempli('email'))}">{{email}}</a>` : '{{email}}'}</dd><dt>Horaires</dt><dd>{{horaires}}</dd><dt>Secteur</dt><dd>{{ville}} et {{rayon_km}} km autour</dd></dl></div>
<form class="carte" id="formulaire" data-email="${esc(rempli('email'))}"><h2>Préparer un message</h2><label>Votre nom<input name="nom" autocomplete="name" required></label><label>Votre ville<input name="ville" autocomplete="address-level2"></label><label>Votre message<textarea name="message" rows="5" required></textarea></label><button class="bouton" type="submit">Ouvrir dans ma messagerie</button><p class="note" id="retour" role="status">Le message s’ouvre dans votre messagerie. Ce site n’enregistre rien.</p></form></div></section>`,
  },
  'mentions-legales.html': {
    title: 'Mentions légales',
    desc: 'Mentions légales du site de {{nom}}.',
    corps: `<section class="simple"><div class="cadre etroit"><h1>Mentions légales</h1></div></section><section><div class="cadre etroit legal"><h2>Éditeur du site</h2><p>{{nom}}, {{metier}}<br>{{adresse}}<br>SIRET : {{siret}}<br>Téléphone : {{telephone}}<br>E-mail : {{email}}</p><p>Responsable de la publication : {{nom}}</p><h2>Hébergeur</h2><p>GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis</p><h2>Assurance et médiation</h2><p>Assurance professionnelle : {{assurance}}<br>Médiateur : {{mediateur}}</p><h2>Données personnelles</h2><p>Ce site ne dépose pas de cookie et n’enregistre pas les messages. Le formulaire ouvre seulement votre messagerie. Pour toute demande sur vos données, écrivez à {{email}}.</p></div></section>`,
  },
};

for (const s of SERVICES) {
  pages[s.url] = {
    title: s.title,
    desc: `${s.court} {{nom}}, {{ville}}.`,
    corps: hero('À domicile · {{departement}}', s.h1, s.intro, s.photo, `Photo : ${s.nom}`, '<strong>À votre domicile</strong> autour de {{ville}}', '<a class="texte" href="#situations">Voir les situations ↓</a>')
      + `<section class="pale" id="situations"><div class="cadre">${entete('Pour qui ?', 'Les situations <em>concernées</em>')}${liste(s.pour)}</div></section>`
      + `<section><div class="cadre">${entete('Les objectifs', 'Ce que l’on <em>cherche à obtenir</em>')}<div class="grille trois">${s.gains.map(([t, d]) => `<div class="carte"><h3>${t}</h3><p>${d}</p></div>`).join('')}</div></div></section>`
      + `<section class="pale"><div class="cadre">${entete('En pratique', 'Durée, tarif <em>et déplacement</em>')}<div class="grille trois"><div class="carte"><h3>Durée</h3><p>{{duree_seance}} par séance</p></div><div class="carte"><h3>Tarif</h3><p>{{tarif}} la séance</p></div><div class="carte"><h3>Déplacement</h3><p>{{frais_deplacement}}</p></div></div></div></section>`
      + etapes() + faq(s.faq)
      + `<section class="pale"><div class="cadre">${entete('Aussi', 'Mes autres <em>services</em>')}${cartes(SERVICES.filter((x) => x !== s))}</div></section>` + appel(),
  };
}

const MENU = [['index.html', 'Accueil'], null, ['qui-suis-je.html', 'Qui suis-je ?'], ['conseils.html', 'Conseils']];
const actif = (u, p) => (u === p ? ' aria-current="page"' : '');

for (const [url, p] of Object.entries(pages)) {
  const tete = remplacer(`<title>${p.title}</title>\n<meta name="description" content="${p.desc}">`, false);
  const corps = remplacer(`<a class="evitement" href="#contenu">Aller au contenu</a>
<p class="annonce">{{annonce}}</p>
<header class="barre"><a class="logo" href="index.html" aria-label="Accueil">{{initiales}}</a>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
<nav id="nav" aria-label="Menu principal">${MENU.map((m) => m ? `<a href="${m[0]}"${actif(m[0], url)}>${m[1]}</a>` : `<details class="sous-menu"><summary>Services</summary><div>${SERVICES.map((s) => `<a href="${s.url}"${actif(s.url, url)}>${s.nom}</a>`).join('')}</div></details>`).join('')}<a class="bouton" href="contact.html"${actif('contact.html', url)}>Contact</a></nav></header>
<main id="contenu">${p.corps}</main>
<footer><div class="cadre pied"><div><p class="pied-titre">{{nom}}, {{metier}}</p><p>Accompagnement à domicile autour de {{ville}}.</p></div><div>${SERVICES.map((s) => `<a href="${s.url}">${s.nom}</a>`).join('')}</div><div><a href="contact.html">Contact</a><a href="mentions-legales.html">Mentions légales</a></div></div></footer>`, true);
  writeFileSync(new URL(url, import.meta.url), `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${tete}
${resteDesTrous ? '<meta name="robots" content="noindex">\n' : ''}<link rel="icon" href="icone.svg" type="image/svg+xml">
<link rel="stylesheet" href="style.css">
<script src="site.js" defer></script>
</head>
<body>
${corps}
</body>
</html>
`);
}
console.log(`${Object.keys(pages).length} pages créées, ${Object.keys(TROUS).filter((k) => !rempli(k)).length} infos à remplir.`);
