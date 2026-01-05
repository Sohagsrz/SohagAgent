# SohagAgent - The Autonomous AI OS Controller 🛰️🛡️🔓

SohagAgent is a next-generation, JARVIS-style autonomous agent designed to control your computer with human-like precision. Built on Electron and TypeScript, it combines Computer Vision, Neural Voice Synthesis, and Full System Sovereignty to provide a seamless human-computer interaction experience.

![SohagAgent UI](https://img.shields.io/badge/UI-Futuristic-blueviolet)
![Voice](https://img.shields.io/badge/Voice-Neural_XTTS--v2-green)
![OS](https://img.shields.io/badge/OS-macOS_Sovereign-blue)

## 🌟 Key Features

### 1. **Full System Sovereignty (God Mode) 🔓**
SohagAgent operates with administrative identity. It can:
- Launch and control applications instantly via CLI (`open -a`).
- Manage system settings like Volume, Brightness, and DND using specialized `osascript` integration.
- Perform automated permission diagnostics to ensure Accessibility and Full Disk Access are granted.

### 2. **Vision Intelligence 🧠**
Equipped with multimodal reasoning, SohagAgent "sees" your screen. It can analyze UI elements, read text, and perform precise coordinate-based actions using a native Swift-based click engine.

### 3. **Neural Voice & Emotional Intelligence 🗣️🎭**
Powered by **Coqui TTS (XTTS-v2)**, the agent delivers high-fidelity, human-like speech.
- **Emotional Mapping**: It can express emotions (Happy, Excitement, Sad, etc.) based on context.
- **Multi-language Support**: Seamlessly switches between Neural English and Native Bengali (Piya) voices.
- **Pure Script Policy**: Uses native Unicode Bengali script for crystal-clear pronunciation.

### 4. **Futuristic Holographic UI 🌌**
A premium Electron-based interface featuring:
- The **Jarvis Orb**: A glowing, animated core with rotating holographic rings.
- Real-time status updates and reasoning logs displayed in a sleek, glassmorphic design.

## 🚀 Getting Started

### Prerequisites
- macOS (Optimized for Apple Silicon/Intel)
- Node.js (v18+)
- Python 3.9+ (For Neural TTS Server)

### Installation

1. **Clone the Repository**
   ```bash
   git clone https://github.com/Sohagsrz/SohagAgent.git
   cd SohagAgent
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Setup Neural TTS Server**
   ```bash
   pip install xtts-v2 flask
   export COQUI_TOS_AGREED=1
   python scripts/run_tts_server.py
   ```

4. **Build and Run**
   ```bash
   npm run build
   npm start
   ```

## 🛡️ Sovereignty & Security
To enable full control, grant the following permissions in **System Settings > Privacy & Security**:
- **Accessibility**: Required for mouse and keyboard control.
- **Full Disk Access**: Required for advanced file operations and system diagnostics.

## 🛠️ Architecture
- **Core**: TypeScript / Node.js
- **Frontend**: Electron / HTML5 / CSS3 (Vanilla)
- **Adapter Layer**: Native Swift helpers for precise OS interaction.
- **Intelligence**: LLM-driven reasoning with vision-augmented feedback loops.

---
Developed with ❤️ by **Sohag**
