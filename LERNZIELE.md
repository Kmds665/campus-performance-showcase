# Lernziele mit React und Supabase

Ein Ziel mit drei Einheiten anlegen, eine abschließen und nach offenen Zielen filtern. Der Fortschritt wird aus den gespeicherten Werten abgeleitet. Ist das Ziel erreicht, lässt sich keine weitere Einheit verbuchen.

[Oberfläche](Goals.tsx) · [React-Hooks und Persistenz](Workspace.tsx) · [Fachlogik](goals.ts) · [SQL](goals.sql) · [Tests](goals.test.ts)

## Lokal starten

Node.js 24 und npm im Projektordner verwenden.

```sh
npm install
npm run dev
```

Ohne Konfiguration startet die App mit fiktiven Daten im Arbeitsspeicher. Ein Neuladen setzt die Demo zurück. Mit `npm test` laufen die Logiktests, mit `npm run build` die Typprüfung und der Vite-Build.

## Optional mit eigener Supabase-Testumgebung

1. In einem leeren Testprojekt [goals.sql](goals.sql) einmal im SQL-Editor ausführen und zwei bestätigte Testkonten in Supabase Auth anlegen.
2. Eine lokale Datei `.env.local` mit `VITE_SUPABASE_URL` und `VITE_SUPABASE_KEY` anlegen. Nur den öffentlichen Publishable Key verwenden. Alles mit VITE-Präfix ist im Browser lesbar.
3. Den Entwicklungsserver neu starten und mit E-Mail und Passwort anmelden. Im Cloudmodus startet jedes Konto mit einer leeren Liste.

Die Tabelle `study_goals` verwendet die Nutzer-ID der Sitzung als Eigentümer. Row Level Security prüft sowohl die sichtbaren Zeilen als auch die Eigentümerschaft nach einer Änderung. Der Client aktualisiert nur passende Versionen. Bei einem Konflikt bleibt der gespeicherte Stand erhalten.

**Manueller Integrationstest** – Mit Konto A einen Eintrag anlegen. Konto B darf ihn nach der Anmeldung nicht sehen. Mit A denselben Eintrag in zwei Tabs öffnen und im ersten ändern. Der zweite Tab muss beim Speichern einen Konflikt melden. Diese Prüfung erfordert ein separates Testprojekt und ist nicht Teil der lokalen Logiktests.
