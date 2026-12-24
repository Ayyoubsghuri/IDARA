"""Says texts with Pocket TTS, each in its WAV. The request comes as JSON on the input: language, voice, items [{text, out}]."""
import json, sys
import numpy as np
from pocket_tts import TTSModel
from scipy.io import wavfile

a = json.loads(sys.stdin.buffer.read().decode("utf-8"))
print("STEP loading the voice", flush=True)
model = TTSModel.load_model(language=a["language"])
state = model.get_state_for_audio_prompt(a["voice"])
seconds = 0
for item in a["items"]:
    parts = []
    for piece in model.generate_audio_stream(state, item["text"]):
        parts.append(piece.numpy().reshape(-1))
        seconds += parts[-1].size / model.sample_rate
        print(f"SAID {seconds:.1f}", flush=True)
    sound = np.clip(np.concatenate(parts), -1, 1)
    wavfile.write(item["out"], model.sample_rate, (sound * 32767).astype("<i2"))
print("DONE", flush=True)
