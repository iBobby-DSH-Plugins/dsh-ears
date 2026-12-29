# Local Dictation

[简体中文](README.md) · English

Dictate locally on an Apple Silicon Mac, review the draft and send it yourself.

DSH 0.4.0-rc.1 verified by source review, automated checks and isolated Web loading. Desktop testing on this version is pending. Apple Silicon macOS · Python 3.10+

Plugin Node.js range `^24.22.3 || >=26.13.1`

## Install and use

In DSH Desktop, open Plugins → Add plugin → Git repository and paste this URL. Quit and reopen DSH after installation.

```text
https://github.com/iBobby-DSH-Plugins/dsh-ears.git
```

Install the Qwen3-ASR MLX runtime and model under Plugins → My Plugins → Local Dictation → Settings → Recognition. Initial downloads require PyPI and Hugging Face.

![Shortcut, sounds and recording limit](https://raw.githubusercontent.com/iBobby-DSH-Plugins/dsh-ears/master/docs/images/voice-shortcut.webp)

## Two ways to dictate

- **Live** — Click the waveform or press `Ctrl+Shift+Space` to start and stop. When conversations are side by side, focus the intended composer first.
- **After recording** — Enable native dictation under Plugins → Voice input and choose Qwen3-ASR MLX.

Recognition runs locally. Tested with a simulated microphone only. [Usage and settings](https://github.com/iBobby-DSH-Plugins/dsh-ears/blob/master/docs/usage.en.md)

## Sources and licensing

Original code and documentation by iBobby use [MITNC-1.0](LICENSE). [Upstream material from WizisCool/dsh-ears](https://github.com/iBobby-DSH-Plugins/dsh-ears/blob/master/docs/THIRD_PARTY_NOTICES.md) remains under MIT, exempt from MITNC restrictions.
