# Führungssystem

Web-App des Führungssystems (Rollen Kp Kdt, Zfhr, Grfhr). Enthält nur das Programm, keine Lagedaten.
Daten bleiben auf dem Gerät und werden per Datei oder gemeinsamen Ordner ausgetauscht.

Installation: Adresse in Safari öffnen, Teilen > «Zum Home-Bildschirm». Danach offline nutzbar.

## Entwicklung

- Quellen: `src/` (direkt bearbeiten). `template.html` Gerüst, `app.css`/`app.js` Hauptsystem, `fk2.css`/`fk2.js` Karte/Dashboard.
- Bauen: `npm install` (einmal), dann `python3 -I build.py` → `dist/Fuehrungssystem.html` und Web-App (`index.html`, `sw.js`).
- Testen: `sh tests/run.sh` (alle) oder `sh tests/run.sh t_lst.js` (einzeln); PC und Handy, Seitenfehler gelten als Fehler.
