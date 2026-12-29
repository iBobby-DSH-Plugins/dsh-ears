# Usage

[中文](usage.zh.md) · [Installation](../README.en.md)

Use local Qwen3-ASR MLX on Apple Silicon macOS with discoverable Python 3.10+. In Plugins → My Plugins → Local Dictation → Settings → Recognition, choose `1.7b-8bit` (default) or `0.6b-8bit`, then Install / download. Initial setup needs PyPI and Hugging Face access. The Host manages an isolated environment and allowlisted model weights; inference runs locally with no separate server or listening port. The environment and weights live in the plugin data directory under the DSH home (default `~/.dsh/plugin/data/ears`, following a configured DSH home); the settings "delete weights" control reclaims them.

## Live input and native dictation

Click the waveform button or press `Ctrl+Shift+Space` to start/stop. With multiple composers, focus the intended editor first. If focus moves, the shortcut still stops the current recording. The recognition bar shows progress and a waveform. Stop finishes recognition; discard cancels in-flight transcription. Escape ends voice work and leaves the accepted draft for review. Edit the draft and send manually. Reference chips and manual edits belong to the user.

Live results can shorten, clear or replace the previous preview. Manual edits prevent later results from overwriting the draft.

For recognition after recording, enable Voice Input in Plugins, select **Qwen3-ASR MLX** and click the native microphone. The native panel shows preparation status and can start or cancel installation. Both the DSH and Ears recording limits apply. Starting native dictation ends live input while preserving the current text. DSH automatic selection may use cloud recognition. Explicitly select Qwen for local processing.

## Settings

| Tab | Options |
| --- | --- |
| General | shortcut toggle/chord, sound cues, recording limit (1–600 seconds; default 120) |
| Recognition | Qwen model, idle TTL (1–1440 minutes; default 60), context prompt (up to 1024 characters), model/runtime management |
| About | Version, license, DSH compatibility, fork installation/update instructions |

Valid fields save independently after a short delay or on blur. Invalid drafts stay visible without blocking another valid field. A failed save keeps edits. An empty context prompt removes model biasing; a prompt can steer script or domain terms.

Model controls support download cancellation, weight deletion, preload, and manual unload. Active sessions block unload/deletion. Idle TTL releases model memory after the final session closes and retains downloaded weights; the next recording reloads them automatically.

## Limits and evidence

Other platforms cannot run the MLX worker. No alternate recognition backend or text polishing is provided. Model quality and latency depend on hardware and recording conditions. Web verification used a simulated microphone and local inference. Desktop and physical microphone testing remain pending.
