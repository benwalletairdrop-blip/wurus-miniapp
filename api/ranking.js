// Vercel Serverless - Ranking real - V5
// Una sola consulta: Top y Vos salen de la misma lista, nunca discrepan
// Env vars: NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
export default async function handler(req, res){
  const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!URL || !KEY) return res.status(500).json({ ok:false, error:'Falta NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en Vercel' });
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
      const { id, username, first_name, wurus, reset } = req.body || {};
      if(reset){
        const nid = Number(id);
        if(!nid) return res.status(400).json({ ok:false, error:'Falta id' });
        let ex=[]; try{ ex = await sb('ranking?user_id=eq.'+nid+'&select=total_wurus'); }catch(e){ ex=[]; }
        if(!ex || ex.length===0){
          await sb('ranking', { method:'POST', headers:{...H,'Prefer':'resolution=merge-duplicates'}, body: JSON.stringify({ user_id:nid, username: username||null, first_name: first_name||null, total_wurus: 0 }) });
        } else {
          await sb('ranking?user_id=eq.'+nid, { method:'PATCH', headers:H, body: JSON.stringify({ total_wurus: 0, updated_at: new Date().toISOString() }) });
        }
        return res.status(200).json({ ok:true, reset:true });
      }
      if(!id) return res.status(400).json({ ok:false, error:'Falta id' });
      const nid = Number(id), w = Number(wurus||0);
      let existing = [];
      try{ existing = await sb('ranking?user_id=eq.'+nid+'&select=total_wurus'); }catch(e){ existing=[]; }
      if(!existing || existing.length===0){
        await sb('ranking', { method:'POST', headers:{...H,'Prefer':'resolution=merge-duplicates'}, body: JSON.stringify({ user_id:nid, username: username||null, first_name: first_name||null, total_wurus: w }) });
      } else {
        const upd = {};
        if(w > Number(existing[0].total_wurus||0)) upd.total_wurus = w;
        if(username) upd.username = username;
        if(first_name) upd.first_name = first_name;
        if(Object.keys(upd).length) { upd.updated_at = new Date().toISOString(); await sb('ranking?user_id=eq.'+nid, { method:'PATCH', headers:H, body: JSON.stringify(upd) }); }
      }
      return res.status(200).json({ ok:true });
    }
    const all = await sb('ranking?select=user_id,username,first_name,total_wurus&order=total_wurus.desc&limit=1000');
    const top = (all||[]).slice(0,5).map(r=>({ total_wurus: r.total_wurus, users:{ username: r.username||null, first_name: r.first_name||null } }));
    let me = null;
    const meId = req.query.userId;
    if(meId){
      const idx = (all||[]).findIndex(r=>String(r.user_id)===String(meId));
      if(idx>=0) me = { position: idx+1, total: Number(all[idx].total_wurus) };
    }
    return res.status(200).json({ ok:true, top, me });
  }catch(e){ return res.status(500).json({ ok:false, error: String(e && e.message || e) }); }
}
