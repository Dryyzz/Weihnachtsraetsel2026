(() => {
const rows = [[1], [3], [5], [3], [5], [7], [5], [9], [2], [10]], cols = [[1, 1], [1, 1, 1], [1, 4, 1], [9], [10], [7, 1], [1, 4, 1], [1, 1, 1], [1, 1], [1]], solution = "0000100000000111000000111110000001110000001111100001111111000011111000111111111000011000001111111111";
const key = 'nonogram09-draft';
let board, mode, callback;
const fresh = () => Array(100).fill(0);
function save(){try{localStorage.setItem(key,JSON.stringify(board));}catch{}}
function check(){return !!board && board.every((v,i)=>(v===1)===(solution[i]==='1'));}
function render(root, done){callback=done; mode=1; board=fresh();try{const b=JSON.parse(localStorage.getItem(key));if(Array.isArray(b)&&b.length===100&&b.every(v=>[0,1,2].includes(v)))board=b;}catch{} draw(root);}
function draw(root){
root.innerHTML=`<div class="nono"><div class="nono-head"><img src="tiere/hase.png" alt="Hobbie"><p>Jede Zahl steht für einen zusammenhängenden Block ausgemalter Felder. Mehrere Blöcke sind durch mindestens ein leeres Feld getrennt. Die Reihenfolge der Zahlen entspricht der Reihenfolge der Blöcke.</p></div><div class="nono-tools"><button type="button" data-mode="1" aria-pressed="${mode===1}">■ Ausmalen</button><button type="button" data-mode="2" aria-pressed="${mode===2}">× Leer markieren</button></div><div class="nono-grid"><div></div>${cols.map(c=>`<div class="nono-col">${c.join('<br>')}</div>`).join('')}${rows.map((r,i)=>`<div class="nono-row">${r.join(' ')}</div>${board.slice(i*10,i*10+10).map((v,j)=>`<button type="button" data-cell="${i*10+j}" class="nono-cell v${v}" aria-label="Zeile ${i+1}, Spalte ${j+1}, ${['unmarkiert','ausgemalt','leer'][v]}">${v===2?'×':''}</button>`).join('')}`).join('')}</div><p>Erneut antippen entfernt die Markierung.</p><button type="button" data-reset>Bild zurücksetzen</button></div>`;
root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=+b.dataset.mode;draw(root);});
root.querySelectorAll('[data-cell]').forEach(b=>b.onclick=()=>{const i=+b.dataset.cell;board[i]=board[i]===mode?0:mode;save();draw(root);root.querySelector(`[data-cell="${i}"]`)?.focus();});
root.querySelector('[data-reset]').onclick=()=>{board=fresh();save();draw(root);};
if(check())queueMicrotask(()=>{if(check()&&root.isConnected)callback?.();});
}
window.AdventPuzzle.register(9,{render,check,reset(){board=fresh();try{localStorage.removeItem(key);}catch{}}});
})();