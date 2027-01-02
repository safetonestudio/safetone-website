// Étapes reliées par un tracé qui avance au défilement : tuyau, cable, soudure ou cordeau (data-trait).
// Le tracé se calcule sur la vraie place des textes. Sans script ou sans mouvement, tout reste lisible.
(()=>{const B=document.querySelector('.parcours');if(!B)return;
const N='http://www.w3.org/2000/svg',T=B.dataset.trait,L=[...B.querySelectorAll('li')],calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(n,a,p)=>{const x=document.createElementNS(N,n);for(const k in a)x.setAttribute(k,a[k]);p?.append(x);return x};
const S=el('svg',{class:'trace','aria-hidden':'true'});B.prepend(S);
const QUEUE=170; // sur petit écran, le tracé continue sous le bloc suivant
let P,M,long=1,noeuds=[],large,tete,etinc=[],cible=0,v=0,img=0,avant=0;
const VANNE='<circle class="n-s" r="25"/><circle class="n-c" r="17"/><g class="tour"><rect class="n-l" x="-7" y="-46" width="14" height="50" rx="7"/></g><circle class="n-v" r="5"/>',
 LAMPE='<circle class="n-h" r="38"/><rect class="n-s" x="-24" y="-24" width="48" height="48" rx="10"/><circle class="n-c" r="13"/>',
 ECROU='<circle class="n-s" r="25"/><g class="tour"><path class="n-c" d="M19 0 9.5 16.5H-9.5L-19 0-9.5-16.5H9.5Z"/></g><circle class="n-v" r="7"/>',
 PIQUET='<circle class="n-s" r="20"/><circle class="n-c" r="11"/>',DESSIN={tuyau:VANNE,cable:LAMPE,soudure:ECROU}[T]||PIQUET;
function trace(){large=innerWidth>1000;const b=B.getBoundingClientRect(),W=B.clientWidth,H=B.offsetHeight;
  // offsetLeft et non getBoundingClientRect : l'étape bouge pendant qu'elle apparaît.
  const R=L.map(l=>({x:l.offsetLeft,y:l.offsetTop,w:l.offsetWidth,h:l.offsetHeight}));if(!R.length)return;
  let d,pts=[],cou=[];
  if(large){const h=52,k=H-52,r=46,X=R.slice(0,-1).map((a,i)=>(a.x+a.w+R[i+1].x)/2);let y=h;d=`M-20 ${h}`;
    X.forEach((x,i)=>{const z=y===h?k:h,s=z>y?1:-1;d+=`H${x-r}Q${x} ${y} ${x} ${y+s*r}V${z-s*r}Q${x} ${z} ${x+r} ${z}`;cou.push([x-r,y,0],[x,y+s*r,90],[x,z-s*r,90],[x+r,z,0]);y=z});d+=`H${W+20}`;
    pts=R.map((a,i)=>[a.x+28,i%2?k:h])}
  else{const x=R[0].x+27;d=`M${x} 0V${H+QUEUE}`;pts=R.map(a=>[x,a.y+20])}
  S.setAttribute('viewBox',`0 0 ${W} ${H}`);S.innerHTML=`<defs><mask id="pm" maskUnits="userSpaceOnUse" x="-40" y="-40" width="${W+80}" height="${H+260}"><path class="m" d="${d}"/></mask></defs><path class="o" d="${d}"/><path class="a" d="${d}"/><g mask="url(#pm)"><path class="c" d="${d}"/><path class="l" d="${d}"/><path class="f" d="${d}"/></g>`;
  M=S.querySelector('.m');P=S.querySelector('.a');long=P.getTotalLength();M.style.strokeDasharray=`${long} ${long}`;
  const ou=(x,y)=>{let t=0,m=1e9;for(let i=0;i<=300;i++){const q=P.getPointAtLength(long*i/300),e=Math.hypot(q.x-x,q.y-y);if(e<m){m=e;t=i/300}}return t};
  noeuds=[];if(T==='tuyau')for(const [x,y,a] of cou){const g=el('g',{class:'bague',transform:`translate(${x} ${y}) rotate(${a})`},S);g.innerHTML='<rect x="-9" y="-22" width="18" height="44" rx="4"/>';noeuds.push({g,t:ou(x,y)})}
  pts.forEach(([x,y],i)=>{const g=el('g',{class:'noeud',transform:`translate(${x} ${y})`},S);g.innerHTML=DESSIN;noeuds.push({g,t:ou(x,y),li:L[i]})});
  tete=null;if(T==='soudure'){tete=el('g',{class:'feu'},S);tete.innerHTML='<circle class="f2" r="26"/><circle class="f1" r="10"/>';etinc=Array.from({length:14},()=>({e:el('path',{class:'et'},tete),n:0}))}
  peint(true)}
function peint(tout){const l=long*v;M.style.strokeDashoffset=long-l;for(const n of noeuds){const on=v>=n.t-.004;if(tout||n.on!==on){n.on=on;n.g.classList.toggle('on',on);n.li?.classList.toggle('on',on)}}
  B.classList.toggle('plein',v>.995);
  if(tete){const q=P.getPointAtLength(l),vif=Math.min(1,Math.abs(cible-v)*30);tete.setAttribute('transform',`translate(${q.x} ${q.y})`);tete.style.opacity=vif;
    for(const s of etinc){if(s.n<=0){const a=Math.random()*6.283,f=3+Math.random()*7;s.x=s.y=0;s.a=Math.cos(a)*f;s.b=Math.sin(a)*f-3;s.n=8+Math.random()*16}s.x+=s.a;s.y+=s.b;s.b+=.45;s.n--;s.e.setAttribute('d',`M${s.x} ${s.y}l${-s.a*1.7} ${-s.b*1.7}`)}}}
// Rattrapage selon le temps écoulé : même vitesse sur un écran à 60 ou 120 images par seconde.
const pas=t=>{img=0;const dt=avant?Math.min(100,t-avant):16,e=cible-v;avant=t;v=Math.abs(e)<.0008?cible:v+e*(1-Math.exp(-dt/170));peint();if(v!==cible)img=requestAnimationFrame(pas);else avant=0};
const lis=()=>{const r=B.getBoundingClientRect(),H=innerHeight;cible=calme?1:Math.min(1,Math.max(0,large?(H*.86-r.top)/(H*.42+r.height*.5):(H*.68-r.top)/(r.height+QUEUE)));if(calme){v=1;peint();return}if(r.top<H*1.3&&r.bottom>-H*.3)img||=requestAnimationFrame(pas);else{v=cible;peint()}};
B.classList.add('vivant');trace();lis();
let der=0;new ResizeObserver(()=>{const k=B.clientWidth+'x'+B.offsetHeight;if(k!==der){der=k;trace();lis()}}).observe(B);document.fonts.ready.then(()=>{trace();lis()});
addEventListener('scroll',lis,{passive:true})})();
