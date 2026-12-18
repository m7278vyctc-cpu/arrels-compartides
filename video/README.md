# Vídeo Arrels Compartides (Remotion)

Montaje automático del vídeo de 2:25 con motion graphics, subtítulos palabra a palabra, SFX y movimientos de cámara.

- `scripts/gen.py`: lee la transcripción (Whisper) y genera `src/data.json` (escenas, subtítulos corregidos y rótulos).
- `src/Video.tsx`: escenas, rótulos, subtítulos, cámara y SFX.
- `public/clips` y `public/audio/a*.m4a` no se suben al repositorio (salen personas).

Orden: Intro Bemen FP → Qui som → Problema → Solució·kit (voz en off + unboxing) → Solució·web (demo) → Innovació → Viabilitat → Valors → Cierre.

```bash
npx remotion render src/index.ts Arrels out/raw.mp4 --browser-executable=/ruta/a/chrome-headless-shell
```
