# Real Madrid 2015–18 · Redaktion und Abnahme

## Redaktioneller Stand

Alle sechs Kapitel sind mit dem deutschen Original vom 26. Dezember 2026 abgeglichen. Die Seiten 15 und 18 enthalten die Einschätzungen zur letzten Saison und zum Finale, Seite 19 die Heatmap. Die Einschätzung zu Karius’ Karriere bleibt ausdrücklich persönlich. Der ärztliche Befund ist als Kontext getrennt und über den Guardian belegt.

Die Einschätzung zu Zidane, die Freiheiten der BBC und das Absichern gegen den Ball bleiben Maurices Perspektive. Das erneute Anschauen in Cardiff und die Gänsehaut stehen ausdrücklich im Original. Zusätzliche Erinnerungen, Spekulationen über Gefühle und unbestätigte Mechanismen entfallen. Die Zeitangaben und Resultate stehen im Zusammenhang mit den verlinkten UEFA-Berichten. Die Quellen zum historischen Kontext stehen wie zuvor am Ende des Artikels.

## Website

Die Gestaltung und die Reihenfolge der Absätze und Galerien entsprechen dem Git-Stand b99fc6b. Übersetzungen und Alternativtexte sind am jeweiligen Element hinterlegt. Die Seite verwendet den ursprünglichen Sprachschalter und die ursprüngliche Galerie mit Pfeilen, Punkten und Wischgesten. Das breite Spielbild erhält sein eigenes Seitenverhältnis. Auf kleinen Bildschirmen wird am seitlichen Tribünenrand beschnitten. Die Bilddateien bleiben unverändert.

- 24 Dateien haben 3840 × 2160 Pixel, eine 2400 × 1350 und eine 1680 × 704. 20 Bildinhalte sind einzigartig. Sechs Wiederholungen bleiben im ursprünglichen Kapitelzusammenhang. Alle fünf Tafeln im Saisonkapitel 2017/18 wiederholen ältere Bilder. Besonders 17-0 mit Pepe ist als Vergleich gekennzeichnet.
- Die aufeinanderfolgenden Darstellungen 4-0 und 4-1 sowie 7-0 und 7-1 eignen sich für den manuellen Vergleich der eingezeichneten Pfeile. Die Reihenfolge belegt keine Laufwege, Geschwindigkeit oder Zeitpunkte. Deshalb gibt es keine interpolierte Bewegung.
- 19-0 zeigt die Heatmap zum Liverpool-Finale. Der deutsche Originaltext auf Seite 18 ordnet sie Isco zu. Messzeitraum und Anbieter fehlen. Eine Quelle aus einem anderen Spiel wird nicht übertragen.

## Analyse-App und Export

Die App wurde nicht geändert. ReportBild speichert unter anderem Titel, Bild, Herkunftstyp, optionalen Nachweis, Zeit und Reihenfolge. Das WebP enthält keine separat editierbaren Spielernamen, Spielernummern oder Positionsdaten. Überlagerungen wie bei 8-0 lassen sich daher im Browser nicht unabhängig entzerren. Die 4K-Auflösung allein löst dieses Problem nicht.

Für neue Exporte empfohlen sind ein spielfeldnaher Bildausschnitt, ein optionales Original, lesbare Beschriftungen mit Kollisionsprüfung, stabile Grafik- und Szenen-IDs sowie eine Begleitdatei mit Spieler, Mannschaft, Spiel, Erfassungszeitraum, Anbieter und Bildnachweis. Leere Angaben bleiben leer. Eine Reihenfolge allein reicht nicht für eine Animation. Dafür müssen die tatsächlichen Frames und Zeitangaben aus der App stammen.

## Aktualisierung und Prüfung

Der Aufruf node editorial/build.mjs madrid nutzt classic.mjs, um den vorhandenen Artikel mit dem dreisprachigen Text zu befüllen. Die Aufteilung auf die bestehenden Absätze erfolgt anhand der Zeilen in madrid.txt. Bei einer geänderten Zeilenfolge die Zuordnung in classic.mjs prüfen. Das alternative Template wird für diesen Artikel nicht geladen.

Mit Playwright im Node-Suchpfad und BROWSER_PATH für Opera GX prüft node editorial/test.cjs die Seite auf Port 4818 oder unter BASE. Der Test vergleicht die Anordnung der Seitenelemente, Bildpfade und englischen Überschriften mit b99fc6b. Er prüft die Sprachwechsel, 26 Bildpositionen und die sechs Galerien bei 1440, 390 und 320 CSS-Pixeln. Mobile Breiten wurden im Browser simuliert.
