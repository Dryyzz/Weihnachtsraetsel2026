(() => {
 const key='tresor11-draft', clues=[['7314',0,2],['9081',1,1],['7509',0,1],['7308',0,2],['8234',1,1],['9482',0,1]];
 let state={a:'',b:'',open:false};
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{}};
 function render(root){
 state={a:'',b:'',open:false};try{const s=JSON.parse(localStorage.getItem(key));if(s&&typeof s.a==='string'&&typeof s.b==='string')state={a:s.a.replace(/\D/g,'').slice(0,4),b:s.b.replace(/\D/g,'').slice(0,4),open:s.open===true&&s.a==='5831'};}catch{} draw(root);
 }
 function draw(root){
 root.innerHTML=`<div class="safe11"><div class="safe11-head"><img src="tiere/wildschwein.png" alt="Peanut"><p>Der Tresor hat zwei Schlösser. Der erste Code besteht aus vier verschiedenen Ziffern (0–9). Jeder Prüfzettel nennt die genaue Anzahl richtiger Ziffern an richtiger und an falscher Position. Alle übrigen Ziffern kommen nicht vor.</p></div><h3>Schloss 1 – Prüfzettel</h3><div class="safe11-table"><table><thead><tr><th>Versuch</th><th>Richtige Stelle</th><th>Falsche Stelle</th></tr></thead><tbody>${clues.map(([g,a,b])=>`<tr><td>${g}</td><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table></div><label>Erster Code <input data-a inputmode="numeric" maxlength="4" autocomplete="off" value="${state.a}" ${state.open?'disabled':''}></label><button type="button" data-open ${state.open?'disabled':''}>${state.open?'Schloss 1 geöffnet ✓':'Erstes Schloss prüfen'}</button><p data-msg aria-live="polite"></p>${state.open?`<h3>Schloss 2 – Die Nachricht</h3><p>Spiegle den ersten Code: Lies seine Ziffern rückwärts. Addiere an jeder Stelle die Ziffer des gespiegelten Codes zur Ziffer des ursprünglichen Codes. Ist die Summe zweistellig, behalte nur die Einerstelle.</p><p>Beispiel: 1234 + 4321 ergibt 5555.</p><label>Zweiter Code <input data-b inputmode="numeric" maxlength="4" autocomplete="off" value="${state.b}"></label><p>Prüfe nun deine endgültige Lösung mit dem Kalenderbutton.</p>`:''}<button type="button" data-reset>Beide Schlösser zurücksetzen</button></div>`;
 root.querySelectorAll('input').forEach(el=>el.oninput=()=>{el.value=el.value.replace(/\D/g,'').slice(0,4);state[el.hasAttribute('data-a')?'a':'b']=el.value;save();});
 root.querySelector('[data-open]').onclick=()=>{if(state.a==='5831'){state.open=true;save();draw(root);}else root.querySelector('[data-msg]').textContent='Das Schloss bleibt zu. Prüfe die Zettel noch einmal.';};
 root.querySelector('[data-reset]').onclick=()=>{state={a:'',b:'',open:false};save();draw(root);};
 }
 window.AdventPuzzle.register(11,{render,check:()=>state.open&&state.a==='5831'&&state.b==='6116',reset(){state={a:'',b:'',open:false};try{localStorage.removeItem(key);}catch{}}});
})();
