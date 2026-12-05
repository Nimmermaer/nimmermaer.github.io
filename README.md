# nimmermaer.github.io

Persönliche Vita-Seite von Michael Blunck. Jekyll ohne Theme, eigenes Layout, keine externen Ressourcen (keine Webfonts, keine Skripte Dritter). Die Seite ist zum Teilen per Link oder NFC-Tag gedacht und per `noindex` von Suchmaschinen ausgeschlossen.

## Aufbau

| Pfad | Zweck |
|---|---|
| `index.md` | Inhalt der Startseite (Kurzprofil, Erfahrung, Kompetenzen) |
| `_config.yml` | Name, Rolle, Ort, Kurztext, LinkedIn, E-Mail-Token |
| `_layouts/home.html` | Startseite: Kopfbereich mit Kontakt-Aktionen |
| `_layouts/page.html` | Unterseiten (Impressum, Projekte …) |
| `_layouts/default.html` | HTML-Gerüst und Fußzeile |
| `_includes/head.html` | Meta-Tags, `noindex`, SEO-Tags für Linkvorschauen |
| `_includes/contact-links.html` | Buttons: E-Mail, Kontakt speichern (vCard), LinkedIn, Teilen |
| `_includes/contact-data.html` | Kontaktdaten einmal als JSON für `contact.js` |
| `assets/css/site.css` | Gesamtes Styling inkl. Dark Mode und Druckansicht |
| `assets/js/contact.js` | E-Mail-Entschlüsselung, vCard-Erzeugung, Teilen |

## Neue Seite anlegen

Markdown-Datei im Root anlegen, z. B. `impressum.md`. Das Layout `page` ist Standard und muss nicht angegeben werden:

```md
---
title: Impressum
permalink: /impressum/
---

Inhalt …
```

Bearbeiten geht auch ohne lokale Umgebung: im Repo `.` drücken (github.dev) oder eine Datei auf github.com mit dem Stift-Symbol öffnen. Jeder Commit auf `main` baut die Seite neu.

## E-Mail-Adresse ändern

Die Adresse steht nicht im Klartext im Repo. `contact_email_token` ist die Adresse, bei der jedes Zeichen um `contact_email_vector` Stellen verschoben ist (wie bei TYPO3s `spamProtectEmailAddresses`). Erst ein Klick auf „E-Mail“ oder „Kontakt speichern“ entschlüsselt sie im Browser.

## Lokale Entwicklung

```bash
bundle install
bundle exec jekyll serve
```

Danach unter `http://localhost:4000`.
