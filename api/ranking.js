// Vercel Serverless - Ranking real desde Supabase - V2 robusto
// Env vars en Vercel: NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
export default async function handler(req, res){
  const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!URL || !KEY) return res.status(500).json({ ok:false, error:'Falta NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en Vercel > Settings > Environment Variables. Revisá que estén en Production y hacé Redeploy.' });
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
      await sb('users', { method:'POST', headers:{...H,'Prefer':'resolution=merge-duplicates'}, body: JSON.stringify({ id:nid, username: username||null, first_name: first_name||null }) });
      // No pisar nunca un total mayor con un 0: si ya existe, solo subir si el nuevo es mayor
      let existing = [];
      try{ existing = await sb('ranking?user_id=eq.'+nid+'&select=total_wurus'); }catch(e){ existing=[]; }
      if(!existing || existing.length===0){
        await sb('ranking', { method:'POST', headers:{...H,'Prefer':'resolution=merge-duplicates'}, body: JSON.stringify({ user_id:nid, total_wurus: w }) });
      } else if(w > Number(existing[0].total_wurus||0)){
        await sb('ranking?user_id=eq.'+nid, { method:'PATCH', headers:H, body: JSON.stringify({ total_wurus: w, updated_at: new Date().toISOString() }) });
      }
      return res.status(200).json({ ok:true });
    }
    // GET: 1) ranking solo, 2) usuarios por separado, 3) unir en JS (sin join de PostgREST)
    const rows = await sb('ranking?select=user_id,total_wurus&order=total_wurus.desc&limit=5');
    let top = [];
    if(rows && rows.length){
      const ids = rows.map(r=>r.user_id).join(',');
      let users = [];
      try{ users = await sb('users?id=in.('+ids+')&select=id,username,first_name'); }catch(e){ users=[]; }
      const byId = {}; (users||[]).forEach(u=>{ byId[String(u.id)] = u; });
      top = rows.map(r=>({ total_wurus: r.total_wurus, users: byId[String(r.user_id)] || null }));
    }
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
