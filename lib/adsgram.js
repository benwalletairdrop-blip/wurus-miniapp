export const ADSGRAM_BLOCKS={premio30:69077,checkin:69078,mineria24h:69079}
export function showAdsGram(blockId){
 return new Promise((resolve,reject)=>{
  if(!window.Adsgram) return reject('AdsGram no cargo')
  const c=window.Adsgram.init({blockId:String(blockId)})
  c.show().then(()=>resolve(true)).catch(reject)
 })
}
