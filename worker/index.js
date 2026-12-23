const JSON_HEADERS={"content-type":"application/json; charset=utf-8","cache-control":"no-store"};
const allowedMedia={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif","video/mp4":"mp4","video/webm":"webm","video/quicktime":"mov"};
const maxMediaBytes=80*1024*1024;
const multipartOverhead=64*1024;
const optionalProductText=["location","description","image","emoji","department","ownerId","mediaType"];
const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:JSON_HEADERS});

async function serveMedia(request, bucket, key) {
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp|gif|mp4|webm|mov)$/.test(key)) {
    return new Response("Not found", {status: 404});
  }
  const isHead = request.method === "HEAD";
  const rangeHeader = request.headers.get("range") || "";
  const range = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  // Metadata lets us answer probes, suffix reads and invalid ranges without
  // loading the entire video into the Worker.
  const object = isHead || range ? await bucket.head(key) : await bucket.get(key);
  if (!object) return new Response("Not found", {status: 404});
  const headers = new Headers({
    "content-type": object.httpMetadata?.contentType || "application/octet-stream",
    "content-length": String(object.size),
    "accept-ranges": "bytes",
    "cache-control": "public, max-age=31536000, immutable",
    "x-content-type-options": "nosniff",
    "etag": object.httpEtag,
  });
  if (isHead) return new Response(null, {headers});
  if (!range) return new Response(object.body, {headers});
  const ifRange = request.headers.get("if-range");
  if ((ifRange && ifRange !== object.httpEtag) || !(range[1] || range[2])) {
    const whole = await bucket.get(key);
    return whole ? new Response(whole.body, {headers}) : new Response("Not found", {status: 404});
  }
  const size = object.size;
  const offset = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const last = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (offset > last) {
    return new Response(null, {status: 416, headers: {"content-range": `bytes */${size}`, "accept-ranges": "bytes"}});
  }
  const length = last - offset + 1;
  const chunk = await bucket.get(key, {range: {offset, length}});
  if (!chunk) return new Response("Not found", {status: 404});
  headers.set("content-range", `bytes ${offset}-${last}/${size}`);
  headers.set("content-length", String(length));
  return new Response(chunk.body, {status: 206, headers});
}

async function chatError(db, productId, userId, buyerId) {
  if (!userId) return reply({error:"請登入後再開啟對話"}, 400);
  const product = await db.prepare("SELECT ownerId FROM products WHERE id=?").bind(productId).first();
  if (!product) return reply({error:"商品不存在"}, 404);
  if (product.ownerId === userId) {
    if (buyerId === userId) return reply({error:"請從收件匣選擇買家"}, 400);
    const contact = await db.prepare(`SELECT 1 FROM messages
      WHERE product_id=? AND buyer_id=? AND sender_id=? LIMIT 1`).bind(productId, buyerId, buyerId).first();
    if (!contact) return reply({error:"這位買家尚未詢問商品"}, 403);
  } else if (buyerId !== userId) {
    return reply({error:"只能開啟自己的對話"}, 403);
  }
}

async function route(request,env){
  const url=new URL(request.url),path=url.pathname;
  if(request.method==="GET"&&path==="/")return new Response(env.ASSETS,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-cache"}});
  if(request.method==="GET"&&path==="/manifest.webmanifest")return new Response(env.MANIFEST,{headers:{"content-type":"application/manifest+json; charset=utf-8","cache-control":"public, max-age=3600"}});
  if(path.startsWith("/uploads/")&&["GET","HEAD"].includes(request.method)){
    return serveMedia(request,env.BUCKET,path.slice("/uploads/".length));
  }
  if(path==="/api/products"&&request.method==="GET"){
    const {results=[]}=await env.DB.prepare("SELECT * FROM products ORDER BY createdAt DESC").all();return reply(results);
  }
  if(path==="/api/products"&&request.method==="POST"){
    const p=await request.json().catch(()=>null),fields=["id","title","price","category","condition","seller","contact","location","description","image","emoji","status","createdAt","department","ownerId","mediaType"];
    const requiredText = ["id", "title", "category", "condition", "seller", "contact"];
    if (!p || requiredText.some(key => typeof p[key] !== "string" || !p[key].trim())) {
      return reply({error:"商品資料不完整"}, 400);
    }
    if (!Number.isSafeInteger(p.price) || p.price < 0) {
      return reply({error:"售價須為 0 元以上的整數"}, 400);
    }
    if(optionalProductText.some(key=>p[key]!=null&&typeof p[key]!=="string")){
      return reply({error:"商品欄位格式錯誤"},400);
    }
    if(p.status==null||p.status==="") p.status="available";
    if(!["available","reserved","sold"].includes(p.status)){
      return reply({error:"交易狀態不正確"},400);
    }
    if(p.createdAt==null||p.createdAt==="") p.createdAt=Date.now();
    if(!Number.isSafeInteger(p.createdAt)||p.createdAt<0){
      return reply({error:"商品日期格式錯誤"},400);
    }
    p.title = p.title.trim();
    const cols=fields.join(","),values=fields.map(k=>p[k]??""),updates=fields.slice(1).map(k=>`${k}=excluded.${k}`).join(",");
    await env.DB.prepare(`INSERT INTO products (${cols}) VALUES (${fields.map(()=>"?").join(",")}) ON CONFLICT(id) DO UPDATE SET ${updates}`).bind(...values).run();return reply({ok:true});
  }
  const deletion=path.match(/^\/api\/products\/([\w-]+)$/);
  if(deletion&&request.method==="DELETE"){
    await env.DB.batch([env.DB.prepare("DELETE FROM messages WHERE product_id=?").bind(deletion[1]),env.DB.prepare("DELETE FROM products WHERE id=?").bind(deletion[1])]);return reply({ok:true});
  }
  const chat=path.match(/^\/api\/chats\/([\w-]+)$/);
  if(chat&&request.method==="GET"){
    const userId = url.searchParams.get("user_id")?.trim();
    const buyerId = url.searchParams.get("buyer_id")?.trim() || userId;
    const error = await chatError(env.DB, chat[1], userId, buyerId);
    if (error) return error;
    const {results=[]} = await env.DB.prepare(`SELECT * FROM messages
      WHERE product_id=? AND buyer_id=? ORDER BY created_at, id`).bind(chat[1], buyerId).all();
    return reply(results);
  }
  if(chat&&request.method==="POST"){
    const b=await request.json().catch(()=>null);
    const fields=["sender_id","sender_name","sender_department","body","media_url","media_type","buyer_id"];
    if(!b||typeof b!=="object"||Array.isArray(b)||fields.some(key=>key in b&&typeof b[key]!=="string")){
      return reply({error:"訊息格式錯誤"},400);
    }
    const senderId = b.sender_id?.trim();
    if(!senderId) return reply({error:"請登入後再傳送訊息"},400);
    const buyerId = b.buyer_id?.trim() || senderId;
    const body=(b.body||"").trim(),media=(b.media_url||"").trim();
    if(!body&&!media) return reply({error:"請輸入訊息或選擇媒體"},400);
    const error = await chatError(env.DB, chat[1], senderId, buyerId);
    if (error) return error;
    const m = {
      id:crypto.randomUUID(), product_id:chat[1], buyer_id:buyerId, sender_id:senderId,
      sender_name:(b.sender_name || "訪客").slice(0,30),
      sender_department:(b.sender_department || "").slice(0,60), body:body.slice(0,2000),
      media_url:media, media_type:b.media_type || "", created_at:new Date().toISOString()
    };
    await env.DB.prepare(`INSERT INTO messages (id,product_id,buyer_id,sender_id,sender_name,
      sender_department,body,media_url,media_type,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)`)
      .bind(m.id,m.product_id,m.buyer_id,m.sender_id,m.sender_name,m.sender_department,m.body,
        m.media_url,m.media_type,m.created_at).run();
    return reply(m,201);
  }
  if(path==="/api/inbox"&&request.method==="GET"){
    const user=(url.searchParams.get("user_id")||"").trim();
    if(!user) return reply([]);
    const {results=[]}=await env.DB.prepare(`WITH rooms AS (
        SELECT DISTINCT m.product_id, m.buyer_id
        FROM messages m JOIN products p ON p.id=m.product_id
        WHERE m.buyer_id IS NOT NULL AND (p.ownerId=? OR m.buyer_id=?)
      )
      SELECT p.id, p.title, p.seller, p.department, p.image, p.mediaType, p.ownerId,
        r.buyer_id, m.created_at AS last_message, m.body AS last_text,
        (SELECT sender_name FROM messages
         WHERE product_id=r.product_id AND buyer_id=r.buyer_id AND sender_id=r.buyer_id
         ORDER BY created_at DESC, id DESC LIMIT 1) AS buyer_name
      FROM rooms r JOIN products p ON p.id=r.product_id
      JOIN messages m ON m.id=(
        SELECT id FROM messages WHERE product_id=r.product_id AND buyer_id=r.buyer_id
        ORDER BY created_at DESC, id DESC LIMIT 1
      )
      ORDER BY last_message DESC, p.id, r.buyer_id`).bind(user,user).all();
    return reply(results);
  }
  if(path==="/api/upload"&&request.method==="POST"){
    let mime=(request.headers.get("content-type")||"").split(";")[0].toLowerCase();
    const length=request.headers.get("content-length");
    const tooLarge=()=>reply({error:"檔案超過 80 MB，請先壓縮後再上傳"},413);
    let size, body;
    if(mime==="multipart/form-data"){
      if(Number(length)>maxMediaBytes+multipartOverhead) return tooLarge();
      const form=await request.formData().catch(()=>null);
      const file=form?.get("file");
      if(!file||typeof file.stream!=="function"||!file.name) return reply({error:"沒有選擇檔案"},400);
      mime=file.type;
      size=file.size;
      body=file;
    }else{
      const declared=request.headers.get("x-upload-size");
      if(!/^\d{1,15}$/.test(length??declared??"")) return reply({error:"缺少有效的檔案大小，請重新選擇"},400);
      size=Number(length??declared);
      if(declared!==null&&(!/^\d{1,15}$/.test(declared)||Number(declared)!==size)){
        return reply({error:"上傳檔案大小不一致，請重新選擇"},400);
      }
      body=request.body;
    }
    if(!Object.hasOwn(allowedMedia,mime)) return reply({error:"僅支援 JPG、PNG、WebP、GIF、MP4、WebM 或 MOV"},415);
    if(size>maxMediaBytes) return tooLarge();
    if(!size||!body) return reply({error:"檔案是空的，請重新選擇"},400);
    const key=`${crypto.randomUUID()}.${allowedMedia[mime]}`;
    const options={httpMetadata:{contentType:mime}};
    if(length===null&&body===request.body){
      // R2 needs a known length even when a proxy strips Content-Length.
      const stream=new FixedLengthStream(size);
      await Promise.all([body.pipeTo(stream.writable),env.BUCKET.put(key,stream.readable,options)]);
    }else{
      await env.BUCKET.put(key,body,options);
    }
    return reply({url:`/uploads/${key}`,media_type:mime.startsWith("video/")?"video":"image"});
  }
  return new Response("Not found",{status:404});
}

export default {async fetch(request,env){try{return await route(request,env)}catch(error){console.error("Request failed",error);return reply({error:"伺服器暫時無法處理，請稍後再試"},500)}}};
