import { expect, it, vi } from 'vitest'
import { apply } from '../src/client/index.js'
import { EarsSettingsSection } from '../src/client/settings.js'

vi.mock('../src/client/MicrophoneButton.js', () => ({ MicrophoneButton: vi.fn() }))
vi.mock('../src/client/VoiceRecognitionBar.js', () => ({ VoiceRecognitionBar: vi.fn() }))
vi.mock('@deepseek-ai/dsh-client-ui-primitives', () => ({}))

it('registers the existing editor once in the Local Dictation bundle and keeps voice controls', async () => {
  const registrations = new Map<string, { key?: string, component: unknown }>()
  const cleanups: Array<() => void> = []
  const ctx = {
    remote: { $mount: vi.fn(async () => vi.fn()), dshEars: { getSettings: vi.fn(async () => ({ available: false })) } },
    locale: { bind: () => vi.fn(), register: () => vi.fn() },
    inject: (_deps: string[], apply: (context: unknown) => void) => apply(ctx),
    effect: (setup: () => () => void) => cleanups.push(setup()),
    slots: {
      inject: (name: string, setup: () => void) => {
        setup()
        expect(registrations.has(name)).toBe(true)
      },
      register: ({ name, key }: { name: string, key?: string }, component: unknown) => {
        expect(registrations.has(name)).toBe(false)
        registrations.set(name, { key, component })
        return vi.fn()
      }
    }
  }
  const dispose = await apply(ctx as unknown as Parameters<typeof apply>[0])
  expect([...registrations.keys()].sort()).toEqual(['conversation.input.dock', 'conversation.input.right', 'plugins.bundle.config'])
  expect(registrations.get('plugins.bundle.config')).toEqual({ key: 'dsh-ears', component: EarsSettingsSection })
  for (const cleanup of cleanups.reverse()) cleanup()
  await dispose()
})
