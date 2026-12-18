# Vom Stein zu den Sternen · v0.9.3

Fabrik- und Aufbauspiel: Zivilisation mit echter Wissenschaft neu aufbauen und die Förderbänder selbst erfinden.

- `npm install` und `npm run dev` zum lokalen Spielen
- Cloud-Speicher: Supabase (Tabelle in `supabase/schema.sql`, anonyme Anmeldung aktiviert)
- Umgebungsvariablen: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

## Konto und Koop

Im Startmenü ist der Gastmodus ohne E-Mail verfügbar. Angemeldete Spieler können unter „Mein Konto“ ein Passwort für spätere Anmeldungen festlegen. Bei vergessenem Passwort erneut den Mail-Link verwenden. Für die passwortlose Anmeldung muss das Supabase-Projekt E-Mail-Login erlauben und die Spieladresse als Rücksprungziel akzeptieren. Eine bestehende lokale Gastwelt kann in ein leeres Konto kopiert werden. Der Host speichert die gemeinsame Welt. Wer beitritt, behält die eigene Welt.

## Anmeldemails

Für externe Empfänger in Supabase einen eigenen SMTP-Dienst mit bestätigtem Absender einrichten. Unter Authentication die Site URL und die erlaubten Weiterleitungen für https://from-stone-to-stars.vercel.app/ prüfen. Den Inhalt von `supabase/login-email.html` für „Confirm signup“ und „Magic Link“ hinterlegen, damit beide Mails Link und Code enthalten. Ein Git-Push überträgt diese Vorlagen nicht automatisch zu Supabase. Keine SMTP-Zugangsdaten im Frontend hinterlegen.

## Expedition und Bau

Mit J öffnest du das Expeditionsbuch. Beginne im Bergdorf im Westen mit acht Holz und vier Stein. Folge den Einträgen bis zum Archiv. Am Nordtor gehst du durch den Wasserfall.

Die LUMA-Suche findet auch die Namen der freischaltbaren Bauteile. Holzrutsche und Kiste schalten die ersten Hausbauteile frei, Holzstege die Angel und das Boot, Eisen die Gleise. Verlege die Gleise in Fahrtrichtung und steige mit E ein. Sortierer leiten Metalle und Erze nach rechts. Beim Wehr ist die Seite hinter dem Bauwerk der Stauraum.

## Ostberg

Die beiden Tore liegen im Osten bei (94, 25) und (98, −25). Geh zwischen den Fackeln hindurch. Die Minikarte (N) wechselt unter Tage zum Tunnelplan.

## Entwicklung

- `npm ci`, `npm run dev`: lokales Spiel.
- `npm test`: Regressionstests für Baulogik, Forschung, Jagd und Produktion.
- `npm run build`: Produktions-Build für Vercel.
- Die ursprünglichen GLB-Modelle bleiben erhalten; neue Modelle und Texturen werden in `src/procmodels.js` und `src/visuals.js` erstellt.
- Bergstation: Auf der Minikarte findest du ein türkisfarbenes Rautensymbol im Nordwesten.
