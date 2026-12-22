import {useEffect,useRef} from 'react'
import {waveHeight} from './seek-wave'
export function SeekWaves({fraction,advancing,motion}:{fraction:number;advancing:boolean;motion:boolean}){
 const canvas=useRef<HTMLCanvasElement>(null),latest=useRef(fraction),clock=useRef(0);latest.current=fraction
 const drawRef=useRef<()=>void>(()=>{})
 useEffect(()=>{
  const el=canvas.current!,ctx=el.getContext('2d');if(!ctx)return
  const draw=()=>{const width=el.clientWidth,height=el.clientHeight,dpr=Math.min(2,devicePixelRatio||1);if(!width||!height)return;if(el.width!==Math.round(width*dpr)||el.height!==Math.round(height*dpr)){el.width=Math.round(width*dpr);el.height=Math.round(height*dpr)}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);const end=width*Math.min(1,Math.max(0,latest.current));if(end<1)return;ctx.fillStyle=getComputedStyle(el).color;const step=Math.max(3,width/600);for(let layer=0;layer<3;layer++){ctx.globalAlpha=[.35,.55,.85][layer];ctx.beginPath();ctx.moveTo(0,height);for(let x=0;x<end;x+=step)ctx.lineTo(x,height-waveHeight(x,end,clock.current,layer)*height/30);ctx.lineTo(end,height);ctx.closePath();ctx.fill()}ctx.globalAlpha=1}
  drawRef.current=draw;const observer=new ResizeObserver(draw);observer.observe(el);const colors=new MutationObserver(draw),root=el.closest('.immersive-player');if(root)colors.observe(root,{attributes:true,attributeFilter:['style']});draw();return()=>{observer.disconnect();colors.disconnect();drawRef.current=()=>{}}
 },[])
 useEffect(()=>{if(!advancing||!motion||matchMedia('(prefers-reduced-motion: reduce)').matches)drawRef.current()},[fraction,advancing,motion])
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)');let frame=0,last=0;const tick=(now:number)=>{if(now-last>=33){if(last)clock.current+=Math.min(.1,(now-last)/1000);last=now;drawRef.current()}frame=requestAnimationFrame(tick)};const update=()=>{cancelAnimationFrame(frame);last=0;if(advancing&&motion&&!media.matches&&!document.hidden)frame=requestAnimationFrame(tick);else drawRef.current()};media.addEventListener('change',update);document.addEventListener('visibilitychange',update);update();return()=>{cancelAnimationFrame(frame);media.removeEventListener('change',update);document.removeEventListener('visibilitychange',update)}},[advancing,motion])
 return <div className="seek-waves" aria-hidden="true"><canvas ref={canvas}/></div>
}
