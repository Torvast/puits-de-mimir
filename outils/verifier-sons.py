#!/usr/bin/env python3
"""Joue l'ambiance du puits hors ligne, scène par scène, et mesure le résultat : niveau, crêtes, équilibre, silences.

    python3 outils/verifier-sons.py [dossier où garder les extraits .wav]

Demande Chrome, playwright, numpy et ffmpeg."""
import base64, pathlib, re, subprocess, sys, tempfile
import numpy as np
from playwright.sync_api import sync_playwright

ICI = pathlib.Path(__file__).resolve().parent.parent
SCENES = {
    'nuit-hiver': dict(alt=-40, montant=False, ete=0, cigales=False, eclipse=0),
    'nuit-ete': dict(alt=-20, montant=False, ete=.67, cigales=False, eclipse=0),
    'aube-printemps': dict(alt=3, montant=True, ete=.45, cigales=False, eclipse=0),
    'jour-hiver': dict(alt=20, montant=False, ete=0, cigales=False, eclipse=0),
    'midi-ete': dict(alt=60, montant=False, ete=.67, cigales=True, eclipse=0),
    'eclipse': dict(alt=-30, montant=False, ete=0, cigales=False, eclipse=1),
}
JOUER = """async ([scene, musique, duree]) => {
  const c = new OfflineAudioContext(2, 48000 * duree, 48000), j = Sons.instrument(c);
  j.scene(scene); j.musique(musique); j.runes(musique); if (scene.voix) await Sons.prepare(c); j.nature(!scene.seules); if (scene.seules) j.musique(false), j.runes(false); j.esprits(!!scene.voix); j.sortie.gain.value = 1; j.ecrire(duree);
  if (scene.touches) for (let i = 0; i < 24; i++) { j.goutte(3 + i * .1, 0, 1.5); j.cloche(3 + i * .1, 440 + i * 20); }
  const b = await c.startRendering(), x = new Float32Array(b.length * 2);
  for (let v = 0; v < 2; v++) { const y = b.getChannelData(v); for (let i = 0; i < y.length; i++) x[2 * i + v] = y[i] }
  const o = new Uint8Array(x.buffer); let s = ''; for (let i = 0; i < o.length; i += 32768) s += String.fromCharCode(...o.subarray(i, i + 32768)); return btoa(s) }"""

garde = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp()); garde.mkdir(exist_ok=True)
with sync_playwright() as p:
    n = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = n.new_page(); page.on('pageerror', lambda e: print('ERREUR', e))
    page.set_content('<p>'); page.add_script_tag(path=str(ICI / 'sons.js'))
    page.evaluate('f => { Sons.fichiers = f }', ['data:audio/mpeg;base64,' + base64.b64encode((ICI / 'voix' / f).read_bytes()).decode() for f in ('souffles.mp3', 'chants.mp3')])
    essais = [(f'{k}-{m}', s, m == 'musique') for k, s in SCENES.items() for m in ('nature', 'musique')]
    essais += [(f'{k}-voix', {**SCENES[k], 'voix': True}, True) for k in ('nuit-hiver', 'midi-ete')] + [('voix-seules', {**SCENES['nuit-hiver'], 'voix': True, 'seules': True}, True)]
    essais.append(('mitraille', {**SCENES['midi-ete'], 'touches': True, 'voix': True}, True))
    for nom, scene, musique in essais:
        x = np.frombuffer(base64.b64decode(page.evaluate(JOUER, [scene, musique, 60])), 'f4').reshape(-1, 2)
        wav = garde / f'{nom}.wav'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', wav], input=x.tobytes(), check=True)
        r = subprocess.run(['ffmpeg', '-nostats', '-i', wav, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
        lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
        e = 20 * np.log10(np.sqrt((x[:len(x) // 9600 * 9600].reshape(-1, 19200) ** 2).mean(1)) + 1e-9); fond, haut = np.percentile(e[15:], [10, 95])
        f = np.abs(np.fft.rfft(x.mean(1))) ** 2; hz = np.fft.rfftfreq(len(x), 1 / 48000); part = lambda a, b: 100 * f[(hz >= a) & (hz < b)].sum() / f.sum()
        ok = np.isfinite(x).all() and np.abs(x).max() < .99
        print(f"{'OK ' if ok else 'NON'} {nom:24} {lufs:6.1f} LUFS  fond {fond:5.0f} dB  relief {haut - fond:3.0f} dB  crête {20 * np.log10(np.abs(x).max()):6.1f} dB  <120 Hz {part(20, 120):4.0f} %  120-1000 {part(120, 1000):4.0f} %  1-4 k {part(1000, 4000):4.0f} %  >4 k {part(4000, 24000):4.0f} %")
    n.close()
