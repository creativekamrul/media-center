import {describe,it,expect} from 'vitest'
import {waveHeight,coverSeekPalette} from '../src/renderer/src/seek-wave'
describe('generated seek waves',()=>{
 it('grows the played interval without stretching existing hills',()=>{for(let layer=0;layer<3;layer++){expect(waveHeight(120,360,2,layer)).toBeCloseTo(waveHeight(120,720,2,layer),10);expect(waveHeight(120,720,2,layer)).not.toBeCloseTo(waveHeight(120,720,3,layer),4)}})
 it('returns to the baseline at both ends at every animation phase',()=>{for(const end of [0,8,100,2400])for(const time of [0,.5,8])for(let layer=0;layer<3;layer++){expect(waveHeight(0,end,time,layer)).toBe(0);expect(waveHeight(end,end,time,layer)).toBe(0);expect(waveHeight(end+5,end,time,layer)).toBe(0)}})
 it('follows different artwork colors and ignores transparent pixels',()=>{const red=coverSeekPalette([220,30,20,255,0,0,255,0]),blue=coverSeekPalette([20,40,220,255]);expect(red).toBeDefined();expect(blue).toBeDefined();expect(red!.accent).not.toBe(blue!.accent);expect(red).toEqual(coverSeekPalette([220,30,20,255]));expect(coverSeekPalette([0,0,0,0])).toBeUndefined()})
})
