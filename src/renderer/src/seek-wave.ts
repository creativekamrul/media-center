/** Decorative waves in screen pixels, independent of decoded audio samples. */
export function waveHeight(x:number,end:number,time:number,layer:number){
 if(x<=0||x>=end)return 0
 const smooth=(n:number)=>{const t=Math.min(1,Math.max(0,n/36));return t*t*(3-2*t)}
 const k=2*Math.PI/[224,158,118][layer],speed=[.58,-.81,1.04][layer],phase=layer*2.1
 const signal=.62*Math.sin(x*k+time*speed+phase)+.38*Math.sin(x*k*1.91-time*speed*.7+phase*1.7)
 return smooth(x)*smooth(end-x)*Math.pow((signal+1)/2,2)*[25,18,11][layer]
}
export function coverSeekPalette(pixels:ArrayLike<number>){
 const bins=new Map<number,{r:number;g:number;b:number;weight:number}>()
 for(let i=0;i+3<pixels.length;i+=4){const r=pixels[i],g=pixels[i+1],b=pixels[i+2],a=pixels[i+3]/255,max=Math.max(r,g,b),min=Math.min(r,g,b);if(a<.5||max<25||min>235)continue;const weight=a*(.15+(max-min)/255),key=(r>>5)*64+(g>>5)*8+(b>>5),old=bins.get(key)??{r:0,g:0,b:0,weight:0};old.r+=r*weight;old.g+=g*weight;old.b+=b*weight;old.weight+=weight;bins.set(key,old)}
 const best=[...bins.values()].sort((a,b)=>b.weight-a.weight)[0];if(!best)return undefined
 const rgb=[best.r,best.g,best.b].map(v=>Math.round(v/best.weight)),mix=(amount:number)=>`rgb(${rgb.map(v=>Math.round(v+(255-v)*amount)).join(' ')})`
 return {accent:mix(.2),soft:mix(.6)}
}
