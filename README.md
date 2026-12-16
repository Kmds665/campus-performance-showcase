# Campus Performance

**Was lerne ich heute, wo sind die Unterlagen und wie viel Zeit habe ich diese Woche schon investiert?**

Im Studium steckt die Antwort oft in drei verschiedenen Apps. Der Prüfungstermin steht im Kalender, das Übungsblatt liegt im Downloadordner und die offenen Fragen stehen irgendwo in den Notizen. Ich habe Campus Performance entwickelt, um diese Informationen rund um das jeweilige Studienfach zu organisieren.

[Campus Performance öffnen ↗](https://www.campus-performance.com/)

## Einblicke in die Anwendung

| Lerntimer | Lernplan |
| --- | --- |
| ![Fokusphase mit einstellbarer Dauer und vier Runden](https://github.com/user-attachments/assets/c83b2029-0ef3-4c7b-8a2d-2dda71ca865a) | ![Lernziele mit Filtern nach Modul und Frist](https://github.com/user-attachments/assets/52676776-0bf4-4a94-a10b-b3587c68207b) |
| Die Fokusphase lässt sich direkt starten und zurücksetzen. | Pro Ziel sind die geplanten und erledigten Einheiten sichtbar. |

<details>
<summary>Dashboard und Statistiken ansehen</summary>

**Dashboard** · Von der Tagesübersicht aus lassen sich Lernmaterialien suchen, Karten wiederholen und der Timer starten.

![Übersicht mit Suche und Schnellzugriffen](https://github.com/user-attachments/assets/3188bb21-2890-4ba2-8452-2228517024d7)

**Statistiken** · Jede Spalte zeigt eine Woche. Die Helligkeit der Felder macht sichtbar, an welchen Tagen gelernt wurde.

![Aktivitätskalender für die letzten 17 Wochen](https://github.com/user-attachments/assets/d56e2bdb-ea70-49cd-a5bb-d128ca310318)

</details>

## Eine Woche vor der Datenbankklausur

![Vom Übungsblatt zur erfassten Lernzeit](lerneinheit.svg)

Für heute stehen 25 Minuten SQL auf dem Lernplan. Im Modul **Datenbanken** liegt das Übungsblatt zu JOINs. Beim Bearbeiten bleibt eine Frage offen. Was passiert bei einem LEFT JOIN, wenn es rechts keinen passenden Eintrag gibt?

Daraus wird eine **Karteikarte** für die nächste Wiederholung. Der Timer läuft während des Wechsels weiter. Am Abend zeigen die **Statistiken**, wie viel Zeit tatsächlich ins Lernen geflossen ist. Die nächste Einheit lässt sich im Kalender zwischen Vorlesungen und anderen Terminen einplanen.

## Wie Supabase das Backend trägt

Wenn jemand am Laptop ein Lernziel ändert und später auf dem Tablet weiterarbeitet, soll der aktuelle Stand auf beiden Geräten verfügbar sein. Supabase übernimmt dafür die Anmeldung, die Datenhaltung und den Dateispeicher. Next.js verarbeitet serverseitige Aufgaben wie Stripe-Webhooks.

```mermaid
flowchart TD
    UI["Next.js · React · TypeScript"] --> Auth["Supabase Auth"]
    UI --> API["Supabase API"]
    Auth -->|Sitzung| API
    API -->|Lesen mit RLS| DB["PostgreSQL"]
    API -->|Speichern mit Versionsprüfung| DB
    UI --> Storage["Supabase Storage · private Dateien"]
    Stripe["Stripe"] -->|Webhook| Server["Next.js auf Node.js"]
    Server -->|Geprüfter Abo-Status| DB
```

| Aufgabe | Umsetzung in Campus Performance |
| --- | --- |
| Konto und Sitzung | Supabase Auth verwaltet Anmeldung, Passwort-Reset und die Sitzung. |
| Lernstand | PostgreSQL speichert unter anderem Lernplan, Karteikarten, Kalender und Lernzeiten pro Konto. |
| Zugriffsrechte | Row Level Security (RLS) beschränkt den Lesezugriff auf den eigenen Lernstand. Eine Datenbankfunktion prüft beim Schreiben die Identität, die Berechtigung und die Version. |
| Materialien | Dateien liegen in einem privaten Storage-Bucket. Die Anwendung verwaltet die zugehörigen Verweise. |
| Abonnements | Der Server prüft die Signatur der Stripe-Ereignisse und aktualisiert die Abodaten über eine Datenbankfunktion. |

### Wenn zwei Geräte gleichzeitig speichern

Laptop und Tablet laden beispielsweise Version 7. Der Laptop speichert zuerst und erzeugt Version 8. Das Tablet sendet noch Version 7 als erwarteten Stand. PostgreSQL erkennt den Konflikt beim Schreiben und verhindert, dass die ältere Fassung unbemerkt die neuere ersetzt. Ein Vergleich allein im Browser würde dafür nicht reichen, weil zwischen Lesen und Schreiben eine weitere Änderung eintreffen kann.

## Lernziele als eigenständige Full-Stack-Codeprobe

[React und Hooks](Goals.tsx) · [Datenmodell und RLS](goals.sql) · [Logik](goals.ts) · [Tests](goals.test.ts) · [Einrichtung](LERNZIELE.md)

Die öffentliche Beispiel-App zeigt einen kleineren Ablauf. Eine Studentin plant drei Einheiten für SQL, schließt eine ab und sieht ihren Fortschritt. Im Supabase-Modus erhält jedes Konto eigene Ziele. Die Demo läuft auch ohne Konto mit lokalen Beispieldaten.

## Wie ich mit KI arbeite

Für die Planung, Umsetzung und Prüfung nutze ich Claude Code und Codex. Beim Timer lässt sich mein Vorgehen an einer konkreten Anforderung zeigen.

1. **Verhalten festlegen.** Nach zwölf Minuten im Hintergrund sollen von 25 Minuten noch 13 übrig sein.
2. **Umsetzung eingrenzen.** Die Codeprobe trennt die Zeitberechnung von React. Die Tests können Zeitpunkte vorgeben, ohne minutenlang zu warten.
3. **Vorschlag prüfen.** Ein Zähler, der pro Browser-Aufruf eine Sekunde abzieht, wäre bei verzögerten Aufrufen ungenau. Deshalb zählt die Differenz zum Endzeitpunkt.
4. **Grenzfälle testen.** Die Tests prüfen unter anderem doppelte Klicks und eine Pause genau am Ende der Sitzung.

Der Produktcode bleibt privat. Die öffentlichen Beispiele wurden für dieses Repository mit Codex neu erstellt und verwenden keine Produktivdaten. Die Bildausschnitte oben stammen aus der Anwendung.

## Codeprobe zum Lerntimer

Was passiert, wenn der Browser einen Tab zwölf Minuten lang in den Hintergrund schickt und erst dann den Timer aktualisiert? Von 25 Minuten müssen noch **13 Minuten** übrig sein.

Die [TypeScript-Codeprobe](timer.ts) speichert dafür den Endzeitpunkt. Bei jeder Aktualisierung berechnet sie die Differenz zur aktuellen Zeit. Beim Pausieren merkt sie sich die Restzeit und bestimmt beim Fortsetzen einen neuen Endzeitpunkt.

[Sechs Tests](timer.test.ts) prüfen unter anderem verspätete Aktualisierungen, Doppelklicks und eine Pause genau beim Ablauf der Zeit. Sie laufen mit Node.js 24 ohne zusätzliche Pakete.

```sh
node --test timer.test.ts
```

Die Codeprobe ist ein eigenständiges, mit Codex erstelltes Beispiel. Der Quellcode der Anwendung bleibt privat.

## Wie ich die Anwendung umgesetzt habe

Campus Performance ist mein eigenes Projekt. Für die Entwicklung nutze ich Claude Code und Codex. Die Oberfläche habe ich mit **Next.js, React, TypeScript und Tailwind CSS** umgesetzt. Zwei weitere Beispiele zeigen, wie Oberfläche und Server zusammenarbeiten.

### Der Timer bleibt beim Seitenwechsel sichtbar

Eine Lerneinheit kann im Timer beginnen und in den Karteikarten enden. Deshalb verwalte ich den Timer in einem gemeinsamen React-Provider, der die einzelnen Seiten umschließt. Außerhalb der Timerseite zeigt eine verschiebbare Leiste die verbleibende Zeit an. Wer kurz unterbrechen möchte, kann dort direkt pausieren.

### Der Abo-Status kommt direkt von Stripe

Auch wenn jemand nach der Zahlung den Tab schließt, muss die Anwendung das Abo zuordnen können. Dafür empfängt eine Serverroute in Next.js Ereignisse von **Stripe**, prüft deren Signatur und aktualisiert den Abo-Status des zugehörigen Kontos. Derselbe Weg erfasst spätere Änderungen und Kündigungen.

---

<details>
<summary>Weitere Codeprobe zur Materialverwaltung</summary>

Für dieses Repository habe ich mit Codex einen Ausschnitt der Materialverwaltung als eigenständige Demo mit fiktiven Daten nachgebaut.

[Offline-Demo](demo.html) · [TypeScript](src/materials.ts) · [Tests](tests/materials.test.ts)

Zum Ausprobieren die HTML-Datei über „Download raw file“ herunterladen und im Browser öffnen. Nach **SQL** suchen, **Favorisieren** anklicken und die Suche leeren. Beide Dateien bleiben ausgewählt. Nur die sichtbare SQL-Übung erhält einen Stern.

Mit Node.js 24 im Projektordner lassen sich die Tests der Demo und der Abgleich mit der generierten HTML-Datei ausführen.

```sh
node --test tests/materials.test.ts
node build.mjs --check
```

Nach Änderungen an [der Vorlage](src/template.html) oder der TypeScript-Datei erzeugt `node build.mjs` die Demo neu. Der Build entfernt Typangaben ohne statische Typprüfung.

</details>
