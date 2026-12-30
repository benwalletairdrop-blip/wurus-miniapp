import { createClient } from '@supabase/supabase-js'
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
export default async function handler(req,res){
 const {telegram_id,username,first_name,referrer}=req.body||{}
 if(!telegram_id) return res.status(400).json({ok:false})
 const {data:existing}=await supabase.from('users').select('*').eq('telegram_id',telegram_id).single()
 if(existing) return res.json({ok:true,user:existing})
 const referral_code='WURUS-'+telegram_id
 const {data,error}=await supabase.from('users').insert({telegram_id,username,first_name,referrer_telegram_id:referrer||null,referral_code}).select().single()
 if(error) return res.status(500).json({ok:false,error:error.message})
 if(referrer && referrer!==telegram_id){
   await supabase.rpc('register_referral',{p_referrer:Number(referrer),p_referred:Number(telegram_id)})
 }
 return res.json({ok:true,user:data})
}
