# Reaktor

Reaktionsspiel für zwei bis vier Leute an einem Gerät. Auf dem Bildschirm läuft ein Minispiel, und wer im richtigen Moment zuerst auf seine Taste drückt, bekommt einen Punkt. Wer falsch drückt, verliert einen. Jedes Minispiel hat fünf Runden.

Auf Handy und Tablet liegt das Gerät zwischen den Spielern, jede Seite sieht das Spiel richtig herum. Am Laptop hat jeder eine Taste auf der Tastatur (A und L zu zweit, A, G und L zu dritt, A, D, J und L zu viert).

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

`js/spiele.js` enthält die Minispiele. Jedes liefert eine Folge von Bildern mit der Angabe, ob man gerade drücken darf. Ein neues Minispiel ist ein weiterer Eintrag in dieser Liste. `js/main.js` steuert Menü, Partie und Punkte, `js/zeichnen.js` malt die Figuren.

## Herkunft

Das Spielprinzip stammt von „2 Player Reactor“ (deutsch „2 Spieler Reaktor“) von cool cherry trees. Dieses Projekt ist ein unabhängiger Nachbau und steht in keiner Verbindung zum Hersteller. Code, Grafik und Töne sind neu, aus dem Original wurde nichts übernommen.

Die Schrift B612 steht unter der SIL Open Font License, siehe `fonts/OFL.txt`.
