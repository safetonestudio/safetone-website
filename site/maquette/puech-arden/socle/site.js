// Commun à tous les modèles : ouvert ou fermé, congés, jours fériés, actualité datée, envoi des demandes.
// ?essai=2027-01-05T10:00 simule un moment, pour les contrôles.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const Site=(()=>{
  const G=JSON.parse($('#reglages').textContent),essai=new URLSearchParams(location.search).get('essai');
  const ici=()=>essai?new Date(essai):new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'}));
  const min=t=>{const[h,m]=t.split(':').map(Number);return h*60+m},dit=n=>n===1440?'minuit':`${Math.floor(n/60)} h${n%60?' '+String(n%60).padStart(2,'0'):''}`,eur=n=>n.toLocaleString('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:n%1?2:0});
  const JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
  const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const plus=(d,k)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+k),long=d=>d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(/ 1 /,' 1er ');
  const court=s=>{const[y,m,j]=s.split('-').map(Number);return new Date(y,m-1,j).toLocaleDateString('fr-FR',{day:'numeric',month:'long'}).replace(/^1 /,'1er ')};
  function ferie(d){const y=d.getFullYear(),a=y%19,b=y/100|0,c=y%100,k=(b-(b/4|0)-((8*b+13)/25|0)+19*a+15)%30,l=k-(k/28|0)*(1-(29/(k+1)|0)*((21-a)/11|0)),j=(y+(y/4|0)+l+2-b+(b/4|0))%7,p=l-j,mo=3+((p+40)/44|0),pq=new Date(y,mo-1,p+28-31*(mo/4|0));
    return ['01-01','05-01','05-08','07-14','08-15','11-01','11-11','12-25'].includes(iso(d).slice(5))||[1,39,50].some(n=>iso(plus(pq,n))===iso(d))}
  const H={};$$('#horaires li').forEach(r=>{H[r.dataset.j]=(r.dataset.o||'').split(',').filter(Boolean).map(s=>s.split('-').map(min))});
  const conge=d=>G.fermetures.find(f=>f.du<=iso(d)&&iso(d)<=f.au);
  const plages=d=>conge(d)||(G.feries==='ferme'&&ferie(d))?[]:H[d.getDay()]||[];
  const suivant=(d,des=1)=>{for(let k=des;k<120;k++){const x=plus(d,k);if(plages(x).length)return{d:x,k,p:plages(x)[0]}}return null};
  const ouverts=(delai,n)=>{const L=[];for(let k=delai;k<120&&L.length<n;k++){const x=plus(ici(),k);if(plages(x).length)L.push(x)}return L};
  let suite=()=>'';
  function etat(){const d=ici(),n=d.getHours()*60+d.getMinutes(),P=plages(d),p=P.find(x=>n>=x[0]&&n<x[1]),a=P.find(x=>x[0]>n),el=$('#etat'),c=conge(d);
    if(el){el.classList.toggle('non',!p);let t;
      if(p)t=`Ouvert jusqu'à ${dit(p[1])}.`+suite(n,p);else if(a)t=`Fermé pour l'instant. Ouvre à ${dit(a[0])}.`;
      else{const s=suivant(d);t=s?`${c&&c.motif?c.motif+'. ':'Fermé. '}Ouvre ${s.k===1?'demain':s.k<7?JOURS[s.d.getDay()]:'le '+long(s.d)} à ${dit(s.p[0])}.`:'Fermé pour le moment.'}
      if(el.textContent!==t)el.textContent=t}
    $$('#horaires li').forEach(r=>r.classList.toggle('auj',+r.dataset.j===d.getDay()));const hu=$('#horaires');if(hu){const x=(n/60-hu.dataset.d0)/(hu.dataset.d1-hu.dataset.d0);hu.style.setProperty('--ici',Math.min(1,Math.max(0,x)))}return !!p}
  // Actualité : apparaît et disparaît seule. Les congés s'annoncent quinze jours avant.
  const A=$('#actu');if(A){const j=iso(ici());for(const f of G.fermetures)if(f.au>=j&&iso(plus(new Date(f.du+'T00:00'),-15))<=j){const x=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p');b.textContent=f.motif||'Fermeture';p.textContent=f.du===f.au?`Fermé le ${court(f.du)}.`:`Fermé du ${court(f.du)} au ${court(f.au)} inclus.`;x.append(b,p);A.prepend(x)}
    $$('[data-du]',A).forEach(x=>x.hidden=!(x.dataset.du<=j&&j<=x.dataset.au));A.hidden=!$$(':scope>div',A).some(x=>!x.hidden)}
  etat();setInterval(etat,60000);
  const jours=(sel,delai,n=8)=>{const g=sel.value;sel.innerHTML='';for(const d of ouverts(delai,n))sel.add(new Option(long(d),iso(d)));if([...sel.options].some(o=>o.value===g))sel.value=g};
  const creneaux=(jour,pas=30,marge=0)=>{const[y,m,j]=jour.split('-').map(Number),L=[];for(const p of plages(new Date(y,m-1,j)))for(let t=p[0]+marge;t<=p[1]-Math.max(pas,marge);t+=pas)L.push(t);return L};
  // Une demande : contrôle des champs, puis message prêt dans la messagerie du visiteur. En exemple, rien ne part.
  function demande(form,objet,lignes){const out=$('.retour',form);form.noValidate=true;
    form.addEventListener('submit',ev=>{ev.preventDefault();for(const c of form.elements){if(!c.required)continue;const v=c.value.trim(),faux=!v||(c.type==='tel'&&v.replace(/\D/g,'').length<10)||(c.type==='email'&&!/^\S+@\S+\.\S+$/.test(v));c.setAttribute('aria-invalid',faux);if(faux){out.textContent=c.dataset.m;out.className='retour faute';c.focus();return}}
      const L=lignes(form);if(typeof L==='string'){out.textContent=L;out.className='retour faute';return}
      const corps=L.filter(Boolean).join('\n');out.className='retour bon';out.textContent='';const p=document.createElement('p'),t=document.createElement('pre');t.textContent=corps;
      if(G.exemple)p.textContent="Ceci est un exemple : rien n'a été envoyé. Voici le message que l'entreprise recevrait.";
      else{location.href=`mailto:${G.email}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(corps)}`;p.textContent=`Votre messagerie s'ouvre avec ce message prêt à envoyer. Si rien ne s'ouvre, copiez-le et envoyez-le à ${G.email}.`}
      out.append(p,t)})}
  // Avancée d'un bloc à l'écran, de 0 (il entre par le bas) à 1 (son milieu dépasse le tiers haut). Sans mouvement demandé : 1.
  const avance=(el,f)=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return f(1);let a=0;const v=()=>{a=0;const r=el.getBoundingClientRect(),H=innerHeight;if(r.top<H*1.2&&r.bottom>-H*.2)f(Math.min(1,Math.max(0,(H*.8-r.top)/(H*.45+r.height*.35))))};addEventListener('scroll',()=>{a||=requestAnimationFrame(v)},{passive:true});addEventListener('resize',v);v()};
  // Le nom du pied de page occupe toute la largeur, quelle que soit sa longueur.
  const G1=$('.pied .gros');if(G1){const f=()=>{G1.style.cssText='white-space:nowrap;width:max-content;font-size:100px';const k=G1.parentNode.clientWidth-2*parseFloat(getComputedStyle(G1.parentNode).paddingLeft);G1.style.fontSize=Math.min(100*k/G1.offsetWidth*.99,innerWidth*.17)+'px'};document.fonts.ready.then(f);addEventListener('resize',f)}
  return{avance,G,ici,min,dit,eur,iso,plus,long,JOURS,plages,suivant,ouverts,etat,jours,creneaux,demande,suite:f=>{suite=f;etat()}}
})();
