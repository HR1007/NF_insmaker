{
const RED='#C8141C';
// 版面. Each one comes in every PSIZE size
const FMT={cover:{n:'封面'},hl:{n:'分類封面'},photo:{n:'照片內頁'},spec:{n:'規格頁'},feat:{n:'重點頁'},promo:{n:'優惠頁'},prod:{n:'商品圖'},price:{n:'實拍價格頁'},grid:{n:'照片拼版'},notice:{n:'白底公告'},qr2:{n:'FB＋IG 追蹤'},thanks:{n:'感謝選購'},video:{n:'短影片'}};
// 2026-12 新帳號模板：自己決定尺寸、不吃上面的尺寸／底色／Logo 設定（商品圖例外：吃底色）
const NEWF=new Set(['prod','price','grid','notice','qr2','thanks','video']);
const CATS=[['品牌','品牌 BRAND'],['商品','商品 PRODUCT'],['教學','教學 LESSON'],['活動','活動 EVENT'],['Q&A','Q&A'],['無標籤','']];
const ICON={
 nf:null,
 paddle:`<g fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><rect x="46" y="10" width="108" height="116" rx="28"/><path d="M86 126 L86 176 M114 126 L114 176"/><rect x="80" y="176" width="40" height="14" rx="7"/></g>`,
 book:`<g fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><path d="M100 52 C80 38 50 36 22 42 L22 156 C50 150 80 152 100 166 C120 152 150 150 178 156 L178 42 C150 36 120 38 100 52 Z"/><path d="M100 52 L100 166"/></g>`,
 calendar:`<g fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><rect x="26" y="40" width="148" height="136" rx="22"/><path d="M26 80 L174 80 M66 22 L66 54 M134 22 L134 54"/><path d="M72 128 L92 146 L130 108"/></g>`,
 qa:`<g fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><path d="M44 28 L156 28 Q178 28 178 50 L178 120 Q178 142 156 142 L92 142 L56 174 L60 142 L44 142 Q22 142 22 120 L22 50 Q22 28 44 28 Z"/><path d="M80 70 Q80 50 100 50 Q120 50 120 68 Q120 82 100 90 L100 102"/></g><circle cx="100" cy="122" r="7.5" fill="currentColor"/>`
};
const ICON_N={nf:'關於我們',paddle:'商品',book:'教學',calendar:'活動',qa:'Q&A'};
const ICON_DY={book:-2.4,calendar:1,qa:-1};
// f = width relative to the plain NF mark, so each lockup reads at a similar weight
// one = a single file (logo_<key>.png) on every background, e.g. the 聖誕節 round white badge
const LOGO={mark:{n:'NF 標誌',f:1},stack:{n:'標誌＋英文',f:1.45},slogan:{n:'標語',f:3.3},wide:{n:'橫式全名',f:4.6},xmas:{n:'聖誕節',f:1.6,one:1},none:{n:'不放',f:0}};
// 自訂 Logo (festive versions etc.): uploaded on this device and kept in this browser only, as data URLs under LKEY
const LKEY='nf.customLogos', LMAX=8;
let custom=[];
try{custom=JSON.parse(localStorage.getItem(LKEY)||'[]').filter(c=>c&&c.id&&c.src);}catch(e){}
const customOf=k=>custom.find(c=>'c'+c.id===k);
const saveCustom=()=>{try{localStorage.setItem(LKEY,JSON.stringify(custom));return true;}catch(e){return false;}};
// an uploaded logo (and a preset marked one) is one file for every background; the others switch to their white files on red and black
const logoSrc=(k,onDark)=>{const c=customOf(k);return c?c.src:LOGO[k].one?`logo_${k}.png`:`${k==='mark'?'mark':'logo_'+k}_${onDark?'white':'red'}.png`;};
// width factor of the logo in use. An uploaded one keeps the preset rule of a similar height:
// squarish ones about 1.2 x the mark's width unit tall, wide ones about the plain mark's height
const logoF=i=>{if(LOGO[st.logo])return LOGO[st.logo].f;const a=i.width/i.height;return a*(a<=1.5?1.2:a>=4?.95:1.2-.1*(a-1.5));};
// per background: canvas colours; dark = use the white logo files
// card/chip = boxes on spec + feature pages; accent = highlight pill and card numbers
// line = table rules and outlined boxes
const PAL={red:{n:'紅底',bg:RED,tag:'rgba(255,255,255,.92)',title:'#fff',sub:'rgba(255,255,255,.9)',bar:'#fff',icon:'#fff',dark:true,
    card:'rgba(255,255,255,.13)',chip:'rgba(255,255,255,.18)',chipTxt:'#fff',accent:'#fff',accentTxt:RED,line:'rgba(255,255,255,.45)'},
  white:{n:'白底',bg:'#fff',tag:RED,title:'#111',sub:'#555',bar:RED,icon:RED,dark:false,
    card:'#f3f2ef',chip:'#ecebe8',chipTxt:'#555',accent:RED,accentTxt:'#fff',line:'#d9d8d4'},
  black:{n:'黑底',bg:'#111',tag:'rgba(255,255,255,.75)',title:'#fff',sub:'rgba(255,255,255,.75)',bar:RED,icon:'#fff',dark:true,
    card:'#1e1e1e',chip:'#2a2a2a',chipTxt:'rgba(255,255,255,.85)',accent:RED,accentTxt:'#fff',line:'rgba(255,255,255,.28)'}};
// 門市資訊 lines on the text covers: state key, field name, icon
const INFO=[['iaddr','地址','pin'],['ihours','營業時間','clock'],['iphone','電話','phone']];
// line icons centred on cx,cy, about s across; caller sets stroke style
function infoPath(x,k,cx,cy,s){
  x.beginPath();
  if(k==='pin'){const r=.36*s, oy=cy-.12*s;x.moveTo(cx,cy+.5*s);x.bezierCurveTo(cx-.12*s,cy+.3*s,cx-r,cy+.08*s,cx-r,oy);x.arc(cx,oy,r,Math.PI,0);x.bezierCurveTo(cx+r,cy+.08*s,cx+.12*s,cy+.3*s,cx,cy+.5*s);x.closePath();
    x.moveTo(cx+.12*s,oy);x.arc(cx,oy,.12*s,0,Math.PI*2);}
  else if(k==='clock'){x.arc(cx,cy,.44*s,0,Math.PI*2);x.moveTo(cx,cy-.24*s);x.lineTo(cx,cy);x.lineTo(cx+.17*s,cy+.11*s);}
  else{x.roundRect(cx-.26*s,cy-.46*s,.52*s,.92*s,.1*s);x.moveTo(cx-.07*s,cy+.3*s);x.lineTo(cx+.07*s,cy+.3*s);}
  x.stroke();
}
const LPOS=[['tl','左上'],['tc','上方'],['tr','右上'],['bl','左下'],['bc','下方'],['br','右下']];
// covers, per size: [mark width at 100%, top/bottom margin, side margin]
const LBOX={p45:[120,110,100],p11:[110,90,90],story:[140,330,100]};
// widest a cover's text may run; 1:1 keeps inside the 3:4 crop of IG's profile grid
const TXT_W={p45:880,p11:720,story:880};
const KEEP_WORDS=['匹克球','皮克球','新寶島'];
// the 尺寸 every 版面 comes in: an IG carousel crops every image to the first one's ratio, so all the images of one post
// have to be the same size. f = the size in the downloaded file's name.
// Photo, spec, feature and promo pages: 4:5 and 1:1 keep fixed rows (1:1 keeps its content inside the 3:4 crop of the
// profile grid); story fills the band between the 上邊界 / 下邊界 margins (st.mt, st.mb) and scales type and content by zoom;
// draw() works out the geometry. Story defaults: top 220px for IG's avatar row; bottom 120px, as most phones put the
// reply bar under the story rather than over it; sides 80px like the 4:5 page.
const PSIZE={p45:{n:'貼文 4:5',wh:[1080,1350],zoom:1,f:'4x5'},p11:{n:'貼文 1:1',wh:[1080,1080],zoom:1,f:'1x1'},story:{n:'限動・Reels 9:16',wh:[1080,1920],zoom:1.35,f:'9x16'}};
const GAP_DEF={mt:220,mb:120,mx:80};
// the line under the preview: what the 尺寸 means for this 版面, then how to fill the 版面
const HINT={def:'預覽即為實際輸出尺寸。',
  hl:'分類封面在 IG 會被裁成圓形，只留中間的圖示。',hlRound:'圓框僅供參考。',hlStory:'9:16 可以先發成限時動態，再加到精選動態、選它當封面。',
  p11:'IG 主頁的格子是 3:4，1:1 的圖左右各會被切掉約 135px，所以字和內容都排在中間比較窄的範圍。',
  reel:'9:16 也是限時動態的尺寸，可以直接發限動；上下約 220px 會被 IG 的介面蓋住，Logo 放上方或下方都已避開。',
  story:'限時動態最上面約 220px 會被 IG 的頭像列蓋住，文字和 Logo 都排在它下面，最底下只留約 120px；字和內容會放大填滿畫面，照片內頁的照片從最上緣開始。',storyPhoto:'用滿版照片時，重點請放在畫面中間。',
  photo:'橫式照片（像大合照）用「上字下標誌」；直式照片用「滿版照片」。照片超出框的部分用「裁切位置」調整。',
  spec:'規格每行一項，用「：」分開名稱和內容。圖示預設依字自動配（耐／防→盾牌、彈→彈簧、控→準心、輕→羽毛、舒適→愛心），可在「優點圖示」逐一改。放不下時整頁內容會一起縮小，所以行數多時「內容字級」放大的空間有限。',
  feat:'每行一個重點，用「：」分開名稱和說明；卡片版用「，」分成兩行，清單版排成一行。編號選「圖示」可逐一換圖。',
  promo:'折數裡的數字會放到最大，前後的字（折、折起、% OFF、$）縮小貼在旁邊；沒有數字的字（像買一送一）整段放大。太寬時會自動縮小。標題、折數、說明、Logo 之間的空白一樣大，所以折數會在標題和說明的正中間。'};
// which state key the page-title box edits, per page layout
const HK={photo:'plabel',spec:'stitle',feat:'ftitle',promo:'mtitle'};
const st={fmt:'cover',theme:'red',cat:'教學',tag:'教學 LESSON',title:'皮克球入門\n基本規則',sub:'3 分鐘看懂怎麼玩',ts:112,
  info:'off',iaddr:'台南市仁德區民安路一段30號',ihours:'週一至週五 10:00–20:00（週六、日公休）',iphone:'06-260-0560',icon:'paddle',logo:'mark',lpos:'bc',ls:100,
  psize:'p45',hsize:'p11',mt:220,mb:120,mx:80,pmode:'frame',ptag:'新寶島運動廣場',plabel:'謝謝每一位來參加的球友',pf:50,
  stitle:'規格',specs:'材質：表面高彈玻璃纖維\n內芯：PP 蜂窩芯\n長度：40 cm\n寬度：20 cm\n重量：220 g ± 5 g\n手柄：12.5 cm',pros:'耐用、彈性佳、好控制',pill:'適合初學者、學校教學使用',
  ftitle:'設計重點',feats:'高彈玻璃纖維表面：強化擊球感，耐磨耐用\nPP 蜂窩芯內芯：輕量高彈，穩定抗震\n舒適防滑手柄：吸汗防滑，握感舒適\n邊框防護設計：保護拍框，延長使用壽命',
  mtitle:'全館球拍',big:'8折',msub:'12/1–12/31・部分商品除外',bs:100,pmst:'pill',
  hs:58,cs:100,box:'fill',sstyle:'pill',pist:'line',pst:'fill',fstyle:'card',fnum:'num',proIc:[],featIc:[]};
// 尺寸 in use: 封面 and the pages share st.psize, so the images of one carousel stay in one ratio;
// 分類封面 is never part of a post and keeps its own st.hsize, 1:1 unless changed
const sizeKey=()=>st.fmt==='hl'?'hsize':'psize', sizeOf=()=>st[sizeKey()];
const lines=s=>s.split('\n').map(l=>l.trim()).filter(Boolean);
const splitKV=l=>{const m=l.match(/^(.*?)[：:](.*)$/);return m?[m[1].trim(),m[2].trim()]:['',l];};
const parseSpecs=()=>lines(st.specs).slice(0,8).map(splitKV).filter(([,v])=>v);
const parsePros=()=>st.pros.split(/[、,，\/／]/).map(s=>s.trim()).filter(Boolean).slice(0,4);
const parseFeats=()=>lines(st.feats).slice(0,6).map(l=>{const [n,d]=splitKV(l);return n?[n,...d.split(/[，,]/).map(s=>s.trim()).filter(Boolean).slice(0,2)]:[d];});
const ICN=[['shield','盾牌'],['spring','彈簧'],['target','準心'],['feather','羽毛'],['bolt','閃電'],['ball','球'],['star','星星'],['heart','愛心'],['check','打勾']];
const ICN_N=Object.fromEntries(ICN);
// auto icon = the keyword that appears earliest in the text
const AUTO_IC=[[/舒適|握|手感/,'heart'],[/耐|防|護|安全|穩/,'shield'],[/彈/,'spring'],[/控|準|精/,'target'],[/輕/,'feather'],[/力|速|快|爆/,'bolt'],[/球|擊/,'ball'],[/推薦|人氣|熱銷|專業|品質/,'star']];
const autoIc=t=>{let best='check',at=1e9;for(const [r,k] of AUTO_IC){const m=t.search(r);if(m>=0&&m<at){at=m;best=k;}}return best;};
const featAuto=f=>{const a=autoIc(f[0]);return a!=='check'?a:autoIc(f.slice(1).join(''));};
const proIcAt=(i,t)=>st.proIc[i]&&st.proIc[i]!=='auto'?st.proIc[i]:autoIc(t);
const featIcAt=(i,f)=>st.featIc[i]&&st.featIc[i]!=='auto'?st.featIc[i]:featAuto(f);
const esc=s=>s.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
// outline icons drawn inside a 48px-radius ring centred on cx,cy; caller sets stroke style
function proPath(x,k,cx,cy){
  x.beginPath();
  if(k==='shield'){x.moveTo(cx,cy-24);x.lineTo(cx+20,cy-15);x.lineTo(cx+20,cy+2);x.quadraticCurveTo(cx+18,cy+18,cx,cy+26);x.quadraticCurveTo(cx-18,cy+18,cx-20,cy+2);x.lineTo(cx-20,cy-15);x.closePath();}
  else if(k==='spring'){x.moveTo(cx-16,cy-22);for(let i=0;i<4;i++){x.lineTo(cx+16,cy-22+i*11+5.5);x.lineTo(cx-16,cy-22+(i+1)*11);}x.lineTo(cx+16,cy+22);}
  else if(k==='target'){x.arc(cx,cy,20,0,Math.PI*2);x.moveTo(cx+8,cy);x.arc(cx,cy,8,0,Math.PI*2);
    x.moveTo(cx,cy-30);x.lineTo(cx,cy-22);x.moveTo(cx,cy+22);x.lineTo(cx,cy+30);x.moveTo(cx-30,cy);x.lineTo(cx-22,cy);x.moveTo(cx+22,cy);x.lineTo(cx+30,cy);}
  else if(k==='feather'){x.moveTo(cx+20,cy-26);x.quadraticCurveTo(cx-22,cy-18,cx-12,cy+16);x.quadraticCurveTo(cx+20,cy+8,cx+20,cy-26);x.moveTo(cx+12,cy-16);x.lineTo(cx-22,cy+26);}
  else if(k==='bolt'){x.moveTo(cx+6,cy-28);x.lineTo(cx-14,cy+4);x.lineTo(cx+1,cy+4);x.lineTo(cx-6,cy+28);x.lineTo(cx+14,cy-4);x.lineTo(cx-1,cy-4);x.closePath();}
  else if(k==='ball'){x.arc(cx,cy,24,0,Math.PI*2);
    for(const [dx,dy] of [[0,-12],[-11,4],[11,4],[0,0]]){x.moveTo(cx+dx+3.5,cy+dy);x.arc(cx+dx,cy+dy,3.5,0,Math.PI*2);}}
  else if(k==='star'){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5, r=i%2?11:26;x.lineTo(cx+r*Math.cos(a),cy+2+r*Math.sin(a));}x.closePath();}
  else if(k==='heart'){x.moveTo(cx,cy+22);x.bezierCurveTo(cx-30,cy+2,cx-24,cy-26,cx,cy-12);x.bezierCurveTo(cx+24,cy-26,cx+30,cy+2,cx,cy+22);x.closePath();}
  else{x.moveTo(cx-18,cy+2);x.lineTo(cx-5,cy+15);x.lineTo(cx+20,cy-14);}
  x.stroke();
}
let photo=null,photoName='';
const $=id=>document.getElementById(id);
const cache={};
const img=src=>cache[src]||(cache[src]=new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=src;}));
const svgImg=(k,c)=>img('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="1000" height="1000"><g transform="translate(0,${ICON_DY[k]||0})">${ICON[k].replaceAll('currentColor',c)}</g></svg>`));
const cv=document.createElement('canvas');

// key: the state key the buttons set, or a function returning it (尺寸 sets a different key for 分類封面)
function seg(el,opts,key,after){
  const k=typeof key==='function'?key:()=>key;
  el.innerHTML=opts.map(([v,l])=>`<button type="button" data-v="${v}">${l}</button>`).join('');
  const sync=()=>el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st[k()]));
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st[k()]=b.dataset.v;sync();after&&after(b.dataset.v);draw();});
  sync(); return sync;
}
function syncCtl(){
  const f=st.fmt, sz=sizeOf(), hl=f==='hl', ph=f==='photo', pg=f in HK, full=ph&&st.pmode==='full';
  syncSize();
  $('gapCtl').classList.toggle('hide',!(pg&&sz==='story'));
  $('mtWrap').classList.toggle('hide',ph);   // photo pages start the photo (or the full-bleed photo) at the very top
  $('textCtl').classList.toggle('hide',hl||pg);
  $('infoCtl').classList.toggle('hide',hl);
  $('pageCtl').classList.toggle('hide',!pg);
  $('photoOnly').classList.toggle('hide',!ph);
  $('pfWrap').classList.toggle('hide',!ph);
  $('pText').classList.toggle('hide',full);
  $('specOnly').classList.toggle('hide',f!=='spec');
  $('featOnly').classList.toggle('hide',f!=='feat');
  $('promoOnly').classList.toggle('hide',f!=='promo');
  $('pageDetail').classList.toggle('hide',f!=='spec'&&f!=='feat');
  $('logoCtl').classList.toggle('hide',hl||full);
  $('lposWrap').classList.toggle('hide',pg);   // page layouts always centre the logo in their bottom band
  $('iconCtl').classList.toggle('hide',!hl);
  if(pg){$('plabelL').textContent=ph?'說明文字':f==='promo'?'標題（例如 全館球拍）':'頁面標題';$('plabel').value=st[HK[f]];}
  if(NEWF.has(f)){
    for(const id of ['sizeCtl','gapCtl','textCtl','infoCtl','pageCtl','logoCtl','iconCtl'])$(id).classList.add('hide');
    $('theme').parentNode.classList.toggle('hide',f!=='prod');
    $('newCtl').classList.toggle('hide',f==='prod'||f==='video'); $('prodCtl').classList.toggle('hide',f!=='prod'); $('videoCtl').classList.toggle('hide',f!=='video'); $('out').style.background='';
    if(f==='video')syncVideo(); else if(f!=='prod')syncNew(); $('hint').textContent=HINT[f]; return;
  }
  $('theme').parentNode.classList.remove('hide'); $('newCtl').classList.add('hide'); $('prodCtl').classList.add('hide'); $('videoCtl').classList.add('hide'); $('out').style.background='';
  $('hint').textContent=hl?HINT.def+HINT.hl+(sz==='p11'?HINT.hlRound:sz==='story'?HINT.hlStory:'')
    :pg?(sz==='story'?HINT.story+(ph?HINT.storyPhoto:'')+' ':sz==='p11'?HINT.p11+' ':'')+HINT[f]
    :HINT.def+(sz==='p11'?HINT.p11:sz==='story'?HINT.reel:'');
}
seg($('fmt'),Object.entries(FMT).map(([k,v])=>[k,v.n]),'fmt',syncCtl);
const syncSize=seg($('psize'),Object.entries(PSIZE).map(([k,v])=>[k,v.n]),sizeKey,syncCtl);
seg($('pmode'),[['frame','上字下標誌'],['full','滿版照片']],'pmode',syncCtl);
$('ptag').value=st.ptag;$('pf').value=st.pf;$('pfv').textContent=st.pf;
$('ptag').addEventListener('input',()=>{st.ptag=$('ptag').value;draw();});
$('plabel').addEventListener('input',()=>{st[HK[st.fmt]]=$('plabel').value;draw();});
for(const k of ['specs','pros','pill','feats']){$(k).value=st[k];$(k).addEventListener('input',()=>{st[k]=$(k).value;syncPickers();draw();});}
// one icon dropdown per 優點 / 重點; rebuilt only when the list of names changes
function pickers(box,key,items){
  const sig=JSON.stringify(items); if(box.dataset.sig===sig)return; box.dataset.sig=sig;
  box.innerHTML=items.map(([t,a],i)=>{const v=st[key][i]||'auto';
    return `<label class="ipick"><span>${esc(t)}</span><select data-i="${i}" aria-label="${esc(t)}的圖示">${[['auto',`自動（${ICN_N[a]}）`],...ICN].map(([k,n])=>`<option value="${k}"${k===v?' selected':''}>${n}</option>`).join('')}</select></label>`;}).join('');
}
function syncPickers(){
  const pros=parsePros(), F=parseFeats();
  pickers($('proIc'),'proIc',pros.map(t=>[t,autoIc(t)]));
  pickers($('featIc'),'featIc',F.map(f=>[f[0],featAuto(f)]));
  $('proOpts').classList.toggle('hide',!pros.length);
  $('proIcWrap').classList.toggle('hide',st.pist==='none');
  $('pillOpts').classList.toggle('hide',!st.pill.trim());
  $('featIcWrap').classList.toggle('hide',st.fnum!=='icon'||!F.length);
}
for(const k of ['proIc','featIc'])$(k).addEventListener('change',e=>{const s=e.target.closest('select');if(!s)return;st[k][+s.dataset.i]=s.value;draw();});
seg($('sstyle'),[['pill','膠囊標籤'],['table','表格'],['grid','方塊']],'sstyle');
seg($('pist'),[['line','外框圖示'],['fill','實心圖示'],['none','只有文字']],'pist',syncPickers);
seg($('pst'),[['fill','實心'],['line','外框']],'pst');
seg($('fstyle'),[['card','卡片 2 欄'],['list','直式清單']],'fstyle');
seg($('fnum'),[['num','數字 01'],['icon','圖示'],['none','不顯示']],'fnum',syncPickers);
seg($('box'),[['fill','實心底'],['line','外框線']],'box');
seg($('pmst'),[['pill','膠囊'],['text','文字']],'pmst');
for(const k of ['big','msub']){$(k).value=st[k];$(k).addEventListener('input',()=>{st[k]=$(k).value;draw();});}
for(const [k,u] of [['hs',''],['cs','%'],['bs','%'],['mt','px'],['mb','px'],['mx','px']]){$(k).value=st[k];$(k+'v').textContent=st[k]+u;
  $(k).addEventListener('input',()=>{st[k]=+$(k).value;$(k+'v').textContent=st[k]+u;draw();});}
$('gapReset').addEventListener('click',()=>{for(const k in GAP_DEF){st[k]=GAP_DEF[k];$(k).value=st[k];$(k+'v').textContent=st[k]+'px';}draw();});
syncPickers();
$('pf').addEventListener('input',()=>{st.pf=+$('pf').value;$('pfv').textContent=st.pf;draw();});
$('pfile').addEventListener('change',()=>{
  const f=$('pfile').files[0]; if(!f)return;
  const i=new Image(), u=URL.createObjectURL(f);
  i.onload=()=>{if(photo)URL.revokeObjectURL(photo.src);photo=i;photoName=f.name.replace(/\.[^.]+$/,'');$('msg').textContent='';draw();};
  i.onerror=()=>{URL.revokeObjectURL(u);$('msg').textContent='這個檔案讀不到。iPhone 的 HEIC 請先轉成 JPG 再選。';};
  i.src=u;
});
// Logo 樣式: presets, then this browser's uploaded logos, then 不放 and the 新增 Logo tile; rebuilt when the uploads change
const syncLogoSw=()=>{const r=PAL[st.theme].dark;$('logo').dataset.theme=st.theme;$('logo').querySelectorAll('img[data-k]').forEach(i=>i.src=logoSrc(i.dataset.k,r));};
const syncLogo=()=>{
  $('logo').querySelectorAll('button[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st.logo));
  $('logoOpts').classList.toggle('hide',st.logo==='none');
  const c=customOf(st.logo); $('lcustom').classList.toggle('hide',!c); ldelReset();
  if(c)$('lnote').textContent=(c.opaque?'這張圖沒有透明背景，會帶著底色方框；去背的 PNG 效果最好。':'')+'自訂 Logo 只存在這台裝置的瀏覽器，換手機或清除瀏覽資料就要重新上傳。';
};
function logoGrid(){
  const opts=[...Object.entries(LOGO).filter(([k])=>k!=='none').map(([k,v])=>[k,v.n]),...custom.map(c=>['c'+c.id,c.name]),['none',LOGO.none.n]];
  $('logo').innerHTML=opts.map(([k,n])=>`<button type="button" data-v="${k}"${customOf(k)?` class="cu" title="${esc(n)}"`:''}><span class="sw${k==='none'?' none':''}">${k==='none'?'無':`<img alt="" data-k="${k}">`}</span><span class="ln">${esc(n)}</span></button>`).join('')
    +(custom.length<LMAX?'<button type="button" class="add" data-add="1"><span class="sw none">＋</span><span class="ln">新增 Logo</span></button>':'');
  syncLogoSw(); syncLogo();
}
const setLogo=v=>{st.logo=v;syncLogo();draw();};
$('logo').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.add)$('lfile').click();else setLogo(b.dataset.v);});
// redraw an upload trimmed to its visible pixels, at most 1000px on the long side; opaque images are stored as JPEG to save space
function logoData(i){
  let w=i.naturalWidth, h=i.naturalHeight; if(!w||!h)return null;
  const k=Math.min(1,2000/Math.max(w,h)); w=Math.round(w*k); h=Math.round(h*k);
  const c=document.createElement('canvas'); c.width=w; c.height=h; const cx=c.getContext('2d'); cx.drawImage(i,0,0,w,h);
  const d=cx.getImageData(0,0,w,h).data; let l=w,t=h,r=-1,b=-1,opaque=true;
  for(let y=0;y<h;y++)for(let X=0;X<w;X++){const a=d[(y*w+X)*4+3];if(a<255)opaque=false;if(a>8){if(X<l)l=X;if(X>r)r=X;if(y<t)t=y;if(y>b)b=y;}}
  if(r<0)return null;
  const tw=r-l+1, th=b-t+1, k2=Math.min(1,1000/Math.max(tw,th)), o=document.createElement('canvas');
  o.width=Math.round(tw*k2); o.height=Math.round(th*k2); o.getContext('2d').drawImage(c,l,t,tw,th,0,0,o.width,o.height);
  return {src:opaque?o.toDataURL('image/jpeg',.92):o.toDataURL('image/png'),opaque};
}
$('lfile').addEventListener('change',()=>{
  const f=$('lfile').files[0]; $('lfile').value=''; if(!f)return;
  const i=new Image(), u=URL.createObjectURL(f);
  i.onload=()=>{URL.revokeObjectURL(u);
    const d=logoData(i); if(!d){$('msg').textContent='這張圖是全透明的，看不到內容，請換一張。';return;}
    const c={id:Date.now().toString(36),name:f.name.replace(/\.[^.]+$/,'').trim().slice(0,20)||'自訂 Logo',...d};
    custom.push(c); const ok=saveCustom(); logoGrid(); setLogo('c'+c.id);
    $('msg').textContent=ok?'':'Logo 檔案太大，存不進這個瀏覽器：這次可以用，重新整理後就會不見。可以先把圖片縮小再上傳。';
  };
  i.onerror=()=>{URL.revokeObjectURL(u);$('msg').textContent='這個檔案讀不到，請用 PNG 或 JPG。';};
  i.src=u;
});
// 移除 asks for a second tap instead of a dialog (dialogs are blocked inside Claude)
let ldelT=0;
function ldelReset(){clearTimeout(ldelT);ldelT=0;$('ldel').textContent='移除這個 Logo';}
$('ldel').addEventListener('click',()=>{
  const c=customOf(st.logo); if(!c)return;
  if(!ldelT){$('ldel').textContent='再按一次確認移除';ldelT=setTimeout(ldelReset,4000);return;}
  custom=custom.filter(o=>o!==c); delete cache[c.src]; saveCustom(); st.logo='mark'; logoGrid(); draw();
});
logoGrid();
seg($('theme'),Object.entries(PAL).map(([k,v])=>[k,v.n]),'theme',syncLogoSw);
seg($('lpos'),LPOS,'lpos');
$('ls').value=st.ls;$('lsv').textContent=st.ls+'%';
$('ls').addEventListener('input',()=>{st.ls=+$('ls').value;$('lsv').textContent=st.ls+'%';draw();});
seg($('cat'),CATS.map(([n])=>[n,n]),'cat',v=>{st.tag=CATS.find(c=>c[0]===v)[1];$('tag').value=st.tag;});
$('icon').innerHTML=Object.keys(ICON).map(k=>`<button type="button" data-v="${k}" aria-label="${ICON_N[k]}" title="${ICON_N[k]}">${k==='nf'?'<b style="font-weight:900;font-size:17px">NF</b>':`<svg viewBox="0 0 200 200">${ICON[k]}</svg>`}</button>`).join('');
const syncIcon=()=>$('icon').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st.icon));
$('icon').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.icon=b.dataset.v;syncIcon();draw();});syncIcon();
seg($('info'),[['off','不放'],['on','放']],'info',v=>$('infoOpts').classList.toggle('hide',v!=='on'));
for(const [k] of INFO){$(k).value=st[k];$(k).addEventListener('input',()=>{st[k]=$(k).value;draw();});}
$('tag').value=st.tag;$('title').value=st.title;$('sub').value=st.sub;$('ts').value=st.ts;$('tsv').textContent=st.ts;
for(const k of ['tag','title','sub']) $(k).addEventListener('input',()=>{st[k]=$(k).value;draw();});
$('ts').addEventListener('input',()=>{st.ts=+$('ts').value;$('tsv').textContent=st.ts;draw();});
syncCtl();

// 商品圖: same look as the Selkirk product shots. Logo top-left, faint NF mark behind the product, red bar + name bottom-left,
// shop name bottom-right, 限定款 badge (or three slashes) top-right. All sizes from S = W/1600.
// o: {fit:'fit'|'frame'|'full', zoom, px, py, title, sub, badge:bool, b1, b2}; im: {photo, logo, mark}; P: palette entry
function drawProd(x,W,H,P,o,im){
  const S=W/1600, M=80*S, RED='#C8141C', dark=o.fit==='full'||P.dark;
  const ph=im.photo;
  if(o.fit==='fit'){
    // product shot on a plain ground: faint NF mark behind, photo multiplied so its white background drops out
    const wh=H*.62, ww=wh*im.mark.width/im.mark.height;
    x.save();x.globalAlpha=P.dark?.08:.06;
    const t=document.createElement('canvas');t.width=Math.ceil(ww);t.height=Math.ceil(wh);
    const tx=t.getContext('2d');tx.drawImage(im.mark,0,0,ww,wh);tx.globalCompositeOperation='source-in';tx.fillStyle=P.dark?'#fff':RED;tx.fillRect(0,0,ww,wh);
    x.drawImage(t,W*.5-ww*.42,H*.47-wh/2);x.restore();
    if(ph){
      const bx=W*.08,by=H*.08,bw=W*.84,bh=H*.78, s=Math.min(bw/ph.width,bh/ph.height)*o.zoom/100, dw=ph.width*s, dh=ph.height*s;
      const cx=bx+bw/2+(o.px-50)/50*bw*.5, cy=by+bh/2+(o.py-50)/50*bh*.5;
      x.save();if(!P.dark)x.globalCompositeOperation='multiply';x.drawImage(ph,cx-dw/2,cy-dh/2,dw,dh);x.restore();
    }
  }else if(o.fit==='frame'){
    // photo in a rounded box on the plain ground, between the logo row and the name; the NF mark peeks out around it
    const lh0=210*S*im.logo.height/im.logo.width, bx=M, by=M+lh0+36*S, bw=W-2*M, bh=H-M-194*S-by, r=24*S;
    const wh=H*.62, ww=wh*im.mark.width/im.mark.height;
    const t=document.createElement('canvas');t.width=Math.ceil(ww);t.height=Math.ceil(wh);
    const tx=t.getContext('2d');tx.drawImage(im.mark,0,0,ww,wh);tx.globalCompositeOperation='source-in';tx.fillStyle=P.dark?'#fff':RED;tx.fillRect(0,0,ww,wh);
    x.save();x.globalAlpha=P.dark?.08:.06;x.drawImage(t,W*.5-ww*.42,H*.47-wh/2);x.restore();
    x.save();x.beginPath();x.roundRect(bx,by,bw,bh,r);x.clip();
    if(ph){const s=Math.max(bw/ph.width,bh/ph.height)*o.zoom/100, dw=ph.width*s, dh=ph.height*s;
      x.drawImage(ph,bx-(dw-bw)*o.px/100,by-(dh-bh)*o.py/100,dw,dh);}
    else{x.fillStyle=P.dark?'rgba(255,255,255,.14)':'#ecebe8';x.fillRect(bx,by,bw,bh);}
    x.restore();
  }else if(ph){
    // full-bleed photo; shade top and bottom so the white logo and text stay readable
    const s=Math.max(W/ph.width,H/ph.height)*o.zoom/100, dw=ph.width*s, dh=ph.height*s;
    x.drawImage(ph,-(dw-W)*o.px/100,-(dh-H)*o.py/100,dw,dh);
    let g=x.createLinearGradient(0,0,0,H*.24);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H*.24);
    g=x.createLinearGradient(0,H*.62,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.78)');x.fillStyle=g;x.fillRect(0,H*.62,W,H*.38);
  }
  if(!ph){x.fillStyle=dark?'rgba(255,255,255,.7)':'#8a8885';x.font='500 44px "Noto Sans TC"';x.textAlign='center';x.fillText('選一張照片',W/2,H/2);x.textAlign='start';}
  const ink=dark?'#fff':'#141414', mute=dark?'rgba(255,255,255,.78)':'#6e6e6e';
  // logo
  const lw=210*S, lh=lw*im.logo.height/im.logo.width; x.drawImage(im.logo,M,M,lw,lh);
  const F=(w,s,ls)=>{x.font=`${w} ${s}px "Noto Sans TC"`;x.letterSpacing=(ls||0)+'px';};
  const fitS=(t,w,s,max)=>{let f=s;for(;f>12;f-=1){F(w,f);if(x.measureText(t).width<=max)break;}return f;};
  // bottom-left name
  const by=H-M, tx=M+34*S;
  x.fillStyle=RED;x.fillRect(M,by-150*S,10*S,150*S);
  F(900,58*S);x.textBaseline='top';
  const t1=o.title.trim(), t2=o.sub.trim(), room=W-tx-M-260*S;
  if(t1){F(900,fitS(t1,900,58*S,room));x.fillStyle=ink;x.fillText(t1,tx,by-150*S);}
  if(t2){F(500,fitS(t2,500,34*S,room));x.fillStyle=mute;x.fillText(t2,tx,by-68*S);}
  // bottom-right shop name
  F(700,26*S,1);const sn='NEW FORMOSA SPORT', sw=x.measureText(sn).width;x.fillStyle=dark?'#fff':RED;x.fillText(sn,W-M-sw,by-40*S);
  // top-right: badge or slashes
  if(o.badge&&(o.b1.trim()||o.b2.trim())){
    const a=o.b1.trim(), b=o.b2.trim();F(900,64*S);const w1=x.measureText(a).width;F(700,24*S,1);const w2=x.measureText(b).width;
    const bw=Math.max(w1,w2)+70*S, bh=(a&&b)?150*S:104*S, x0=W-M-bw;
    x.fillStyle=RED;x.beginPath();x.roundRect(x0,M,bw,bh,18*S);x.fill();x.fillStyle='#fff';
    if(a){F(900,64*S);x.fillText(a,x0+(bw-w1)/2,M+(b?14:18)*S);}
    if(b){F(700,24*S,1);x.fillText(b,x0+(bw-w2)/2,M+(a?104:40)*S);}
  }else{
    for(let i=0;i<3;i++){const X=W-M-i*34*S;x.fillStyle=i===0?RED:(dark?'rgba(255,255,255,.35)':'#e1e1e1');
      x.beginPath();x.moveTo(X-18*S,M);x.lineTo(X,M);x.lineTo(X-40*S,M+70*S);x.lineTo(X-58*S,M+70*S);x.closePath();x.fill();}
  }
  x.textBaseline='alphabetic';x.letterSpacing='0px';
}
const PRS={s11:{n:'1:1',wh:[1080,1080]},s45:{n:'4:5',wh:[1080,1350]}};
let rphoto=null,rphotoName='';
Object.assign(st,{prsize:'s11',rfit:'fit',rz:100,rx:50,ry:50,rtitle:'SELKIRK BOOMSTIK ST',rsub:'ELONGATED 16MM ｜ 全紅限定 CODE RED',rbadge:'on',rb1:'限定款',rb2:'LIMITED EDITION'});
HINT.prod='白底商品照：白底或去背的商品照，NF 浮水印會從後面透出來。照片框、滿版照片：適合黑底或情境照（例如三拍合照）。照片框的外框顏色跟著底色走。';
const prodOpts=()=>({fit:st.rfit,zoom:st.rz,px:st.rx,py:st.ry,title:st.rtitle,sub:st.rsub,badge:st.rbadge==='on',b1:st.rb1,b2:st.rb2});
seg($('prsize'),Object.entries(PRS).map(([k,v])=>[k,v.n]),'prsize');
seg($('rfit'),[['fit','白底商品照'],['frame','照片框'],['full','滿版照片']],'rfit');
seg($('rbadge'),[['on','限定款標籤'],['off','斜線裝飾']],'rbadge',v=>$('rbOpts').classList.toggle('hide',v!=='on'));
for(const [k,u] of [['rz','%'],['rx',''],['ry','']]){$(k).value=st[k];$(k+'v').textContent=st[k]+u;$(k).addEventListener('input',()=>{st[k]=+$(k).value;$(k+'v').textContent=st[k]+u;draw();});}
for(const k of ['rtitle','rsub','rb1','rb2']){$(k).value=st[k];$(k).addEventListener('input',()=>{st[k]=$(k).value;draw();});}
$('rfile').addEventListener('change',()=>{
  const f=$('rfile').files[0]; if(!f)return;
  const i=new Image(), u=URL.createObjectURL(f);
  i.onload=()=>{if(rphoto)URL.revokeObjectURL(rphoto.src);rphoto=i;rphotoName=f.name.replace(/\.[^.]+$/,'');$('msg').textContent='';draw();};
  i.onerror=()=>{URL.revokeObjectURL(u);$('msg').textContent='這個檔案讀不到。iPhone 的 HEIC 請先轉成 JPG 再選。';};
  i.src=u;
});

// ---- 新模板（2026-12-18）：實拍價格頁、照片拼版、白底公告、FB＋IG 追蹤。和貼文備份裡的成品同一套版面數字 ----
const NQR={fb:'1111111000001010101110111110001111111100000101110010110011010011010100000110111010101111111001010101100010111011011101010001100000111111111001011101101110101101011001001100001010101110110000010100010100010101111101010000011111111010101010101010101010101111111000000000000000011010110001110000000000100111110000100001010111101101111100000100011011010110111111101001100001111101111100001000100010000111111000101100001000111011100110110101000010110001111000110010100000011001101111011110100011001110011010010111011110010110001111011100111100110000010110011111111000010111011011000001011111111011100000111010110100011111000110110000110000000001101010110001011011011011010110011010001001111101000001100011001011000011100101110011010001100100101011100010001100101010011010011010010100011100101111001110010101111001101111100001110101110001101110000110011000100111101010011110111010101010111010111101001101000111001010101100001001000010000001001101001000110100111110000111100110000101000001111010011110001010011100000001111001110011011011001001111000101101101101010000100111111010000000000111110000110101111111000110111111111011101100101000110010101011101100000101011101010011010101110001101110111010010011001001011000111111100011011101000111011010110000001000011001101110101000001100100011001010011101110000010010101110011011000001101010001111111000101010011101111000101001001',ig:'1111111000101011011111100100001111111100000100010111011001101000010100000110111010110101000100111101100010111011011101010001100101110011100101011101101110100011010111101001001000101110110000010010100001111110100100010000011111111010101010101010101010101111111000000000000101010011001011110000000000011011001010000111000010000000011001011000011111111001100101111010111000111000101100000011000010010101110010100000000010110011001101000111110011101000001100110101011000011001001100000100000011011101011001111010111011010000011010001100110011111110010010011011100100110100010011000010010010101110111000100000110001001000110100110010111110000110001111010100110010001010100000011100011110100001010001000101001011010010001111010011110111001000100000110110000001000110101110111110110000011010101101000110100010111100110100011111101001011100101100010101101010101110101001000010110001000111111011010110011111111000100101110110001001000111101011110101011110000111110001000011010111010110000001010000110010000011010100001000001001001001001010011111100011110101101011100011110011111110000000000111001101100011000101000111001111111010111110000111011110101011101100000100000001101111011110110001101010111010101100000111101010111111100111011101011110010100000100110001000000101110100001100011100010110010011001110000010011000100100110000100011111111111111000000000001000100000111001001'};
Object.assign(st,{nsz:'p45',nfit:'cover',npx:50,npy:50,ntag:'美津濃 Mizuno',nname:'ACROSTRIKE LX',npm:'orig',nprice:'NT$7,900',nsale:'NT$6,900',nnote:'店內優惠價歡迎詢問',
  gmode:'band',gtag:'新寶島杯・2026.6.7',gtitle:'開幕典禮',
  otag:'公告 NOTICE',ot1:'歡迎追蹤',ot2:'新寶島官方 IG',obody:'新寶島匹克球官方 IG 開張了！\n\n最新商品、優惠和活動，\n都會在這個帳號第一時間更新。\n歡迎大家追蹤、分享給球友',obtn:'追蹤我們・開啟通知',ofoot:'台南新寶島運動廣場　NEW FORMOSA SPORT',
  qt:'歡迎追蹤新寶島',qs:'掃描 QR Code，商品、優惠、活動第一手掌握',qfb:'台南新寶島運動廣場',qig:'@newformosasport',
  ttag:'THANK YOU・感謝選購',ttitle:'感謝您來新寶島選購',tprod:'選購商品｜Selkirk BOOMSTIK ST',tmsg:'祝您打球愉快，歡迎再來店裡坐坐！'});
Object.assign(HINT,{thanks:'感謝客人來店選購：放 1～2 張客人和商品的合照（2 張按住 Ctrl／⌘ 多選）。1 張時可用左右／上下位置調整裁切。貼文和限動尺寸都有；放客人照片或稱呼前請先問過客人。',
  price:'商品照放上半部（1080×1080），下面白色價格條：標籤、商品名稱、原價＋「店內優惠價歡迎詢問」。特惠版會把原價劃掉、特價放大。',
  grid:'一次選 2～4 張照片（按住 Ctrl／⌘ 多選）。「價格條」用在商品細節照；「活動頁」和照片內頁同一個版面，用在活動回顧。',
  notice:'白底文字公告：NF 標誌、標籤、兩行標題（第二行紅色）、內文、紅色按鈕。內文空一行＝段落間距。',
  qr2:'左邊 FB、右邊 IG 的 QR Code（已固定連到 facebook.com/NewFormosaSport 和 instagram.com/newformosasport），下面的名稱可以改。'});
let nph=[], nphName='';
const NSZ={p45:{n:'貼文 4:5',wh:[1080,1350]},story:{n:'限時動態 9:16',wh:[1080,1920]}};
seg($('nsz'),Object.entries(NSZ).map(([k,v])=>[k,v.n]),'nsz');
seg($('nfit'),[['cover','滿版裁切'],['contain','完整放入']],'nfit',syncNew);
seg($('gmode'),[['band','價格條'],['page','活動頁']],'gmode',syncNew);
seg($('npm'),[['orig','原價＋詢問'],['sale','特惠（劃掉原價）'],['none','只寫詢問']],'npm',syncNew);
for(const k of ['npx','npy']){$(k).value=st[k];$(k+'v').textContent=st[k];$(k).addEventListener('input',()=>{st[k]=+$(k).value;$(k+'v').textContent=st[k];draw();});}
for(const k of ['ntag','nname','nprice','nsale','nnote','gtag','gtitle','ttag','ttitle','tprod','tmsg','otag','ot1','ot2','obody','obtn','ofoot','qt','qs','qfb','qig']){$(k).value=st[k];$(k).addEventListener('input',()=>{st[k]=$(k).value;draw();});}
$('nfiles').addEventListener('change',()=>{
  const fs=[...$('nfiles').files].slice(0,st.fmt==='thanks'?2:4); if(!fs.length)return;
  Promise.all(fs.map(f=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=URL.createObjectURL(f);})))
    .then(a=>{nph.forEach(i=>URL.revokeObjectURL(i.src));nph=a;nphName=fs[0].name.replace(/\.[^.]+$/,'');$('msg').textContent='';draw();})
    .catch(()=>{$('msg').textContent='有檔案讀不到。iPhone 的 HEIC 請先轉成 JPG 再選。';});
});
function syncNew(){
  const f=st.fmt, on=(id,v)=>$(id).classList.toggle('hide',!v);
  on('nSizeW',f==='notice'||f==='qr2'||f==='thanks'); on('nPhotoW',f==='price'||f==='grid'||f==='thanks'); on('nFitW',f==='price'||f==='thanks'); on('nFitSeg',f==='price'); on('nThxW',f==='thanks'); $('out').style.touchAction=f==='thanks'?'none':''; $('out').style.cursor=f==='thanks'&&st.stk.length?'move':''; on('nGridW',f==='grid');
  on('nPageW',f==='grid'&&st.gmode==='page'); on('nBandW',f==='price'||(f==='grid'&&st.gmode==='band'));
  on('nNoticeW',f==='notice'); on('nQrW',f==='qr2'); on('npriceW',st.npm!=='none'); on('nsaleW',st.npm==='sale'); on('nnoteW',st.npm!=='sale');
  $('nfilesL').textContent=f==='grid'?'照片（2～4 張）':f==='thanks'?'客人照片（1～2 張）':'商品照片';
}
const newName=()=>({price:st.nname,grid:st.gmode==='page'?st.gtitle:st.nname,notice:st.ot2,qr2:'FB_IG',thanks:st.ttitle,video:videoName()}[st.fmt]||'').trim()||nphName||'圖';
async function drawNew(my){
  if(st.fmt==='video')return drawVideo(my);
  const f=st.fmt, txt=[st.ntag,st.nname,st.nprice,st.nsale,st.nnote,st.gtag,st.gtitle,st.otag,st.ot1,st.ot2,st.obody,st.obtn,st.ofoot,st.qt,st.qs,st.qfb,st.qig,st.ttag,st.ttitle,st.tprod,st.tmsg,'原價→｜選照片FOLLOWUSFACEBOOKINSTAGRAM臉書粉專IG帳號'].join('');
  try{await Promise.all([500,700,900].map(w=>document.fonts.load(`${w} 40px "Noto Sans TC"`,txt)));}catch(e){}
  const mk=await img('mark_red.png'); if(my!==seq)return;
  const [W,H]=(f==='notice'||f==='qr2'||f==='thanks')?NSZ[st.nsz].wh:[1080,1350]; cv.width=W; cv.height=H;
  const x=cv.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,W,H); x.textBaseline='top';
  const INK='#111', GR='#6e6e6e';
  const sF=(w,s,ls)=>{x.font=`${w} ${s}px "Noto Sans TC"`;x.letterSpacing=(ls||0)+'px';};
  const fitF=(t,w,s,max,ls)=>{let z=s;for(;z>14;z-=2){sF(w,z,ls);if(x.measureText(t).width<=max)break;}return z;};
  const ct=(t,w,s,c,y,ls,cx=W/2,max=W-120)=>{if(!t)return;const z=fitF(t,w,s,max,ls);sF(w,z,ls);const m=x.measureText(t).width-(ls||0);x.fillStyle=c;x.fillText(t,cx-m/2,y);};
  const markAt=(cx,y,mw,mh)=>{const s=Math.min(mw/mk.width,mh/mk.height),w=mk.width*s,h=mk.height*s;x.drawImage(mk,cx-w/2,y,w,h);return h;};
  const cover=(ph,X,Y,w,h,fx=.5,fy=.5)=>{const s=Math.max(w/ph.width,h/ph.height),dw=ph.width*s,dh=ph.height*s;x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.drawImage(ph,X-(dw-w)*fx,Y-(dh-h)*fy,dw,dh);x.restore();};
  const ph0=(X,Y,w,h,t)=>{x.fillStyle='#ecebe8';x.fillRect(X,Y,w,h);ct(t,500,40,'#8a8885',Y+h/2-24);};
  const boxes=(n,X,Y,w,h,G=8)=>{const a=Math.floor((w-G)/2),b=Math.floor((h-G)/2);
    if(n===1)return [[X,Y,w,h]]; if(n===2)return [[X,Y,a,h],[X+a+G,Y,w-a-G,h]];
    if(n===3){const h1=Math.round(h*.58);return [[X,Y,w,h1],[X,Y+h1+G,a,h-h1-G],[X+a+G,Y+h1+G,w-a-G,h-h1-G]];}
    return [[X,Y,a,b],[X+a+G,Y,w-a-G,b],[X,Y+b+G,a,h-b-G],[X+a+G,Y+b+G,w-a-G,h-b-G]];};
  const band=()=>{
    x.fillStyle=RED;x.fillRect(0,1080,1080,8);
    sF(700,30);x.fillStyle=RED;x.fillText(st.ntag.trim(),64,1124);
    const nm=st.nname.trim();sF(900,fitF(nm,900,52,1080-64-240));x.fillStyle=INK;x.fillText(nm,64,1168);
    let X=64; const pr=st.nprice.trim();
    if(st.npm==='orig'&&pr){const t='原價 '+pr;sF(700,34);x.fillStyle=INK;x.fillText(t,X,1254);X+=x.measureText(t).width+18;}
    if(st.npm==='sale'){const t='原價 '+pr;sF(500,34);x.fillStyle='#969696';x.fillText(t,X,1258);const w=x.measureText(t).width;x.fillRect(X-2,1258+21,w+4,3);X+=w+22;
      sF(700,38);x.fillStyle=INK;x.fillText('→',X,1254);X+=x.measureText('→').width+18;sF(900,56);x.fillStyle=RED;x.fillText(st.nsale.trim(),X,1236);}
    else if(st.nnote.trim()){sF(500,30);x.fillStyle=RED;x.fillText((st.npm==='orig'&&pr?'｜':'')+st.nnote.trim(),X,1258);}
    const s=Math.min(130/mk.width,110/mk.height),w=mk.width*s,h=mk.height*s;x.drawImage(mk,1080-64-w,1350-60-h,w,h);
  };
  if(f==='price'){
    const ph=nph[0];
    if(!ph)ph0(0,0,1080,1080,'選一張商品照片');
    else if(st.nfit==='cover')cover(ph,0,0,1080,1080,st.npx/100,st.npy/100);
    else{const t=document.createElement('canvas');t.width=t.height=1;const tx=t.getContext('2d');tx.drawImage(ph,0,0,8,8,0,0,1,1);
      let bg='#fff';try{const d=tx.getImageData(0,0,1,1).data;bg=`rgb(${d[0]},${d[1]},${d[2]})`;}catch(e){}
      x.fillStyle=bg;x.fillRect(0,0,1080,1080);const s=Math.min(1040/ph.width,1060/ph.height),dw=ph.width*s,dh=ph.height*s;x.drawImage(ph,(1080-dw)/2,(1080-dh)/2,dw,dh);}
    band();
  }else if(f==='grid'){
    const page=st.gmode==='page', [X,Y,w,h]=page?[0,300,1080,810]:[0,0,1080,1080];
    if(!nph.length)ph0(X,Y,w,h,'選 2～4 張照片');
    else boxes(nph.length,X,Y,w,h).forEach(([bx,by,bw,bh],i)=>{const p=nph[i];cover(p,bx,by,bw,bh,.5,p.height>p.width?.35:.45);});
    if(page){ct(st.gtag.trim(),700,30,RED,140,9.6);ct(st.gtitle.trim(),900,58,INK,205,0);markAt(W/2,1110+(240-80)/2,96,80);}
    else band();
  }else if(f==='thanks'){
    // event-page look: red tag + title on top, photo(s) full width, purchase line + thanks + red mark under it
    const S=st.nsz==='story', g=S?{tag:290,title:345,y:450,h:990}:{tag:110,title:165,y:270,h:780};
    ct(st.ttag.trim(),700,30,RED,g.tag,9.6); ct(st.ttitle.trim(),900,58,INK,g.title,0,W/2,960);
    if(!nph.length)ph0(0,g.y,W,g.h,'選 1～2 張客人照片');
    else if(nph.length===1)cover(nph[0],0,g.y,W,g.h,st.npx/100,st.npy/100);
    else boxes(2,0,g.y,W,g.h).forEach(([bx,by,bw,bh],i)=>cover(nph[i],bx,by,bw,bh,.5,.4));
    await drawStickers(x); if(my!==seq)return;
    let y=g.y+g.h+34; const pr=st.tprod.trim();
    if(pr){ct(pr,700,34,RED,y,1,W/2,960);y+=58;}
    if(st.tmsg.trim()){ct(st.tmsg.trim(),500,34,'#5a5a5a',y,1,W/2,960);y+=60;}
    const end=S?1670:1310; markAt(W/2,y+Math.max(0,(end-y-80)/2),96,80);
  }else if(f==='notice'){
    const y0=st.nsz==='story'?330:110;
    markAt(W/2,y0,150,120);
    ct(st.otag.trim(),700,32,RED,y0+190,8);
    ct(st.ot1.trim(),900,96,INK,y0+280,0,W/2,960); ct(st.ot2.trim(),900,96,RED,y0+404,0,W/2,960);
    let y=y0+564; x.fillStyle=RED;x.beginPath();x.roundRect((W-88)/2,y,88,12,6);x.fill(); y+=70;
    for(const l of st.obody.split('\n').map(s=>s.trim()).slice(0,9)){if(l){ct(l,500,40,'#5a5a5a',y,0,W/2,960);y+=64;}else y+=30;}
    const bt=st.obtn.trim(); if(bt){y+=40;x.fillStyle=RED;x.beginPath();x.roundRect((W-560)/2,y,560,84,42);x.fill();ct(bt,900,40,'#fff',y+18,0,W/2,520);}
    ct(st.ofoot.trim(),700,28,'#969696',H-110,0);
  }else{
    const y0=st.nsz==='story'?300:60;
    markAt(W/2,y0,130,105);
    ct('FOLLOW US',700,32,RED,y0+160,10); ct(st.qt.trim(),900,92,INK,y0+225,0,W/2,960); ct(st.qs.trim(),500,34,GR,y0+350,0);
    const cw=455,gap=50,x0=(W-2*cw-gap)/2,cy=y0+450;
    const qr=(bits,X,Y,size)=>{const n=Math.round(Math.sqrt(bits.length)),s=size/n,fin=(r,c)=>(r<7&&c<7)||(r<7&&c>=n-7)||(r>=n-7&&c<7);
      x.fillStyle=INK;for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(bits[r*n+c]==='1'&&!fin(r,c))x.fillRect(X+c*s,Y+r*s,s+.6,s+.6);
      for(const [fc,fr] of [[0,0],[n-7,0],[0,n-7]]){x.strokeStyle=INK;x.lineWidth=s;x.beginPath();x.roundRect(X+(fc+.5)*s,Y+(fr+.5)*s,6*s,6*s,1.6*s);x.stroke();
        x.fillStyle=RED;x.beginPath();x.roundRect(X+(fc+2)*s,Y+(fr+2)*s,3*s,3*s,.7*s);x.fill();}
      const w=size*.22,p=size*.03;x.fillStyle='#fff';x.beginPath();x.roundRect(X+(size-w)/2-p,Y+(size-w)/2-p,w+2*p,w+2*p,12);x.fill();
      const k=Math.min(w/mk.width,w/mk.height);x.drawImage(mk,X+(size-mk.width*k)/2,Y+(size-mk.height*k)/2,mk.width*k,mk.height*k);};
    [['FACEBOOK',NQR.fb,'臉書粉專',st.qfb],['INSTAGRAM',NQR.ig,'IG 帳號',st.qig]].forEach(([lb,bits,l1,l2],i)=>{
      const X=x0+i*(cw+gap); x.fillStyle='#f6f6f6';x.beginPath();x.roundRect(X,cy,cw,cw+250,36);x.fill();
      ct(lb,900,34,RED,cy+40,6,X+cw/2,cw-40);
      x.fillStyle='#fff';x.beginPath();x.roundRect(X+30,cy+95,cw-60,cw-110,24);x.fill();
      qr(bits,X+60,cy+120,cw-120);
      ct(l1,500,30,GR,cy+cw+40,0,X+cw/2,cw-40); ct(l2.trim(),900,40,INK,cy+cw+96,0,X+cw/2,cw-40);});
    ct('台南新寶島運動廣場　NEW FORMOSA SPORT',700,28,'#969696',H-90,0);
  }
  x.textBaseline='alphabetic';x.letterSpacing='0px';
  if(my!==seq)return;
  try{$('out').src=cv.toDataURL('image/png');}catch(e){$('msg').textContent='無法產生圖片。';}
  $('out').classList.remove('round');
}
// ---- 短影片模板（2026-12-18）：和 Selkirk 介紹影片同一套字卡。字卡、角標是透明 PNG，疊在影片上用；封面是 9:16 Reels 封面 ----
Object.assign(st,{vmode:'cover',vtitle:'萬眾期待 {Selkirk}\n最新款 {BOOMSTIK} 上架',vlabel:'SELKIRK BOOMSTIK ST — 4 COLORS',vy:62,vs:66,vlab:'on'});
HINT.video='字卡：白色斜框字幕，{ } 括起來的字會變紅色，例如「目前有 {4} 個顏色」；每行一張字卡疊在一起。字卡和角標下載的是透明 PNG（預覽的格子＝透明），放進剪映／CapCut 疊在影片上。封面：選一張影片截圖，做成 Reels 封面。';
let vph=null,vphName='';
seg($('vmode'),[['cover','Reels 封面'],['caption','字卡（透明）'],['label','角標（透明）']],'vmode',syncVideo);
seg($('vlab'),[['on','放角標'],['off','不放']],'vlab',syncVideo);
for(const k of ['vy','vs']){$(k).value=st[k];$(k+'v').textContent=st[k];$(k).addEventListener('input',()=>{st[k]=+$(k).value;$(k+'v').textContent=st[k];draw();});}
for(const k of ['vtitle','vlabel']){$(k).value=st[k];$(k).addEventListener('input',()=>{st[k]=$(k).value;draw();});}
$('vfile').addEventListener('change',()=>{
  const f=$('vfile').files[0]; if(!f)return;
  const i=new Image(), u=URL.createObjectURL(f);
  i.onload=()=>{if(vph)URL.revokeObjectURL(vph.src);vph=i;vphName=f.name.replace(/\.[^.]+$/,'');$('msg').textContent='';draw();};
  i.onerror=()=>{URL.revokeObjectURL(u);$('msg').textContent='這個檔案讀不到。iPhone 的 HEIC 請先轉成 JPG 再選。';};
  i.src=u;
});
function syncVideo(){
  const m=st.vmode, on=(id,v)=>$(id).classList.toggle('hide',!v);
  on('vfileW',m==='cover'); on('vtitleW',m!=='label'); on('vyW',m!=='label'); on('vsW',m!=='label'); on('vlabW',m!=='label'); on('vlabelW',m==='label'||st.vlab==='on');
}
const checker='repeating-conic-gradient(#c9c9c9 0 25%,#ececec 0 50%) 0 0/40px 40px';
async function drawVideo(my){
  const txt=st.vtitle+st.vlabel+'選一張影片截圖';
  try{await Promise.all([700,900].map(w=>document.fonts.load(`${w} 40px "Noto Sans TC"`,txt)));}catch(e){}
  const mk=await img('mark_white.png'); if(my!==seq)return;
  const W=1080,H=1920,m=st.vmode; cv.width=W; cv.height=H;
  const x=cv.getContext('2d'); x.clearRect(0,0,W,H); x.textBaseline='alphabetic';
  const sF=(w,s,ls)=>{x.font=`${w} ${s}px "Noto Sans TC"`;x.letterSpacing=(ls||0)+'px';};
  const poly=(pts,c)=>{x.fillStyle=c;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill();};
  // one white slanted plate centred on cy; {} = red words; size from the 字級 slider, shrunk to fit 960px
  const plate=(line,cy,base)=>{
    const runs=line.split(/(\{[^}]*\})/).filter(Boolean).map(p=>p[0]==='{'&&p.endsWith('}')?[p.slice(1,-1),RED]:[p,'#111']);
    const k=base/66, padx=54*k, h=120*k, sk=28*k; let fs=base, tw;
    for(;fs>24;fs-=2){sF(900,fs);tw=runs.reduce((a,[t])=>a+x.measureText(t).width,0);if(tw+2*padx+sk<=960)break;}
    const bw=tw+2*padx+sk, ox=(W-bw)/2, y0=cy-h/2;
    poly([[ox+sk,y0],[ox+bw,y0],[ox+bw-sk,y0+h],[ox,y0+h]],'#fff');
    poly([[ox+sk-22*k,y0],[ox+sk-8*k,y0],[ox-8*k,y0+h],[ox-22*k,y0+h]],RED);
    poly([[ox+bw*.55+10*k,y0+h+10*k],[ox+bw-sk+6*k,y0+h+10*k],[ox+bw-sk+2*k,y0+h+18*k],[ox+bw*.55+6*k,y0+h+18*k]],RED);
    sF(900,fs); const mm=x.measureText('國'), base_y=y0+h/2+(mm.actualBoundingBoxAscent-mm.actualBoundingBoxDescent)/2;
    let X=ox+sk/2+padx; for(const [t,c] of runs){x.fillStyle=c;x.fillText(t,X,base_y);X+=x.measureText(t).width;}
    return h;
  };
  const label=()=>{
    poly([[0,64],[430,64],[420,74],[0,74]],RED); poly([[0,86],[300,86],[295,92],[0,92]],RED);
    const t=st.vlabel.trim(); if(t){sF(700,30);const w=x.measureText(t).width;x.fillStyle='rgba(255,255,255,.92)';x.fillRect(30,104,w+24,46);x.fillStyle='#111';x.fillText(t,42,138);}
    poly([[W-430,H-74],[W,H-74],[W,H-64],[W-440,H-64]],RED); poly([[W-300,H-92],[W,H-92],[W,H-86],[W-305,H-86]],RED);
  };
  if(m==='cover'){
    if(vph){const s=Math.max(W/vph.width,H/vph.height),dw=vph.width*s,dh=vph.height*s;x.drawImage(vph,(W-dw)/2,(H-dh)/2,dw,dh);
      const g=x.createLinearGradient(0,H*.5,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=g;x.fillRect(0,H*.5,W,H*.5);}
    else{x.fillStyle='#2a2a2a';x.fillRect(0,0,W,H);sF(500,44);x.fillStyle='rgba(255,255,255,.75)';const t='選一張影片截圖';x.fillText(t,(W-x.measureText(t).width)/2,H*.4);}
    const s=Math.min(150/mk.width,126/mk.height); x.drawImage(mk,W-80-mk.width*s,250,mk.width*s,mk.height*s);
  }
  if(m!=='label'){
    const L=st.vtitle.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,4), k=st.vs/66, step=(120+44)*k;
    const c0=H*st.vy/100-(L.length-1)*step/2; L.forEach((l,i)=>plate(l,c0+i*step,st.vs));
  }
  if(m==='label'||st.vlab==='on')label();
  x.letterSpacing='0px';
  if(my!==seq)return;
  try{$('out').src=cv.toDataURL('image/png');}catch(e){$('msg').textContent='無法產生圖片。';}
  $('out').classList.remove('round'); $('out').style.background=m==='cover'?'':checker;
}
const videoName=()=>({cover:'Reels封面',caption:'字卡',label:'角標'}[st.vmode])+'_'+((st.vmode==='label'?st.vlabel:st.vtitle.split('\n')[0]).replace(/[{}]/g,'').trim()||vphName||'影片');
// ---- 感謝選購：NF 貼紙，拖到客人臉上遮住（個資）。在預覽圖上按住拖曳；點空白處＝把選取的貼紙移過去 ----
Object.assign(st,{stk:[],stsel:-1,stst:'red'});
HINT.thanks+=' 要遮臉：按「＋ 加一張貼紙」，再到右邊預覽圖上按住貼紙拖到臉上，用「貼紙大小」調大小；可以加好幾張。';
seg($('stst'),[['red','紅底白標'],['white','白底紅標']],'stst');
const syncStk=()=>{const s=st.stk[st.stsel];$('stSzW').classList.toggle('hide',!s);$('stDel').disabled=!s;
  if(s){$('stsz').value=s.r;$('stszv').textContent=s.r;}$('stN').textContent=st.stk.length?`共 ${st.stk.length} 張，目前選第 ${st.stsel+1} 張`:'';};
$('stAdd').addEventListener('click',()=>{if(st.stk.length>=8)return;st.stk.push({x:540,y:(st.nsz==='story'?945:660)+st.stk.length*40,r:110});st.stsel=st.stk.length-1;syncStk();draw();});
$('stDel').addEventListener('click',()=>{if(st.stsel<0)return;st.stk.splice(st.stsel,1);st.stsel=st.stk.length-1;syncStk();draw();});
$('stsz').addEventListener('input',()=>{const s=st.stk[st.stsel];if(!s)return;s.r=+$('stsz').value;$('stszv').textContent=s.r;draw();});
{
  const out=$('out'); let drag=-1, dx=0, dy=0, raf=0;
  const pt=e=>{const b=out.getBoundingClientRect();return [(e.clientX-b.left)*cv.width/b.width,(e.clientY-b.top)*cv.height/b.height];};
  const redraw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw();});};
  out.addEventListener('pointerdown',e=>{
    if(st.fmt!=='thanks'||!st.stk.length)return;
    const [px,py]=pt(e); let hit=-1;
    st.stk.forEach((s,i)=>{if(Math.hypot(px-s.x,py-s.y)<=s.r*1.1)hit=i;});
    if(hit<0){hit=st.stsel<0?st.stk.length-1:st.stsel;const s=st.stk[hit];s.x=px;s.y=py;}
    st.stsel=hit; drag=hit; dx=st.stk[hit].x-px; dy=st.stk[hit].y-py;
    out.setPointerCapture(e.pointerId); e.preventDefault(); syncStk(); redraw();
  });
  out.addEventListener('pointermove',e=>{if(drag<0)return;const [px,py]=pt(e),s=st.stk[drag];
    s.x=Math.max(0,Math.min(cv.width,px+dx));s.y=Math.max(0,Math.min(cv.height,py+dy));redraw();});
  const up=()=>{drag=-1;}; out.addEventListener('pointerup',up); out.addEventListener('pointercancel',up);
  out.addEventListener('dragstart',e=>e.preventDefault());
}
// draws every sticker: a disc with the NF mark, thin ring in the other colour
async function drawStickers(x){
  if(!st.stk.length)return;
  const red=st.stst==='red', m=await img(red?'mark_white.png':'mark_red.png');
  for(const s of st.stk){
    x.save();x.shadowColor='rgba(0,0,0,.25)';x.shadowBlur=s.r*.12;x.shadowOffsetY=s.r*.04;
    x.fillStyle=red?RED:'#fff';x.beginPath();x.arc(s.x,s.y,s.r,0,Math.PI*2);x.fill();x.restore();
    x.strokeStyle=red?'#fff':RED;x.lineWidth=Math.max(4,s.r*.06);x.beginPath();x.arc(s.x,s.y,s.r-x.lineWidth/2,0,Math.PI*2);x.stroke();
    const k=Math.min(s.r*1.05/m.width,s.r*.9/m.height),w=m.width*k,h=m.height*k;x.drawImage(m,s.x-w/2,s.y-h/2+s.r*.02,w,h);
  }
}
let seq=0;
async function draw(){
  const my=++seq;
  if(NEWF.has(st.fmt)){
    if(st.fmt!=='prod')return drawNew(my);
    const P=PAL[st.theme];
    const o=prodOpts(), dk=o.fit==='full'||P.dark;
    try{await Promise.all([500,700,900].map(w=>document.fonts.load(`${w} 40px "Noto Sans TC"`,st.rtitle+st.rsub+st.rb1+st.rb2+'NEW FORMOSA SPORT選一張照片')));}catch(e){}
    const [lg,mk]=await Promise.all([img(logoSrc('stack',dk)),img('mark_red.png')]);
    if(my!==seq)return;
    const [W,H]=PRS[st.prsize].wh; cv.width=W; cv.height=H;
    const x=cv.getContext('2d'); x.fillStyle=P.bg; x.fillRect(0,0,W,H);
    drawProd(x,W,H,P,o,{photo:rphoto,logo:lg,mark:mk});
    if(my!==seq)return;
    try{$('out').src=cv.toDataURL('image/png');}catch(e){$('msg').textContent='無法產生圖片。';}
    $('out').classList.remove('round');
    return;
  }
  const text=[st.tag,st.title,st.sub,st.iaddr,st.ihours,st.iphone,st.ptag,st.plabel,st.stitle,st.ftitle,st.mtitle,st.big,st.msub,st.specs,st.pros,st.pill,st.feats,'選一張照片在左側輸入內容0123456789・'].join('');
  try{await Promise.all([500,700,900].map(w=>document.fonts.load(`${w} 40px "Noto Sans TC"`,text)));}catch(e){}
  const P=PAL[st.theme], red=P.dark, inkC=P.icon, hl=st.fmt==='hl', isPhoto=st.fmt==='photo', full=isPhoto&&st.pmode==='full', isPage=st.fmt in HK;
  // 門市資訊 lines go on every layout but the highlight cover
  const info=st.info==='on'&&!hl?INFO.map(([k,,ic])=>[ic,st[k].trim()]).filter(([,s])=>s):[];
  const infoH=fs=>info.length?(info.length-1)*fs*1.75+fs:0;
  // side margin of the page layouts: 1:1 keeps them inside the middle 810px that IG's 3:4 profile grid shows
  const ph=photo, size=sizeOf(), story=size==='story', p11=size==='p11', pz=PSIZE[size], pfs=story?32:28, mx=isPage?(story?st.mx:p11?135:80):80;
  // load every image before touching the shared canvas, so a slower older draw can't paint over a newer one
  const [mark,logo,icon]=await Promise.all([
    img(logoSrc('mark',red)),
    !hl&&!full&&st.logo!=='none'?img(logoSrc(st.logo,red)):null,
    hl&&st.icon!=='nf'?svgImg(st.icon,inkC):null]);
  if(my!==seq)return;
  const [W,H]=pz.wh; cv.width=W; cv.height=H;
  const x=cv.getContext('2d');
  x.fillStyle=P.bg; x.fillRect(0,0,W,H);
  // page layouts: where the tag, title, content box (y,h), 門市資訊 and logo go
  const g=(()=>{
    if(!isPage)return null;
    const tag=st.ptag.trim(), lb=st[HK[st.fmt]].trim(), iH=infoH(pfs);
    const lsz=(base,max)=>{if(!logo)return null;let w=Math.min(base*logoF(logo)*st.ls/100,W-2*mx-40), h=w*logo.height/logo.width;
      if(h>max){h=max;w=h*logo.width/logo.height;}return {w,h,x:(W-w)/2};};
    if(p11){
      // 1:1: the 4:5 rows pressed into 1080px: box 248–880, logo centred in the 200px band under it
      const h=632-(iH?iH+40:0), l=lsz(88,160); if(l)l.y=880+(200-l.h)/2;
      return {tagS:28,T:st.hs,tagY:128,labelY:204+(st.hs-58)*.6,y:248,h,infoTop:288+h,logo:l};
    }
    if(!story){
      // 4:5: fixed rows; logo centred in the 240px band under the box; 門市資訊 takes its height (plus a 40px gap) from the box
      const h=810-(iH?iH+40:0), l=lsz(96,200); if(l)l.y=1110+(240-l.h)/2;
      return {tagS:30,T:st.hs,tagY:170,labelY:252+(st.hs-58)*.6,y:300,h,infoTop:340+h,logo:l};
    }
    const tagS=36, T=st.hs*pz.zoom, l=lsz(120,190), r={tagS,T,logo:l};
    let y=H-st.mb;
    if(l){l.y=y-l.h;y=l.y-56;}
    if(iH){r.infoTop=y-iH;y=r.infoTop-48;}
    if(isPhoto&&!full){
      // photo first: it bleeds off the top edge and the words stack upward from the logo
      if(lb){r.labelY=y-.2*T;y=r.labelY-.88*T-22;}
      if(tag){r.tagY=y-.12*tagS;y=r.tagY-.88*tagS;}
      r.y=0;r.h=y-64;return r;
    }
    // spec and feature pages: words from the top of the safe band, content box takes everything down to 門市資訊 / logo
    const bottom=y; y=st.mt;
    if(tag){r.tagY=y+.88*tagS;y=r.tagY+.12*tagS+22;}
    if(lb){r.labelY=y+.88*T;y=r.labelY+.2*T;}
    r.y=y+(tag||lb?56:0);r.h=bottom-r.y;return r;
  })();
  const setF=(w,s,ls)=>{x.font=`${w} ${s}px "Noto Sans TC"`;x.letterSpacing=ls+'px';};
  const center=(t,w,s,ls,c,baseline,cx=W/2)=>{setF(w,s,ls);const m=x.measureText(t);x.fillStyle=c;x.fillText(t,cx-(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2+m.actualBoundingBoxLeft,baseline);};
  const left=(t,w,s,ls,c,px,baseline)=>{setF(w,s,ls);x.fillStyle=c;x.fillText(t,px,baseline);};
  // largest size from s down to min (step 2) at which t fits maxW
  const fit=(t,w,s,ls,maxW,min)=>{let f=s;for(;f>min;f-=2){setF(w,f,ls);if(x.measureText(t).width<=maxW)break;}return f;};
  // break one line of text to fit maxW: between words (the browser's Chinese word segmenter; one character at a time
  // without it), never before closing punctuation or after opening punctuation / $ / #.
  // Lines come out balanced: the narrowest limit that still needs the same number of lines
  const wrap=(t,w,s,ls,maxW)=>{
    if(!t)return [];
    setF(w,s,ls); const wd=u=>x.measureText(u).width;
    if(wd(t)<=maxW)return [t];
    const U=[];
    let words=window.Intl&&Intl.Segmenter?[...new Intl.Segmenter('zh-Hant',{granularity:'word'}).segment(t)].map(g=>g.segment)
      :t.match(/[\p{Script=Latin}\d$%&@#+.'’\/-]+|\s+|[^]/gu);
    // the store's own words the segmenter splits into single characters stay in one piece
    {const out=[];for(let i=0,p=0;i<words.length;){const K=KEEP_WORDS.find(k=>t.startsWith(k,p));let j=i+1,q=p+words[i].length;
      if(K)while(j<words.length&&q<p+K.length){q+=words[j].length;j++;}out.push(words.slice(i,j).join(''));p=q;i=j;}words=out;}
    for(const u of words){
      const p=U[U.length-1];
      if(p&&!/^\s+$/.test(p)&&/^[，。、！？：；）」』》〉】,.!?:;)\]…～~%％]+$/.test(u))U[U.length-1]+=u;
      else if(p&&/[（「『《〈【(\[$＄#＃@]$/.test(p)&&!/^\s+$/.test(u))U[U.length-1]+=u;
      else U.push(u);
    }
    const V=U.flatMap(u=>wd(u)>maxW?[...u]:[u]);   // a single word wider than the line breaks by letter
    const fill=lim=>{const out=[];let cur='';
      for(const u of V){if(cur.trim()&&wd((cur+u).trimEnd())>lim){out.push(cur.trim());cur=u.trimStart();}else cur+=u;}
      if(cur.trim())out.push(cur.trim());return out;};
    const n=fill(maxW).length;let lo=0,hi=maxW;
    for(let i=0;i<14;i++){const m=(lo+hi)/2;if(fill(m).length<=n)hi=m;else lo=m;}
    return fill(hi);
  };
  const rr=(X,Y,w,h,r,c)=>{x.fillStyle=c;x.beginPath();x.roundRect(X,Y,w,h,r);x.fill();};
  const ro=(X,Y,w,h,r,c,lw)=>{x.strokeStyle=c;x.lineWidth=lw;x.beginPath();x.roundRect(X+lw/2,Y+lw/2,w-lw,h-lw,Math.max(0,r-lw/2));x.stroke();};
  // a card or chip, solid or outlined per the 方框樣式 setting
  const boxF=(X,Y,w,h,r,c)=>st.box==='line'?ro(X,Y,w,h,r,P.line,3):rr(X,Y,w,h,r,c);
  // one of the proPath icons in a ring of radius r; filled = solid accent disc
  const ring=(k,cx,cy,r,c,filled)=>{x.save();x.translate(cx,cy);x.scale(r/48,r/48);x.lineWidth=4*Math.max(1,40/r);x.lineJoin='round';x.lineCap='round';
    x.beginPath();x.arc(0,0,48,0,Math.PI*2);
    if(filled){x.fillStyle=c;x.fill();x.strokeStyle=P.accentTxt;}else{x.strokeStyle=c;x.stroke();}
    proPath(x,k,0,0);x.restore();};
  // 門市資訊: centred lines, icon then text; top = top of the first line
  const drawInfo=(top,fs,ic,tc,maxW)=>info.forEach(([k,s],i)=>{
    const cy=top+fs/2+i*fs*1.75, is=fs*1.05, gap=fs*.45, f=fit(s,500,fs,1,maxW-is-gap,16);
    setF(500,f,1); const tw=x.measureText(s).width, x0=(W-(is+gap+tw))/2;
    x.save();x.strokeStyle=ic;x.lineWidth=fs*.1;x.lineCap='round';x.lineJoin='round';infoPath(x,k,x0+is/2,cy,is);x.restore();
    left(s,500,f,1,tc,x0+is+gap,cy+f*.36);});
  // shared by photo (frame), spec, feature and promo pages: tag, title, 門市資訊 and logo where g put them.
  // Returns how far down the painted tag / title reaches (null when there is neither); the promo page spaces from it
  const pageHead=lb=>{
    let bottom=null; const tg=st.ptag.trim();
    if(tg){center(tg,700,g.tagS,g.tagS*.32,P.tag,g.tagY);bottom=g.tagY+x.measureText(tg).actualBoundingBoxDescent;}
    lb=lb.trim(); if(lb){center(lb,900,fit(lb,900,g.T,1,W-2*mx+20,30),1,P.title,g.labelY);bottom=g.labelY+x.measureText(lb).actualBoundingBoxDescent;}
    drawInfo(g.infoTop,pfs,P.tag,P.sub,W-2*mx-40);
    if(g.logo)x.drawImage(logo,g.logo.x,g.logo.y,g.logo.w,g.logo.h);
    return bottom;
  };
  const empty=()=>center('在左側輸入內容',500,40,2,P.sub,g.y+g.h/2+14);
  if(isPhoto){
    const bx=0, by=full?0:g.y, bw=W, bh=full?H:g.h;
    if(ph){
      // cover-fit into the box; the crop slider slides along whichever axis overflows
      const s=Math.max(bw/ph.width,bh/ph.height), dw=ph.width*s, dh=ph.height*s, f=st.pf/100;
      x.save();x.beginPath();x.rect(bx,by,bw,bh);x.clip();
      x.drawImage(ph,bx-(dw-bw)*f,by-(dh-bh)*f,dw,dh);x.restore();
    }else{
      x.fillStyle=red?'rgba(255,255,255,.14)':'#ecebe8';x.fillRect(bx,by,bw,bh);
      center('選一張照片',500,44,2,red?'rgba(255,255,255,.8)':'#8a8885',by+bh/2+16);
    }
    if(!full)pageHead(st.plabel);
    else if(info.length){
      // full-bleed photo: white lines over a soft dark fade at the bottom (story keeps them above IG's reply bar)
      const top=(story?H-st.mb:H-96)-infoH(pfs), y0=top-160, fade=x.createLinearGradient(0,y0,0,H);
      fade.addColorStop(0,'rgba(0,0,0,0)');fade.addColorStop(160/(H-y0),'rgba(0,0,0,.5)');fade.addColorStop(1,'rgba(0,0,0,.65)');
      x.fillStyle=fade;x.fillRect(0,y0,W,H-y0);
      drawInfo(top,pfs,'#fff','#fff',W-2*mx);
    }
  }else if(st.fmt==='spec'){
    pageHead(st.stitle);
    const rows=parseSpecs(), pros=parsePros(), pill=st.pill.trim(), n=rows.length, k=st.cs/100, nr=Math.ceil(n/2), hasK=rows.some(([t])=>t);
    // stack: spec rows, then the 優點 row, then the highlight pill, centred between the title and the logo band
    // heights at scale 1; everything scales together (字級), and shrinks together when it doesn't fit the box between title and logo (less 30px)
    const B1=!n?0:st.sstyle==='grid'?nr*128+(nr-1)*20:st.sstyle==='table'?n*84:(n-1)*84+60;
    const O1=(pros.length?(st.pist==='none'?44:148)+(n?44:0):0)+(pill?64+(n||pros.length?40:0):0);
    const u=Math.min(k*pz.zoom,(g.h-30)/(B1+O1||1)), rs=u, rowsH=B1*u, others=O1*u;
    const proH=pros.length?(st.pist==='none'?44:148)*u:0, proG=pros.length&&n?44*u:0, pillG=pill&&(n||pros.length)?40*u:0;
    let y=g.y+(g.h-rowsH-others)/2;
    if(n&&st.sstyle==='grid'){
      const gap=24, cw=(W-2*mx-gap)/2, ch=128*rs, pad=28*Math.min(1,rs);
      rows.forEach(([t,v],i)=>{
        const r=Math.floor(i/2), inRow=Math.min(2,n-r*2), X=(W-(inRow*cw+(inRow-1)*gap))/2+(i%2)*(cw+gap), Y=y+r*(ch+20*rs);
        boxF(X,Y,cw,ch,18,P.card);
        const vs=fit(v,700,40*rs,1,cw-2*pad,18);
        if(t){left(t,700,fit(t,700,26*rs,3,cw-2*pad,16),3,P.tag,X+pad,Y+48*rs);left(v,700,vs,1,P.title,X+pad,Y+102*rs);}
        else left(v,700,vs,1,P.title,X+pad,Y+ch/2+vs*.35);
      });
    }else if(n&&st.sstyle==='table'){
      const ks=30*rs, pitch=84*rs, pad=16*rs;
      setF(700,ks,3*rs); const kw=hasK?Math.max(...rows.map(([t])=>t?x.measureText(t).width:0)):0, gap=hasK?48*rs:0;
      let vs=40*rs; setF(500,vs,rs); let vw=Math.max(...rows.map(([,v])=>x.measureText(v).width));
      const room=W-2*mx-kw-gap-2*pad; if(vw>room){vs*=room/vw;vw=room;}
      const tw=Math.max(600*Math.min(1,rs),kw+gap+vw+2*pad), X0=(W-tw)/2;
      x.fillStyle=P.line; x.fillRect(X0,y,tw,2);
      rows.forEach(([t,v],i)=>{const cy=y+i*pitch+pitch/2;
        if(t)left(t,700,ks,3*rs,P.tag,X0+pad,cy+ks*.36);
        left(v,500,vs,rs,P.title,X0+pad+kw+gap,cy+vs*.35);
        x.fillStyle=P.line; x.fillRect(X0,y+(i+1)*pitch-2,tw,2);});
    }else if(n){
      const pitch=84*rs, rh=60*rs, ks=30*rs;
      setF(700,ks,4*rs); const kw=hasK?Math.max(132*rs,...rows.map(([t])=>t?x.measureText(t).width+56*rs:0)):0, gap=hasK?36*rs:0;
      let vs=40*rs; setF(500,vs,rs); let vw=Math.max(...rows.map(([,v])=>x.measureText(v).width));
      const room=W-2*mx-kw-gap; if(vw>room){vs*=room/vw;vw=room;}
      const X0=(W-(kw+gap+vw))/2;
      rows.forEach(([t,v],i)=>{const cy=y+i*pitch+rh/2;
        if(t){boxF(X0,cy-rh/2,kw,rh,rh/2,P.chip);center(t,700,ks,4*rs,P.chipTxt,cy+ks*.37,X0+kw/2);}
        left(v,500,vs,rs,P.title,X0+kw+gap,cy+vs*.35);});
    }
    y+=rowsH;
    if(pros.length){
      y+=proG;
      if(st.pist==='none'){const t=pros.join('　・　');center(t,700,fit(t,700,36*u,2,W-2*mx,20),2,P.title,y+34*u);}
      else{
        const cy=y+48*u, sp=Math.min((pros.length===4?220:230)*u,(W-2*mx-96*u)/Math.max(1,pros.length-1));
        pros.forEach((t,i)=>{const cx=W/2+(i-(pros.length-1)/2)*sp;
          ring(proIcAt(i,t),cx,cy,48*u,st.pist==='fill'?P.accent:P.icon,st.pist==='fill');
          center(t,700,fit(t,700,32*u,2,sp-24,20),2,P.title,cy+100*u,cx);});
      }
      y+=proH;
    }
    if(pill){
      y+=pillG; const hh=64*u, fs=fit(pill,700,32*u,2,W-2*mx-80,20); setF(700,fs,2);
      const pw=Math.min(W-2*mx,Math.max(400*u,x.measureText(pill).width+144*u)), px=(W-pw)/2;
      if(st.pst==='line'){ro(px,y,pw,hh,hh/2,P.accent,3);center(pill,700,fs,2,P.accent,y+hh/2+fs*.37);}
      else{rr(px,y,pw,hh,hh/2,P.accent);center(pill,700,fs,2,P.accentTxt,y+hh/2+fs*.37);}
    }
    if(!n&&!pros.length&&!pill)empty();
  }else if(st.fmt==='feat'){
    pageHead(st.ftitle);
    const F=parseFeats(), n=F.length, k=st.cs/100, head=st.fnum, no=i=>String(i+1).padStart(2,'0');
    if(st.fstyle==='list'){
      // one full-width row per point: number or icon on the left, name over a one-line description
      const gap=20, rh=Math.min(160*pz.zoom,(g.h-20-(n-1)*gap)/n), fc=Math.max(.8,rh/160)*k, X=mx, w=W-2*mx, nf=40*fc, df=30*fc;
      const top=g.y+(g.h-(n*rh+(n-1)*gap))/2;
      F.forEach((f,i)=>{const [name,...desc]=f, Y=top+i*(rh+gap), cy=Y+rh/2;
        boxF(X,Y,w,rh,22,P.card);
        let tx=X+44;
        if(head==='num'){const hf=48*fc;left(no(i),900,hf,2,P.accent,X+44,cy+hf*.36);tx=X+44+hf*1.35+28;}
        else if(head==='icon'){const r=36*fc;ring(featIcAt(i,f),X+44+r,cy,r,P.accent,false);tx=X+44+2*r+32;}
        const room=X+w-40-tx, d=desc.join('・');
        if(d){left(name,900,fit(name,900,nf,1,room,22),1,P.title,tx,cy-6*fc);left(d,500,fit(d,500,df,2,room,18),2,P.sub,tx,cy+8*fc+.86*df);}
        else left(name,900,fit(name,900,nf,1,room,22),1,P.title,tx,cy+nf*.36);
      });
    }else{
      // cards, two per row (one wide card when there is only one); 5–6 points make three shorter rows
      const cols=n<2?1:2, nr=Math.ceil(n/cols), gap=32, ch=Math.min(360*pz.zoom,(g.h-20-(nr-1)*gap)/nr), c=ch/360, fc=Math.max(.75,c)*k;
      const cw=cols===1?W-2*mx:(W-2*mx-gap)/2, nf=40*fc, df=32*fc, top=g.y+(g.h-(nr*ch+(nr-1)*gap))/2;
      F.forEach((f,i)=>{const [name,...desc]=f;
        const r=Math.floor(i/cols), inRow=Math.min(cols,n-r*cols), X=(W-(inRow*cw+(inRow-1)*gap))/2+(i%cols)*(cw+gap), Y=top+r*(ch+gap);
        boxF(X,Y,cw,ch,22,P.card);
        let dy=0;
        if(head==='num')left(no(i),900,nf,2,P.accent,X+40,Y+84*c);
        else if(head==='icon')ring(featIcAt(i,f),X+40+30*fc,Y+68*c,30*fc,P.accent,false);
        else{const t=170*c-.86*nf, b=desc.length?(240+50*(desc.length-1))*c+.12*df:170*c+.12*nf; dy=(ch-(b-t))/2-t;}
        left(name,900,fit(name,900,nf,1,cw-80,22),1,P.title,X+40,Y+170*c+dy);
        desc.forEach((d,j)=>left(d,500,fit(d,500,df,2,cw-80,18),2,P.sub,X+40,Y+(240+50*j)*c+dy));
      });
    }
    if(!n)empty();
  }else if(st.fmt==='promo'){
    const head=pageHead(st.mtitle);
    // the number in 折數 is drawn huge; words before / after it (折, 折起, % OFF, $) at a third of that size on the same baseline
    const big=st.big.trim(), subs=st.msub.split('\n').map(t=>t.trim()).filter(Boolean), m=big.match(/^(\D*?)\s*(\d+(?:\.\d+)?)\s*(.*)$/), room=W-2*mx;
    const parts=m?[[m[1],.34],[m[2],1],[m[3],.34]].filter(([t])=>t):big?[[big,1]]:[];
    const sp=s=>s*.04, widthAt=s=>parts.reduce((a,[t,f])=>{setF(900,s*f,0);return a+x.measureText(t).width;},0)+sp(s)*(parts.length-1);
    let s=(story?600:p11?460:520)*st.bs/100; if(parts.length){const w0=widthAt(s); if(w0>room)s*=room/w0;}
    // ink box of the whole 折數 line, not just the digits: 折 and the tail of a $ reach below them
    const vm=s=>parts.reduce(([a,d],[t,f])=>{setF(900,s*f,0);const mm=x.measureText(t);return [Math.max(a,mm.actualBoundingBoxAscent),Math.max(d,mm.actualBoundingBoxDescent)];},[0,0]);
    let [asc,desc]=vm(s);
    // 說明: one line per row (a pill each, or plain text), all at one size that lets the longest fit
    const pill=st.pmst==='pill', sf=story?44:40;
    let sfz=subs.length?Math.min(...subs.map(t=>fit(t,700,sf,2,room-(pill?sf*2.4:0),20))):sf;
    const shAt=z=>subs.length?subs.length*(pill?z*1.9:z*1.3)+(subs.length-1)*(pill?z*.5:z*.35):0;
    // too many lines for the content box: the number gives up at most 40% of its size, then the lines get smaller
    if(parts.length&&subs.length){const fitH=g.h-Math.max(36,s*.1);
      if(asc+desc+shAt(sfz)>fitH){s*=Math.max(.6,(fitH-shAt(sfz))/(asc+desc));[asc,desc]=vm(s);
        if(asc+desc+shAt(sfz)>fitH)sfz=Math.max(16,sfz*(fitH-asc-desc)/shAt(sfz));}}
    else if(subs.length&&shAt(sfz)>g.h)sfz*=g.h/shAt(sfz);
    const lh=pill?sfz*1.9:sfz*1.3, lg=pill?sfz*.5:sfz*.35, sh=shAt(sfz);
    // plain-text 說明 is painted inside its line boxes: from the first line's ink top to the last line's ink bottom
    const ink=t=>{setF(700,sfz,2);const mm=x.measureText(t);return [mm.actualBoundingBoxAscent,mm.actualBoundingBoxDescent];};
    const sTop=subs.length&&!pill?sfz*.95-ink(subs[0])[0]:0, sBot=subs.length&&!pill?lh-sfz*.95-ink(subs[subs.length-1])[1]:0;
    // equal gaps from the title down to the logo (or 門市資訊): title, gap, 折數, gap, 說明, gap, logo,
    // so 折數 sits halfway between the title and 說明. With no tag or title the gaps start at the top of the safe area
    const above=head??(story?st.mt:0), below=info.length?g.infoTop:g.logo?g.logo.y:g.y+g.h;
    const blocks=[parts.length?asc+desc:0,subs.length?sh-sTop-sBot:0].filter(h=>h>0);
    const gp=(below-above-blocks.reduce((a,h)=>a+h,0))/(blocks.length+1);
    let y=above+gp;
    if(parts.length){const base=y+asc;let X=(W-widthAt(s))/2;
      parts.forEach(([t,f])=>{setF(900,s*f,0);x.fillStyle=P.title;x.fillText(t,X,base);X+=x.measureText(t).width+sp(s);});
      y=base+desc+gp;}
    y-=sTop;
    for(const t of subs){
      if(pill){setF(700,sfz,2);const pw=Math.min(room,x.measureText(t).width+sfz*2.4);rr((W-pw)/2,y,pw,lh,lh/2,P.accent);center(t,700,sfz,2,P.accentTxt,y+lh/2+sfz*.37);}
      else center(t,700,sfz,2,P.sub,y+sfz*.95);
      y+=lh+lg;
    }
    if(!parts.length&&!subs.length)empty();
  }else if(hl){
    if(st.icon==='nf'){const s=400,h=s*mark.height/mark.width;x.drawImage(mark,(W-s)/2,(H-h)/2,s,h);}
    else{const s=500;x.drawImage(icon,(W-s)/2,(H-s)/2,s,s);}
  }else{
    const sz=size, sc={p45:1,p11:.9,story:1.15}[sz];
    const G=56*sc,bw=88*sc,bh=10*sc;
    // text width: IG's profile grid shows every post as 3:4, which cuts about 135px off each side of a 1:1 post
    const tw=TXT_W[sz];
    const font=(w,s,ls)=>{x.font=`${w} ${s}px "Noto Sans TC"`;x.letterSpacing=ls+'px';};
    const [mw,vm,hm]=LBOX[sz], [v,hz]=st.lpos;
    let L=null;
    if(logo){const lw=Math.min(mw*logoF(logo)*st.ls/100,W-2*hm), lh=lw*logo.height/logo.width;
      L={w:lw,h:lh,x:hz==='l'?hm:hz==='r'?W-hm-lw:(W-lw)/2,y:v==='t'?vm:H-vm-lh};}
    // 門市資訊: centred lines just above a bottom logo, or at the bottom margin when the logo is on top or off
    const fs=30*sc, infoTop=(L&&v==='b'?L.y-44*sc:H-vm)-infoH(fs);
    // room for the text: below a top logo (or the margin), above 門市資訊 or a bottom logo (or the margin)
    const top0=L&&v==='t'?L.y+L.h+G:vm, bot0=info.length?infoTop-G:L&&v==='b'?L.y-G:H-vm;
    // long lines wrap to tw; if the wrapped block is too tall for that room, the title gets smaller (down to 40%)
    let items,tot;
    for(let z=1;;z-=.05){
      const T=st.ts*sc*z, LG=.22*T; items=[]; let first=true;
      const add=(t,w,s,ls,c,g)=>{font(w,s,ls);const m=x.measureText(t);const k={l:-m.actualBoundingBoxLeft,r:m.actualBoundingBoxRight,a:m.actualBoundingBoxAscent,d:m.actualBoundingBoxDescent};items.push({t,w,s,ls,c,k,h:k.a+k.d,g});};
      const tag=st.tag.trim();
      if(tag){let f=30*sc;for(;f>18*sc;f--){font(700,f,f*.32);if(x.measureText(tag).width<=tw)break;}add(tag,700,f,f*.32,P.tag,0);first=false;}
      st.title.split('\n').map(l=>l.trim()).filter(Boolean).flatMap(l=>wrap(l,900,T,T*.02,tw)).forEach((l,i)=>{add(l,900,T,T*.02,P.title,first?0:(i===0?G:LG));first=false;});
      items.push({bar:1,h:bh,g:first?0:G});
      wrap(st.sub.trim(),500,40*sc,40*sc*.08,tw).forEach((l,i)=>add(l,500,40*sc,40*sc*.08,P.sub,i?18*sc:G));
      tot=items.reduce((a,i)=>a+i.g+i.h,0);
      if(tot<=bot0-top0||z<.45)break;
    }
    let y={p45:H*.44,p11:H*.43,story:H*.46}[sz]-tot/2;
    y=Math.max(Math.min(y,bot0-tot),top0);
    for(const i of items){y+=i.g;
      if(i.bar){x.fillStyle=P.bar;x.beginPath();x.roundRect((W-bw)/2,y,bw,bh,bh/2);x.fill();}
      else{font(i.w,i.s,i.ls);x.fillStyle=i.c;x.fillText(i.t,W/2-(i.k.l+i.k.r)/2,y+i.k.a);}
      y+=i.h;}
    drawInfo(infoTop,fs,P.tag,P.sub,Math.min(W-2*hm,tw));
    if(L)x.drawImage(logo,L.x,L.y,L.w,L.h);
  }
  if(my!==seq)return;
  try{$('out').src=cv.toDataURL('image/png');}
  catch(e){$('msg').textContent='直接打開檔案無法產生圖片，請用網址開啟：https://hr1007.github.io/NF_insmaker/';return;}
  $('out').classList.toggle('round',st.fmt==='hl'&&size==='p11');
}

let dl=null;
$('save').addEventListener('click',async()=>{
  if(st.fmt==='photo'&&!photo){$('msg').textContent='先選一張照片。';return;}
  if(st.fmt==='prod'&&!rphoto){$('msg').textContent='先選一張商品照片。';return;}
  if(['price','grid','thanks'].includes(st.fmt)&&!nph.length){$('msg').textContent='先選照片。';return;}
  // NF_版面_尺寸_內容.png
  const sz='_'+PSIZE[sizeOf()].f;
  const name=(st.fmt==='prod'?`NF_商品圖_${PRS[st.prsize].n.replace(':','x')}_${st.rsub.trim()||rphotoName||'商品'}`
    :NEWF.has(st.fmt)?`NF_${FMT[st.fmt].n.replace(/[ :+＋]/g,'')}_${newName()}`
    :st.fmt==='hl'?`NF_分類封面${sz}_${ICON_N[st.icon]}_${PAL[st.theme].n}`
    :st.fmt==='photo'?`NF_照片內頁${sz}_${(st.pmode==='full'?'':st.plabel.trim())||photoName||'照片'}`
    :st.fmt==='promo'?`NF_優惠頁${sz}_${[st.mtitle.trim(),st.big.trim()].filter(Boolean).join('_')||'優惠'}`
    :st.fmt==='spec'||st.fmt==='feat'?`NF_${FMT[st.fmt].n}${sz}_${[st.ptag.trim(),st[HK[st.fmt]].trim()].filter(Boolean).join('_')||FMT[st.fmt].n}`
    :`NF_封面${sz}_${(st.title.split('\n')[0]||'封面').trim()}`).replace(/[\\/:*?"<>|]/g,'')+'.png';
  // inside Claude the page is sandboxed and saves through the downloads capability; on an ordinary web host a plain link download works
  if(!dl&&window.claude){$('msg').textContent='這個檢視無法直接下載：請在預覽圖上按右鍵（手機長按）另存圖片。';return;}
  try{
    const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
    if(dl)await dl.save({filename:name,data:blob});
    else{const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);}
    $('msg').textContent='已下載：'+name;
  }catch(e){
    $('msg').textContent=e&&e.code==='declined'?'已取消下載。':'下載失敗，可在預覽圖上按右鍵（手機長按）另存圖片。';
  }
});
draw();
let tries=0;(function hook(){if(window.claude&&window.claude.use){window.claude.use('downloads').then(d=>{dl=d;}).catch(()=>{});}else if(++tries<40)setTimeout(hook,250);})();
}
