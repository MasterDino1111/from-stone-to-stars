# Vom Stein zu den Sternen · v1.9

Fabrik- und Aufbauspiel: Zivilisation mit echter Wissenschaft neu aufbauen und die Förderbänder selbst erfinden.

- `npm install` und `npm run dev` zum lokalen Spielen
- Cloud-Speicher: Supabase (Tabelle in `supabase/schema.sql`, anonyme Anmeldung aktiviert)
- Umgebungsvariablen: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

## Modelle
Die GLB-Dateien unter public/models sind die Ausgangsmodelle. Beim Laden ergänzt src/craft.js die Geometrie und berechnet Schattierungen. src/visuals.js erzeugt Materialstrukturen. Die Einzelmodelle im separaten GLB-Paket sind fertige Exporte und dürfen nicht nochmals durch diese Verarbeitung laufen. Bewegungen und Spezialeffekte laufen im Spielcode.

## Spielkonto ohne Mail
„Konto erstellen“ öffnet die Registrierung mit 3–20 Zeichen im Namen und mindestens 12 Zeichen im Passwort. Gross- und Kleinschreibung des Namens sind gleichwertig. Unter „Mein Konto“ einen Rettungscode erzeugen und sicher aufbewahren. Jeder neue Code ersetzt den vorigen. Ein verbrauchter Code muss ersetzt werden.

Für eine eigene Installation die SQL-Migration unter supabase/migrations ausführen und die Edge Function spielkonto mit JWT-Prüfung bereitstellen. Sie verwendet für die Passwortanmeldung intern den reservierten Namensraum @spieler.invalid. Nur serverseitige Supabase-Umgebungsvariablen für die Verwaltung nutzen. Bestehende E-Mail-Konten bleiben separat.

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

## Gemeinschaft ab Version 1.2

Mit O öffnest du die Freunde-Ansicht. Die Rangliste zeigt anderen Spielern deinen Spielnamen und deine Ergebnisse. Nur bestätigte Freunde sehen deine Inselkarte und deinen Raumcode. Für Handel und Geschenke musst du auf deiner eigenen Insel sein.

Für ein neues Supabase-Projekt zuerst supabase/schema.sql und danach alle SQL-Dateien in supabase/migrations in zeitlicher Reihenfolge ausführen. Bereits angewandte Migrationen überspringen.

## Zweistöckig bauen

Nach der Forschung „Holzrutsche, Kiste und Hausbau“ mit B das Baumenü öffnen. In „Blöcke & Treppen“ zuerst „Treppe unten“ und direkt danach „Treppe oben“ in gleicher Richtung setzen. Mit R vor dem Bauen drehen. Für eine Ecke zwei Blöcke übereinander als Zwischenpodest setzen und den zweiten Lauf am Podest beginnen lassen.

Auf dem Feld nach der letzten Stufe den ersten OG-Boden setzen. Der Boden liegt 2,30 Meter über dem Erdgeschoss. Die Treppenöffnung bleibt frei. Wände, Türen, Möbel und Leuchten für die obere Etage findest du unter „Obergeschoss“. Ein Dach über dem OG-Boden sitzt automatisch eine Etage höher.

Mit dem Mausrad ganz hineinzoomen oder F4 drücken, um in die Ich-Perspektive zu wechseln. Mit gedrückter rechter Maustaste umsehen. Herauszoomen oder F4 bringt dich zurück. Auf dem Touchscreen die Augentaste verwenden.
