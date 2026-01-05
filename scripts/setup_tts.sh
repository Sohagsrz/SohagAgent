#!/bin/bash

echo "Starting Coqui TTS (XTTS-v2) Setup..."

# Create a virtual environment
if [ ! -d "venv_tts" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv_tts
fi

# Activate virtual environment
source venv_tts/bin/activate

# Upgrade pip
pip install --upgrade pip

# Install dependencies
echo "Installing TTS and Flask... This may take several minutes."
pip install TTS flask torch torchvision torchaudio

echo "Setup complete. You can now run the server using 'source venv_tts/bin/activate && python scripts/run_tts_server.py'"
