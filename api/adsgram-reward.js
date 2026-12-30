import { createClient } from '@supabase/supabase-js'
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
export default async function handler(req,res){
 const {userId,block}=req.query
 const telegramId=Number(userId)
 if(!telegramId||!block) return res.status(400).json({ok:false})
 const {data:user}=await supabase.from('users').select('*').eq('telegram_id',telegramId).single()
 if(!user) return res.status(404).json({ok:false})
 if(block==='premio30'){
   const premios=[{type:'USD',amount:0.01},{type:'GRAM',amount:0.005},{type:'WURUS',amount:0.08}]
   const premio=premios[Math.floor(Math.random()*premios.length)]
   await supabase.rpc('add_balance',{p_telegram_id:telegramId,p_currency:premio.type,p_amount:premio.amount,p_type:'reward_bubble',p_description:'Premio burbuja 30 seg'})
   await supabase.from('mining_claims').insert({telegram_id:telegramId,reward_type:premio.type,reward_amount:premio.amount,ad_watched:true,source:'bubble_30s'})
   return res.json({ok:true,premio})
 }
 if(block==='checkin'){
   let {data:prog}=await supabase.from('checkin_progress').select('*').eq('telegram_id',telegramId).single()
   if(!prog){await supabase.from('checkin_progress').insert({telegram_id:telegramId,current_day:1,streak:0}); prog={current_day:1,streak:0}}
   const rec=[{day:1,type:'WURUS',amount:0.10},{day:2,type:'USD',amount:0.02},{day:3,type:'GRAM',amount:0.05},{day:4,type:'WURUS',amount:0.20},{day:5,type:'USD',amount:0.03},{day:6,type:'GRAM',amount:0.10},{day:7,type:'WURUS',amount:1.00}]
   const hoy=rec.find(r=>r.day===prog.current_day)||rec[0]
   await supabase.rpc('add_balance',{p_telegram_id:telegramId,p_currency:hoy.type,p_amount:hoy.amount,p_type:'checkin',p_description:`Check-in Dia ${hoy.day}`})
   await supabase.from('checkins').insert({telegram_id:telegramId,checkin_date:new Date().toISOString().slice(0,10),day_number:hoy.day,reward_type:hoy.type,reward_amount:hoy.amount,ad_watched:true})
   const nextDay=hoy.day>=7?1:hoy.day+1
   await supabase.from('checkin_progress').update({current_day:nextDay,streak:(prog.streak||0)+1,last_checkin_date:new Date().toISOString().slice(0,10)}).eq('telegram_id',telegramId)
   return res.json({ok:true,premio:hoy})
 }
 if(block==='mineria24h'){
   const endsAt=new Date(Date.now()+24*60*60*1000).toISOString()
   await supabase.from('mining_sessions').insert({telegram_id:telegramId,ends_at:endsAt,reward_wurus:2,status:'active'})
   return res.json({ok:true,ends_at:endsAt})
 }
 return res.status(400).json({ok:false})
}
