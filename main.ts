import fs from'node:fs';
const V0={e:'#VALUE!'},R0={e:'#REF!'},NA={e:'#N/A'},NM={e:'#NUM!'},D0={e:'#DIV/0!'},NQ={e:'#NAME?'},CI={e:'#CIRC!'},
isE=v=>v?.e,
Nn=v=>typeof v=='number',Ns=v=>typeof v=='string',Nb=v=>typeof v=='boolean',
cl=s=>{s=s.replaceAll('$','');return[s.charCodeAt(0)-64,+s.slice(1)]},
TR=/\s*(?:(\d+(?:\.\d+)?)|("[^"]*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/g,
tk=s=>{const o=[];for(const m of s.matchAll(TR)){let k=1;while(m[k]===undefined)k++;o.push([k-1,m[k]])}return o},
cn2=s=>s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:+s==s?+s:s,
fin=x=>isFinite(x)?x:NM,
nt=n=>String(Number(n.toPrecision(15))),
tn=v=>{if(Nn(v))return v;if(v===null)return 0;if(isE(v))return v;if(Nb(v))return v?1:0;let s=v.trim(),d=1;if(s.endsWith('%')){s=s.slice(0,-1);d=100}const n=+s;return s===''||n!=n||!isFinite(n)?V0:n/d},
tx=v=>Ns(v)?v:v===null?'':isE(v)?v:Nb(v)?v?'TRUE':'FALSE':nt(v),
tb=v=>Nb(v)?v:isE(v)?v:v===null?false:Nn(v)?v!==0:{TRUE:true,FALSE:false}[v.toUpperCase()]??V0,
rk=v=>Nn(v)?0:Ns(v)?1:2,
ord=(a,b)=>{if(a===null)a=Nn(b)?0:Ns(b)?'':false;if(b===null)b=Nn(a)?0:Ns(a)?'':false;const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;const l=x==1?a.toLowerCase():a,m=x==1?b.toLowerCase():b;return(l>m)-(l<m)},
st=(a,b)=>a!==null&&b!==null&&!isE(a)&&!isE(b)&&rk(a)===rk(b),
wh=v=>isE(v)?v:v|0,
A=(a,l,h)=>a.length>=l&&a.length<=h?0:V0,
pf=(s,S,Q)=>{const t=tk(s);let i=0;
const is=v=>t[i]&&t[i][0]==4&&t[i][1]==v,
BP=[1,1,1,2,3,3,4,4,5],BC='=<>&+-*/^',
E=b=>{let a;const x=t[i];
if(x&&x[0]==4&&'-+'.includes(x[1])){i++;a=['neg',x[1],E(6)]}else a=prim();
while(1){const y=t[i];
if(is('%')&&6>b){i++;a=['pct',a];continue}
const p=y&&y[0]==4?BP[BC.indexOf(y[1][0])]:0;
if(!p||p<=b)break;
i++;a=['bin',y[1],a,E(p)]}return a},
prim=()=>{const x=t[i++];
if(x[0]==0)return['lit',+x[1]];
if(x[0]==1)return['lit',x[1].slice(1,-1)];
if(x[0]==2){const p=x[1].split(':'),a=cl(p[0]),b=p[1]?cl(p[1]):0,y=p[1]?['range',a[0],a[1],b[0],b[1]]:['ref',a[0],a[1]];(p[1]?Q:S).push(y);return y}
if(x[0]==3){if(is('(')){i++;const g=[];
while(!is(')')){g.push(E(0));if(is(','))i++;else break}
i++;return['fn',x[1],g]}
if(x[1]=='TRUE'||x[1]=='FALSE')return['lit',x[1]=='TRUE'];return['name',x[1]]}
if(x[1]=='('){const e=E(0);i++;return e}};
return E(0)},
evWB=t=>{const cells=[];for(const l of t.split('\n')){if(!l)continue;const b=l.indexOf('\t');cells.push([l.slice(0,b),l.charCodeAt(0)-64,+l.slice(1,b),l.slice(b+1)])}
const at={},F2=[];
for(const x of cells){const f=x[3][0]=='=';const s=[],q=[];const a=f?pf(x[3].slice(1),s,q):null;const r=[x[1],x[2],f,a,f?undefined:cn2(x[3]),s,q];at[x[2]*32+x[1]]=r;if(f)F2.push(r)}
const dp=new Map();
for(const g of F2){const o=[];for(const u of g[5]){const h=at[u[2]*32+u[1]];if(h&&h[2])o.push(h)}for(const u of g[6])for(const h of F2)if(h[0]>=u[1]&&h[0]<=u[3]&&h[1]>=u[2]&&h[1]<=u[4])o.push(h);dp.set(g,o)}
const circ=new Set();
for(const g of F2){const s=[g],q=[...dp.get(g)];while(q.length){const w=q.pop();if(w===g){circ.add(g);break}if(!s.includes(w)){s.push(w);q.push(...dp.get(w))}}}
const cv=(c,r)=>{const x=at[r*32+c];if(x===undefined)return null;if(!x[2])return x[4];if(circ.has(x))return CI;if(x[4]===undefined)x[4]=ev(x[3])??0;return x[4]},
rc=n=>n[0]=='range'?n:n[0]=='ref'?['range',n[1],n[2],n[1],n[2]]:null,
cof=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(cv(c,r));return o},
nums=a=>{const o=[];for(const x of a){const q=rc(x);if(q){for(const v of cof(q)){if(isE(v))return v;if(Nn(v))o.push(v)}}else{const v=tn(ev(x));if(isE(v))return v;o.push(v)}}return o},
lk=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(!st(x,v))continue;const o=ord(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f},
W=a=>wh(tn(ev(a))),
N2=(a,f)=>{const x=nums(a);return isE(x)?x:f(x)},
sd=(a,l)=>{if(A(a,1,2))return V0;const t=tx(ev(a[0]));if(isE(t))return t;const n=a[1]?W(a[1]):1;return isE(n)?n:n<0?V0:l?t.slice(0,n):t.slice(t.length-n)},
pt=(a,k)=>{if(A(a,1,1))return V0;let n=tn(ev(a[0]));if(isE(n))return n;n|=0;if(n<61||n>2958465)return NM;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]},
FN={
SUM:a=>N2(a,x=>fin(x.reduce((s,v)=>s+v,0))),
AVERAGE:a=>N2(a,x=>x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):D0),
MIN:a=>N2(a,x=>x.length?Math.min(...x):0),
MAX:a=>N2(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q){for(const v of cof(q))if(Nn(v))n++;continue}const v=ev(x);if(Nn(v))n++;else if(Nb(v)||(Ns(v)&&!isE(tn(v))))n++}return n},
IF:a=>{if(A(a,2,3))return V0;const c=tb(ev(a[0]));return isE(c)?c:c?ev(a[1]):a.length==3?ev(a[2]):false},
VLOOKUP:a=>{if(A(a,3,4))return V0;const v=ev(a[0]);if(isE(v))return v;if(v===null)return NA;const q=rc(a[1]);if(!q)return V0;const c=W(a[2]);if(isE(c))return c;const p=a[3]?tb(ev(a[3])):true;if(isE(p))return p;if(c<1)return V0;if(c>q[3]-q[1]+1)return R0;const k=lk(v,cof(['range',q[1],q[2],q[1],q[4]]),p?1:0);return k<0?NA:cv(q[1]+c-1,q[2]+k)},
INDEX:a=>{if(A(a,2,3))return V0;const q=rc(a[0]);if(!q)return V0;let r=W(a[1]);if(isE(r))return r;let c=1;if(a.length==3){c=W(a[2]);if(isE(c))return c}else if(q[2]==q[4]&&q[3]>q[1]){c=r;r=1}if(r<1||c<1)return V0;if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return R0;return cv(q[1]+c-1,q[2]+r-1)},
MATCH:a=>{if(A(a,2,3))return V0;const v=ev(a[0]);if(isE(v))return v;if(v===null)return NA;const q=rc(a[1]);if(!q)return V0;let t=1;if(a.length==3){t=W(a[2]);if(isE(t))return t;t=Math.sign(t)}if(q[2]!==q[4]&&q[1]!==q[3])return NA;const k=lk(v,cof(q),t);return k<0?NA:k+1},
CONCAT:a=>{let s='';for(const x of a){const q=rc(x);for(const v of q?cof(q):[ev(x)]){const t=tx(v);if(isE(t))return t;s+=t}}return s},
LEFT:a=>sd(a,true),RIGHT:a=>sd(a,false),
LEN:a=>{if(A(a,1,1))return V0;const t=tx(ev(a[0]));return isE(t)?t:t.length},
DATE:a=>{if(A(a,3,3))return V0;const[y,m,d]=a.map(W);for(const v of[y,m,d])if(isE(v))return v;if(y<1900||y>9999)return NM;const s=Date.UTC(y,m-1,d)/864e5+25569;return s<61||s>2958465?NM:s},
YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2)},
bn=(o,a,b)=>{if(o=='&'){const s=tx(a);if(isE(s))return s;const t=tx(b);return isE(t)?t:s+t}
if('=<>'.includes(o[0])){if(isE(a))return a;if(isE(b))return b;const r=ord(a,b);return o=='='?r==0:o=='<>'?r!=0:o=='<'?r<0:o=='>'?r>0:o=='<='?r<=0:r>=0}
const x=tn(a);if(isE(x))return x;const y=tn(b);if(isE(y))return y;
if(o=='/')return y==0?D0:fin(x/y);if(o!='^')return fin({'+':x+y,'-':x-y,'*':x*y}[o]);
if(x==0)return y==0?NM:y<0?D0:0;
const p=x**y;return p!=p?NM:fin(p)},
ev=n=>{const k=n[0];
if(k=='lit')return n[1];
if(k=='ref')return cv(n[1],n[2]);
if(k=='range')return V0;
if(k=='name')return NQ;
if(k=='neg'){const x=tn(ev(n[2]));return isE(x)?x:n[1]=='+'?x:x===0?0:-x}
if(k=='pct'){const x=tn(ev(n[1]));return isE(x)?x:x/100}
if(k=='fn'){const f=Object.hasOwn(FN,n[1])?FN[n[1]]:0;return f?f(n[2]):NQ}
return bn(n[1],ev(n[2]),ev(n[3]))},
fv=v=>isE(v)?v.e:Nb(v)?v?'TRUE':'FALSE':Ns(v)?JSON.stringify(v):''+v;
return cells.filter(x=>x[3][0]=='=').map(x=>x[0]+'\t'+fv(cv(x[1],x[2]))+'\n').join('')},
e=process.env,I=e.MAKEFUN_INPUT_DIR??'/input',O=e.MAKEFUN_OUTPUT_DIR??'/output';
for(const id of fs.readdirSync(I).sort()){const d=O+'/'+id,o=evWB(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8'));fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/values.txt',o)}
