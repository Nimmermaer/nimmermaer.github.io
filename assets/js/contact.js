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
    var name = contact.name || "";
    var parts = name.split(" ");
    var family = parts.length > 1 ? parts.pop() : "";
    var given = parts.join(" ");
    var lines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:" + vcardEscape(family) + ";" + vcardEscape(given) + ";;;",
      "FN:" + vcardEscape(name),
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
    if (navigator.clipboard) {
      navigator.clipboard.writeText(data.url).then(function () {
        flash(el, "Link kopiert");
      });
    }
  }

  document.addEventListener("click", function (event) {
    var el = event.target.closest("[data-email], [data-vcard], [data-share]");
    if (!el) {
      return;
    }

    if (el.hasAttribute("data-vcard")) {
      event.preventDefault();
      var slug = (contact.name || "kontakt").toLowerCase().replace(/[^a-z0-9]+/g, "-");
      download(slug + ".vcf", buildVcard());
      return;
    }

    if (el.hasAttribute("data-share")) {
      event.preventDefault();
      share(el);
      return;
    }

    // E-Mail: beim ersten Klick Adresse sichtbar machen und Mailprogramm öffnen
    event.preventDefault();
    var address = email();
    el.href = "mailto:" + address;
    el.textContent = address;
    window.location.href = el.href;
  });
})();
