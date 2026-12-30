// WURUS ONLINE - AdsGram
// Platform: WURUS PlatformID 63930
// Bloques Reward: Premio 30 seg 69077, Check-in 69078, Mineria 69079
// Estado: en moderación hasta que AdsGram los apruebe. Mientras tanto el index.html usa anuncio de prueba de 5 seg.
export const ADSGRAM_BLOCKS = { premio: 69077, checkin: 69078, mineria: 69079 };
export function showRewardAd(blockId){
  return new Promise(function(resolve){
    try{
      if(window.Adsgram){
        window.Adsgram.init({ blockId: String(blockId) }).show().then(function(){ resolve(true); }).catch(function(){ resolve(false); });
        return;
      }
    }catch(e){}
    resolve(false);
  });
}
