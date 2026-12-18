# Vom Stein zu den Sternen · v0.7.1

Fabrik- und Aufbauspiel: Zivilisation mit echter Wissenschaft neu aufbauen und die Förderbänder selbst erfinden.

- `npm install` und `npm run dev` zum lokalen Spielen
- Cloud-Speicher: Supabase (Tabelle in `supabase/schema.sql`, anonyme Anmeldung aktiviert)
- Umgebungsvariablen: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

## Entwicklung

- `npm ci`, `npm run dev`: lokales Spiel.
- `npm test`: Regressionstests für Baulogik, Forschung, Jagd und Produktion.
- `npm run build`: Produktions-Build für Vercel.
- Die ursprünglichen GLB-Modelle bleiben erhalten; neue Modelle und Texturen werden in `src/procmodels.js` und `src/visuals.js` erstellt.
- Bergstation: Auf der Minikarte findest du ein türkisfarbenes Rautensymbol im Nordwesten.
