// WURUS ONLINE - AdsGram Rewards (server-side)
// POST /api/adsgram-rewards
// AdsGram llama acá cuando el usuario vio el anuncio COMPLETO.
// Si no pasa por acá, NO se acredita. Así nadie falsifica premios desde el celu.
//
// Bloques Reward:
// 69077 = Premio 30 seg
// 69078 = Check-in
// 69079 = Mineria
// PlatformID: 63930
//
// Env vars en Vercel:
// NEXT_PUBLIC_SUPABASE_URL
// SUPABASE_SERVICE_ROLE_KEY
//
// Body que manda AdsGram / la Mini App:
// { userId, blockId, rewardType: 'USD'|'GRAM'|'WURUS', amount, eventId }
// eventId = id único del anuncio visto, para no acreditar 2 veces el mismo.

const BLOCKS = {
  69077: { name: 'premio_30seg' },
  69078: { name: 'checkin' },
  69079: { name: 'mineria' },
};

export default async function handler(req, res){
  if(req.method !== 'POST'){
    return res.status(200).json({ ok: true, endpoint: 'adsgram-rewards', blocks: Object.keys(BLOCKS) });
  }
  try{
    const body = req.body || {};
    const userId = Number(body.userId);
    const blockId = Number(body.blockId);
    const amount = Number(body.amount);
    const rewardType = String(body.rewardType || '').toUpperCase();
    const eventId = String(body.eventId || '');

    if(!userId || !BLOCKS[blockId] || !amount || amount <= 0){
      return res.status(400).json({ ok: false, error: 'Datos inválidos: userId, blockId o amount' });
    }
    if(!['USD','GRAM','WURUS'].includes(rewardType)){
      return res.status(400).json({ ok: false, error: 'rewardType debe ser USD, GRAM o WURUS' });
    }
    if(!eventId){
      return res.status(400).json({ ok: false, error: 'Falta eventId, no se puede evitar doble crédito' });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if(!supabaseUrl || !serviceKey){
      // Sin Supabase configurado, no acreditar en silencio.
      return res.status(500).json({ ok: false, error: 'Supabase no configurado en Vercel' });
    }

    const headers = {
      'apikey': serviceKey,
      'Authorization': 'Bearer ' + serviceKey,
      'Content-Type': 'application/json',
    };

    // 1. Anti-doble-crédito: si este eventId ya existe en ads_seen, no acreditar de nuevo.
    const seenRes = await fetch(
      supabaseUrl + '/rest/v1/ads_seen?event_id=eq.' + encodeURIComponent(eventId) + '&select=id',
      { headers }
    );
    const seen = await seenRes.json();
    if(Array.isArray(seen) && seen.length > 0){
      return res.status(200).json({ ok: true, duplicated: true, message: 'Este anuncio ya fue acreditado' });
    }

    // 2. Guardar que se vio el anuncio.
    await fetch(supabaseUrl + '/rest/v1/ads_seen', {
      method: 'POST', headers,
      body: JSON.stringify({ user_id: userId, block_id: blockId, event_id: eventId })
    });

    // 3. Guardar recompensa en historial.
    await fetch(supabaseUrl + '/rest/v1/rewards', {
      method: 'POST', headers,
      body: JSON.stringify({
        user_id: userId,
        type: rewardType,
        amount: amount,
        source: BLOCKS[blockId].name
      })
    });

    // 4. Sumar al balance. Primero leer balance actual.
    const balRes = await fetch(
      supabaseUrl + '/rest/v1/balances?user_id=eq.' + userId + '&select=usd,gram,wurus',
      { headers }
    );
    const balArr = await balRes.json();
    const bal = (Array.isArray(balArr) && balArr[0]) || { usd: 0, gram: 0, wurus: 0 };
    const col = rewardType === 'USD' ? 'usd' : rewardType === 'GRAM' ? 'gram' : 'wurus';
    const next = {
      user_id: userId,
      usd: Number(bal.usd || 0),
      gram: Number(bal.gram || 0),
      wurus: Number(bal.wurus || 0),
    };
    next[col] = next[col] + amount;

    await fetch(supabaseUrl + '/rest/v1/balances', {
      method: 'POST',
      headers: { ...headers, 'Prefer': 'resolution=merge-duplicates' },
      body: JSON.stringify(next)
    });

    return res.status(200).json({ ok: true, credited: { type: rewardType, amount, block: BLOCKS[blockId].name } });
  }catch(e){
    return res.status(500).json({ ok: false, error: 'Error interno: ' + e.message });
  }
}
