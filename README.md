# -

## Видео-шаблон (Remotion)
- `src/Story.jsx` — сцены и тексты (массив `SHOTS`), `src/Hero.jsx` — герой
- `sound.py` — звуки
- `templates/` — оригиналы из [reactvideoeditor/remotion-templates](https://github.com/reactvideoeditor/remotion-templates) (MIT), приёмы из них использованы в сценах
- Сборка: `npm i && npm run sound && npm run render`

Второй ролик «Пивное наводнение»: `src/Beer.jsx`, тексты `src/beer.json`, звук `python3 beer_sound.py`, сборка `npx remotion render src/index.jsx Beer out/beer.mp4`
