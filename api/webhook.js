// Vercel Serverless - Webhook @WurusMiningBot - Bienvenida con imagen + botón Entrar
// Env vars en Vercel: TELEGRAM_BOT_TOKEN, APP_URL (ej https://wurus-miniapp.vercel.app),
// NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (opcional, para buscar quién invitó)
export default async function handler(req, res){
  if(req.method !== 'POST'){ return res.status(200).json({ ok:true, bot:'@WurusMiningBot' }); }
  try{
    const update = req.body || {};
    const msg = update.message;
    if(!msg || !msg.chat || !msg.chat.id) return res.status(200).json({ ok:true });
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if(!token) return res.status(200).json({ ok:true, error:'Falta TELEGRAM_BOT_TOKEN' });
    const API = 'https://api.telegram.org/bot'+token;
    const chatId = msg.chat.id;
    const text0 = (msg.text||'').trim();
    const from = msg.from || {};
    const myName = from.first_name || 'Miner@';
    const APP_URL = (process.env.APP_URL||'https://wurus-miniapp.vercel.app').replace(/\/$/,'');
    // 1) ¿Viene por link de invitado? /start ref_123456  o  /start 123456
    let refId = null;
    const m = text0.match(/^\/start(?:\s+|_)?(?:ref_)?(\d+)/);
    if(m) refId = m[1];
    // No auto-invitarse
    if(refId && String(refId)===String(from.id)) refId = null;
    // 2) Buscar nombre de quien invitó en Supabase (tabla ranking)
    let inviterName = null;
    if(refId){
      try{
        const URL = process.env.NEXT_PUBLIC_SUPABASE_URL, KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
        if(URL && KEY){
          const r = await fetch(URL+'/rest/v1/ranking?user_id=eq.'+refId+'&select=username,first_name', { headers:{ 'apikey':KEY, 'Authorization':'Bearer '+KEY } });
          const j = await r.json();
          if(j && j[0]) inviterName = j[0].username ? '@'+j[0].username : (j[0].first_name||null);
        }
      }catch(e){}
    }
    // 3) Solo responder a /start (si escribe otra cosa, no spamear)
    if(!text0.startsWith('/start') && text0!=='/start') return res.status(200).json({ ok:true, ignored:true });
    // 4) Texto de bienvenida
    const lineRef = refId
      ? `\uD83D\uDC4B ¡Ya sos uno de los nuestros, ${myName}!\n\nTe invitó ${inviterName||'un minero de WURUS'} y por entrar con su link, los dos suman.\n` 
      : `\uD83D\uDC4B ¡Bienvenid@ a WURUS ONLINE, ${myName}!\n\nYa sos uno de los nuestros.\n`;
    const caption = lineRef +
`\u2728 ¿Qué es WURUS?\n` +
`Miná WURUS, USD y GRAM desde tu celu, sin invertir.\n` +
`Completá tareas, mirá anuncios y subí en el ranking.\n\n` +
`\u26CF️ Empezás así:\n` +
`1️⃣ Tocá ENTRAR abajo\n` +
`2️⃣ Verificá tu cara y ganá +0.50 WURUS\n` +
`3️⃣ Activá la minería y ganá 2 WURUS cada 24h\n\n` +
`\uD83C\uDF81 Invitá a tus amigos y ganá +5% por cada uno, hasta 100 referidos.\n\n• WURUS v6`;
    const keyboard = { inline_keyboard: [
      [{ text:'\uD83D\uDE80 ENTRAR A WURUS ONLINE', web_app:{ url: APP_URL } }],
      [{ text:'\uD83D\uDC65 Invitar amigos', switch_inline_query: 'Unite a WURUS ONLINE y miná conmigo ⛏️' }],
      [{ text:'\uD83D\uDCE2 Ver mi Ranking', web_app:{ url: APP_URL } }]
    ]};
    // 5) Foto arriba + texto + botones (si la foto falla, manda solo texto)
    const photoUrl = APP_URL + '/api/welcome-image';
    let photoRes = await fetch(API+'/sendPhoto', { method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ chat_id: chatId, photo: photoUrl, caption: caption, parse_mode:'HTML', reply_markup: keyboard }) });
    if(!photoRes.ok){
      await fetch(API+'/sendMessage', { method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ chat_id: chatId, text: caption, reply_markup: keyboard }) });
    }
    return res.status(200).json({ ok:true, refId: refId||null });
  }catch(e){ return res.status(200).json({ ok:true }); }
}
