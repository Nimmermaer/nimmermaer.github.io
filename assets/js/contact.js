/*
 * Kontakt-Aktionen ohne externe Abhängigkeiten.
 *
 * - E-Mail: Die Adresse steht nur verschlüsselt im HTML (TYPO3-artige Caesar-Verschiebung).
 *   Erst beim Klick wird sie entschlüsselt, im Link sichtbar gemacht und das Mailprogramm geöffnet.
 * - Kontakt speichern: Erzeugt beim Klick eine vCard (.vcf) im Browser. Nichts wird an einen Server gesendet.
 * - Seite teilen: Web Share API, sonst Link in die Zwischenablage.
 */
(function () {
  "use strict";

  function shiftChar(code, min, max, offset) {
    code += offset;
    if (offset > 0 && code > max) {
      code = min + (code - max - 1);
    } else if (offset < 0 && code < min) {
      code = max - (min - code - 1);
    }
    return String.fromCharCode(code);
  }

  function decode(token, vector) {
    var shift = -parseInt(vector, 10);
    var result = "";
    for (var i = 0; i < token.length; i++) {
      var code = token.charCodeAt(i);
      if (code >= 43 && code <= 58) {
        result += shiftChar(code, 43, 58, shift);
      } else if (code >= 64 && code <= 90) {
        result += shiftChar(code, 64, 90, shift);
      } else if (code >= 97 && code <= 122) {
        result += shiftChar(code, 97, 122, shift);
      } else {
        result += token.charAt(i);
      }
    }
    return result;
  }

  // Kontaktdaten stehen einmal als JSON im Dokument (_includes/contact-data.html)
  var source = document.getElementById("contact-data");
  var contact = source ? JSON.parse(source.textContent) : {};

  function email() {
    return decode(contact.emailToken, contact.emailVector);
  }

  function vcardEscape(value) {
    return String(value || "").replace(/\\/g, "\\\\").replace(/[,;]/g, "\\$&");
  }

  function buildVcard() {
    var lines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:" + vcardEscape(contact.familyName) + ";" + vcardEscape(contact.givenName) + ";;;",
      "FN:" + vcardEscape(contact.name),
      "TITLE:" + vcardEscape(contact.title),
      "EMAIL;TYPE=INTERNET:" + email(),
      "URL:" + contact.url
    ];
    if (contact.linkedin) {
      lines.push("X-SOCIALPROFILE;TYPE=linkedin:" + contact.linkedin);
    }
    lines.push("END:VCARD");
    return lines.join("\r\n") + "\r\n";
  }

  function download(filename, text) {
    var blob = new Blob([text], { type: "text/vcard;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function flash(el, text) {
    var original = el.dataset.label || el.textContent;
    el.dataset.label = original;
    el.textContent = text;
    setTimeout(function () { el.textContent = original; }, 2000);
  }

  function share(el) {
    var data = { title: document.title, url: window.location.href };
    if (navigator.share) {
      navigator.share(data).catch(function () {});
      return;
    }
    navigator.clipboard.writeText(data.url).then(
      function () { flash(el, "Link kopiert"); },
      function () { flash(el, "Kopieren nicht möglich"); }
    );
  }

  function openEmail(el) {
    // Button durch einen echten mailto-Link mit sichtbarer Adresse ersetzen, dann Mailprogramm öffnen
    var address = email();
    var link = document.createElement("a");
    link.className = el.className;
    link.href = "mailto:" + address;
    link.textContent = address;
    el.replaceWith(link);
    link.focus();
    window.location.href = link.href;
  }

  function saveVcard() {
    var slug = (contact.name || "kontakt").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    download(slug + ".vcf", buildVcard());
  }

  // Jede Aktion ist explizit registriert; unbekannte Werte werden ignoriert
  var actions = {
    email: openEmail,
    vcard: saveVcard,
    share: share
  };

  // Was der Browser nicht kann, wird nicht angezeigt
  var supported = {
    share: function () { return Boolean(navigator.share || navigator.clipboard); }
  };

  // Progressive Enhancement: Aktionen erst zeigen, wenn dieses Skript läuft
  document.querySelectorAll("[data-action]").forEach(function (el) {
    var item = el.closest("li");
    var check = supported[el.dataset.action];
    if (item && (!check || check())) {
      item.hidden = false;
    }
  });

  document.addEventListener("click", function (event) {
    var el = event.target.closest("[data-action]");
    if (!el || !Object.prototype.hasOwnProperty.call(actions, el.dataset.action)) {
      return;
    }
    event.preventDefault();
    actions[el.dataset.action](el);
  });
})();
