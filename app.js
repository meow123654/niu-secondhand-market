const CATEGORIES=['全部','教科書','電子產品','宿舍生活','生活用品','其他'];
const DEPARTMENTS=[
 ['150012','外國語文學系'],['150022','應用經濟與管理學系'],['150032','休閒產業與健康促進學系'],['150042','土木工程學系'],['150052','機械與機電工程學系'],['150062','化學工程與材料工程學系'],['150072','環境工程學系'],['150082','生物機電工程學系'],['150092','食品科學系'],['150102','生物技術與動物科學系'],['150112','森林暨自然資源學系'],['150122','園藝學系'],['150132','電機工程學系'],['150142','電子工程學系'],['150162','資訊工程學系']
];
const SEED=[
 {id:'p1',title:'普通物理學（上）第 12 版',price:320,category:'教科書',condition:'保存良好',seller:'林同學',contact:'lin.student@niu.edu.tw',location:'圖書館一樓',description:'課堂使用一學期，內頁乾淨，少量重點筆記已用鉛筆標註。適合普通物理課程。',image:'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=750&q=82',emoji:'📚',status:'available',createdAt:Date.now()-1000*60*26,department:'150162',ownerId:'seller-p1'},
 {id:'p2',title:'復古桌上檯燈・暖光款',price:450,category:'宿舍生活',condition:'功能正常',seller:'陳同學',contact:'chen.student@niu.edu.tw',location:'學生活動中心',description:'搬宿舍出清，暖光很適合晚上讀書，燈泡一起附上。外觀有正常使用痕跡。',image:'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=750&q=82',emoji:'💡',status:'available',createdAt:Date.now()-1000*60*60*2,department:'150022',ownerId:'seller-p2'},
 {id:'p3',title:'Logitech 無線滑鼠 M650',price:680,category:'電子產品',condition:'近全新',seller:'許同學',contact:'hsu.student@niu.edu.tw',location:'綜合教學大樓',description:'購入約兩個月，功能一切正常，附原廠接收器與電池。',image:'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=750&q=82',emoji:'🖱️',status:'available',createdAt:Date.now()-1000*60*60*5,department:'150142',ownerId:'seller-p3'},
 {id:'p4',title:'日文 N3 檢定參考書組',price:260,category:'教科書',condition:'保存良好',seller:'黃同學',contact:'huang.student@niu.edu.tw',location:'圖書館前廣場',description:'共兩本，含文法與單字整理。少量螢光筆畫線，沒有缺頁。',image:'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=750&q=82',emoji:'📖',status:'available',createdAt:Date.now()-1000*60*60*8,department:'150012',ownerId:'seller-p4'},
 {id:'p5',title:'IKEA 桌上收納架',price:180,category:'宿舍生活',condition:'功能正常',seller:'王同學',contact:'wang.student@niu.edu.tw',location:'學生宿舍區',description:'宿舍桌面收納好幫手，白色款，尺寸約 42 x 15 x 10 cm。',image:'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=750&q=82',emoji:'🧺',status:'available',createdAt:Date.now()-1000*60*60*12,department:'150032',ownerId:'seller-p5'},
 {id:'p6',title:'手沖咖啡分享壺＋濾杯',price:390,category:'生活用品',condition:'近全新',seller:'吳同學',contact:'wu.student@niu.edu.tw',location:'人文大樓一樓',description:'搬家整理出清，分享壺約 500 ml，濾杯附底座，適合剛入門手沖的同學。',image:'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=750&q=82',emoji:'☕',status:'available',createdAt:Date.now()-1000*60*60*17,department:'150092',ownerId:'seller-p6'},
 {id:'p7',title:'工程數學習題詳解',price:150,category:'教科書',condition:'有使用痕跡',seller:'蔡同學',contact:'tsai.student@niu.edu.tw',location:'綜合教學大樓',description:'工程數學課程使用，附習題解答，部分頁面有筆記和畫線，售出後可面交確認。',image:'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=750&q=82',emoji:'📝',status:'reserved',createdAt:Date.now()-1000*60*60*24,department:'150042',ownerId:'seller-p7'},
 {id:'p8',title:'香氛小植栽・虎尾蘭',price:120,category:'生活用品',condition:'保存良好',seller:'周同學',contact:'chou.student@niu.edu.tw',location:'學生活動中心',description:'好照顧的小盆栽，盆器一起送。適合放在書桌或宿舍窗邊。',image:'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=750&q=82',emoji:'🪴',status:'available',createdAt:Date.now()-1000*60*60*30,department:'150122',ownerId:'seller-p8'}
];
function readStorage(key, fallback){
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function writeStorage(key, value){
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch { return false; }
}
const localDemo=location.protocol==='file:';
const savedUser=readStorage('niu_user',null);
const savedFavorites=readStorage('niu_favorites',[]);
const state={
  products:[], user:typeof savedUser?.name==='string' && savedUser.name.trim() &&
    typeof savedUser.id==='string' && typeof savedUser.email==='string' ? savedUser : null,
  category:'全部', department:'全部', query:'', sort:'latest',
  minPrice:null, maxPrice:null, statusFilter:'',
  favorites:new Set(Array.isArray(savedFavorites)?savedFavorites:[]),
  myOnly:false, favoriteOnly:false, editingId:null, connection:'loading', chatTimer:null
};
const maxMediaBytes=80*1024*1024;
const mediaByForm=new WeakMap();
const $=s=>document.querySelector(s),grid=$('#product-grid'),backdrop=$('#modal-backdrop'),modalContent=$('#modal-content');
const escapeHtml=(s='')=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const deptName=code=>DEPARTMENTS.find(d=>d[0]===code)?.[1]||'全校好物';
async function api(path, options={}){
  const headers=new Headers(options.headers);
  if(typeof options.body==='string') headers.set('Content-Type','application/json');
  let response;
  try{
    const signal=options.signal||(!options.method?globalThis.AbortSignal?.timeout?.(10000):undefined);
    response=await fetch(path,{...options,headers,signal});
  }catch{
    throw new Error('連線暫時中斷，請稍後再試。');
  }
  if(response.status===204) return null;
  const data=await response.json().catch(()=>null);
  if(!response.ok||data===null){
    const error=new Error(data?.error||(response.status===413?'上傳超過伺服器的單檔限制，請縮小後再試。':'伺服器目前無法回應，請稍後再試。'));
    error.status=response.status;
    throw error;
  }
  return data;
}
function setConnection(connection){
  state.connection=connection;
  const panel=$('#market-connection'), retry=$('#market-retry');
  panel.hidden=connection==='ready';
  retry.hidden=connection!=='error';
  $('#market-local-link').hidden=connection!=='local';
  $('#market-connection-text').textContent={
    loading:'正在連線至市集…',
    error:'無法連線至市集。重新連線後才能刊登或收發訊息。',
    local:'單機展示：刊登只會儲存在這個瀏覽器。聊天請從伺服器網址開啟。'
  }[connection]||'';
}
function canWrite(){
  if(state.connection==='ready'||state.connection==='local') return true;
  toast(state.connection==='loading'?'商品正在載入，請稍候。':'請先重新連線至市集。');
  return false;
}
async function load(){
  if(localDemo){
    const products=readStorage('niu_products',SEED);
    state.products=Array.isArray(products)?products.filter(p=>typeof p?.id==='string'&&typeof p.seller==='string'):SEED;
    setConnection('local');
  }else{
    setConnection('loading');
    try {
      let products=await api('/api/products');
      if(!Array.isArray(products)) throw new Error('商品列表格式錯誤');
      if(!products.length){
        for(const product of SEED) await api('/api/products',{method:'POST',body:JSON.stringify(product)});
        products=await api('/api/products');
        if(!Array.isArray(products)) throw new Error('商品列表格式錯誤');
      }
      state.products=products;
      setConnection('ready');
    }catch{
      setConnection('error');
    }
  }
  render();
}
async function commitProducts(update,persist){
  if(state.connection==='ready') await persist();
  else if(state.connection!=='local') throw new Error('請先重新連線至市集。');
  const products=update(state.products);
  if(localDemo&&!writeStorage('niu_products',products)){
    throw new Error('無法儲存在這個瀏覽器，請確認可用空間或瀏覽器設定。');
  }
  state.products=products;
}
async function syncProduct(product){
  const update = products => products.some(p => p.id === product.id)
    ? products.map(p => p.id === product.id ? product : p)
    : [product, ...products];
  await commitProducts(update, () => api('/api/products', {
    method: 'POST', body: JSON.stringify(product)
  }));
}
function renderUser(){$('#login-open').classList.toggle('hidden',!!state.user);$('#user-avatar').classList.toggle('hidden',!state.user);if(state.user){$('#user-avatar').textContent=state.user.name.slice(0,1);$('#user-avatar').title=state.user.name}}
function renderCategories(){$('#category-list').innerHTML=CATEGORIES.map(c=>`<button class="category-chip ${state.category===c?'active':''}" data-category="${c}">${c}</button>`).join('')}
function renderDepartments(){$('#department-list').innerHTML=`<button class="department-chip ${state.department==='全部'?'active':''}" data-department="全部">全校 <small>全部科系</small></button>`+DEPARTMENTS.map(([id,name])=>`<button class="department-chip ${state.department===id?'active':''}" data-department="${id}"><span>${name}</span><small>${id}</small></button>`).join('')}
function parsePrice(value){
  const raw=value.trim();
  if(!raw) return null;
  const price=Number(raw);
  return /^\d+$/.test(raw)&&Number.isSafeInteger(price)?price:NaN;
}
function validatePrices(){
  const {minPrice,maxPrice}=state;
  const reversed=minPrice!==null&&maxPrice!==null&&minPrice>maxPrice;
  $('#price-min').setAttribute('aria-invalid',String(reversed||Number.isNaN(minPrice)));
  $('#price-max').setAttribute('aria-invalid',String(reversed||Number.isNaN(maxPrice)));
  if(Number.isNaN(minPrice)||Number.isNaN(maxPrice)) return '價格請輸入 0 元以上的整數，或留空不限。';
  if(reversed) return '最低價不能高於最高價，請調整價格範圍。';
  return '';
}
function visibleProducts(){
  const {minPrice,maxPrice,statusFilter,category,department}=state;
  const query=state.query.trim().toLowerCase();
  const products=state.products.filter(p=>
    (!state.myOnly||p.ownerId===state.user?.id)&&
    (!state.favoriteOnly||state.favorites.has(p.id))&&
    (department==='全部'||p.department===department)&&
    (category==='全部'||p.category===category)&&
    (!statusFilter||p.status===statusFilter)&&
    (minPrice===null||p.price>=minPrice)&&
    (maxPrice===null||p.price<=maxPrice)&&
    (!query||`${p.title} ${p.description} ${p.category} ${deptName(p.department)}`.toLowerCase().includes(query)));
  if(state.sort==='price-low') return products.sort((a,b)=>a.price-b.price);
  if(state.sort==='price-high') return products.sort((a,b)=>b.price-a.price);
  return products.sort((a,b)=>b.createdAt-a.createdAt);
}
function renderFilterSummary(count,error){
  const {minPrice,maxPrice,statusFilter,favoriteOnly,category,department}=state;
  const hasPrice=minPrice!==null||maxPrice!==null;
  const summary=[deptName(department)];
  if(category!=='全部') summary.push(category);
  if(favoriteOnly) summary.push('我的收藏');
  if(statusFilter) summary.push($('#status-filter').selectedOptions[0].text);
  if(hasPrice&&!error){
    if(minPrice===null) summary.push(`${maxPrice} 元以下`);
    else if(maxPrice===null) summary.push(`${minPrice} 元以上`);
    else summary.push(minPrice===maxPrice?`${minPrice} 元`:`${minPrice} 至 ${maxPrice} 元`);
  }
  summary.push(error?'請修正價格':`找到 ${count} 件好物`);
  $('#result-count').textContent=summary.join('・');
  $('#price-error').textContent=error;
  $('#price-error').hidden=!error;
  $('#filter-toggle').classList.toggle('active',hasPrice||!!statusFilter);
  $('#favorites-toggle').setAttribute('aria-pressed',String(favoriteOnly));
  const active=hasPrice||statusFilter||state.query||category!=='全部'||department!=='全部'||state.myOnly||favoriteOnly||state.sort!=='latest';
  $('#clear-filters').classList.toggle('hidden',!active);
}
function playbackSource(src){
  // Existing media may have a year-long cached response from before byte-range support.
  return /^\/uploads\/[\w.-]+$/.test(src)?src+'?playback=2':src;
}
function mediaMarkup(p,cls=''){
  if(p.mediaType==='video'){
    return `<video class="${cls}" src="${escapeHtml(playbackSource(p.image))}" aria-label="${escapeHtml(p.title)}影片" playsinline controls preload="metadata"></video>`;
  }
  return `<img class="${cls}" src="${escapeHtml(p.image||'')}" alt="${escapeHtml(p.title)}" loading="lazy" onerror="this.style.display='none'">`;
}
document.addEventListener('error',event=>{
  const video=event.target;
  if(!(video instanceof HTMLVideoElement)||!video.error||video.error.code===1) return;
  const notice=document.createElement('div');
  notice.className='video-error '+video.className;
  const message=document.createElement('span');
  message.textContent=video.error.code===2?'影片載入中斷，請重新開啟。':'這個瀏覽器無法播放這段影片，可下載後使用手機播放器觀看。';
  notice.append(message);
  const src=video.currentSrc||video.src;
  if(src){
    const url=new URL(src,document.baseURI);
    if((url.origin===location.origin&&url.pathname.startsWith('/uploads/')&&['http:','https:'].includes(url.protocol))||
       url.protocol==='blob:'||/^data:video\//i.test(src)){
      const link=document.createElement('a');
      link.textContent='下載影片原檔';
      link.href=src;
      link.download='';
      notice.append(link);
    }
  }
  video.replaceWith(notice);
},true);
function render(){
  const error=validatePrices();
  const arr=error?[]:visibleProducts();
  renderFilterSummary(arr.length,error);
  grid.innerHTML=arr.map(p=>`<article class="product-card" data-open="${escapeHtml(p.id)}" tabindex="0" aria-label="查看商品：${escapeHtml(p.title)}"><div class="product-image"><div class="image-fallback">${escapeHtml(p.emoji||'📦')}</div>${mediaMarkup(p)}<span class="product-badge">${p.status==='reserved'?'已預訂':escapeHtml(p.category)}</span><button class="favorite-btn ${state.favorites.has(p.id)?'selected':''}" data-fav="${escapeHtml(p.id)}" aria-label="加入或取消收藏">${state.favorites.has(p.id)?'♥':'♡'}</button>${p.status==='sold'?'<div class="sold-overlay">SOLD OUT</div>':''}</div><div class="product-info"><div class="product-meta"><span>${escapeHtml(p.location||'校園面交')}</span><span class="condition">${escapeHtml(p.condition)}</span></div><h3 class="product-title">${escapeHtml(p.title)}</h3><div class="product-dept">${escapeHtml(deptName(p.department))}</div><div class="product-bottom"><span class="product-price"><small>NT$</small>${Number(p.price).toLocaleString()}</span><span class="seller-mini"><span class="seller-dot">${escapeHtml(p.seller.slice(0,1))}</span>${escapeHtml(p.seller)}</span></div></div></article>`).join('');
  $('#empty-state').classList.toggle('hidden',!!error||arr.length>0||['loading','error'].includes(state.connection));
  grid.classList.toggle('hidden',arr.length===0);
}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2600)}
function openModal(html){
  clearInterval(state.chatTimer);
  modalContent.innerHTML=html;
  backdrop.classList.remove('hidden');
  document.body.style.overflow='hidden';
  $('#modal-close').focus();
}
function closeModal(){
  clearInterval(state.chatTimer);
  backdrop.classList.add('hidden');
  modalContent.replaceChildren();
  document.body.style.overflow='';
  state.editingId=null;
}
function mediaPicker(id, inputClass=''){
  return `<div class="media-picker ${inputClass}">
    <label>從相簿選擇<input id="${id}" type="file" name="media" accept="image/*,video/*"></label>
    <label>拍照<input id="${id}-camera" type="file" name="media" accept="image/*" capture="environment"></label>
    <label>錄影<input id="${id}-record" type="file" name="media" accept="video/*" capture="environment"></label>
    <div class="media-selection" hidden>
      <span class="media-name" aria-live="polite"></span>
      <button type="button" class="media-remove">移除附件</button>
    </div>
  </div>`;
}
function setMediaBusy(form,busy){
  for(const control of form.querySelectorAll('.media-picker input, .media-remove')){
    control.disabled=busy;
  }
}
function selectedMedia(form){
  return mediaByForm.get(form);
}
function setMedia(form,file){
  if(file) mediaByForm.set(form,file);
  else mediaByForm.delete(form);
  const selection=form.querySelector('.media-selection');
  selection.querySelector('.media-name').textContent=file?`已選擇：${file.name}`:'';
  selection.hidden=!file;
}
async function uploadMedia(file){
  if(state.connection!=='ready') throw new Error('請從市集網址開啟，才能上傳照片或影片。');
  if(file.size===0) throw new Error('檔案是空的，請重新選擇。');
  if(file.size>maxMediaBytes) throw new Error('檔案超過 80 MB，請先壓縮後再上傳。');
  const mimeByExtension={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',
    gif:'image/gif',mp4:'video/mp4',m4v:'video/mp4',mov:'video/quicktime',webm:'video/webm'};
  const browserType=file.type.toLowerCase().split(';')[0];
  const mime=Object.values(mimeByExtension).includes(browserType)?browserType:
    mimeByExtension[file.name.toLowerCase().split('.').pop()];
  if(typeof mime!=='string') throw new Error('請選擇 JPG、PNG、WebP、GIF 照片，或 MP4、WebM、MOV 影片。');
  try{
    return await api('/api/upload',{method:'POST',body:file,
      headers:{'Content-Type':mime,'X-Upload-Size':String(file.size)}});
  }catch(error){
    // An already-running classroom server may still expect a multipart file.
    if(error.status!==400||error.message!=='沒有選擇檔案') throw error;
    const form=new FormData();
    form.append('file',file.slice(0,file.size,mime),file.name);
    return api('/api/upload',{method:'POST',body:form});
  }
}
function askLogin(resume){
  openLogin();
  $('#login-form').resume=resume;
  toast('登入後會接著完成剛才的操作。');
}
function openLogin(){openModal(`<h2 id="modal-title">加入宜大拾物</h2><p class="modal-intro">選擇自己的科系，看看系上同學分享的課本與好物。</p><div class="demo-login"><strong>課程展示版登入</strong><p>本平台尚未驗證身分。請使用測試信箱，勿傳送個人資料。商品頁會公開賣家的聯絡信箱。</p></div><form id="login-form"><div class="field"><label for="login-name">你的稱呼</label><input id="login-name" name="name" placeholder="例如：林同學" required maxlength="20"></div><div class="field"><label for="login-email">展示用信箱</label><input id="login-email" name="email" type="email" placeholder="student@example.test" required></div><div class="field"><label for="login-department">所屬科系</label><select id="login-department" name="department" required>${DEPARTMENTS.map(([id,n])=>`<option value="${id}">${id}・${n}</option>`).join('')}</select></div><button class="form-submit">進入校園市集</button></form>`)}
function listingForm(p={}){const edit=!!p.id;openModal(`<h2 id="modal-title">${edit?'編輯商品':'刊登一件好物'}</h2><p class="modal-intro">課本會出現在所屬科系版，其他好物也可選擇科系曝光。</p><form id="listing-form"><div class="form-grid"><div class="field full"><label for="item-title">商品名稱 *</label><input id="item-title" name="title" value="${escapeHtml(p.title||'')}" placeholder="例如：普通物理學（上）第 12 版" required maxlength="60"></div><div class="field"><label for="item-price">售價（NT$）*</label><input id="item-price" name="price" type="number" min="0" value="${p.price??''}" placeholder="300" required></div><div class="field"><label for="item-category">商品分類 *</label><select id="item-category" name="category" required>${CATEGORIES.slice(1).map(c=>`<option ${p.category===c?'selected':''}>${c}</option>`).join('')}</select></div><div class="field full"><label for="item-department">所屬科系版 *</label><select id="item-department" name="department">${DEPARTMENTS.map(([id,n])=>`<option value="${id}" ${(p.department||state.user?.department)===id?'selected':''}>${id}・${n}</option>`).join('')}</select></div><div class="field"><label for="item-condition">商品狀況</label><select id="item-condition" name="condition">${['近全新','保存良好','功能正常','有使用痕跡'].map(c=>`<option ${p.condition===c?'selected':''}>${c}</option>`).join('')}</select></div><div class="field"><label for="item-location">面交地點</label><input id="item-location" name="location" value="${escapeHtml(p.location||'')}" placeholder="例如：圖書館一樓"></div><div class="field full"><label for="item-description">商品介紹</label><textarea id="item-description" name="description" placeholder="補充商品狀況、使用時間或面交方式...">${escapeHtml(p.description||'')}</textarea></div><div class="field full">${mediaPicker('item-media')}<small class="upload-hint">照片支援 JPG、PNG、WebP、GIF，影片支援 MP4、WebM、MOV。單檔上限 80 MB。</small><input id="item-image" name="image" type="url" value="${escapeHtml(p.image&& !p.image.startsWith('/uploads/')?p.image:'')}" placeholder="或貼上既有圖片網址"></div></div><p class="form-note">刊登即表示同意與買家於校園內自行約定面交。請勿刊登違法或危險物品。</p><button type="submit" class="form-submit">${edit?'儲存修改':'刊登商品'}</button></form>`);state.editingId=p.id||null}
function openDetail(id){const p=state.products.find(x=>x.id===id);if(!p)return;const owned=state.user&&p.ownerId===state.user.id;openModal(`<div class="detail-hero"><div class="image-fallback">${escapeHtml(p.emoji||'📦')}</div>${mediaMarkup(p)}</div><span class="detail-category">${escapeHtml(deptName(p.department))}・${escapeHtml(p.category)}・${escapeHtml(p.condition)}・${p.status==='reserved'?'已預訂':p.status==='sold'?'已售出':'販售中'}</span><h2 id="modal-title" class="detail-title">${escapeHtml(p.title)}</h2><div class="detail-price">NT$ ${Number(p.price).toLocaleString()}</div><p class="detail-desc">${escapeHtml(p.description||'賣家尚未補充商品說明。')}</p><div class="detail-seller"><span class="seller-dot">${escapeHtml(p.seller.slice(0,1))}</span><span>${escapeHtml(p.seller)}<small>${escapeHtml(deptName(p.department))}・面交：${escapeHtml(p.location||'另行約定')}</small></span></div>${owned?`<div class="detail-actions"><button data-edit="${escapeHtml(p.id)}">編輯商品</button><button data-status="${escapeHtml(p.id)}">${p.status==='available'?'標記為已預訂':p.status==='reserved'?'標記為已售出':'重新上架'}</button></div>`:`<button class="detail-contact" data-chat="${escapeHtml(p.id)}">💬 傳訊息給賣家</button><div class="detail-actions"><button data-fav="${escapeHtml(p.id)}">${state.favorites.has(p.id)?'♥ 已收藏':'♡ 加入收藏'}</button><button data-copy="${escapeHtml(p.id)}">複製聯絡信箱</button></div>`}`)}
function canUseChat(){
  if(!canWrite()) return false;
  if(localDemo){
    closeModal();
    const link=$('#market-local-link');
    link.scrollIntoView({block:'center'});
    link.focus({preventScroll:true});
    toast('請點「開啟本機聊天版」，再登入收發訊息。');
    return false;
  }
  return true;
}
function openChat(productId, room){
  if(!state.user){askLogin(()=>openChat(productId));return;}
  if(!canUseChat()) return;
  const product=room||state.products.find(item=>item.id===productId);
  if(!product){toast('找不到這件商品，請重新整理。');return;}
  const userId=state.user.id;
  const selling=product.ownerId===userId;
  const buyerId=selling?room?.buyer_id:userId;
  if(!buyerId){void openInbox();return;}
  const peer=selling?room.buyer_name||'買家':product.seller;
  const query=new URLSearchParams({user_id:userId,buyer_id:buyerId});
  const path='/api/chats/'+encodeURIComponent(productId);
  openModal(`${room?'<button type="button" class="inbox-back">‹ 回收件匣</button>':''}
    <h2 id="modal-title" class="chat-title">和${selling?'買家':'賣家'} ${escapeHtml(peer)} 聊聊</h2>
    <p class="modal-intro chat-subtitle">${escapeHtml(product.title)}・${escapeHtml(deptName(product.department))}版</p>
    <p id="chat-connection" class="upload-hint" role="status" hidden></p>
    <div class="chat-messages" id="chat-messages"><p class="chat-loading">載入對話中…</p></div>
    <form id="chat-form" data-product="${escapeHtml(productId)}" data-buyer="${escapeHtml(buyerId)}">
      <div class="chat-compose"><input id="chat-text" name="body" aria-label="訊息" maxlength="2000" placeholder="輸入訊息…" autocomplete="off">
      <button class="chat-send" type="submit">傳送</button></div>
      ${mediaPicker('chat-media','chat-media-picker')}
    </form>`);
  const form=$('#chat-form'), box=$('#chat-messages'), notice=$('#chat-connection');
  if(room) $('.inbox-back').addEventListener('click',openInbox);
  let messageIds=null, pending=false;
  form.refreshMessages=async()=>{
    if(pending||!form.isConnected) return;
    pending=true;
    try{
      const messages=await api(path+'?'+query);
      if(!form.isConnected) return;
      if(messages.some(m=>m.buyer_id!==buyerId)){
        clearInterval(state.chatTimer);
        box.replaceChildren();
        form.hidden=true;
        notice.textContent='對話版本不符，請重新啟動新版伺服器再試。';
        notice.hidden=false;
        return;
      }
      notice.hidden=true;
      const ids=messages.map(message=>message.id);
      const prefix=messageIds&&messageIds.length<=ids.length&&messageIds.every((id,i)=>id===ids[i]);
      const start=prefix?messageIds.length:0;
      if(prefix&&start===ids.length) return;
      const atBottom=box.scrollTop+box.clientHeight>=box.scrollHeight-40;
      if(start===0) box.replaceChildren();
      if(messages.length){
        box.insertAdjacentHTML('beforeend',messages.slice(start).map(m=>chatMessage(m,userId)).join(''));
      }else{
        box.innerHTML='<div class="chat-empty">先打聲招呼，約好校園面交吧。</div>';
      }
      if(atBottom||messages.at(-1)?.sender_id===userId) box.scrollTop=box.scrollHeight;
      messageIds=ids;
  }catch(err){
      if(form.isConnected){
        if(!messageIds) box.replaceChildren();
        if([400,403,404].includes(err.status)){
          clearInterval(state.chatTimer);
          form.hidden=true;
          notice.textContent=err.status===404?'商品已移除，無法繼續對話。':err.message;
        }else{
          notice.textContent='暫時無法載入對話，系統會自動重試。';
        }
        notice.hidden=false;
      }
    }finally{pending=false;}
  };
  state.chatTimer=setInterval(form.refreshMessages,2500);
  void form.refreshMessages();
}
function chatMessage(message,userId){
  const m=message;
  const media=m.media_url?m.media_type==='video'
    ?`<video src="${escapeHtml(playbackSource(m.media_url))}" controls playsinline preload="metadata"></video>`
    :`<img src="${escapeHtml(m.media_url)}" alt="聊天圖片">`:'';
  return `<div class="chat-message ${m.sender_id===userId?'mine':''}">
    <div class="chat-who">${escapeHtml(m.sender_name)}${m.sender_department?'・'+escapeHtml(deptName(m.sender_department)):''}</div>
    ${m.body?`<p>${escapeHtml(m.body)}</p>`:''}${media}
    <time>${new Date(m.created_at).toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit'})}</time></div>`;
}
async function openInbox(){
  if(!state.user){askLogin(openInbox);return;}
  if(!canUseChat()) return;
  openModal('<h2 id="modal-title">訊息收件匣</h2><p class="modal-intro inbox-intro">每位買家有各自的對話。展示帳號未驗證身分，請勿傳送個資。</p><div id="inbox-list" class="inbox-list"><p class="chat-loading">正在載入對話…</p></div>');
  const list=$('#inbox-list');
  try{
    const rooms=await api('/api/inbox?user_id='+encodeURIComponent(state.user.id));
    if(!list.isConnected) return;
    if(rooms.some(room=>!room.buyer_id)){
      list.textContent='請重新啟動新版伺服器，才能依買家查看對話。';
      return;
    }
    list.innerHTML=rooms.length?rooms.map((room,index)=>{
      const selling=room.ownerId===state.user.id;
      const peer=selling?room.buyer_name||'未命名':room.seller;
      const time=new Date(room.last_message).toLocaleString('zh-TW',{
        month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false
      });
      return `<button class="inbox-row" data-inbox-chat="${escapeHtml(room.id)}" data-room="${index}">
        <span class="inbox-thumb">${room.image&&room.mediaType!=='video'?`<img src="${escapeHtml(room.image)}" alt="">`:'🛍️'}</span>
        <span class="inbox-copy">
          <span class="inbox-head"><strong>${selling?'買家':'賣家'}・${escapeHtml(peer)}</strong><time>${escapeHtml(time)}</time></span>
          <span class="inbox-product">${escapeHtml(room.title)}</span>
          <small>${escapeHtml(room.last_text||'已分享照片或影片')}</small>
        </span><span class="inbox-arrow" aria-hidden="true">›</span></button>`;
    }).join(''):'<div class="chat-empty">還沒有對話。到商品頁點「傳訊息給賣家」開始聊聊。</div>';
    list.addEventListener('click',event=>{
      const button=event.target.closest('[data-inbox-chat]');
      if(button) openChat(button.dataset.inboxChat,rooms[button.dataset.room]);
    });
  }catch(err){
    if(list.isConnected) list.textContent=err.message;
  }
}
document.addEventListener('click',async e=>{const dept=e.target.closest('[data-department]');if(dept){state.department=dept.dataset.department;state.myOnly=false;renderDepartments();render();return}const cat=e.target.closest('[data-category]');if(cat){state.category=cat.dataset.category;state.myOnly=false;renderCategories();render();return}const fav=e.target.closest('[data-fav]');if(fav){e.stopPropagation();const id=fav.dataset.fav;state.favorites.has(id)?state.favorites.delete(id):state.favorites.add(id);writeStorage('niu_favorites',[...state.favorites]);render();if(!backdrop.classList.contains('hidden'))openDetail(id);return}const chat=e.target.closest('[data-chat]');if(chat){await openChat(chat.dataset.chat);return}if(e.target.closest('video,.video-error'))return;const open=e.target.closest('[data-open]');if(open){openDetail(open.dataset.open);return}const edit=e.target.closest('[data-edit]');if(edit){listingForm(state.products.find(x=>x.id===edit.dataset.edit));return}const status=e.target.closest('[data-status]');if(status){
  const p=state.products.find(x=>x.id===status.dataset.status);
  if(!p || p.ownerId!==state.user?.id || !canWrite()) return;
  status.disabled=true;
  try {
    const next=p.status==='available'?'reserved':p.status==='reserved'?'sold':'available';
    await syncProduct({...p,status:next});
    render();if(status.isConnected) openDetail(p.id);toast('商品狀態已更新。');
  } catch(err) { toast(err.message); }
  finally { status.disabled=false; }
  return;
}const copy=e.target.closest('[data-copy]');if(copy){const p=state.products.find(x=>x.id===copy.dataset.copy);try{await navigator.clipboard.writeText(p.contact);toast('已複製賣家信箱。')}catch{toast('賣家信箱：'+p.contact)}return}const rowEdit=e.target.closest('[data-row-edit]');if(rowEdit){listingForm(state.products.find(x=>x.id===rowEdit.dataset.rowEdit));return}const del=e.target.closest('[data-delete]');if(del){
  const id=del.dataset.delete;
  const p=state.products.find(item=>item.id===id);
  if(!p || p.ownerId!==state.user?.id || !canWrite() || !confirm('確定刪除這件商品？')) return;
  del.disabled=true;
  try {
    await commitProducts(products=>products.filter(item=>item.id!==id),
      () => api('/api/products/'+encodeURIComponent(id), {method:'DELETE'}));
    if(del.isConnected) showMyListingsModal();render();toast('商品已刪除。');
  } catch(err) { toast(err.message); }
  finally { del.disabled=false; }
  return;
}if(e.target.id==='modal-sell')listingForm()});
function showMyListingsModal(){if(!state.user){askLogin(showMyListingsModal);return}const mine=state.products.filter(p=>p.ownerId===state.user.id);openModal(`<h2 id="modal-title">我的刊登</h2><p class="modal-intro">集中管理你刊登的校園好物。</p>${mine.length?mine.map(p=>`<div class="my-card-row">${mediaMarkup(p,'my-card-thumb')}<div class="my-card-copy"><strong>${escapeHtml(p.title)}</strong><small>NT$ ${Number(p.price).toLocaleString()}・${p.status==='available'?'販售中':p.status==='reserved'?'已預訂':'已售出'}</small></div><div class="row-actions"><button data-row-edit="${escapeHtml(p.id)}">編輯</button><button data-delete="${escapeHtml(p.id)}">刪除</button></div></div>`).join(''):'<p class="modal-intro">你還沒有刊登商品，刊登後會出現在你所屬科系版。</p>'}<button class="form-submit" id="modal-sell" style="margin-top:18px">＋ 刊登新商品</button>`)}
$('#search-input').addEventListener('input',e=>{state.query=e.target.value;state.myOnly=false;render()});$('#sort-select').addEventListener('change',e=>{state.sort=e.target.value;render()});$('#sell-open').addEventListener('click',()=>{if(canWrite()) state.user?listingForm():askLogin(listingForm)});$('#login-open').addEventListener('click',openLogin);$('#user-avatar').addEventListener('click',()=>{if(confirm('要登出宜大拾物嗎？')){writeStorage('niu_user',null);closeModal();state.user=null;state.myOnly=false;renderUser();render();toast('已登出。')}});$('#my-listings-toggle').addEventListener('click',showMyListingsModal);$('#favorites-toggle').addEventListener('click',()=>{state.favoriteOnly=!state.favoriteOnly;state.myOnly=false;render();$('#market').scrollIntoView({behavior:'smooth'});toast(state.favoriteOnly?'只顯示收藏商品。':'已取消收藏篩選。')});
$('#filter-toggle').addEventListener('click',()=>{
  const hidden=$('#market-filters').classList.toggle('hidden');
  $('#filter-toggle').setAttribute('aria-expanded',String(!hidden));
});
$('#price-min').addEventListener('input',e=>{state.minPrice=parsePrice(e.target.value);render()});
$('#price-max').addEventListener('input',e=>{state.maxPrice=parsePrice(e.target.value);render()});
$('#status-filter').addEventListener('change',e=>{state.statusFilter=e.target.value;render()});
$('#clear-filters').addEventListener('click',resetFilters);
$('#empty-reset').addEventListener('click',resetFilters);
function resetFilters(){
  state.query='';state.category='全部';state.department='全部';
  state.myOnly=false;state.favoriteOnly=false;
  state.minPrice=null;state.maxPrice=null;state.statusFilter='';state.sort='latest';
  $('#search-input').value=$('#price-min').value=$('#price-max').value=$('#status-filter').value='';
  $('#sort-select').value=state.sort;
  renderCategories();renderDepartments();render();
}
$('#inbox-open').addEventListener('click',openInbox);
$('#modal-close').addEventListener('click',closeModal);backdrop.addEventListener('click',e=>{if(e.target===backdrop)closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();$('#search-input').focus()}if(e.key==='Enter'&&e.target.matches('[data-open]'))openDetail(e.target.dataset.open)});
$('#market-retry').addEventListener('click',load);
document.addEventListener('change',event=>{
  const input=event.target;
  if(!input.matches('input[type=file][name=media]')||!input.files.length) return;
  setMedia(input.form,input.files[0]);
  input.value='';
});
modalContent.addEventListener('click',event=>{
  const button=event.target.closest('.media-remove');
  if(!button) return;
  setMedia(button.form,null);
  button.form.querySelector('input[name=media]').focus();
});

function login(form){
  const fields=new FormData(form);
  const name=String(fields.get('name')).trim(), email=String(fields.get('email')).trim();
  if(!name){toast('請輸入稱呼。');return;}
  state.user={id:'u_'+email.toLowerCase(),name,email,department:String(fields.get('department'))};
  writeStorage('niu_user',state.user);
  renderUser();
  closeModal();
  if(form.resume) form.resume();
  else toast(`歡迎加入，${name}！`);
}

async function submitListing(form){
  if(!state.user){askLogin(listingForm);return;}
  if(!canWrite()) return;
  const submit=form.querySelector('[type=submit]');
  if(submit.disabled) return;
  const user=state.user;
  const old=state.products.find(product=>product.id===state.editingId);
  if(old&&old.ownerId!==user.id) return;

  const data=new FormData(form);
  const title=String(data.get('title')).trim();
  const price=Number(data.get('price'));
  if(!title){toast('請輸入商品名稱');return;}
  if(!Number.isSafeInteger(price)||price<0){toast('售價須為 0 元以上的整數。');return;}
  const id=old?.id||form.dataset.listingId||'p_'+Array.from(
    crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,'0')
  ).join('');
  form.dataset.listingId=id;
  submit.disabled=true;
  setMediaBusy(form,true);
  submit.textContent='正在儲存…';
  try {
    const file=selectedMedia(form);
    let image=String(data.get('image')).trim()||old?.image||'';
    let mediaType=image===old?.image?old?.mediaType||'':'';
    if(file){
      const media=await uploadMedia(file);
      image=media.url;
      mediaType=media.media_type;
    }
    if(!form.isConnected||state.user!==user) return;
    const product={...old,id,title,price,image,mediaType,
      category:String(data.get('category')),condition:String(data.get('condition')),
      department:String(data.get('department')),location:String(data.get('location')).trim()||'校園面交',
      description:String(data.get('description')).trim(),emoji:old?.emoji||'📦',
      seller:user.name,contact:user.email,ownerId:user.id,
      status:old?.status||'available',createdAt:old?.createdAt||Date.now()};
    await syncProduct(product);
    if(form.isConnected){
      closeModal();
      resetFilters();
      if(!old) $('#market').scrollIntoView({behavior:'smooth'});
    }else render();
    toast(old?'商品資料已更新。':'商品刊登成功！');
  }catch(err){
    if(form.isConnected) toast(err.message||'儲存失敗，請再試一次。');
  }finally{
    submit.disabled=false;
    setMediaBusy(form,false);
    submit.textContent=old?'儲存修改':'刊登商品';
  }
}
async function submitChat(form){
  const user=state.user;
  if(!user||!canUseChat()) return;
  const send=form.querySelector('[type=submit]');
  const message=form.elements.body.value.trim(),file=selectedMedia(form);
  if(send.disabled||(!message&&!file)) return;
  send.disabled=true;
  send.textContent='傳送中…';
  setMediaBusy(form,true);
  try{
    const media=file?await uploadMedia(file):null;
    if(!form.isConnected||state.user!==user) return;
    await api('/api/chats/'+encodeURIComponent(form.dataset.product),{
      method:'POST',body:JSON.stringify({buyer_id:form.dataset.buyer,sender_id:user.id,sender_name:user.name,
        sender_department:user.department,body:message,media_url:media?.url||'',media_type:media?.media_type||''})
    });
    if(!form.isConnected) return;
    // Keep text written while the previous message was sending.
    if(form.elements.body.value.trim()===message) form.elements.body.value='';
    if(file&&selectedMedia(form)===file) setMedia(form,null);
    await form.refreshMessages();
  }catch(err){if(form.isConnected) toast(err.message);}
  finally{
    send.disabled=false;
    send.textContent='傳送';
    setMediaBusy(form,false);
  }
}
const submitHandlers={'login-form':login,'listing-form':submitListing,'chat-form':submitChat};
document.addEventListener('submit',event=>{
  const handle=submitHandlers[event.target.id];
  if(!handle) return;
  event.preventDefault();
  void handle(event.target);
});
renderUser();
renderCategories();
renderDepartments();
render();
void load();
