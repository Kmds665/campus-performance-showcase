# Campus Performance · Lernmaterialien organisieren

[Zur Live-Anwendung](https://www.campus-performance.com/) · [Offline-Demo herunterladen](https://raw.githubusercontent.com/Kmds665/campus-performance-showcase/main/demo.html) · [TypeScript](src/materials.ts) · [Tests](tests/materials.test.ts)

Campus Performance verbindet Lernmaterialien, Aufgaben und Lernzeiten. Diese Arbeitsprobe zeigt eine einzelne Entscheidung aus der Materialverwaltung. **Welche Dateien darf eine Sammelaktion verändern, wenn die Suche einen Teil der Auswahl ausblendet?**

![Drei Schritte von der Auswahl über die Suche bis zum Ergebnis](auswahl.svg)

### In 30 Sekunden ausprobieren

1. [demo.html](demo.html) über „Download raw file“ herunterladen und lokal im Browser öffnen. Zwei Dateien sind vorausgewählt.
2. Nach **SQL** suchen und **Favorisieren** anklicken.
3. Das Suchfeld leeren. Beide Dateien sind weiterhin ausgewählt. Nur die SQL-Übung hat einen Stern.

Die Demo arbeitet mit erfundenen Daten im Arbeitsspeicher. Sie braucht weder einen Account noch eine Installation und führt keine Netzwerkanfragen aus.

### Warum die Auswahl erhalten bleibt

Wer eine lange Liste durchsucht, möchte nach dem Löschen des Suchbegriffs an derselben Stelle weiterarbeiten. Eine ausgeblendete Datei zu verändern wäre aber überraschend. Deshalb speichert die Demo die Auswahl als Menge stabiler IDs. Direkt vor jeder Aktion ermittelt sie die Schnittmenge aus Auswahl und sichtbaren Dateien. Die Oberfläche zeigt beide Zahlen getrennt an.

Die [Logik](src/materials.ts) ist unabhängig von der Oberfläche. Sie verändert die Eingabedaten nicht. Die [Tests](tests/materials.test.ts) prüfen unter anderem identische Dateinamen, eine leere Trefferliste und alle acht möglichen Auswahlen einer Testmenge mit drei Dateien.

### Produkt und Arbeitsprobe

| Im Produkt | In dieser Demo |
| --- | --- |
| React-Komponenten und ein eigener Hook für die Materialansicht | Eine eigenständige HTML-Datei mit kleiner Browseroberfläche |
| Next.js, TypeScript, Tailwind CSS | TypeScript für Filter und Aktionen, CSS für die Ansicht |
| Supabase Auth, PostgreSQL mit Zugriffsregeln, Stripe-Integration über Node.js | Sechs fiktive Materialien ohne Backend |

Ich entwickle Campus Performance mit Unterstützung von Claude Code und Codex. Für diese Arbeitsprobe wurde die Funktion mit Codex neu umgesetzt. Der Produktcode bleibt privat. Die Tests beziehen sich auf die Demo.

### Lokal prüfen

Mit Node.js 24 im Projektordner ausführen. Es sind keine zusätzlichen Pakete erforderlich.

```sh
node --test tests/materials.test.ts
node build.mjs --check
```

Nach Änderungen an [der Vorlage](src/template.html) oder der TypeScript-Datei erzeugt `node build.mjs` die Offline-Demo neu. Der Build entfernt Typangaben, eine statische Typprüfung ist darin nicht enthalten.
