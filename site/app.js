const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const borne = (x) => Math.min(1, Math.max(0, x));
const euros = (n) => `${n.toLocaleString("fr-FR")}\u00a0€`;

const METIERS = {
  couvreur: { nom: "Toitures Lagrave", ville: "Bordeaux", libelle: "Couvreur", titre: "Votre toit, réparé avant la prochaine pluie", teinte: "#8c2f1f", bloc: "Nos travaux", liste: ["Réparation de fuites", "Réfection de toiture", "Zinguerie et gouttières"] },
  menuisier: { nom: "Atelier Delmas", ville: "Pessac", libelle: "Menuisier", titre: "Le bois, taillé pour votre maison", teinte: "#6b4226", bloc: "Nos ouvrages", liste: ["Escaliers", "Cuisines, bibliothèques", "Portes et fenêtres"] },
  traiteur: { nom: "Maison Cazenave", ville: "Libourne", libelle: "Traiteur", titre: "Vos invités en parleront encore demain", teinte: "#6d1f3a", bloc: "Nos prestations", liste: ["Mariages", "Cocktails d'entreprise", "Repas de famille"] },
  macon: { nom: "Maçonnerie Ferrand", ville: "Libourne", libelle: "Maçon", titre: "Vos murs, montés droit et pour longtemps", teinte: "#1f4468", bloc: "Nos travaux", liste: ["Extension de maison", "Murs et clôtures", "Dalles et terrasses"] },
  paysagiste: { nom: "Jardins Peyrat", ville: "Mérignac", libelle: "Paysagiste", titre: "Un jardin où l'on a envie de rester", teinte: "#24523a", bloc: "Nos jardins", liste: ["Création de jardins", "Terrasses et allées", "Taille et entretien"] },
  metallier: { nom: "Atelier Vasseur", ville: "Arcachon", libelle: "Métallier", titre: "Portails et escaliers faits sur mesure", teinte: "#22262d", bloc: "Nos ouvrages", liste: ["Portails, garde-corps", "Escaliers en acier", "Verrières d'atelier"] },
  autre: { nom: "Votre entreprise", ville: "Bordeaux", libelle: "Votre métier", titre: "Votre savoir-faire, clair dès le premier regard", teinte: "#2b3a67", bloc: "Sur votre site", liste: ["Vos services", "Vos réalisations", "Vos coordonnées"] },
};
const TOUR = Object.keys(METIERS).filter((c) => c !== "autre");

const essai = $("#essai"), maq = $(".maq");
if (essai) {
  const nom = $("#nom"), ville = $("#ville"), libre = $("#libre"), pause = $(".pause");
  let courant = "couvreur", minuteur = null;
  const ecrire = (cible, texte) => {
    const el = $(cible, maq);
    if (el.textContent === texte) return;
    el.textContent = texte;
    el.classList.remove("swap"); void el.offsetWidth; el.classList.add("swap");
  };
  const montrer = (cle) => {
    const m = METIERS[cle];
    if (cle !== courant) {
      const apres = $(`.c-photo [data-m=${cle}]`, maq);
      apres.loading = "eager";
      $(".c-photo .on", maq).classList.remove("on");
      apres.classList.add("on");
    }
    courant = cle;
    maq.style.setProperty("--teinte", m.teinte);
    ecrire("[data-titre]", m.titre);
    libre.hidden = cle !== "autre";
    $("[data-metier]", maq).textContent = (cle === "autre" && libre.value.trim()) || m.libelle;
    $("[data-bloc]", maq).textContent = m.bloc;
    $$(".c-carte li", maq).forEach((li, i) => (li.textContent = m.liste[i]));
    $(`#essai [value=${cle}]`).checked = true;
    nom.placeholder = m.nom; ville.placeholder = m.ville;
    $("[data-nom]", maq).textContent = nom.value.trim() || m.nom;
    $("[data-ville]", maq).textContent = ville.value.trim() || m.ville;
  };
  const arreter = () => { clearInterval(minuteur); minuteur = null; pause.hidden = true; };
  const suivant = () => {
    if (document.hidden || scrollY > innerHeight * 1.4) return;
    const cle = TOUR[(TOUR.indexOf(courant) + 1) % TOUR.length];
    const img = $(`.c-photo [data-m=${cle}]`, maq);
    img.loading = "eager";
    if (img.complete && img.naturalWidth) montrer(cle);
  };
  if (calme) pause.hidden = true; else minuteur = setInterval(suivant, 4600);
  pause.addEventListener("click", arreter);
  essai.addEventListener("focusin", arreter);
  essai.addEventListener("pointerdown", arreter);
  essai.addEventListener("input", () => montrer(new FormData(essai).get("metier")));
  $("#essai [value=autre]").addEventListener("click", () => libre.focus());
  essai.addEventListener("submit", (e) => {
    e.preventDefault();
    if (nom.value.trim()) $("#c-nom").value = nom.value.trim();
    if (ville.value.trim()) $("#c-ville").value = ville.value.trim();
    $("#c-metier").value = courant === "autre" ? libre.value.trim() : METIERS[courant].libelle;
    $("#contact").scrollIntoView();
    $(!nom.value.trim() ? "#c-nom" : !$("#c-metier").value ? "#c-metier" : !ville.value.trim() ? "#c-ville" : "#c-mot").focus({ preventScroll: true });
  });
}

let formule = "";
const tarifs = $("#tarifs");
if (tarifs) {
  const pages = $("#pages"), entretien = $("#entretien");
  let touche = false;
  const calculer = () => {
    const f = $("[name=formule]:checked"), n = Number(pages.value);
    $("#total").textContent = euros(Number(f.value) + n * 80);
    $("#mensuel").textContent = entretien.checked ? "puis 39\u00a0€ par mois" : "sans abonnement";
    if (touche) formule = `${f.dataset.n}${n ? `, ${n} page${n > 1 ? "s" : ""} en plus` : ""}${entretien.checked ? ", avec entretien" : ""}, soit ${euros(Number(f.value) + n * 80)}${entretien.checked ? " puis 39\u00a0€ par mois" : ""}`;
  };
  tarifs.addEventListener("change", () => { touche = true; calculer(); });
  $$(".pas button").forEach((b) => b.addEventListener("click", () => { pages.value = Math.min(10, Math.max(0, Number(pages.value) + Number(b.dataset.d))); touche = true; calculer(); }));
  $(".total .btn").addEventListener("click", () => { touche = true; calculer(); });
}

const demande = $("#demande");
demande?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const d = Object.fromEntries([...new FormData(demande)].map(([c, v]) => [c, v.trim()]));
  const err = $(".err", demande), bouton = $("button", demande);
  const dire = (texte) => { err.textContent = texte; err.hidden = !texte; };
  const manque = ["nom", "metier", "ville", "mail"].find((c) => !d[c]);
  dire(manque ? "Indiquez l'entreprise, le métier, la ville et votre e-mail." : demande.elements.mail.validity.valid ? "" : "Cette adresse e-mail semble incomplète.");
  if (!err.hidden) return demande.elements[manque || "mail"].focus();
  if (bouton.disabled) return;
  bouton.disabled = true;
  bouton.textContent = "Envoi en cours";
  const sujet = `Maquette pour ${d.nom}`;
  const champs = { Entreprise: d.nom, "Métier": d.metier, Ville: d.ville, "E-mail": d.mail, "Téléphone": d.tel || "non indiqué", Formule: formule || "non précisée", Message: d.mot || "aucun" };
  try {
    const r = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: "30e150b8-e621-4d24-943f-6ae6d2acdfee", subject: sujet, from_name: "Site SafeTone Studio", replyto: d.mail, ...(d._honey && { botcheck: true }), ...champs }),
      signal: AbortSignal.timeout(15000),
    });
    const rep = await r.json();
    if (!r.ok || String(rep.success) !== "true") throw new Error(rep.message);
    const merci = $(".merci");
    $("b", merci).textContent = d.mail;
    demande.hidden = true;
    merci.hidden = false;
    merci.focus();
  } catch {
    const corps = Object.entries(champs).map(([c, v]) => `${c} : ${v}`).join("\r\n");
    dire("L'envoi n'a pas abouti. Vos réponses sont conservées : réessayez, ou ");
    const lien = document.createElement("a");
    lien.href = `mailto:contact@safetonestudio.com?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
    lien.textContent = "envoyez-les depuis votre messagerie";
    err.append(lien, ".");
  }
  bouton.disabled = false;
  bouton.textContent = "Envoyer ma demande";
});
$(".copy")?.addEventListener("click", async (e) => {
  try { await navigator.clipboard.writeText("contact@safetonestudio.com"); e.target.textContent = "Adresse copiée"; }
  catch { e.target.textContent = "Copie impossible"; }
});

$$(".b").forEach((b) => b.addEventListener("pointermove", (e) => {
  const r = b.getBoundingClientRect();
  b.style.setProperty("--x", `${e.clientX - r.left}px`); b.style.setProperty("--y", `${e.clientY - r.top}px`);
}));

if (!calme && "IntersectionObserver" in window) {
  const vue = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); vue.unobserve(x.target); } }), { rootMargin: "0px 0px -7% 0px" });
  [".atouts .tete>*", ".b", ".real .tete>*", ".deviso", ".tarifs .tete>*", ".plan", ".calcul>*", ".faq h2,.faq details", ".ct>*,.contact form", ".nom-geant,.pied>*"].forEach((g) => $$(g).forEach((el, i) => { el.style.setProperty("--i", Math.min(i, 5)); el.classList.add("rise"); vue.observe(el); }));

  const frappe = $("[data-frappe]"), bloc = frappe?.closest(".vue");
  if (bloc) {
    const texte = frappe.textContent;
    bloc.classList.add("attente"); frappe.textContent = "";
    new IntersectionObserver((l, o) => {
      if (!l.some((x) => x.isIntersecting)) return;
      o.disconnect();
      let i = 0;
      const id = setInterval(() => { frappe.textContent = texte.slice(0, ++i); if (i === texte.length) { clearInterval(id); setTimeout(() => bloc.classList.remove("attente"), 250); } }, 48);
    }, { threshold: .5 }).observe(bloc);
  }
}

const barre = $(".bar"), ecrans = $(".ecrans"), etapes = $(".etapes"), atelier = $(".atelier"), scene = $(".scene");
const pas = $$(".textes li"), defile = $$(".fen img,.tel img");
let prevu = false;
const avancer = () => {
  prevu = false;
  const H = innerHeight;
  if (!barre.classList.contains("fixe")) barre.classList.toggle("pleine", scrollY > 40);
  if (!scene) return;
  if (!calme) {
    const debut = scene.offsetTop - H * .62;
    maq.style.setProperty("--e", (1 - borne((scrollY - Math.max(0, debut)) / (H * .48))).toFixed(4));
    const r = ecrans.getBoundingClientRect();
    ecrans.style.setProperty("--p", borne((H - r.top) / (H * .75)).toFixed(4));
    const p = borne((H * .3 - r.top) / (r.height * .95));
    for (const i of defile) i.style.transform = `translateY(${-p * Math.max(0, i.offsetHeight - i.parentElement.clientHeight)}px)`;
  }
  const e = etapes.getBoundingClientRect(), large = innerWidth > 1000;
  const q = large ? borne(-e.top / (e.height - H)) : borne((H * .75 - atelier.getBoundingClientRect().top) / (H * .8));
  const n = Math.min(3, Math.floor(q * 4));
  atelier.dataset.pas = n;
  pas.forEach((li, i) => li.classList.toggle("on", i === n));
};
const demander = () => { if (!prevu) { prevu = true; requestAnimationFrame(avancer); } };
addEventListener("scroll", demander, { passive: true });
addEventListener("resize", demander);
addEventListener("load", demander);
avancer();
