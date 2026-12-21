// Doplní do Vysvětlivek každé otázky řádek **Zkratky:** a do Přílohy B úplný seznam zkratek.
// Použití: node tools/zkratky.js [tools/zkratky.tsv] [4sa313/src/pruvodce.md]  (nová zkratka = nový řádek v zkratky.tsv: ZKRATKA<TAB>rozepsání)
const fs=require('fs');const path=require("path");const tsv=process.argv[2]||path.join(__dirname,"zkratky.tsv"),f=process.argv[3]||path.join(__dirname,"..","4sa313/src/pruvodce.md");
const M=new Map(fs.readFileSync(tsv,'utf8').split('\n').filter(Boolean).map(l=>l.split('\t')));
const IGN=new Set('NE TRY LATER PASSED FAILED TRUE FALSE NULL MUST MAY POST PORT CONNECT NEW RELATED PS3 NG WS T0 ZTE A5 KEXINIT'.split(' '));
const KNOWN=new Set('EU ČR CZ OK IT PC PDF VŠE A4 OS IP USB SMS QR PIN ID HW SW TV'.split(' '));
const re=/(?<![\p{L}\d-])[A-Z][A-Z0-9]{1,6}(?![\p{L}\d])/gu;
const clean=t=>t.replace(/`[^`]*`/g,'').replace(/\[\[[^\]]*\]\]/g,'');
const toks=t=>(clean(t).match(re)||[]).filter(a=>!KNOWN.has(a)&&!IGN.has(a));
const keyOf=a=>M.has(a)?a:(M.has(a.replace(/\d+$/,''))?a.replace(/\d+$/,''):null);
let md=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
md=md.replace(/\n\*\*Zkratky:\*\*[^\n]*\n/g,'\n'); // idempotent
const parts=md.split(/\n(?=## )/);const usedAll=new Set();
const out=parts.map(sec=>{
  const id=(sec.match(/^## (\d+)\./)||[])[1];
  toks(sec).forEach(a=>{const k=keyOf(a);if(k)usedAll.add(k);});
  if(!id)return sec;
  const g=sec.match(/<details class="terms">[\s\S]*?<\/details>/);if(!g)return sec;
  const inGloss=new Set(g[0].split("\n").filter(l=>/^[-*]\s+\*\*(.+?)\*\*\s*[–:-]\s*/.test(l.trim())).flatMap(l=>toks(l)));
  const body=sec.replace(g[0],'');
  const groups=new Map();
  toks(body).forEach(a=>{if(inGloss.has(a))return;const k=keyOf(a);if(!k){console.error('no expansion',id,a);return;}if(!groups.has(k))groups.set(k,new Set());groups.get(k).add(a);});
  if(!groups.size)return sec;
  const items=[...groups.keys()].sort((a,b)=>a.localeCompare(b,'cs')).map(k=>{const v=[...groups.get(k)].sort();const name=v.length===1?v[0]:v.join('/');return `**${name}** ${M.get(k)}`;});
  const line=`**Zkratky:** ${items.join(' · ')}`;
  return sec.replace(g[0],g[0].replace(/\n*<\/details>$/,`\n\n${line}\n\n</details>`));
});
md=out.join('\n');
// Příloha B: úplný seznam
const list=[...usedAll].sort((a,b)=>a.localeCompare(b,'cs')).map(k=>`- **${k}** – ${M.get(k)}`).join('\n');
md=md.replace(/\n### Zkratky\n[\s\S]*?<\/div>\n/,'\n');
md=md.replace('\n*Hodně štěstí u zkoušky!*',`\n### Zkratky\n\nVšechny zkratky z průvodce na jednom místě (u každé otázky jsou ty její v bloku Vysvětlivky).\n\n<div class="abbr-list">\n\n${list}\n\n</div>\n\n*Hodně štěstí u zkoušky!*`);
fs.writeFileSync(f,md);console.log('Příloha B:',usedAll.size,'zkratek');
