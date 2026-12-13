import type { SpeechPreparationState, SpeechProvider, SpeechProviderId } from '@deepseek-ai/dsh-experimental-speech-to-text'
import { validateWave } from '@deepseek-ai/dsh-experimental-speech-to-text/wave'
import type { EarsSettings } from '../config.js'
import { Qwen3RealtimeAsrSession, type Qwen3Runtime } from './qwen3-runtime.js'

export function recognitionSession(runtime: Qwen3Runtime, settings: EarsSettings) {
  return new Qwen3RealtimeAsrSession(runtime, settings.localQwenModel, settings.localQwenIdleTtlMinutes, settings.localQwenPrompt)
}

/** Bridge the optional DSH dictation service to the same worker that serves live revisions. */
export function qwenProvider(runtime: Qwen3Runtime, settings: () => EarsSettings): SpeechProvider {
  let state: SpeechPreparationState = { phase: 'checking', startedAt: Date.now() }
  let revision = 0
  const listeners = new Set<() => void>()
  const publish = (next: SpeechPreparationState) => {
    state = next
    for (const notify of listeners) notify()
  }
  const refresh = async () => {
    const current = ++revision
    try {
      const config = settings()
      const status = await runtime.state(config.localQwenModel, config.localQwenIdleTtlMinutes)
      if (current !== revision) return
      if (!status.supported) publish({ phase: 'failed', message: 'Qwen3-ASR MLX requires Apple Silicon macOS.' })
      else if (status.downloading) publish({ phase: 'downloading', resource: status.phase === 'runtime' ? 'MLX' : config.localQwenModel, step: 'model', completedBytes: 0 })
      else if (status.loaded) publish({ phase: 'ready' })
      else if (status.downloaded && status.runtimeInstalled) publish({ phase: 'standby' })
      else if (status.error) publish({ phase: 'failed', message: 'Qwen3-ASR installation failed. Check Ears settings.' })
      else publish({ phase: 'unprepared' })
    } catch {
      if (current === revision) publish({ phase: 'failed', message: 'Could not inspect the Qwen3-ASR installation.' })
    }
  }
  let start: Promise<unknown> | undefined
  let startingModel: string | undefined
  return {
    info: { id: 'qwen3-asr-mlx' as SpeechProviderId, name: 'Qwen3-ASR MLX', location: 'host-local', languages: ['auto'] },
    preparation: {
      snapshot: () => state,
      subscribe(listener) {
        listeners.add(listener)
        const unsubscribe = runtime.onChange(refresh)
        void refresh()
        return () => { unsubscribe(); listeners.delete(listener); if (!listeners.size) revision++ }
      },
      prepare() {
        if (start || state.phase === 'downloading') return
        startingModel = settings().localQwenModel
        start = runtime.download(startingModel).then(refresh, () => {
          publish({ phase: 'failed', message: 'Could not start Qwen3-ASR installation.' })
        }).finally(() => { start = undefined; startingModel = undefined })
      },
      async cancel() {
        const target = startingModel ?? settings().localQwenModel
        await start
        await runtime.cancelDownload(target)
        await refresh()
      }
    },
    async transcribe({ audio }, signal) {
      signal.throwIfAborted()
      const config = settings()
      const audioSeconds = validateWave(audio, config.maxRecordingSeconds)
      const session = recognitionSession(runtime, config)
      const started = performance.now()
      try {
        await session.open(signal)
        // DSH validates a fixed 44-byte header. Each worker request accepts at most one second.
        for (let offset = 44; offset < audio.length; offset += 32000) {
          await session.sendAudio(audio.subarray(offset, offset + 32000), signal)
        }
        const text = await session.finish(signal)
        signal.throwIfAborted()
        return { text: text.trim(), audioSeconds, inferenceSeconds: (performance.now() - started) / 1000 }
      } finally { session.close() }
    }
  }
}
