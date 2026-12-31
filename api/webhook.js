// Vercel Serverless - Webhook Telegram @WurusMiningBot
// Env var en Vercel: TELEGRAM_BOT_TOKEN (no poner el token en el código)
export default async function handler(req, res){
  if(req.method !== 'POST'){ return res.status(200).json({ ok: true, bot: '@WurusMiningBot' }); }
  try{
    const update = req.body || {};
    const msg = update.message;
    if(msg && msg.chat && msg.chat.id){
      const token = process.env.TELEGRAM_BOT_TOKEN;
      if(token){
        const text = 'Bienvenido a WURUS ONLINE. Abrí la Mini App para minar WURUS.';
        await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: msg.chat.id, text: text })
        });
      }
    }
    return res.status(200).json({ ok: true });
  }catch(e){ return res.status(200).json({ ok: true }); }
}
