// Vercel Serverless - Ranking real desde Supabase
// Usa las Environment Variables de Vercel, NUNCA llaves en el código:
// NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY (solo en el servidor)
export default async function handler(req, res){
  const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!URL || !KEY) return res.status(500).json({ ok:false, error:'Falta NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en Vercel > Settings > Environment Variables' });
  const H = { 'apikey': KEY, 'Authorization': 'Bearer '+KEY, 'Content-Type': 'application/json' };
  try{
    if(req.method==='POST'){
      const { id, username, first_name, wurus } = req.body || {};
      if(!id) return res.status(400).json({ ok:false, error:'Falta id' });
      // 1) Crear / actualizar usuario con su nombre real de Telegram
      await fetch(URL+'/rest/v1/users', { method:'POST', headers:{...H,'Prefer':'resolution=merge-duplicates'}, body: JSON.stringify({ id:Number(id), username: username||null, first_name: first_name||null }) });
      // 2) Crear fila en ranking si no existe
      await fetch(URL+'/rest/v1/ranking', { method:'POST', headers:{...H,'Prefer':'resolution=merge-duplicates'}, body: JSON.stringify({ user_id:Number(id), total_wurus: Number(wurus||0) }) });
      // 3) Si ya tenía más, no bajarle el total: solo subir si el nuevo es mayor
      if(Number(wurus||0)>0){
        const cur = await (await fetch(URL+'/rest/v1/ranking?user_id=eq.'+id+'&select=total_wurus', {headers:H})).json();
        const old = Number(cur && cur[0] ? cur[0].total_wurus : 0);
        if(Number(wurus) > old) await fetch(URL+'/rest/v1/ranking?user_id=eq.'+id, { method:'PATCH', headers:H, body: JSON.stringify({ total_wurus: Number(wurus), updated_at: new Date().toISOString() }) });
      }
      return res.status(200).json({ ok:true });
    }
    // GET: top 5 + posición del que pide
    const top = await (await fetch(URL+'/rest/v1/ranking?select=total_wurus,users(username,first_name)&order=total_wurus.desc&limit=5', {headers:H})).json();
    const meId = req.query.userId;
    let me = null;
    if(meId){
      const all = await (await fetch(URL+'/rest/v1/ranking?select=user_id,total_wurus&order=total_wurus.desc&limit=1000', {headers:H})).json();
      const idx = (all||[]).findIndex(r=>String(r.user_id)===String(meId));
      if(idx>=0) me = { position: idx+1, total: Number(all[idx].total_wurus) };
    }
    return res.status(200).json({ ok:true, top: top||[], me });
  }catch(e){ return res.status(500).json({ ok:false, error: String(e && e.message || e) }); }
}
