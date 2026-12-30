// Vercel Serverless - Ranking real - V4
// Una sola tabla: ranking(user_id bigint, username, first_name, total_wurus). Sin FK, sin join.
// Env vars: NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
export default async function handler(req, res){
  const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!URL || !KEY) return res.status(500).json({ ok:false, error:'Falta NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en Vercel > Settings > Environment Variables. Revisa que esten en Production y hace Redeploy.' });
  const H = { 'apikey': KEY, 'Authorization': 'Bearer '+KEY, 'Content-Type': 'application/json' };
  async function sb(path, opts){
    const r = await fetch(URL+'/rest/v1/'+path, { headers:H, ...(opts||{}) });
    const txt = await r.text();
    let j=null; try{ j=JSON.parse(txt) }catch(e){}
    if(!r.ok) throw new Error('Supabase '+r.status+': '+(j&&j.message ? j.message : txt.slice(0,200)));
    return j;
  }
  try{
    if(req.method==='POST'){
      const { id, username, first_name, wurus } = req.body || {};
      if(!id) return res.status(400).json({ ok:false, error:'Falta id' });
      const nid = Number(id), w = Number(wurus||0);
      let existing = [];
      try{ existing = await sb('ranking?user_id=eq.'+nid+'&select=total_wurus'); }catch(e){ existing=[]; }
      if(!existing || existing.length===0){
        await sb('ranking', { method:'POST', headers:{...H,'Prefer':'resolution=merge-duplicates'}, body: JSON.stringify({ user_id:nid, username: username||null, first_name: first_name||null, total_wurus: w }) });
      } else {
        const upd = { username: username||null, first_name: first_name||null, updated_at: new Date().toISOString() };
        if(w > Number(existing[0].total_wurus||0)) upd.total_wurus = w;
        await sb('ranking?user_id=eq.'+nid, { method:'PATCH', headers:H, body: JSON.stringify(upd) });
      }
      return res.status(200).json({ ok:true });
    }
    const rows = await sb('ranking?select=user_id,username,first_name,total_wurus&order=total_wurus.desc&limit=5');
    const top = (rows||[]).map(r=>({ total_wurus: r.total_wurus, users: { username: r.username, first_name: r.first_name } }));
    let me = null;
    const meId = req.query.userId;
    if(meId){
      const all = await sb('ranking?select=user_id,total_wurus&order=total_wurus.desc&limit=1000');
      const idx = (all||[]).findIndex(r=>String(r.user_id)===String(meId));
      if(idx>=0) me = { position: idx+1, total: Number(all[idx].total_wurus) };
    }
    return res.status(200).json({ ok:true, top, me });
  }catch(e){ return res.status(500).json({ ok:false, error: String(e && e.message || e) }); }
}
