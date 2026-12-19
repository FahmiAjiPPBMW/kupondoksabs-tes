const API_URL='GANTI_DENGAN_URL_WEB_APP_APPS_SCRIPT';
let S=JSON.parse(sessionStorage.getItem('pbm')||'null'),charts=[];const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function toast(m,bad){const t=$('#toast');t.textContent=m;t.style.background=bad?'#b00020':'#0f5132';t.style.display='block';setTimeout(()=>t.style.display='none',3000);}
async function api(action,data){if(!navigator.onLine)throw new Error('Tidak ada koneksi internet');
  const r=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({action,data,token:S&&S.token})}).then(r=>r.json());
  if(!r.ok){if(r.auth)logout();throw new Error(r.error);}return r.data;}
function logout(){sessionStorage.removeItem('pbm');location.reload();}
$('#lf').onsubmit=async e=>{e.preventDefault();try{const r=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({action:'login',data:{username:$('#un').value,password:$('#pw').value}})}).then(r=>r.json());
  if(!r.ok)throw new Error(r.error);S=r.data;sessionStorage.setItem('pbm',JSON.stringify(S));start();}catch(x){toast(x.message,1);}};
const MENU={ADMIN:['Dashboard','Santri','Input Tes','Riwayat','Rekap','Penilaian','Pengguna'],GURU:['Input Tes','Riwayat','Santri'],SANTRI:['Riwayat']};
function start(){$('#login').hidden=true;$('#app').hidden=false;$('#who').textContent=S.user.nama+' ('+S.user.role+')';
  $('#nav').innerHTML='<b style="color:#d4af37">PBM</b>'+MENU[S.user.role].map(m=>`<button>${m}</button>`).join('')+'<button id="lo">Keluar</button>';
  $('#lo').onclick=logout;$('#nav').onclick=e=>{if(e.target.tagName==='BUTTON'&&e.target.id!=='lo')go(e.target.textContent)};go(MENU[S.user.role][0]);}
async function go(m){charts.forEach(c=>c.destroy());charts=[];$('#ttl').textContent=m;document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.textContent===m));
  try{await V[m]();}catch(x){toast(x.message,1);}}
const tbl=(h,r)=>`<div class="box"><table><tr>${h.map(x=>`<th>${x[0]}</th>`).join('')}</tr>${r.map(o=>`<tr>${h.map(x=>`<td>${esc(o[x[1]])}</td>`).join('')}</tr>`).join('')}</table></div>`;
const chart=(id,type,obj)=>charts.push(new Chart($('#'+id),{type,data:{labels:Object.keys(obj),datasets:[{data:Object.values(obj),backgroundColor:'#0f5132'}]},options:{plugins:{legend:{display:false}}}}));
const RH=[['Tanggal','TANGGAL'],['Santri','NAMA_SANTRI'],['Guru','NAMA_GURU'],['Tes','NAMA_PENILAIAN'],['Nilai','NILAI'],['Status','STATUS'],['Catatan','CATATAN'],['Publikasi','STATUS_PUBLIKASI']];
const V={
async Dashboard(){const d=await api('dashboard');const c=(a,b)=>`<div class="card">${a}<b>${b}</b></div>`;
  $('#view').innerHTML=`<div class="cards">${c('Santri',d.santri)}${c('Putra',d.putra)}${c('Putri',d.putri)}${c('Aktif',d.aktif)}${c('Tes hari ini',d.hariIni)}${c('Total tes',d.tes)}${c('Rata-rata',d.rata.toFixed(1))}${c('Kelulusan',d.tes?Math.round(d.lulus/d.tes*100)+'%':'0%')}</div>
  <div class="cards"><div class="box"><canvas id="c1"></canvas></div><div class="box"><canvas id="c2"></canvas></div><div class="box"><canvas id="c3"></canvas></div><div class="box"><canvas id="c4"></canvas></div></div><h3>Aktivitas terbaru</h3>${tbl(RH.slice(0,6),d.terbaru)}`;
  chart('c1','line',d.harian);chart('c2','bar',d.perKelas);chart('c3','bar',d.perGuru);chart('c4','bar',d.perJenis);},
async Santri(){const l=await api('santri.list'),adm=S.user.role==='ADMIN';
  $('#view').innerHTML=(adm?`<div class="box"><form class="f" id="sf"><input name="NIS" placeholder="Nomor induk" required><input name="NAMA" placeholder="Nama lengkap" required><select name="JK"><option>Putra<option>Putri</select><select name="KELAS"><option>Pegon Bacaan<option>Lambatan<option>Cepatan<option>Pra-Saringan<option>Saringan</select><button>Tambah Santri</button></form></div>`:'')+`<input id="q" placeholder="Cari nama / NIS" style="margin-bottom:8px;width:100%"><div id="tb"></div>`;
  const draw=()=>{const q=$('#q').value.toLowerCase();$('#tb').innerHTML=tbl([['NIS','NIS'],['Nama','NAMA'],['JK','JK'],['Kelas','KELAS'],['Status','STATUS']],l.filter(s=>(s.NAMA+s.NIS).toLowerCase().includes(q)));};draw();$('#q').oninput=draw;
  if(adm)$('#sf').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;try{await api('santri.save',Object.fromEntries(new FormData(e.target)));toast('Tersimpan');V.Santri();}catch(x){toast(x.message,1);b.disabled=false;}};},
async 'Input Tes'(){const [sn,pn]=await Promise.all([api('santri.list'),api('penilaian.list')]);let key=crypto.randomUUID();
  $('#view').innerHTML=`<div class="box"><form class="f" id="tf"><input type="date" name="TANGGAL" value="${new Date().toISOString().slice(0,10)}"><select name="ID_SANTRI" required><option value="">-- pilih santri --</option>${sn.filter(s=>s.STATUS==='Aktif').map(s=>`<option value="${s.ID}">${esc(s.NIS)} - ${esc(s.NAMA)} (${esc(s.KELAS)})</option>`).join('')}</select>
  <select name="ID_PENILAIAN" required>${pn.map(p=>`<option value="${p.ID}">${esc(p.NAMA)} (KKM ${p.KKM})</option>`).join('')}</select><input type="number" name="NILAI" min="0" max="100" step="0.1" placeholder="Nilai 0-100" required><textarea name="CATATAN" placeholder="Catatan guru"></textarea><button>Simpan Hasil Tes</button></form></div>`;
  $('#tf').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;try{const r=await api('tes.save',{...Object.fromEntries(new FormData(e.target)),KEY:key});toast('Tersimpan: '+r.STATUS);key=crypto.randomUUID();e.target.NILAI.value='';e.target.CATATAN.value='';}catch(x){toast(x.message,1);}b.disabled=false;};},
async Riwayat(){const l=await api('tes.list'),adm=S.user.role==='ADMIN';
  $('#view').innerHTML=`<div class="box"><table><tr>${RH.map(h=>`<th>${h[0]}</th>`).join('')}${adm?'<th>Aksi</th>':''}</tr>${l.map(o=>`<tr>${RH.map(h=>`<td>${esc(o[h[1]])}</td>`).join('')}${adm?`<td><button class="s" data-id="${o.ID_TES}">Publikasikan</button></td>`:''}</tr>`).join('')}</table></div>`;
  $('#view').onclick=async e=>{const id=e.target.dataset.id;if(id){await api('tes.publish',{ID_TES:id});toast('Dipublikasikan');V.Riwayat();}};},
async Penilaian(){const l=await api('penilaian.list');$('#view').innerHTML=`<div class="box"><form class="f" id="pf"><input name="NAMA" placeholder="Nama penilaian" required><input name="KKM" type="number" placeholder="KKM" required><input name="BOBOT" type="number" step="0.1" value="1"><input name="URUTAN" type="number" placeholder="Urutan"><button>Tambah</button></form></div>`+tbl([['Nama','NAMA'],['KKM','KKM'],['Bobot','BOBOT'],['Aktif','AKTIF'],['Urutan','URUTAN']],l);
  $('#pf').onsubmit=async e=>{e.preventDefault();await api('penilaian.save',Object.fromEntries(new FormData(e.target)));toast('Tersimpan');V.Penilaian();};},
async Pengguna(){const l=await api('user.list');$('#view').innerHTML=`<div class="box"><form class="f" id="uf"><input name="USERNAME" placeholder="Username (NIS untuk santri)" required><input name="NAMA" placeholder="Nama" required><input name="PASSWORD" type="password" placeholder="Password" required><select name="ROLE"><option>GURU<option>ADMIN<option>SANTRI</select><input name="REF_ID" placeholder="ID_SANTRI (khusus santri)"><button>Simpan</button></form></div>`+tbl([['Username','USERNAME'],['Nama','NAMA'],['Role','ROLE'],['Status','STATUS']],l);
  $('#uf').onsubmit=async e=>{e.preventDefault();try{await api('user.save',Object.fromEntries(new FormData(e.target)));toast('Tersimpan');V.Pengguna();}catch(x){toast(x.message,1);}};}};
const KELAS=['Pegon Bacaan','Lambatan','Cepatan','Pra-Saringan','Saringan'];
const opt=a=>a.map(x=>`<option>${x}`).join('');
const csvEsc=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
function dl(name,rows){if(!rows.length)return toast('Tidak ada data',1);const h=Object.keys(rows[0]);
  const t=[h.map(csvEsc).join(',')].concat(rows.map(r=>h.map(k=>csvEsc(r[k])).join(','))).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+t],{type:'text/csv'}));a.download=name;a.click();}
function parseCSV(t){const R=[];let r=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];
  if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}
  else if(c=='"')q=true;else if(c==','||c==';'){r.push(f);f=''}else if(c=='\n'){r.push(f);R.push(r);r=[];f=''}else if(c!='\r')f+=c}
  if(f||r.length){r.push(f);R.push(r)}return R.filter(x=>x.some(y=>y.trim()))}
async function show(t,fn){charts.forEach(c=>c.destroy());charts=[];$('#ttl').textContent=t;try{await fn();}catch(x){toast(x.message,1);}}
Object.assign(V,{
async Santri(){const l=await api('santri.list'),adm=S.user.role==='ADMIN';
  $('#view').innerHTML=(adm?`<div class="box"><form class="f" id="sf"><input type="hidden" name="ID"><input name="NIS" placeholder="Nomor induk" required><input name="NAMA" placeholder="Nama lengkap" required><select name="JK">${opt(['Putra','Putri'])}</select><select name="KELAS">${opt(KELAS)}</select><select name="STATUS">${opt(['Aktif','Tidak Aktif','Lulus','Pindah'])}</select><input name="KET" placeholder="Keterangan"><button>Simpan</button></form><p><button class="s" id="ex">Export CSV</button> <button class="s" id="tp">Template Import</button> <input type="file" id="im" accept=".csv"></p></div>`:'')+`<div class="box"><input id="q" placeholder="Cari nama / NIS"> <select id="fk"><option value="">Semua kelas</option>${opt(KELAS)}</select> <select id="fj"><option value="">Putra &amp; Putri</option>${opt(['Putra','Putri'])}</select> <select id="fs"><option value="">Semua status</option>${opt(['Aktif','Tidak Aktif','Lulus','Pindah'])}</select></div><div id="tb"></div>`;
  const draw=()=>{const q=$('#q').value.toLowerCase(),k=$('#fk').value,j=$('#fj').value,st=$('#fs').value;
    const r=l.filter(s=>(s.NAMA+s.NIS).toLowerCase().includes(q)&&(!k||s.KELAS===k)&&(!j||s.JK===j)&&(!st||s.STATUS===st));
    $('#tb').innerHTML=`<div class="box"><table><tr><th>NIS<th>Nama<th>JK<th>Kelas<th>Status<th></tr>${r.map(s=>`<tr><td>${esc(s.NIS)}<td>${esc(s.NAMA)}<td>${s.JK}<td>${s.KELAS}<td>${s.STATUS}<td><button class="s" data-d="${s.ID}">Detail</button>${adm?` <button data-e="${s.ID}">Edit</button>`:''}</tr>`).join('')}</table></div>`;};
  draw();['q','fk','fj','fs'].forEach(i=>$('#'+i).oninput=draw);
  $('#tb').onclick=e=>{const d=e.target.dataset;if(d.d)show('Detail Santri',()=>V._detail(d.d));
    if(d.e){const s=l.find(x=>x.ID===d.e),f=$('#sf');for(const k in s)if(f[k])f[k].value=s[k];scrollTo(0,0);}};
  if(!adm)return;
  $('#sf').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;try{await api('santri.save',Object.fromEntries(new FormData(e.target)));toast('Tersimpan');V.Santri();}catch(x){toast(x.message,1);b.disabled=false;}};
  $('#ex').onclick=()=>dl('santri.csv',l);
  $('#tp').onclick=()=>dl('template_import_santri.csv',[{NIS:'001',NAMA:'Contoh Nama',JK:'Putra',KELAS:'Lambatan',KET:''}]);
  $('#im').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;const R=parseCSV((await f.text()).replace(/^\ufeff/,'')),h=R.shift().map(x=>x.trim().toUpperCase());
    if(!['NIS','NAMA','JK','KELAS'].every(k=>h.includes(k)))return toast('Kolom wajib: NIS, NAMA, JK, KELAS',1);
    const rows=R.map(r=>Object.fromEntries(h.map((k,i)=>[k,(r[i]||'').trim()])));
    if(!confirm(`Impor ${rows.length} baris? Contoh: ${rows[0].NAMA}`))return;
    const r=await api('santri.import',{rows});toast(`${r.berhasil} berhasil, ${r.gagal.length} gagal`,r.gagal.length);
    if(r.gagal.length)alert(r.gagal.slice(0,20).join('\n'));V.Santri();}catch(x){toast(x.message,1);}};},
async Rekap(){const [t,pn,sn]=await Promise.all([api('tes.list'),api('penilaian.list'),api('santri.list')]);
  $('#view').innerHTML=`<div class="box"><select id="md"><option value="last">Nilai terakhir<option value="max">Nilai tertinggi<option value="avg">Rata-rata</select> <select id="kl"><option value="">Semua kelas</option>${opt(KELAS)}</select> <button class="s" id="ex">Export CSV</button></div><div id="tb"></div>`;
  let rows=[];const f=(a,m)=>m==='max'?Math.max(...a.map(x=>+x.NILAI)):m==='avg'?a.reduce((s,x)=>s+ +x.NILAI,0)/a.length:+a[0].NILAI;
  const draw=()=>{const m=$('#md').value,k=$('#kl').value;
    rows=sn.filter(s=>!k||s.KELAS===k).map(s=>{const mine=t.filter(x=>x.ID_SANTRI===s.ID),o={'Nomor Induk':s.NIS,Nama:s.NAMA,Kelas:s.KELAS},v=[];let ok=true;
      pn.forEach(p=>{const a=mine.filter(x=>x.ID_PENILAIAN===p.ID);if(a.length){const n=f(a,m);v.push(n);if(n<p.KKM)ok=false;o[p.NAMA]=Math.round(n*10)/10;}else o[p.NAMA]='-';});
      o['Rata-rata']=v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length*10)/10:'-';o['Jumlah Tes']=mine.length;o.Status=v.length?(ok?'Lulus':'Belum Lulus'):'-';return o;});
    $('#tb').innerHTML=rows.length?tbl(Object.keys(rows[0]).map(x=>[x,x]),rows):'<div class="box">Belum ada data</div>';};
  draw();$('#md').onchange=$('#kl').onchange=draw;$('#ex').onclick=()=>dl('rekap_nilai.csv',rows);},
async Pengguna(){const l=await api('user.list');
  $('#view').innerHTML=`<div class="box"><form class="f" id="uf"><input name="USERNAME" placeholder="Username (untuk santri: isi NIS)" required><input name="NAMA" placeholder="Nama" required><input name="PASSWORD" type="password" placeholder="Password (min. 6 karakter)" required><select name="ROLE">${opt(['GURU','ADMIN','SANTRI'])}</select><button>Simpan</button></form></div><div class="box"><table><tr><th>Username<th>Nama<th>Role<th>Status<th></tr>${l.map(u=>`<tr><td>${esc(u.USERNAME)}<td>${esc(u.NAMA)}<td>${u.ROLE}<td>${u.STATUS}<td><button class="s" data-r="${u.ID}">Reset password</button> <button data-t="${u.ID}" data-s="${u.STATUS}">${u.STATUS==='Aktif'?'Nonaktifkan':'Aktifkan'}</button></tr>`).join('')}</table></div>`;
  $('#uf').onsubmit=async e=>{e.preventDefault();try{await api('user.save',Object.fromEntries(new FormData(e.target)));toast('Tersimpan');V.Pengguna();}catch(x){toast(x.message,1);}};
  $('#view').onclick=async e=>{const d=e.target.dataset;try{if(d.r){const p=prompt('Password baru (min. 6 karakter):');if(!p)return;await api('user.save',{ID:d.r,PASSWORD:p});toast('Password direset');}
    if(d.t){await api('user.save',{ID:d.t,STATUS:d.s==='Aktif'?'Nonaktif':'Aktif'});V.Pengguna();}}catch(x){toast(x.message,1);}};}});
V._detail=async id=>{const [sn,t]=await Promise.all([api('santri.list'),api('tes.list')]);const s=sn.find(x=>x.ID===id),r=t.filter(x=>x.ID_SANTRI===id),n=r.length,l=r.filter(x=>x.STATUS==='Lulus').length;
  const c=(a,b)=>`<div class="card">${a}<b>${b}</b></div>`;
  $('#view').innerHTML=`<p class="np"><button onclick="go('Santri')">‹ Kembali</button> <button class="s" onclick="print()">Cetak / PDF</button></p><div class="box"><h3>Pondok Baitul Makmur Wonosalam</h3><p>Laporan Hasil Tes Santri<br><b>${esc(s.NAMA)}</b> · NIS ${esc(s.NIS)} · ${s.JK} · ${s.KELAS} · ${s.STATUS}</p></div><div class="cards">${c('Jumlah tes',n)}${c('Lulus',l)}${c('Belum lulus',n-l)}${c('Rata-rata',n?(r.reduce((a,x)=>a+ +x.NILAI,0)/n).toFixed(1):0)}</div><div class="box"><canvas id="cd"></canvas></div>${tbl(RH.slice(0,7),r)}`;
  const q=[...r].reverse();charts.push(new Chart($('#cd'),{type:'line',data:{labels:q.map(x=>x.TANGGAL),datasets:[{label:'Nilai',data:q.map(x=>+x.NILAI),borderColor:'#0f5132'}]}}));};
{const R0=V.Riwayat;V.Riwayat=async()=>{await R0();const b=document.createElement('button');b.className='s';b.textContent='Export CSV';
  b.onclick=async()=>dl('riwayat_tes.csv',(await api('tes.list')).map(x=>Object.fromEntries(RH.map(h=>[h[0],x[h[1]]]))));$('#view').prepend(b);};}
if('serviceWorker'in navigator)navigator.serviceWorker.register('service-worker.js');
if(S)start();
