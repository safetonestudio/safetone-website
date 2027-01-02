// Choix de la panne : il remplit aussi le formulaire. Commune : réponse immédiate. Tracé des étapes : socle/parcours.js.
const boutons=$$('[data-cas]'),choix=(n,v)=>{const r=$$(`[name=${n}]`).find(x=>x.value===v);if(r)r.checked=true};
boutons.forEach(b=>b.addEventListener('click',()=>{boutons.forEach(x=>{x.setAttribute('aria-pressed',x===b);$('#cas'+x.dataset.cas).hidden=x!==b});choix('sujet',b.textContent)}));
// Les trois prochains jours ouverts, calculés sur les horaires et les congés.
for(const d of Site.ouverts(1,3)){const l=document.createElement('label'),i=document.createElement('input'),t=document.createElement('span');i.type='radio';i.name='jour';i.value=Site.long(d);const c=d.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'});t.textContent=c[0].toUpperCase()+c.slice(1);i.setAttribute('aria-label',i.value);l.append(i,t);$('#p-jour div').append(l)}
const plat=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\bst\b/g,'saint').replace(/\bste\b/g,'sainte').replace(/[^a-z]+/g,' ').trim(),liste=$$('#lcom option').map(x=>x.value);
$('#fzone')?.addEventListener('submit',e=>{e.preventDefault();const v=$('#com').value.trim(),r=$('#fzone .retour'),t=v&&liste.find(c=>plat(c)===plat(v));
  if(!v){r.className='retour faute';r.textContent='Écrivez le nom de votre commune.';return}r.className='retour';r.textContent=t?`Oui, nous venons à ${t}.`:`${v} n'est pas dans la liste. Appelez-nous, nous vous dirons si c'est possible.`;if(t)$('#c-commune').value=t});
Site.demande($('#demande'),'Demande depuis le site',f=>['Besoin : '+f.sujet.value,'Commune : '+f.commune.value,'Jour souhaité : '+f.jour.value,f.message.value&&'Message : '+f.message.value,'Nom : '+f.nom.value,'Téléphone : '+f.tel.value]);
