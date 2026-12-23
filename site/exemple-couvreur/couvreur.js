const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const choisir = (z) => {
  $$(".maison [data-g]").forEach((g) => g.classList.toggle("on", g.dataset.g === z));
  $$(".pin").forEach((p) => p.setAttribute("aria-pressed", p.dataset.z === z));
  $$(".reponses details").forEach((d) => { if (d.dataset.z === z && !d.open) d.open = true; });
};
$$(".pin").forEach((p) => p.addEventListener("click", () => choisir(p.dataset.z)));
$$(".reponses details").forEach((d) => {
  d.addEventListener("toggle", () => { if (d.open) choisir(d.dataset.z); });
  $("a", d).addEventListener("click", () => { $("#d").value = d.dataset.m; });
});
choisir("cheminee");

const net = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, "");
const verifier = (saisie) => {
  const b = $$(".carte button").find((x) => net(x.dataset.v) === net(saisie));
  $$(".carte button").forEach((x) => x.classList.toggle("on", x === b));
  $(".rz").textContent = !net(saisie) ? "Tapez votre commune ou touchez-la sur la carte." : b ? `Oui, nous intervenons à ${b.dataset.v}.` : `${saisie.trim()} n'est pas dans notre zone habituelle. Appelez-nous, nous vous répondrons franchement.`;
  $(".rz").classList.toggle("oui", !!b);
  if (b) { $("#cm").value = b.dataset.v; $("#v").value = b.dataset.v; }
};
$("#fz").addEventListener("submit", (e) => { e.preventDefault(); verifier($("#cm").value); });
$$(".carte button").forEach((b) => b.addEventListener("click", () => verifier(b.dataset.v)));

$("#ph").addEventListener("change", (e) => {
  const f = e.target.files[0], i = $(".photo img");
  i.hidden = !f;
  if (f) i.src = URL.createObjectURL(f);
  $(".photo span").textContent = f ? "Changer la photo" : "Ajouter une photo du toit";
});
$("#fd").addEventListener("submit", (e) => { e.preventDefault(); $(".ret").textContent = "Ceci est une démonstration : rien n'a été envoyé."; });

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const o = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); o.unobserve(x.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".diag-h,.maison,.reponses,.travaux h2,.tr>*,.cl-t>*,.papier,.zo-t,.carte,.de-t,#fd").forEach((e) => { e.classList.add("r"); o.observe(e); });
}
