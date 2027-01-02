// Réservation : jours et heures calculés d'après les services. Carte : filtre sans rien cacher.
const jour=$('#c-jour'),box=$('#heures'),pas=+box.dataset.pas||30,PL=(box.dataset.plages||'').split(',').filter(Boolean).map(s=>s.split('-').map(Site.min)),places=j=>Site.creneaux(j,pas,0).filter(t=>!PL.length||PL.some(p=>t>=p[0]&&t<=p[1]));
function heures(){const g=$('input:checked',box)?.value;box.innerHTML='';const a=Site.ici(),n=a.getHours()*60+a.getMinutes(),auj=jour.value===Site.iso(a),L=places(jour.value).filter(t=>!auj||t>n+30);let s='';
  for(const t of L){const q=t<960?'Le midi':'Le soir';if(q!==s){const e=document.createElement('em');e.textContent=s=q;box.append(e)}const l=document.createElement('label'),i=document.createElement('input'),x=document.createElement('span');i.type='radio';i.name='heure';i.value=x.textContent=Site.dit(t);l.append(i,x);box.append(l)}
  const r=$$('input',box);(r.find(i=>i.value===g)||r.find(i=>i.value==='20 h')||r[0])?.setAttribute('checked','')}
Site.jours(jour,0,14);const m=Site.ici();if(jour.value===Site.iso(m)&&!places(jour.value).some(t=>t>m.getHours()*60+m.getMinutes()+30))jour.remove(0);
heures();jour.onchange=heures;
Site.demande($('#demande'),'Demande de réservation',f=>f.heure?.value?[`Table pour ${f.couverts.value}`,jour.selectedOptions[0].text+' à '+f.heure.value,f.note.value&&'À savoir : '+f.note.value,'Nom : '+f.nom.value,'Téléphone : '+f.tel.value]:'Choisissez une heure.');
$$('[data-f]').forEach(b=>b.onclick=()=>{$$('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('.partie li').forEach(l=>l.classList.toggle('non',b.dataset.f!=='tout'&&!l.dataset.t.split(' ').includes(b.dataset.f)))});

// Résumé de la table, tenu à jour
const rec=()=>{const f=$('#demande'),n=+f.couverts.value;$('#rec').innerHTML='';for(const t of [`${n} ${n>1?'couverts':'couvert'}`,jour.selectedOptions[0]?.text,f.heure?.value||'Choisissez une heure'])if(t){const s=document.createElement('span');s.textContent=t;$('#rec').append(s)}};$('#demande').addEventListener('change',rec);rec();
