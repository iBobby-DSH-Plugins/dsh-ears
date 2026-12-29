# 本地语音输入

简体中文 · [English](https://github.com/iBobby-DSH-Plugins/dsh-ears/blob/master/README.en.md)

在 Apple Silicon Mac 上本地转写语音，先检查草稿，再手动发送。

已验证 DSH 0.4.0-rc.1 的源码、自动化检查及隔离 Web 加载，尚未在该版 Desktop 实测。 Apple Silicon macOS · Python 3.10+

插件声明的 Node.js 版本范围 `^24.22.3 || >=26.13.1`

## 安装与使用

在 DSH Desktop 的「插件 → 添加插件 → Git 仓库」中粘贴以下地址，安装后完全退出并重新打开 DSH。

```text
https://github.com/iBobby-DSH-Plugins/dsh-ears.git
```

在「插件 → 我的 → 本地语音输入 → 设置 → 识别」中安装 Qwen3-ASR MLX 环境和模型。首次下载需要连接 PyPI 和 Hugging Face。

![本地听写快捷键、提示音和录音上限](https://raw.githubusercontent.com/iBobby-DSH-Plugins/dsh-ears/master/docs/images/voice-shortcut.webp)

## 两种输入方式

- **实时转写**　点击输入框波形按钮或按 `Ctrl+Shift+Space` 开始和停止。多个会话并排时，先聚焦目标输入框。
- **录完转写**　在「插件 → 语音输入」启用原生听写，选择 Qwen3-ASR MLX。

识别在本机执行。已用模拟麦克风测试，尚未验证物理麦克风。[使用与设置](https://github.com/iBobby-DSH-Plugins/dsh-ears/blob/master/docs/usage.zh.md)

## 来源与许可

iBobby 的原创代码和文档采用 [MITNC-1.0](LICENSE)。[WizisCool/dsh-ears 的上游内容](https://github.com/iBobby-DSH-Plugins/dsh-ears/blob/master/docs/THIRD_PARTY_NOTICES.md)保留 MIT 许可，不受 MITNC 附加限制。
