# Campus Performance

**Was lerne ich heute, wo sind die Unterlagen und wie viel Zeit habe ich diese Woche schon investiert?**

Im Studium steckt die Antwort oft in drei verschiedenen Apps. Der Prüfungstermin steht im Kalender, das Übungsblatt liegt im Downloadordner und die offenen Fragen stehen irgendwo in den Notizen. Ich habe Campus Performance entwickelt, um diese Informationen rund um das jeweilige Studienfach zu organisieren.

[Campus Performance öffnen ↗](https://www.campus-performance.com/)

![Beispiel für eine Lerneinheit in Datenbanken – vom Übungsblatt über eine Karteikarte bis zur erfassten Lernzeit](lerneinheit.svg)

## Eine Woche vor der Datenbankklausur

Für heute stehen 25 Minuten SQL auf dem Lernplan. Im Modul **Datenbanken** liegt das Übungsblatt zu JOINs. Beim Bearbeiten bleibt eine Frage offen. Was passiert bei einem LEFT JOIN, wenn es rechts keinen passenden Eintrag gibt?

Daraus wird eine **Karteikarte** für die nächste Wiederholung. Der Timer läuft während des Wechsels weiter. Am Abend zeigen die **Statistiken**, wie viel Zeit tatsächlich ins Lernen geflossen ist. Die nächste Einheit lässt sich im Kalender zwischen Vorlesungen und anderen Terminen einplanen.

## Codeprobe zum Lerntimer

Was passiert, wenn der Browser einen Tab zwölf Minuten lang in den Hintergrund schickt und erst dann den Timer aktualisiert? Von 25 Minuten müssen noch **13 Minuten** übrig sein.

Die [TypeScript-Codeprobe](timer.ts) speichert dafür den Endzeitpunkt. Bei jeder Aktualisierung berechnet sie die Differenz zur aktuellen Zeit. Beim Pausieren merkt sie sich die Restzeit und bestimmt beim Fortsetzen einen neuen Endzeitpunkt.

[Sechs Tests](timer.test.ts) prüfen unter anderem verspätete Aktualisierungen, Doppelklicks und eine Pause genau beim Ablauf der Zeit. Sie laufen mit Node.js 24 ohne zusätzliche Pakete.

```sh
node --test timer.test.ts
```

Die Codeprobe ist ein eigenständiges, mit Codex erstelltes Beispiel. Der Quellcode der Anwendung bleibt privat.

## Wie ich die Anwendung umgesetzt habe

Campus Performance ist mein eigenes Projekt. Für die Entwicklung nutze ich Claude Code und Codex. Die Oberfläche habe ich mit **Next.js, React, TypeScript und Tailwind CSS** umgesetzt. Drei Entscheidungen prägen die Anwendung besonders.

### Der Timer bleibt beim Seitenwechsel sichtbar

Eine Lerneinheit kann im Timer beginnen und in den Karteikarten enden. Deshalb verwalte ich den Timer in einem gemeinsamen React-Provider, der die einzelnen Seiten umschließt. Außerhalb der Timerseite zeigt eine verschiebbare Leiste die verbleibende Zeit an. Wer kurz unterbrechen möchte, kann dort direkt pausieren.

### Lernstand und Dateien bleiben auf mehreren Geräten verfügbar

Im Cloudbetrieb übernimmt **Supabase Auth** die Anmeldung. PostgreSQL speichert den Lernstand getrennt nach Nutzerkonto, die hochgeladenen Unterlagen liegen in Supabase Storage. Die App lädt Änderungen automatisch hoch und ruft beim Wechsel zurück in den Browser-Tab den aktuellen Stand ab. So lässt sich eine am Laptop vorbereitete Lerneinheit auf einem anderen Gerät fortsetzen.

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
