from flask import Flask, request, send_file
from TTS.api import TTS
import torch
import os
import time

app = Flask(__name__)
app.url_map.strict_slashes = False

# Initialize TTS model
# Model XTTS v2 is high fidelity and supports multiple languages/cloning
model_name = "tts_models/multilingual/multi-dataset/xtts_v2"
device = "cuda" if torch.cuda.is_available() else "cpu"
if torch.backends.mps.is_available():
    device = "mps"

print(f"Loading {model_name} on {device}...")
tts = TTS(model_name).to(device)

@app.route("/tts_to_audio", methods=["POST"])
def tts_to_audio():
    data = request.json
    text = data.get("text", "")
    language = data.get("language", "en")
    emotion = data.get("emotion", "Neutral")
    
    output_path = f"/tmp/xtts_output_{int(time.time())}.wav"
    
    # speaker_wav can be used for cloning if provided
    # For now, we use a default speaker from the model
    tts.tts_to_file(
        text=text,
        file_path=output_path,
        speaker=tts.speakers[0] if tts.speakers else None,
        language=language,
        emotion=emotion
    )
    
    return send_file(output_path, mimetype="audio/wav")

@app.route("/", methods=["GET"])
def health_check():
    return {"status": "online", "model": model_name}

if __name__ == "__main__":
    app.run(port=8020, host="0.0.0.0")
