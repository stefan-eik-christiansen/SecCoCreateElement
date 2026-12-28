# SecCoCreateElement

Ergänzt Erlebniswelten um die Sektion **SEC Minimal Markup** und den Block **SEC HTML & Twig**. Das Textelement rendert HTML und Twig im Storefront und kann eigenes CSS in den Seitenkopf schreiben.

Für minimalste Markup nutze beide zusammen - den Block in der Sektion - und reduziere die DOM Größe gegenüber Standard Elementen um 5 bis 20 Layer!
Das ist Bootstrap optimiert und erhöht direkt den Sitespeed.

In der Kombination mit eigenem CSS im Head deines HTML ist es die perfekte Basis für die Co-Erstellung deiner Erlebniswelten mit deinen KI Agenten per browser-use und API.
**Die passende Skill für deinen AI Agent findest du mit `SKILL.md` neben diesem Readme.**

## Beschreibung

1. Füge in der Erlebniswelt eine Sektion **SEC Minimal Markup** hinzu.
2. Ziehe aus der Blockkategorie **SEC Elements** den Block **SEC HTML & Twig** in die Sektion.
3. Öffne die Elementeinstellungen. Der Shopware-Texteditor startet in der visuellen Ansicht. Mit der Schaltfläche **Quellcode** in seiner Werkzeugleiste wechselst du zur Bearbeitung von HTML und Twig. Bearbeite Twig-Inhalte in der Quellcodeansicht, da der visuelle Editor HTML beim Bearbeiten normalisiert.
4. Trage unter **Eigene Styles** CSS ohne umschließende `<style>`-Tags ein. Pro Element mit CSS erscheint ein eigenes `<style>`-Tag im `<head>` der einbettenden Seite. Das CSS gilt auf der gesamten Seite.

Neu eingefügte Elemente enthalten standardmäßig das Arthur-C.-Clarke-Zitat aus der Vorschau. Du kannst es in der Source-Ansicht bearbeiten.

Für einen Block mit diesem Quelltext

```twig
<p class="intro">{{ 'Lorem ipsum' }}</p>
```

und diesen Styles

```css
.intro {
    color: #26364a;
}
```

entsteht auf Sektionsebene folgendes HTML

```html
<div class="container">
    <p class="intro">Lorem ipsum</p>
</div>
```

Die Sektion rendert **SEC HTML & Twig** und den einfachen Shopware-Block **Text** ohne eigene Block-, Spalten- oder Element-Wrapper. Blockabstände, Blockhintergründe und Blocksichtbarkeit dieser direkt ausgegebenen Textblöcke werden dabei übersprungen. Die Sektion übernimmt die eigene CSS-Klasse und die Geräte-Sichtbarkeit. Die äußeren Shopware-Seitencontainer bleiben vorhanden. Andere Blocktypen verwenden ihre reguläre Shopware-Ausgabe. In einer gewöhnlichen Sektion rendert das SEC-Element seinen eigenen Inhalt ebenfalls direkt innerhalb der üblichen Shopware-Blockcontainer.

Die Admin-Vorschau zeigt das bereinigte HTML. Twig läuft erst im Storefront. Die Twig-Sandbox stellt `elementId`, lokale Variablen, Ausdrücke, `if`, `for`, `set` und ausgewählte Filter wie `default`, `join`, `length` und `upper` bereit. Shopware-Objekte, Request-Daten, Includes und Shopware-Twig-Funktionen stehen im Editorquelltext nicht zur Verfügung. Bei einem Twig-Fehler bleibt die Ausgabe des Elements leer. Das Shopware-Log enthält Slot-ID und Fehlerzeile.

Der HTML-Quelltext und die eigenen Styles werden im Storefront als redaktioneller Code ausgegeben. Vergib CMS-Schreibrechte deshalb nur an Personen, denen du die Bearbeitung von HTML und CSS im Storefront anvertraust.


## Installation

Lege den entpackten Ordner `SecCoCreateElement` unter `custom/plugins/` ab. Führe im Shopware-Stammverzeichnis aus

```bash
bin/console plugin:refresh
bin/console plugin:install --activate SecCoCreateElement
bin/console assets:install
bin/console cache:clear
```

Lade anschließend die Administration neu. Das Admin-Bundle liegt bei. Nach Änderungen an den Admin-Quelldateien kann es mit `bin/build-administration.sh` neu erzeugt werden.


## Voraussetzungen

Shopware 6.6.x mit Administration und Storefront sowie Twig ab 3.26 innerhalb der 3.x-Reihe. Als Referenz für die Implementierung dient Shopware 6.6.10.20.


## Lizenz

MIT
