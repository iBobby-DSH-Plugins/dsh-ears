import { Context } from '@deepseek-ai/cordis'
import SpeechToText from '@deepseek-ai/dsh-experimental-speech-to-text'
import { afterEach, expect, it, vi } from 'vitest'
import { DEFAULT_EARS_SETTINGS } from '../src/config.js'
import { Qwen3Runtime } from '../src/asr/qwen3-runtime.js'
import { qwenProvider } from '../src/asr/speech-provider.js'

function wave(samples: number) {
  const data = Buffer.alloc(44 + samples * 2)
  data.write('RIFF')
  data.writeUInt32LE(data.length - 8, 4)
  data.write('WAVEfmt ', 8)
  data.writeUInt32LE(16, 16)
  data.writeUInt16LE(1, 20)
  data.writeUInt16LE(1, 22)
  data.writeUInt32LE(16000, 24)
  data.writeUInt32LE(32000, 28)
  data.writeUInt16LE(2, 32)
  data.writeUInt16LE(16, 34)
  data.write('data', 36)
  data.writeUInt32LE(samples * 2, 40)
  if (samples) data.writeInt16LE(-123, data.length - 2)
  return data
}

function fixture() {
  const runtime = new Qwen3Runtime()
  const config = { ...DEFAULT_EARS_SETTINGS, localQwenPrompt: 'context', maxRecordingSeconds: 2 }
  const status = { supported: true, runtimeInstalled: true, downloaded: true, downloading: false,
    phase: 'idle' as const, progress: null, loaded: false, activeSessions: 0, expiresAt: null, ttlMinutes: 60, error: null }
  vi.spyOn(runtime, 'state').mockResolvedValue(status)
  vi.spyOn(runtime, 'open').mockResolvedValue('session')
  vi.spyOn(runtime, 'feed').mockResolvedValue({ text: 'interim', final: false })
  vi.spyOn(runtime, 'finish').mockResolvedValue('  final  ')
  vi.spyOn(runtime, 'release').mockImplementation(() => {})
  const provider = qwenProvider(runtime, () => config)
  return { runtime, config, status, provider }
}
afterEach(() => vi.restoreAllMocks())

it('registers with DSH, follows cold and warm readiness, and transcribes one ordered WAV', async () => {
  const ctx = new Context()
  try {
    await ctx.plugin(SpeechToText, { defaultProvider: 'qwen3-asr-mlx', language: 'auto' })
    const service = ctx.speechToText
    const { provider, runtime, config, status } = fixture()
    const remove = service.register(provider)
    await vi.waitFor(() => expect(service.snapshot().providers[0]?.preparation.phase).toBe('standby'))
    expect(service.snapshot().selection.providerId).toBe('qwen3-asr-mlx')
    status.loaded = true
    runtime.changed()
    await vi.waitFor(() => expect(service.snapshot().providers[0]?.preparation.phase).toBe('ready'))
    const spec = service.resolve({ audio: wave(16001) })
    const result = await service.transcribe(spec, new AbortController().signal)
    expect(result.text).toBe('final')
    expect(result.audioSeconds).toBe(16001 / 16000)
    expect(runtime.open).toHaveBeenCalledWith(config.localQwenModel, config.localQwenIdleTtlMinutes, 'context')
    expect(vi.mocked(runtime.feed).mock.calls.map(([, chunk]) => chunk.length)).toEqual([32000, 2])
    expect(runtime.feed).toHaveBeenLastCalledWith('session', Buffer.from([133, 255]))
    await remove()
    expect(service.listProviders()).toEqual([])
    await expect(service.transcribe(spec, new AbortController().signal)).rejects.toThrow(/no longer registered/)
  } finally { await ctx.fiber.dispose() }
})

it('rejects invalid, empty or oversized audio before starting a model', async () => {
  const { provider, runtime } = fixture()
  for (const audio of [wave(0), wave(32001), wave(100).subarray(1)]) {
    await expect(provider.transcribe({ audio, language: 'auto' }, new AbortController().signal)).rejects.toThrow()
  }
  expect(runtime.open).not.toHaveBeenCalled()
})

it('stops feeding and releases the worker when a recording is cancelled', async () => {
  const { provider, runtime } = fixture()
  const controller = new AbortController()
  vi.mocked(runtime.feed).mockImplementationOnce(async () => {
    controller.abort()
    return { text: 'discard', final: false }
  })
  await expect(provider.transcribe({ audio: wave(32000), language: 'auto' }, controller.signal)).rejects.toThrow()
  expect(runtime.feed).toHaveBeenCalledOnce()
  expect(runtime.release).toHaveBeenCalledWith('session')
  expect(runtime.finish).not.toHaveBeenCalled()
})

it('shares one explicit preparation and cancels the model that was requested', async () => {
  const { provider, runtime, config, status } = fixture()
  status.downloaded = false
  vi.spyOn(runtime, 'download').mockResolvedValue(status)
  vi.spyOn(runtime, 'cancelDownload').mockResolvedValue(status)
  const prep = provider.preparation!
  const unsubscribe = prep.subscribe(vi.fn())
  expect(runtime.download).not.toHaveBeenCalled()
  prep.prepare()
  prep.prepare()
  const original = config.localQwenModel
  config.localQwenModel = '0.6b-8bit'
  await prep.cancel()
  expect(runtime.download).toHaveBeenCalledExactlyOnceWith(original)
  expect(runtime.cancelDownload).toHaveBeenCalledExactlyOnceWith(original)
  unsubscribe()
})
