"""Measure Grand Escape hand contacts in the supplied concert recording."""
from pathlib import Path
import json
import numpy as np
import soundfile as sf

# Bounds selected from the camera cuts, in seconds since 18:16. Isolate
# broadband attacks near hand closure, excluding alternating drum accents.
windows = [
    (129.606, 143.594, 32),
    (144.30, 145.63, 4),
    (146.046, 150.074, 10),
    (150.51, 156.42, 14),
    (156.87, 158.428, 4), (158.891, 159.907, 3), (160.274, 161.593, 4),
    (162.084, 163.908, 5),
]
def extract(path):
    start=125
    signal,rate=sf.read(path,start=start*44100)
    assert rate==44100
    frames=np.lib.stride_tricks.sliding_window_view(signal.mean(axis=1),1024)[::110]
    spec=np.abs(np.fft.rfft(frames*np.hanning(1024)))[:,100:350]
    flux=spec[5:].sum(axis=1)-spec[:-5].sum(axis=1)
    times=start+((np.arange(len(flux))+5)*110+512)/rate
    contacts=[]
    for first,last,count in windows:
        for center in np.linspace(first,last,count):
            mask=np.abs(times-center)<.079
            peak=times[mask][np.argmax(flux[mask])]
            contacts.append(round(float(peak),3))
    return contacts

if __name__=='__main__':
    contacts=extract(Path('check/live/live.wav'))
    assert min(np.diff(contacts))>.3
    target=Path('assets/grand-escape/motion.json')
    motion=json.loads(target.read_text())
    motion['claps']=contacts
    target.write_text(json.dumps(motion,separators=(',',':')))
    print(len(contacts),contacts[0],contacts[-1])
