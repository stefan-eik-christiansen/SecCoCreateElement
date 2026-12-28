---
name: sec-co-create-element
description: Erstellt und bearbeitet HTML-, Twig- und CSS-Inhalte mit SecCoCreateElement in Shopware-6.6-Erlebniswelten. Verwende diese Skill für SEC Minimal Markup, SEC HTML & Twig und Eigene Styles, wenn du per Admin API oder im Shopware-Admin über einen Browser arbeitest.
---

# SecCoCreateElement in Shopware-Erlebniswelten

Verwende diese Anleitung mit einem aktiven **SecCoCreateElement ab 1.0.3** in Shopware 6.6. Ermittle vor Änderungen die Zielinstanz, Erlebniswelt, Sprache und den betreffenden Abschnitt. Berücksichtige, dass eine Erlebniswelt mehreren Kategorien, Produkten oder Verkaufskanälen zugewiesen sein kann. Bevorzuge den vom Nutzer gewünschten Zugangsweg. Sind beide Wege möglich, nutze für strukturierte Änderungen die Admin API und für visuelle Änderungen oder Kontrollen den Browser.

## Markup, Bootstrap und Twig

- **Bootstrap 5.3 ist die CSS-Basis im Storefront.** Verwende vorhandene Klassen direkt, etwa `row g-3`, `col-12 col-md-6`, `d-flex`, `gap-3`, `py-4` oder `btn btn-primary`. Binde Bootstrap weder per CDN noch per `@import` erneut ein. Die Theme-Konfiguration kann die Standardwerte verändern. Prüfe bei interaktiven Komponenten separat, welches JavaScript das Theme bereitstellt.
- **SEC Minimal Markup** gibt einen `<div class="container">` aus. Verwende für ein Bootstrap-Raster darin direkt `row` und `col-*`. Ergänze einen weiteren Container nur, wenn das Layout ihn erfordert. Der SEC-Textblock darin rendert seinen Inhalt direkt. In anderen Sektionen gelten die Shopware-Container. Andere Blocktypen können auch innerhalb der SEC-Sektion ihre üblichen Wrapper behalten.
- Halte HTML semantisch, responsiv und zugänglich. Vergib bei Bedarf eine eigene CSS-Klasse am ersten Inhaltselement. Begrenze Selektoren in **Eigene Styles** auf diesen Inhalt. Das Feld erwartet reines CSS und das Plugin gibt pro befülltem Element ein eigenes `<style>`-Tag im Seitenkopf aus.
- Bearbeite Twig in der Source-Ansicht. Twig wird im Storefront in einer Sandbox ausgewertet. Verfügbar sind `elementId`, lokale Variablen, `if`, `for`, `set` und Filter wie `default`, `join`, `length`, `lower`, `trim` und `upper`. Verwende keine Shopware-Objekte, Request-Daten, Includes oder Shopware-Twig-Funktionen. Füge nur das vom Nutzer beauftragte HTML, Twig und CSS ein.

Referenzen für Bootstrap 5.3: [Raster](https://getbootstrap.com/docs/5.3/layout/grid/) und [Layout-Utilities](https://getbootstrap.com/docs/5.3/layout/utilities/).

## Über die Admin API

Verwende einen autorisierten Zugang zur Shopware Admin API. Halte Tokens und Zugangsdaten außerhalb von Nutzinhalten, Logs und Ausgaben. Verwende für Lese- und Schreibzugriffe dieselbe Zielversion und Sprache. Setze bei Bedarf `sw-version-id` und `sw-language-id` explizit.

| Ebene | Admin-API-Entität | Wert |
| --- | --- | --- |
| Erlebniswelt | `cms_page` | Bestehende Layout-ID |
| Sektion | `cms_section` | `type: sec-minimal-markup` |
| Block | `cms_block` | `type: sec-html-twig`, `sectionPosition: main` |
| Slot | `cms_slot` | `slot: content`, `type: sec-html-twig` |
| Slot-Konfiguration | `config` | `content` und `styles`, jeweils mit `source: static` und einem String in `value` |

1. Rufe `POST /api/search/cms-page` mit einem Filter auf die Layout-ID und den Assoziationen `sections → blocks → slots` auf. Ermittle IDs, Positionen sowie die bisher gespeicherte Konfiguration. Prüfe bei zugewiesenen Layouts, ob die Zielseite eigene Slot-Konfigurationen überlagert.
2. Aktualisiere das bestehende Layout über `PATCH /api/cms-page/{layoutId}` mit verschachtelten `sections`, `blocks` und `slots`. Für bestehende Elemente verwende die gefundenen IDs und ändere nur die betroffenen Felder. Führe für Änderungen an `config` die vorhandenen Schlüssel mit den beauftragten Änderungen zusammen.
3. Verwende für neue Datensätze je eine eigene Shopware-UUID mit 32 Hex-Zeichen ohne Bindestriche. Verwende beim Wiederholen desselben Schreibvorgangs dieselben IDs. Ermittle Positionen aus dem vorhandenen Layout. Beim Anhängen entspricht die nächste Position dem bisherigen Maximum plus eins, beginnend bei 0. Für einen Block in einer vorhandenen Sektion verwende deren ID und lasse ihre übrigen Felder weg.
4. Lies Layout und Slot nach dem Schreiben erneut. Prüfe Typ, Position, Sprache und die Inhalte von `config`. Kontrolliere anschließend die zugewiesene Storefront-Seite.

Beispiel für den Body beim Anhängen einer neuen SEC-Sektion an ein Layout mit genau einer bestehenden Sektion an Position 0. Ersetze die drei Beispiel-IDs durch neu erzeugte IDs.

```json
{
    "sections": [
        {
            "id": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
            "type": "sec-minimal-markup",
            "position": 1,
            "sizingMode": "boxed",
            "blocks": [
                {
                    "id": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
                    "type": "sec-html-twig",
                    "position": 0,
                    "sectionPosition": "main",
                    "slots": [
                        {
                            "id": "cccccccccccccccccccccccccccccccc",
                            "slot": "content",
                            "type": "sec-html-twig",
                            "config": {
                                "content": {
                                    "source": "static",
                                    "value": "<div class=\"sec-intro py-4\"><h2>{{ 'Willkommen' }}</h2></div>"
                                },
                                "styles": {
                                    "source": "static",
                                    "value": ".sec-intro { max-width: 48rem; }"
                                }
                            }
                        }
                    ]
                }
            ]
        }
    ]
}
```

## Im Shopware-Admin mit einem Browser

1. Öffne mit dem verfügbaren Browser-Werkzeug die autorisierte Shopware-Administration. Nutze eine vorhandene angemeldete Sitzung oder den vorgesehenen Anmeldeweg. Ermittle Bedienelemente aus dem aktuellen Browserzustand und verwende sichtbare Bezeichnungen oder zugängliche Rollen.
2. Öffne **Inhalte → Erlebniswelten**, wähle das Layout und prüfe die Bearbeitungssprache. Wähle eine vorhandene **SEC Minimal Markup**-Sektion aus oder füge sie über **Sektion hinzufügen** hinzu.
3. Öffne die Blockauswahl **SEC Elements** und ziehe **SEC HTML & Twig** an die gewünschte Position. Verwende bei einem bereits vorhandenen Element dessen Element-Einstellungen.
4. Öffne die **Element-Einstellungen**. Wechsle im Shopware-Texteditor über **`</>`** in die Quellcodeansicht und ersetze oder ergänze dort den vereinbarten Inhalt. Belasse Twig-Inhalte beim Bearbeiten im Quellcode, damit der visuelle Editor sie nicht normalisiert. Trage optional reines CSS in **Eigene Styles** darunter ein.
5. Übernimm die Element-Einstellungen und speichere die Erlebniswelt. Öffne die Einstellungen nach dem Speichern erneut und prüfe, ob HTML, Twig und CSS erhalten sind. Kontrolliere die zugewiesene Storefront-Seite. Prüfe dort auf Nachfrage die responsive Darstellung sowie den Seitenkopf, wenn CSS hinterlegt wurde.

Die Admin-Vorschau zeigt HTML. Für das Ergebnis der Twig-Auswertung und das aktive Storefront-Theme ist die Storefront maßgeblich.
