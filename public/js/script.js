const SOURCE_DATA = Array.isArray(window.SAMPLE)
  ? window.SAMPLE
  : (typeof SAMPLE !== 'undefined' && Array.isArray(SAMPLE) ? SAMPLE : []);

/* ========= DATA ========= */
const COLS=["Merek","Tipe","Tautan","Harga","Kamera","RAM","Prosesor","Memori Penyimpanan","Kualitas Layar","Ukuran Layar","Desain","Baterai","Fitur Tambahan"];

const K={
 Harga_Num:{n:'Harga',cost:1},RAM_Num:{n:'Kapasitas RAM'},Memori_Num:{n:'Memori Internal'},
 Prosesor_Num:{n:'Performa Prosesor'},Baterai_Num:{n:'Kapasitas Baterai'},Kamera_Num:{n:'Kualitas Kamera'},
 KualitasLayar_Num:{n:'Tipe/Kualitas Layar'},Layar_Num:{n:'Ukuran Layar'},Desain_Num:{n:'Desain'},Fitur_Num:{n:'Kelengkapan Fitur'}};
const LIK={1:'1 - Sangat Tidak Penting',2:'2 - Tidak Penting',3:'3 - Cukup Penting',4:'4 - Penting',5:'5 - Sangat Penting'};

const num=(s,re=/\d+/)=>{const m=String(s).match(re);return m?parseFloat(m[0]):0};
function scoreLayar(v){v=String(v).toUpperCase();
 if(/RETINA|DYNAMIC|LTPO|SUPER AM/.test(v))return 5;if(/AMOLED|OLED/.test(v))return 4;
 if(/IPS/.test(v))return 3;if(/PLS|LCD|TFT/.test(v))return 2;return 3}
function scoreProc(p){p=String(p).toUpperCase();const h=a=>a.some(k=>p.includes(k));
 if(h(['ELITE','GEN 3','GEN 4','GEN 5','9500','9400','A19','A18','A17','2500','2400']))return 5;
 if(h(['GEN 2','GEN 1','7S GEN','8300','7300','G99','1680','1580','1480','A16']))return 4;
 if(h(['6 GEN','4 GEN','6300','6100','1380','1330','T7250']))return 3;return 2}
function parseRow(r){const o={};COLS.forEach((c,i)=>o[c]=String(r[c]??r[i]??'').trim());
 o.Harga_Num=parseInt(o.Harga.replace(/\D/g,''))||0;o.Kamera_Num=num(o.Kamera);o.RAM_Num=num(o.RAM);
 o.Memori_Num=num(o['Memori Penyimpanan']);o.Layar_Num=num(o['Ukuran Layar'],/\d+\.?\d*/);o.Baterai_Num=num(o.Baterai);
 o.Desain_Num=parseFloat(o.Desain.replace(',','.'))||0.5;
 o.KualitasLayar_Num=scoreLayar(o['Kualitas Layar']);o.Prosesor_Num=scoreProc(o.Prosesor);
 const f=o['Fitur Tambahan'].toLowerCase();o.NFC=f.includes('nfc');o.FC=f.includes('fast charging');o.FP=f.includes('fingerprint');
 o.Fitur_Num=+o.NFC+ +o.FC+ +o.FP;return o}
let DATA=SOURCE_DATA.map(parseRow);

/* ========= ROC & MARCOS ========= */
function roc(order){const n=order.length,w={};
 order.forEach((c,i)=>{let s=0;for(let k=i+1;k<=n;k++)s+=1/k;w[c]=s/n});return w}
function marcos(rows,cols,w){const m=rows.length;if(!m||!cols.length)return[];
 const S=Array(m).fill(0);let Saai=0,Sai=0;
 cols.forEach(c=>{const x=rows.map(r=>r[c]),cost=K[c].cost,mx=Math.max(...x),mn=Math.min(...x);
  const aai=cost?mx:mn,ai=cost?mn:mx;let Naai,Nai;
  if(cost){Naai=1;Nai=ai?aai/ai:1}else{Naai=ai?aai/ai:0;Nai=1}
  x.forEach((v,i)=>S[i]+=(cost?(v?aai/v:1):(ai?v/ai:0))*w[c]);
  Saai+=Naai*w[c];Sai+=Nai*w[c]});
 return S.map(s=>{const km=Saai?s/Saai:0,kp=Sai?s/Sai:0,fkm=kp/(kp+km+1e-9),fkp=km/(kp+km+1e-9);
  return(kp+km)/(1+(1-fkp)/(fkp+1e-9)+(1-fkm)/(fkm+1e-9))})}

/* ========= STATE ========= */
const S={page:0,tab:0,likert:{},order:[],
 f:{anggaran:10000000,prosesor:0,ram:0,memori:0,kamera:0,baterai:0,layar:0,merek:null,kl:null,nfc:0,fc:0,fp:0}};
Object.keys(K).forEach(k=>S.likert[k]=null);
const $=id=>document.getElementById(id);
const active=()=>Object.keys(K).filter(k=>S.likert[k]>=4);
const rp=n=>'Rp '+Math.round(n).toLocaleString('id-ID');
const bobotOk=()=>Object.values(S.likert).every(v=>v!==null);
const filterOk=()=>(S.f.merek===null||S.f.merek.length>0)&&(!active().includes('KualitasLayar_Num')||S.f.kl===null||S.f.kl.length>0);
const access=i=>[true,true,bobotOk(),bobotOk()&&filterOk()][i];

/* ========= NAV ========= */
const MENU=['Dashboard','Bobot Kriteria','Filter Spesifikasi','Hasil Rekomendasi'];
function nav(){
 $('nav').innerHTML=MENU.map((t,i)=>`<button class="nav-item ${i==S.page?'on':''}" ${(!access(i)||i==S.page)?'disabled':''} onclick="S.page=${i};render()">${t}</button>`).join('');
 $('stepper').className='stepper';
 $('stepper').innerHTML=MENU.map((_,i)=>`<div class="step ${i<=S.page?'done':''}"></div>`).join('')}
function render(){nav();[pDash,pBobot,pFilter,pHasil][S.page]();window.scrollTo(0,0)}
const hero=(t,p)=>`<div class="hero"><h1>${t}</h1><p>${p}</p></div>`;
const next=(label,ok=true,err='')=>`${!ok&&err?`<div class="msg err">${err}</div>`:''}<div class="foot"><button class="btn" ${ok?'':'disabled'} onclick="S.page=(S.page+1)%4;render()">${label} →</button></div>`;

/* ========= DASHBOARD ========= */
function pDash(){const d=DATA,avg=k=>d.reduce((a,r)=>a+r[k],0)/d.length;
 const hs=[...d].sort((a,b)=>a.Harga_Num-b.Harga_Num),cnt={};d.forEach(r=>cnt[r.Merek]=(cnt[r.Merek]||0)+1);
 const mx=Math.max(...Object.values(cnt));
 const kp=(ic,bg,l,v)=>`<div class="kpi"><div class="ico" style="background:${bg}">${ic}</div><small>${l}</small><div class="val">${v}</div></div>`;
 const tb=a=>`<div class="tw"><table><tr><th>Merek</th><th>Tipe</th><th>Harga</th><th>RAM</th></tr>${a.map(r=>`<tr><td>${r.Merek}</td><td><b>${r.Tipe}</b></td><td>${r.Harga}</td><td>${r.RAM}</td></tr>`).join('')}</table></div>`;
 $('view').innerHTML=hero('Temukan smartphone terbaik untukmu','Atur prioritas kriteria, saring spesifikasi, dan biarkan metode ROC + MARCOS menyusun peringkatnya.')+
 `<div class="grid">
  ${kp('','rgb(99,102,241)','Total Smartphone',d.length)}
  ${kp('','rgb(139,92,246)','Jumlah Merek',Object.keys(cnt).length)}
  ${kp('','rgb(16,185,129)','Harga Termurah',rp(hs[0].Harga_Num))}
  ${kp('','rgb(245,158,11)','Harga Termahal',rp(hs.at(-1).Harga_Num))}
  ${kp('','rgb(236,72,153)','Rata-rata RAM',avg('RAM_Num').toFixed(1)+' GB')}
  ${kp('','rgb(20,184,166)','Rata-rata Baterai',Math.round(avg('Baterai_Num'))+' mAh')}
  ${kp('','rgb(249,115,22)','Rata-rata Kamera',Math.round(avg('Kamera_Num'))+' MP')}</div>
 <div class="panel"><h3>Jumlah Smartphone per Merek</h3>
  ${Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="bar"><span class="n">${k}</span><div class="t"><i style="width:${v/mx*100}%"></i></div><b>${v}</b></div>`).join('')}</div>
 <div class="cols"><div class="panel"><h3>5 Termurah</h3>${tb(hs.slice(0,5))}</div>
 <div class="panel"><h3>5 Termahal</h3>${tb(hs.slice(-5).reverse())}</div></div>`+next('Mulai: Bobot Kriteria');}

/* ========= BOBOT ========= */
function pBobot(){const act=active();
 S.order=S.order.filter(c=>act.includes(c));act.forEach(c=>{if(!S.order.includes(c))S.order.push(c)});
 const w=roc(S.order),belum=Object.keys(K).filter(k=>S.likert[k]===null).map(k=>K[k].n);
 $('view').innerHTML=hero('Bobot Kriteria','Beri skala 1-5 pada tiap kriteria. Hanya skala 4 (Penting) dan 5 (Sangat Penting) yang dipakai dalam perhitungan.')+
 `<div class="cols"><div class="panel"><h3>Skala Likert</h3>
  ${Object.keys(K).map(k=>`<label class="l">${K[k].n}</label><select onchange="S.likert['${k}']=this.value?+this.value:null;pBobot();nav()"><option value="">Belum dipilih</option>${[1,2,3,4,5].map(i=>`<option value="${i}" ${S.likert[k]==i?'selected':''}>${LIK[i]}</option>`).join('')}</select>`).join('')}</div>
  <div class="panel"><h3>Urutan Prioritas & Bobot ROC</h3>
  ${S.order.length?`<div class="tw"><table><tr><th>#</th><th>Kriteria</th><th>Sifat</th><th>Bobot</th><th></th></tr>
  ${S.order.map((c,i)=>`<tr><td><b>${i+1}</b></td><td>${K[c].n}</td><td><span class="tag ${K[c].cost?'cost':''}">${K[c].cost?'Cost':'Benefit'}</span></td><td><b>${w[c].toFixed(4)}</b></td>
  <td><button class="mv" ${i?'':'disabled'} onclick="mv(${i},-1)">▲</button> <button class="mv" ${i<S.order.length-1?'':'disabled'} onclick="mv(${i},1)">▼</button></td></tr>`).join('')}</table></div>`
  :'<div class="msg warn">Belum ada kriteria dengan skala 4 atau 5.</div>'}</div></div>`+
 next('Lanjut ke Filter',!belum.length,`Lengkapi skala Likert untuk: ${belum.join(', ')}.`)}
function mv(i,d){const o=S.order;[o[i],o[i+d]]=[o[i+d],o[i]];pBobot()}

/* ========= FILTER ========= */
function pFilter(){const act=active(),f=S.f,d=DATA;
 const mereks=[...new Set(d.map(r=>r.Merek))].sort(),kls=[...new Set(d.map(r=>r['Kualitas Layar']))].sort();
 if(f.merek===null)f.merek=[...mereks];if(f.kl===null)f.kl=[...kls];
 const uniq=k=>[0,...[...new Set(d.map(r=>r[k]))].filter(x=>x>0).sort((a,b)=>a-b)];
 const sel=(key,lab,vals,fmt)=>`<label class="l">${lab}</label><select onchange="S.f.${key}=+this.value">${vals.map(v=>`<option value="${v}" ${f[key]==v?'selected':''}>${fmt(v)}</option>`).join('')}</select>`;
 const pills=(arr,name,vals)=>`<div class="pills">${vals.map(v=>`<label class="pill"><input type="checkbox" ${arr.includes(v)?'checked':''} onchange="tg('${name}',this.dataset.v,this.checked)" data-v="${v.replace(/"/g,'&quot;')}"><span>${v}</span></label>`).join('')}</div>`;
 $('view').innerHTML=hero('Filter Spesifikasi','Tentukan batas anggaran dan spesifikasi minimal. Filter hanya tampil untuk kriteria yang Anda anggap penting.')+
 `<div class="cols"><div class="panel"><h3>Umum</h3><label class="l">Merek</label>${pills(f.merek,'merek',mereks)}
  ${act.includes('Harga_Num')?`<label class="l">Anggaran Maksimal (Rp)</label><input type="number" step="500000" min="0" value="${f.anggaran}" onchange="S.f.anggaran=+this.value">`:''}
  ${act.includes('Prosesor_Num')?sel('prosesor','Performa Prosesor Minimal',[0,2,3,4,5],v=>({0:'Semua',2:'Entry-level',3:'Mid-range',4:'High-end',5:'Flagship'})[v]):''}
  ${act.includes('RAM_Num')?sel('ram','RAM Minimal',uniq('RAM_Num'),v=>v?v+' GB':'Semua RAM'):''}
  ${act.includes('Memori_Num')?sel('memori','Memori Minimal',uniq('Memori_Num'),v=>v?v+' GB':'Semua Memori'):''}</div>
  <div class="panel"><h3>Perangkat Keras</h3>
  ${act.includes('Kamera_Num')?sel('kamera','Kamera Minimal',uniq('Kamera_Num'),v=>v?v+' MP':'Semua Kamera'):''}
  ${act.includes('Baterai_Num')?sel('baterai','Baterai Minimal',uniq('Baterai_Num'),v=>v?v+' mAh':'Semua Kapasitas'):''}
  ${act.includes('Layar_Num')?`<label class="l">Layar Minimal (inci)</label><input type="number" step="0.1" min="0" value="${f.layar}" onchange="S.f.layar=+this.value">`:''}
  ${act.includes('KualitasLayar_Num')?`<label class="l">Kualitas Layar</label>${pills(f.kl,'kl',kls)}`:''}
  ${act.includes('Fitur_Num')?`<label class="l">Fitur Wajib</label><div class="pills">${[['nfc','NFC'],['fc','Fast Charging'],['fp','Fingerprint']].map(([k,l])=>`<label class="pill"><input type="checkbox" ${f[k]?'checked':''} onchange="S.f.${k}=this.checked?1:0"><span>${l}</span></label>`).join('')}</div>`:''}
  ${!act.some(a=>a!='Harga_Num'&&a!='Prosesor_Num'&&a!='RAM_Num'&&a!='Memori_Num')?'':''}</div></div>`+
 next('Lihat Hasil Rekomendasi',filterOk(),'Merek dan Kualitas Layar tidak boleh kosong.')}
function tg(name,v,on){const a=S.f[name];if(on&&!a.includes(v))a.push(v);if(!on)S.f[name]=a.filter(x=>x!=v);nav()}

/* ========= HASIL ========= */
function pHasil(){const f=S.f,ord=S.order,act=active();
 let r=DATA.filter(x=>f.merek.includes(x.Merek)&&x.Prosesor_Num>=f.prosesor&&x.RAM_Num>=f.ram&&x.Memori_Num>=f.memori&&x.Kamera_Num>=f.kamera&&x.Baterai_Num>=f.baterai&&x.Layar_Num>=f.layar&&f.kl.includes(x['Kualitas Layar']));
 if(act.includes('Harga_Num'))r=r.filter(x=>x.Harga_Num<=f.anggaran);
 if(f.nfc)r=r.filter(x=>x.NFC);if(f.fc)r=r.filter(x=>x.FC);if(f.fp)r=r.filter(x=>x.FP);
 const h=hero('Hasil Rekomendasi','Peringkat smartphone berdasarkan bobot ROC dan perhitungan utilitas MARCOS.');
 if(!ord.length){$('view').innerHTML=h+'<div class="msg err">Belum ada kriteria dengan skala 4 atau 5.</div>';return}
 if(!r.length){$('view').innerHTML=h+'<div class="msg warn">Tidak ada smartphone yang memenuhi filter. Coba longgarkan filter Anda.</div>'+next('Kembali ke Dashboard');return}
 const w=roc(ord),sc=marcos(r,ord,w),best=Math.max(...sc);
 r=r.map((x,i)=>({...x,sk:sc[i]})).sort((a,b)=>b.sk-a.sk);window._r=r;
 const sp=(l,v)=>`<div><small>${l}</small>${v}</div>`;
 const cards=r.slice(0,20).map((p,i)=>`<div class="phone ${i==0?'top':''}"><div class="medal">${i+1}</div>
  <div class="ph-body"><div class="ph-head"><div><div class="ph-name">${p.Merek} ${p.Tipe}</div><div class="price">${p.Harga}</div></div>
  <div class="match"><small><span>Kesesuaian</span><span>${(p.sk/best*100).toFixed(1)}%</span></small><div class="t"><i style="width:${p.sk/best*100}%"></i></div><small style="margin-top:4px">Skor ${p.sk.toFixed(4)}</small></div></div>
  <div class="spec">${sp('RAM',p.RAM)}${sp('Memori',p['Memori Penyimpanan'])}${sp('Prosesor',p.Prosesor)}${sp('Baterai',p.Baterai)}${sp('Kamera',p.Kamera)}${sp('Layar',p['Kualitas Layar']+' ('+p['Ukuran Layar']+')')}${sp('Desain',p.Desain)}${sp('Fitur',p['Fitur Tambahan'])}</div>
  <a class="link" href="${p.Tautan.startsWith('http')?p.Tautan:'https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName='+encodeURIComponent(p.Merek+' '+p.Tipe)}" target="_blank" rel="noopener">Lihat Spesifikasi Lengkap di GSMArena &rarr;</a></div></div>`).join('');
 const tbl=`<div class="panel"><div class="tw"><table><tr><th>#</th><th>Merek</th><th>Tipe</th><th>Harga</th><th>RAM</th><th>Memori</th><th>Prosesor</th><th>Skor</th></tr>${r.map((p,i)=>`<tr><td><b>${i+1}</b></td><td>${p.Merek}</td><td>${p.Tipe}</td><td>${p.Harga}</td><td>${p.RAM}</td><td>${p['Memori Penyimpanan']}</td><td>${p.Prosesor}</td><td><b>${p.sk.toFixed(4)}</b></td></tr>`).join('')}</table></div><div class="foot"><button class="btn ghost" onclick="csv()">Unduh CSV</button></div></div>`;
 const wt=`<div class="panel"><div class="tw"><table><tr><th>#</th><th>Kriteria</th><th>Likert</th><th>Sifat</th><th>Bobot ROC</th></tr>${ord.map((c,i)=>`<tr><td>${i+1}</td><td>${K[c].n}</td><td>${S.likert[c]}</td><td><span class="tag ${K[c].cost?'cost':''}">${K[c].cost?'Cost':'Benefit'}</span></td><td><b>${w[c].toFixed(4)}</b></td></tr>`).join('')}</table></div></div>`;
 $('view').innerHTML=h+`<div class="msg ok">Ditemukan ${r.length} smartphone yang sesuai kriteria Anda.</div>
  <div class="tabs">${['Kartu Rekomendasi','Tabel Perbandingan','Bobot ROC'].map((t,i)=>`<button class="tab ${S.tab==i?'on':''}" onclick="S.tab=${i};pHasil()">${t}</button>`).join('')}</div>`+[cards,tbl,wt][S.tab]+next('Kembali ke Dashboard')}
function csv(){const r=window._r,h=['Merek','Tipe','Harga','RAM','Memori Penyimpanan','Prosesor','Baterai','Kamera'];
 const t=[h.concat('Skor').join(',')].concat(r.map(p=>h.map(k=>`"${p[k]}"`).concat(p.sk.toFixed(4)).join(','))).join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='rekomendasi_marcos.csv';a.click()}

/* ========= TEMA ========= */
function setTheme(t){
  document.documentElement.dataset.theme=t;
  $('themeBtn').textContent=t=='dark'?'☀️ Mode Terang':'🌙 Mode Gelap';
  try{localStorage.setItem('spk_theme',t)}catch(e){}
}
$('themeBtn').onclick=()=>setTheme(document.documentElement.dataset.theme=='dark'?'light':'dark');
let th='light';try{th=localStorage.getItem('spk_theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){}
setTheme(th);render();