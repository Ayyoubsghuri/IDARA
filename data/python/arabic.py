"""Says Arabic texts with Supertonic 3, each in its WAV. The request comes as JSON on the input: voice, items [{text, out}]."""
import json, re, sys
import numpy as np
import soundfile as sf
from supertonic import TTS

a = json.loads(sys.stdin.buffer.read().decode("utf-8"))
print("STEP loading the voice", flush=True)
model = TTS(auto_download=True)
style = model.get_voice_style(voice_name=a["voice"])
seconds = 0
for item in a["items"]:
    parts = []
    # Paragraph by paragraph: a short silence between them, and the user sees how far it is.
    for text in filter(None, (p.strip() for p in re.split(r"\n+", item["text"]))):
        if not re.search(r"\w", text):
            continue
        sound, _ = model.synthesize(text, voice_style=style, lang="ar")
        parts += [np.asarray(sound).reshape(-1), np.zeros(int(model.sample_rate * 0.45), dtype=np.float32)]
        seconds += parts[-2].size / model.sample_rate
        print(f"SAID {seconds:.1f}", flush=True)
    if not parts:
        parts = [np.zeros(model.sample_rate // 2, dtype=np.float32)]
    sf.write(item["out"], np.clip(np.concatenate(parts[:-1] or parts), -1, 1), model.sample_rate, subtype="PCM_16")
print("DONE", flush=True)
