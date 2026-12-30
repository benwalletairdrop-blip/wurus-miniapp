// WURUS ONLINE - Supabase cliente
// Las llaves van en Vercel > Settings > Environment Variables, NUNCA en el código.
// NEXT_PUBLIC_SUPABASE_URL
// NEXT_PUBLIC_SUPABASE_ANON_KEY
export const SUPABASE_URL = (typeof process !== 'undefined' && process.env && process.env.NEXT_PUBLIC_SUPABASE_URL) || '';
export const SUPABASE_ANON_KEY = (typeof process !== 'undefined' && process.env && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) || '';
export function supabaseHeaders(){
  return { 'apikey': SUPABASE_ANON_KEY, 'Authorization': 'Bearer ' + SUPABASE_ANON_KEY, 'Content-Type': 'application/json' };
}
export async function supabaseGet(table, query){
  const res = await fetch(SUPABASE_URL + '/rest/v1/' + table + (query ? '?' + query : ''), { headers: supabaseHeaders() });
  if(!res.ok) throw new Error('Supabase error ' + res.status);
  return res.json();
}
export async function supabaseUpsert(table, row){
  const res = await fetch(SUPABASE_URL + '/rest/v1/' + table, {
    method: 'POST', headers: { ...supabaseHeaders(), 'Prefer': 'resolution=merge-duplicates' }, body: JSON.stringify(row)
  });
  if(!res.ok) throw new Error('Supabase error ' + res.status);
  return res.json();
}
