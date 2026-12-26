# Kernschmackes

**[Spielen](https://aiconsultai.github.io/reaktor/)**

Reaktionsspiel für zwei bis acht Leute. Auf dem Bildschirm läuft ein Minispiel, und wer im richtigen Moment zuerst auf seine Taste drückt, bekommt einen Punkt. Wer falsch drückt, verliert einen. Jedes Minispiel hat fünf Runden.

**Jeder mit eigenem Handy** (bis acht Leute): Einer öffnet einen Raum, die anderen scannen den QR-Code oder geben den Code mit vier Buchstaben ein. Handys und Laptops lassen sich mischen.

**Alle an einem Gerät** (bis vier Leute): Das Handy liegt zwischen den Spielern, jede Seite sieht das Spiel richtig herum. Am Laptop hat jeder eine Taste auf der Tastatur (A und L zu zweit, A, G und L zu dritt, A, D, J und L zu viert).

## Wer mitspielt

Jede Taste ist eine Figur: Rüdiger (rot), Bärbel (blau), Gerd (gelb), Gudrun (grün), Otto (orange), Lutz (lila), Tilli (türkis) und Rosi (rosa). Wer trifft, setzt die Sonnenbrille auf. Wer sich verdrückt, sieht Kreuze.

## Starten

Es gibt nichts zu bauen und nichts zu installieren. Ein beliebiger Webserver im Ordner genügt:

    npm start        # http://localhost:8080
    npm test         # prüft die Regeln aller Minispiele

## Minispiele

Gedrückt wird, wenn

- das Bild weiß wird
- das Wort zu seiner Farbe passt
- ein trauriger Smiley dabei ist
- ein Panda dabei ist
- zwei gleiche Formen zu sehen sind
- drei gleiche Formen zu sehen sind
- fünf gleiche Formen beisammen sind
- fünf verschiedene Formen zu sehen sind
- die Hauptstadt zum Land gehört
- die Rechnung stimmt
- eine Primzahl erscheint
- der Countdown bei null ist
- drei in einer Reihe stehen (Tic-Tac-Toe)
- die Maus zum Käse kommt
- der Weg zum Käse frei wird
- der blaue Punkt im Ziel ist

Alle gibt es in vier Stufen: Leicht, Mittel, Schwer und Irre.

## Aufbau

Die Seite liegt in `docs/` und wird von dort über GitHub Pages ausgeliefert.

`js/spiele.js` enthält die Minispiele. Jedes liefert eine Folge von Bildern mit der Angabe, ob man gerade drücken darf. Ein neues Minispiel ist ein weiterer Eintrag in dieser Liste. `js/main.js` steuert Menü, Partie und Punkte, `js/zeichnen.js` malt die Minispiele. Die acht Figuren und alle Sprüche stehen in `js/figuren.js`, das Reaktorbecken und das Konfetti in `js/becken.js`.

`js/netz.js` verbindet die Handys direkt miteinander (WebRTC über PeerJS). Der öffentliche PeerJS-Server vermittelt nur den Verbindungsaufbau. Das Handy, das den Raum öffnet, verschickt je Runde eine Zufallszahl, aus der alle dieselbe Bildfolge berechnen. Gewertet wird die Reaktionszeit auf dem eigenen Gerät, damit eine langsame Verbindung kein Nachteil ist.

## Herkunft

Das Spielprinzip stammt von „2 Player Reactor“ (deutsch „2 Spieler Reaktor“) von cool cherry trees. Dieses Projekt ist ein unabhängiger Nachbau und steht in keiner Verbindung zum Hersteller. Code, Grafik und Töne sind neu, aus dem Original wurde nichts übernommen.

Die Schriften B612 und Bagel Fat One stehen unter der SIL Open Font License, siehe `docs/fonts/OFL.txt` und `docs/fonts/OFL-BagelFatOne.txt`. PeerJS und der QR-Code-Generator von Kazuhiko Arase stehen unter der MIT-Lizenz und liegen in `docs/lib/`.
