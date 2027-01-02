// Fournées, commande et farine. Horaires, congés et envoi : socle/site.js. Les textes et prix viennent de fiche.json.
const {min,dit,ici,JOURS}=Site,eur=n=>n.toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const pans=$$('.pan');
const ouvre=p=>pans.forEach(x=>{x.classList.toggle('on',x===p);x.setAttribute('aria-pressed',x===p)});
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches,scene=$('#journee'),horloge=$('#horloge'),NB=pans.length;
pans.forEach((p,i)=>{p.style.setProperty('--k',i);p.addEventListener('click',()=>{const long=scene.offsetHeight-innerHeight;
  if(innerWidth>1000&&long>innerHeight)scrollTo({top:scene.offsetTop+long*(i+.35)/NB});else{ouvre(p);scene.dataset.pas=i}})});
// Défiler fait avancer la journée : l'heure tourne, le ciel change, la fournée suivante s'ouvre.
scene.addEventListener('scene',e=>{if(innerWidth<=1000)return;const x=e.detail*NB,i=Math.min(NB-1,Math.floor(x));if(scene.dataset.pas!=i||!pans[i].classList.contains('on')){scene.dataset.pas=i;ouvre(pans[i])}if(!horloge)return;const a=min(pans[i].dataset.t),b=i<NB-1?min(pans[i+1].dataset.t):a,k=Math.max(0,(x-i-.55)/.45);
  horloge.textContent=dit(Math.round((a+(b-a)*Math.min(1,k))/5)*5)});

Site.suite((n,p)=>{if(!horloge)return'';const x=pans.find(q=>min(q.dataset.t)>n&&min(q.dataset.t)<p[1]);return x?` Prochaine fournée à ${dit(min(x.dataset.t))}.`:''});
function etat(){const ouvert=Site.etat(),d=ici(),n=d.getHours()*60+d.getMinutes(),s=Site.suivant(d);
  if(s&&$('#adieu')){$('#adieu').textContent=s.k===1?'À demain matin':s.k<7?`À ${JOURS[s.d.getDay()]} matin`:'À bientôt'}
  return ouvert&&horloge?pans.filter(p=>min(p.dataset.t)<=n).pop():null}
const chaud=()=>{const p=etat();pans.forEach(x=>x.classList.toggle('frais',x===p))};chaud();setInterval(chaud,60000);

// Commande
const pl='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M7 1h2v6h6v2H9v6H7V9H1V7h6z" fill="currentColor"/></svg>',mo='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 7h14v2H1z" fill="currentColor"/></svg>';
const prods=$$('.gr li').map(li=>{const nom=$('b',li).textContent,o={nom,prix:+li.dataset.p,delai:+(li.dataset.a||1),q:0};
  li.insertAdjacentHTML('beforeend',`<span class="px">${o.prix?eur(o.prix):''}</span><span class="qt zero"><button type="button" class="moins" aria-label="Retirer : ${nom}">${mo}</button><output aria-label="Quantité : ${nom}">0</output><button type="button" class="plus" aria-label="Ajouter : ${nom}">${pl}</button></span>`);
  const z=$('.qt',li),maj=v=>{o.q=Math.max(0,Math.min(30,o.q+v));$('output',z).textContent=o.q;z.classList.toggle('zero',!o.q);if(!o.q&&v<0)$('.plus',z).focus();rendre()};
  $('.moins',z).onclick=()=>maj(-1);$('.plus',z).onclick=e=>{maj(1);vole(e.currentTarget)};return o});
const jour=$('#c-jour'),heure=$('#c-heure'),retour=$('#commande .retour');
function vole(b){if(calme)return;const r=b.getBoundingClientRect(),c=[$('#panier'),$('#bas')].map(e=>e.getBoundingClientRect()).find(q=>q.width&&q.top<innerHeight&&q.bottom>0)||$('#panier').getBoundingClientRect(),d=document.createElement('i');d.className='vol';d.style.left=r.left+13+'px';d.style.top=r.top+13+'px';document.body.append(d);
  const x=c.left+c.width*.3-r.left,y=Math.min(c.top+70,innerHeight-60)-r.top;
  d.animate([{transform:'none'},{transform:`translate(${x*.5}px,${Math.min(0,y)-90}px) scale(1.5)`,offset:.45},{transform:`translate(${x}px,${y}px) scale(.5)`,opacity:.4}],{duration:620,easing:'cubic-bezier(.4,0,.3,1)'}).onfinish=()=>{d.remove();const p=$('#panier');p.classList.remove('saute');void p.offsetWidth;p.classList.add('saute')}}
let vus=new Set;
function heures(){const g=heure.value;heure.innerHTML='';for(const t of Site.creneaux(jour.value,30,30))heure.add(new Option(dit(t),t));if([...heure.options].some(o=>o.value===g))heure.value=g}
function jours(delai){Site.jours(jour,delai,6);heures()}
jour.onchange=heures;
function rendre(){const l=prods.filter(p=>p.q),t=l.reduce((s,p)=>s+p.q*p.prix,0);
  $('#lignes').innerHTML=l.map(p=>`<li${vus.has(p.nom)?'':' class="neuf"'}><span>${p.q} × ${p.nom}</span><span>${p.prix?eur(p.q*p.prix):''}</span></li>`).join('');
  vus=new Set(l.map(p=>p.nom));$('#panier').classList.toggle('plein',l.length>0);$('#vide').hidden=l.length>0;$('#total').hidden=!l.length;$('#total b').textContent=t?eur(t):'';
  const b=$('#bas');b.hidden=!l.length;b.textContent=t?`Voir ma commande, ${eur(t)}`:'Voir ma liste';retour.textContent='';
  jours(Math.max(1,...l.map(p=>p.delai)))}
rendre();
Site.demande($('#commande'),'Commande à retirer',f=>{const l=prods.filter(p=>p.q);if(!l.length)return"Ajoutez d'abord un produit de la carte.";
  return[...l.map(p=>`${p.q} × ${p.nom}${p.prix?' : '+eur(p.q*p.prix):''}`),$('#total span').textContent+($('#total b').textContent?' : '+$('#total b').textContent:''),`Retrait : ${jour.selectedOptions[0].text}, ${heure.selectedOptions[0].text}`,'Nom : '+f.nom.value,'Téléphone : '+f.tel.value]});
new IntersectionObserver(l=>$('#bas').style.visibility=l[0].isIntersecting?'hidden':'').observe($('#panier'));

// La farine tombe du tamis, se dépose sur la miche et flotte devant le titre. Le pointeur la déplace.
const hero=$('#hero'),toile=$('#farine'),miche=$('#miche'),g=toile?.getContext('2d');
if(!calme&&g){let W,H2,E,z,dehors=false,img=0,mx=-9e3,my=0,vx=0,av=0;const petit=innerWidth<1000,N=petit?150:420,F=petit?16:44;
  const grain=(flou)=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),d=x.createRadialGradient(16,16,0,16,16,16);d.addColorStop(0,'rgba(255,253,248,1)');d.addColorStop(flou?.15:.5,`rgba(255,253,248,${flou?.55:.95})`);d.addColorStop(1,'rgba(255,253,248,0)');x.fillStyle=d;x.fillRect(0,0,32,32);return c},net=grain(false),flou=grain(true);
  const mesure=()=>{E=Math.min(devicePixelRatio||1,petit?1.5:2);W=hero.clientWidth;H2=hero.clientHeight;toile.width=W*E;toile.height=H2*E;const w=miche.offsetWidth,h=miche.offsetHeight,s=Math.max(w/683,h/1024),py=innerWidth<701?1:petit?.84:.78;z={x:miche.offsetLeft+(w-683*s)/2,y:miche.offsetTop+(h-1024*s)*py,w:683*s,h:1024*s}};
  const ne=(o,d)=>{const haut=z.y+z.h*.235,bas=z.y+z.h*(.64+Math.random()*.06),cx=.49+(Math.random()+Math.random()-1)*.15;o.x=z.x+z.w*cx;o.fin=bas;o.y=d?haut+(bas-haut)*Math.random():Math.max(-10,haut);o.vx=(Math.random()-.5)*.35;o.vy=1.1+Math.random()*2.2;o.r=.8+Math.random()*1.9;o.a=.35+Math.random()*.6;return o};
  const po=(o)=>{o.f=1;o.x=Math.random()*W;o.y=Math.random()*H2;o.p=.3+Math.random();o.r=o.p>1.05?10+Math.random()*16:1.2+o.p*2.4;o.a=o.p>1.05?.1:.18+Math.random()*.3;o.vx=.1+Math.random()*.22;o.vy=.06+Math.random()*.2;o.t=Math.random()*9;return o};
  mesure();const P=Array.from({length:N},()=>ne({},1)),Q=Array.from({length:F},()=>po({}));
  const dessine=t=>{img=0;const dt=Math.min(2.5,(t-av)/16.7||1);av=t;g.setTransform(E,0,0,E,0,0);g.clearRect(0,0,W,H2);
    for(const o of P){const dx=o.x-mx,dy=o.y-my,d=dx*dx+dy*dy;if(d<19e3){const k=(1-d/19e3)*.5*dt;o.vx+=dx*.012*k+vx*.05*k;o.vy+=dy*.006*k}
      o.vx+=Math.sin(o.y*.012+t*.0006)*.012*dt;o.vx*=.988;o.vy+=.018*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;const reste=o.fin-o.y;if(reste<0||o.x<-20||o.x>W+20){ne(o);continue}
      g.globalAlpha=o.a*Math.min(1,reste/60);const r=o.r;g.drawImage(net,o.x-r,o.y-r*1.5,r*2,r*3)}
    for(const o of Q){o.x+=(o.vx+Math.sin(t*.0003+o.t)*.15+vx*.004*o.p)*o.p*dt;o.y+=o.vy*o.p*dt;if(o.y>H2+30){o.y=-30;o.x=Math.random()*W}if(o.x>W+30)o.x=-30;if(o.x<-30)o.x=W+30;g.globalAlpha=o.a;g.drawImage(o.r>9?flou:net,o.x-o.r,o.y-o.r,o.r*2,o.r*2)}
    vx*=.92;if(!dehors&&!document.hidden)img=requestAnimationFrame(dessine)};
  const va=()=>{if(!img&&!dehors&&!document.hidden)img=requestAnimationFrame(dessine)};
  new IntersectionObserver(l=>{dehors=!l.at(-1).isIntersecting;va()}).observe(hero);document.addEventListener('visibilitychange',va);new ResizeObserver(()=>{mesure();va()}).observe(hero);
  hero.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=hero.getBoundingClientRect(),x=e.clientX-r.left;vx+=Math.max(-20,Math.min(20,x-mx))*.2;mx=x;my=e.clientY-r.top});hero.addEventListener('pointerleave',()=>mx=-9e3);
  let prevu=0;addEventListener('scroll',()=>{prevu||=requestAnimationFrame(()=>{prevu=0;if(scrollY<innerHeight*1.4)hero.style.setProperty('--h',Math.min(1,scrollY/hero.offsetHeight).toFixed(4))})},{passive:true})}
