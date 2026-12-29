# Real Madrid 2015–18 · Redaktion und Abnahme

## Redaktioneller Stand

Alle sechs Kapitel sind mit dem deutschen Original vom 26. Dezember 2026 abgeglichen. Die Seiten 15 und 18 enthalten die Einschätzungen zur letzten Saison und zum Finale, Seite 19 die Heatmap. Die Einschätzung zu Karius’ Karriere bleibt ausdrücklich persönlich. Der ärztliche Befund ist als Kontext getrennt und über den Guardian belegt.

Die Einschätzung zu Zidane, die Freiheiten der BBC und das Absichern gegen den Ball bleiben Maurices Perspektive. Das erneute Anschauen in Cardiff und die Gänsehaut stehen ausdrücklich im Original. Zusätzliche Erinnerungen, Spekulationen über Gefühle und unbestätigte Mechanismen entfallen. Die Zeitangaben und Resultate stehen im Zusammenhang mit den verlinkten UEFA-Berichten. Gesonderte Kontextkästen sind als solche gekennzeichnet.

## Website

- Die bisherige Seite gab allen Bildern nummerierte Kapitelüberschriften als Alternativtexte. Die neue Fassung trennt Titel, Bildbeschreibung und Navigation. Sechs Direktlinks, Rücksprünge, Bildnummern, Vorschauen, Wischen, Pfeiltasten und eine bildschirmfüllende Dialogansicht mit Zoom ergänzen den Artikel. Escape schließt den Dialog. Ein Browserwechsel in den Betriebssystem-Vollbildmodus ist nicht erforderlich.
- Das Titelbild mit seiner Quellenangabe bleibt erhalten. Die Tafel zeigt standardmäßig die mittleren 58 Prozent der Bildbreite und die gesamte Höhe. „Original“ zeigt die gesamte Datei. Spielfeld, Namen und Nummern skalieren gemeinsam. Die Linien und Positionen der 26 Originaldateien blieben unangetastet. Das einzelne Spielbild nutzt sein eigenes Seitenverhältnis. Der schwarze Hintergrund einer festen Bühne entfällt.
- 24 Dateien haben 3840 × 2160 Pixel, eine 2400 × 1350 und eine 1680 × 704. 20 Bildinhalte sind einzigartig. Sechs Wiederholungen bleiben im ursprünglichen Kapitelzusammenhang. Alle fünf Tafeln im Saisonkapitel 2017/18 wiederholen ältere Bilder. Besonders 17-0 mit Pepe ist als Vergleich gekennzeichnet.
- Die aufeinanderfolgenden Darstellungen 4-0 und 4-1 sowie 7-0 und 7-1 eignen sich für den manuellen Vergleich der eingezeichneten Pfeile. Die Reihenfolge belegt keine Laufwege, Geschwindigkeit oder Zeitpunkte. Deshalb gibt es keine interpolierte Bewegung.
- 19-0 zeigt die Heatmap zum Liverpool-Finale. Der deutsche Originaltext auf Seite 18 ordnet sie Isco zu. Messzeitraum und Anbieter fehlen. Eine Quelle aus einem anderen Spiel wird nicht übertragen.

## Analyse-App und Export

Die App wurde nicht geändert. ReportBild speichert unter anderem Titel, Bild, Herkunftstyp, optionalen Nachweis, Zeit und Reihenfolge. Das WebP enthält keine separat editierbaren Spielernamen, Spielernummern oder Positionsdaten. Überlagerungen wie bei 8-0 lassen sich daher im Browser nicht unabhängig entzerren. Die 4K-Auflösung allein löst dieses Problem nicht.

Für neue Exporte empfohlen sind ein spielfeldnaher Bildausschnitt, ein optionales Original, lesbare Beschriftungen mit Kollisionsprüfung, stabile Grafik- und Szenen-IDs sowie eine Begleitdatei mit Spieler, Mannschaft, Spiel, Erfassungszeitraum, Anbieter und Bildnachweis. Leere Angaben bleiben leer. Eine Reihenfolge allein reicht nicht für eine Animation. Dafür müssen die tatsächlichen Frames und Zeitangaben aus der App stammen.

## Wiederverwendung

Bei neuen Artikeln mit Saison- und Finalpaaren die drei Madrid-Dateien unter einem gemeinsamen neuen Namen anlegen. Die Konfiguration verweist auf eine bestehende HTML-Hülle mit main, Website-Kopf und Sprachschalter. Nur geprüfte Tafeln mit dem gleichen Stadionlayout in pitch aufnehmen. Ohne diesen Eintrag ist das vollständige Bild sichtbar.

- Textdatei mit Titel und Einleitung, danach Kapitel durch Leerzeilen trennen. Jede Zeile enthält Deutsch, Englisch und Spanisch, getrennt durch |. Das Präfix ! markiert belegten Spielkontext.
- Bilddateiliste in Kapitelreihenfolge mit Dateistamm, drei Titeln und drei Beschreibungen. Die Reihenfolge der Sprachen entspricht der Textdatei.
- Im Repository node editorial/build.mjs madrid ausführen. Der Generator prüft Kapitelpaare, Anker, Sprachfelder, Dateien, WebP-Kennung und Ausschnittreferenzen. Er meldet identische Dateien, ohne sie zu löschen. Er erstellt die statische Seite mit Navigation und Galerien. Andere Websiteartikel bleiben unverändert. Übersetzung, Bildzuordnung und fachliche Abnahme bleiben redaktionell.
- Für den lokalen Test im Website-Stamm python3 -m http.server 4818 --bind 127.0.0.1 starten. Mit Playwright im Node-Suchpfad und BROWSER_PATH für Opera GX anschließend node editorial/test.cjs ausführen. Der Test verwendet nur lokale Seiten.

## Prüfung

Opera GX mit 1440 × 940, 390 × 844 und 320 × 670 CSS-Pixeln, jeweils DE, EN und ES. Geprüft wurden sechs Sprungziele, 26 Bildpositionen pro Sprach- und Bildschirmkombination, Decodierung, Bildtexte, Originalansicht, Vor und Zurück, Schleifenwechsel, Dialoge, Zoom, Pfeiltaste, Escape, Seitenbreite und simulierte Wischgesten bei mobilen Breiten. Sichtprüfung der 26 Grafiken und der Desktop- und Mobilansicht. Kein physisches Smartphone und kein öffentlicher Produktionstest der Überarbeitung.
