import { afterEach, describe, expect, it, vi } from 'vitest'
import { Mpv } from '../src/main/mpv'
afterEach(() => vi.useRealTimers())
describe('MPV load readiness', () => {
  it('waits for file-loaded, not just command acceptance', async () => {
    const mpv = new Mpv(); vi.spyOn(mpv, 'command').mockResolvedValue(undefined)
    let ready = false
    const result = mpv.load('https://example.test/audio', { start: '50' }).then(() => { ready = true })
    await Promise.resolve(); await Promise.resolve(); expect(ready).toBe(false)
    mpv.emit('event', { event: 'file-loaded' }); await result
    expect(ready).toBe(true); expect(mpv.listenerCount('event')).toBe(0)
  })
  it('allows cold Downtify cache preparation past 20 seconds but remains cancellable',async()=>{
    vi.useFakeTimers()
    const mpv=new Mpv();vi.spyOn(mpv,'command').mockResolvedValue(undefined)
    let ready=false
    const result=mpv.load('http://127.0.0.1/temporary-stream',{},125000).then(()=>{ready=true})
    await vi.advanceTimersByTimeAsync(25000);expect(ready).toBe(false)
    mpv.emit('event',{event:'file-loaded'});await result;expect(ready).toBe(true)
    const cancelled=mpv.load('http://127.0.0.1/another-stream',{},125000)
    const rejected=expect(cancelled).rejects.toThrow('cancelled');mpv.cancelLoad();await rejected
    expect(mpv.listenerCount('event')).toBe(0)
  })
  it.each(['audiobook','podcast-episode'])('retains the standard bounded load deadline for %s',async kind=>{
    vi.useFakeTimers();const mpv=new Mpv();vi.spyOn(mpv,'command').mockResolvedValue(undefined)
    const result=mpv.load('https://fixture.invalid/'+kind,{})
    const rejected=expect(result).rejects.toThrow('20 seconds')
    await vi.advanceTimersByTimeAsync(20001);await rejected
  })
  it('fails explicitly when decoding fails after command acceptance', async () => {
    const mpv = new Mpv(); vi.spyOn(mpv, 'command').mockResolvedValue(undefined)
    const result = mpv.load('https://example.test/audio', {})
    mpv.emit('event', { event: 'end-file', reason: 'error' })
    await expect(result).rejects.toThrow(/could not open/)
    expect(mpv.listenerCount('event')).toBe(0)
  })
})
