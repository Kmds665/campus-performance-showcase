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

## Beispiel einer Lernwoche vor der Datenbankklausur

![Vom Übungsblatt zur erfassten Lernzeit](lerneinheit.svg)

Für heute stehen 25 Minuten SQL auf dem Lernplan. Im Modul **Datenbanken** liegt das Übungsblatt zu JOINs. Beim Bearbeiten bleibt eine Frage offen. Was passiert bei einem LEFT JOIN, wenn es rechts keinen passenden Eintrag gibt?

Die Frage lässt sich als **Karteikarte** für die nächste Wiederholung festhalten. Der Timer läuft während des Wechsels weiter. Am Abend zeigen die **Statistiken**, wie viel Zeit tatsächlich ins Lernen geflossen ist. Die nächste Einheit lässt sich im Kalender zwischen Vorlesungen und anderen Terminen einplanen.

## Architektur und Backend

Wenn jemand am Laptop ein Lernziel ändert und später auf dem Tablet weiterarbeitet, soll der aktuelle Stand auf beiden Geräten verfügbar sein. Das Frontend verwendet **Next.js, React, TypeScript und Tailwind CSS**. Supabase übernimmt die Anmeldung, die Datenhaltung und den Dateispeicher. Next.js verarbeitet serverseitige Aufgaben wie Stripe-Webhooks.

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

### Warum der Timer beim Seitenwechsel sichtbar bleibt

Ein gemeinsamer React-Provider verwaltet den Timer über mehrere Seiten hinweg. Wer während einer Fokusphase zu den Karteikarten wechselt, sieht die verbleibende Zeit in einer verschiebbaren Leiste und kann die Sitzung dort pausieren.

### Wenn der Browser nach der Zahlung geschlossen wird

Die Rückkehr zur Website ist kein zuverlässiges Signal für eine abgeschlossene Zahlung. Deshalb empfängt eine Next.js-Serverroute unter Node.js die Ereignisse direkt von Stripe. Sie prüft deren Signatur und aktualisiert den Abo-Status über eine Datenbankfunktion. So lassen sich auch spätere Änderungen und Kündigungen verarbeiten.

## Produkt und öffentliche Codebeispiele

Von mir stammen die Produktidee, das Design und die Entscheidungen darüber, welche Funktionen Campus Performance bietet. Ich nutze täglich Claude Code und Codex. Sie haben den Großteil des Produktcodes erzeugt. Die Screenshots oben zeigen die Anwendung. Der Produktcode bleibt privat.

Für dieses Showcase hat Codex drei eigenständige Beispiele mit fiktiven Daten und zugehörigen Tests erstellt. Sie veranschaulichen einzelne Funktionen und sind von der produktiven Datenbank getrennt.

### Lernziele mit React und Supabase

[Einrichtung](LERNZIELE.md) · [React](Goals.tsx) · [Datenzugriff](Workspace.tsx) · [SQL und RLS](goals.sql) · [Tests](goals.test.ts)

Drei Einheiten für SQL planen, eine abschließen und den Fortschritt sehen. Die Demo startet lokal ohne Konto. Optional lässt sie sich mit einem eigenen Supabase-Testprojekt verbinden. Während das Produkt Änderungen über eine Datenbankfunktion speichert, verwendet das kleinere Beispiel ein Update mit einem Versionsfilter.

### Lerntimer

[TypeScript](timer.ts) · [Tests](timer.test.ts)

Nach zwölf Minuten im Hintergrund sollen von 25 Minuten noch 13 übrig sein. Ein Zähler, der pro Browser-Aufruf eine Sekunde abzieht, wäre bei verspäteten Aufrufen ungenau. Die Codeprobe berechnet die Restzeit aus dem Endzeitpunkt und der aktuellen Uhrzeit. Die Tests geben Zeitpunkte vor und prüfen unter anderem eine Pause genau beim Ablauf der Zeit.

### Materialverwaltung

[Offline-Demo](demo.html) · [Filterlogik](src/materials.ts) · [Tests](tests/materials.test.ts)

Die HTML-Datei über „Download raw file“ herunterladen und im Browser öffnen. Nach **SQL** suchen, **Favorisieren** anklicken und die Suche leeren. Beide Dateien bleiben ausgewählt. Nur die während der Suche sichtbare SQL-Übung erhält einen Stern.

## Was automatisch geprüft wird

[GitHub Actions](https://github.com/Kmds665/campus-performance-showcase/actions) prüft den TypeScript-Build, die Logik der Beispiele und die Zugriffsregeln der Lernziel-Demo. Der Datenbanktest nutzt temporäres PostgreSQL mit zwei simulierten Identitäten. Der [manuelle Test mit Supabase Auth](LERNZIELE.md) ist davon getrennt.

Alle 15 Logiktests und der Abgleich der Offline-Demo laufen mit Node.js 24 ohne zusätzliche Pakete.

```sh
node --test timer.test.ts goals.test.ts tests/materials.test.ts
node build.mjs --check
```

Nach Änderungen an [der Vorlage](src/template.html) oder der Filterlogik erzeugt `node build.mjs` die Demo neu.
