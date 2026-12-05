# File Graph

Übersicht des Repositories für schnelle Orientierung. Bei jeder Änderung an der Dateistruktur mitpflegen.

```mermaid
flowchart TB
  Config["_config.yml\nSource of truth: Person, Links, E-Mail-Token"]
  Home["index.md\nSource of truth: Vita-Inhalt"]
  P404["404.html\nFehlerseite"]

  subgraph Layout["_layouts/ + _includes/"]
    Default["default.html\nHTML-Gerüst, Fußzeile"]
    HomeL["home.html\nKopfbereich + Inhalt"]
    PageL["page.html\nUnterseiten"]
    Head["head.html\nnoindex, SEO-Tags, CSS, JS"]
    Contact["contact-links.html\nE-Mail, vCard, LinkedIn, Teilen"]
    Mark["mark.html\nSignet, einmalige Animation"]
    Data["contact-data.html\nKontaktdaten als JSON"]
  end

  subgraph Assets["assets/"]
    Css["css/site.css\nStyling, Dark Mode, Druck"]
    Js["js/contact.js\nE-Mail, vCard, Teilen"]
  end

  Workflow[".github/workflows/static.yml\nBuild + Deploy auf GitHub Pages"]
  Robots["robots.txt\nAllow: / (nötig, damit noindex gelesen wird)"]

  Home -->|layout| HomeL
  P404 -->|layout| PageL
  HomeL --> Default
  PageL --> Default
  Default --> Head
  HomeL --> Contact
  HomeL --> Mark
  Head --> Css
  Head --> Js
  Config -->|steuert| HomeL
  Config -->|steuert| Data
  Contact --> Data
  Js -->|liest| Data
  Workflow -->|baut| Default
```

## Typische Änderungen

- Vita-Inhalt: `index.md`
- Name, Rolle, Ort, Kurztext, Links: `_config.yml`
- Kontakt-Buttons: `_includes/contact-links.html` und `assets/js/contact.js`
- Aussehen: nur `assets/css/site.css`
- Neue Seite: Markdown-Datei im Root, Layout `page` greift automatisch
