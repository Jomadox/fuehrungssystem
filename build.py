# Führungssystem bauen: python3 -I build.py
# Quellen in src/ (direkt bearbeiten, keine Patch-Skripte):
#   template.html  HTML-Gerüst mit Platzhaltern
#   app.css/app.js Hauptsystem (Stil und Programm)
#   fk2.css/fk2.js Karte/Dashboard Führung (Leaflet-Modul)
#   leaflet.*      Bibliothek, favicon.png Symbol
# Ausgabe: dist/Fuehrungssystem.html (Einzeldatei) und Web-App im Repo-Wurzelordner (index.html, sw.js, manifest.webmanifest).
# Voraussetzung: npm install (esbuild). UOS wird nicht hier gebaut (eingefroren, tools/build_uos.py).
import base64, hashlib, os, re, subprocess, sys

R = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(R, f), encoding='utf-8').read()
def wr(f, s):
    p = os.path.join(R, f); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(s)
EB = os.path.join(R, 'node_modules/.bin/esbuild')
if not os.path.exists(EB): sys.exit('esbuild fehlt: zuerst npm install')

# 1. Zusammensetzen
h = rd('src/template.html').replace('/*__APP_CSS__*/', rd('src/app.css')).replace('/*__APP_JS__*/', rd('src/app.js'))
h = h.replace('<!--__QRLIBS__-->', '').replace('"__DEMO_MAP__"', '""').replace('__DEMO_MAP_W__', '1474').replace('__DEMO_MAP_H__', '1600')
h = (h.replace('/*__LEAFLET_CSS__*/', rd('src/leaflet.css')).replace('/*__FK_CSS__*/', rd('src/fk2.css'))
      .replace('/*__LEAFLET_JS__*/', rd('src/leaflet.js')).replace('/*__FKMOD__*/', rd('src/fk2.js')))
h = h.replace('/*__BM_MODE__*/false', 'true').replace('<title>Führungssystem Kp</title>', '<title>Führungssystem</title>')
ic = lambda f: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(R, f), 'rb').read()).decode()
h = h.replace('<title>Führungssystem</title>', '<title>Führungssystem</title>\n<link rel="icon" type="image/png" href="' + ic('src/favicon.png') + '">\n<link rel="apple-touch-icon" href="' + ic('icon-180.png') + '">', 1)

# 1b. Word-Vorlage Befehl (src/befehl_vorlage.dotx, aufbereitet durch src/befehl_docx.py)
import importlib.util, json
_sp = importlib.util.spec_from_file_location('befehl_docx', os.path.join(R, 'src/befehl_docx.py')); _bd = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_bd)
h = h.replace('/*__BEF_DOCX__*/null', json.dumps(_bd.build(os.path.join(R, 'src/befehl_vorlage.dotx')), ensure_ascii=True), 1)

# 2. Verkleinern (esbuild: nur Leerraum/Syntax, Namen bleiben; BM/UOS fest -> tote Zweige weg)
def run(args, body):
    r = subprocess.run([EB] + args, input=body, capture_output=True, text=True)
    if r.returncode: sys.exit('esbuild: ' + r.stderr[:500])
    return r.stdout
def js(mo):
    a, body = mo.group(1), mo.group(2)
    if 'src=' in a or len(body) < 2000 or 'eaflet' in body[:400]: return mo.group(0)
    df = []
    if 'const BM = true;' in body and 'const UOS = /*__UOS_MODE__*/false;' in body:
        body = body.replace('const BM = true;', 'globalThis.BM = true;', 1).replace('const UOS = /*__UOS_MODE__*/false;', 'globalThis.UOS = false;', 1)
        df = ['--define:BM=true', '--define:UOS=false']
    return '<script' + a + '>' + run(['--loader=js', '--minify-whitespace', '--minify-syntax', '--charset=utf8', '--target=es2020'] + df, body).replace('</script', '<\\/script') + '</script>'
def css(mo):
    a, body = mo.group(1), mo.group(2)
    if len(body) < 2000: return mo.group(0)
    return '<style' + a + '>' + run(['--loader=css', '--minify', '--charset=utf8'], body) + '</style>'
h = re.sub(r'<script([^>]*)>(.*?)</script>', js, h, flags=re.S)
h = re.sub(r'<style([^>]*)>(.*?)</style>', css, h, flags=re.S)
wr('dist/Fuehrungssystem.html', h)

# 3. Web-App (PWA)
head = ('<link rel="manifest" href="manifest.webmanifest" crossorigin="use-credentials">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n'
        '<meta name="apple-mobile-web-app-status-bar-style" content="black">\n<meta name="apple-mobile-web-app-title" content="Führungssystem">\n<meta name="theme-color" content="#1d1d1d">\n<link rel="apple-touch-icon" href="icon-180.png">\n')
pw = h.replace('<title>Führungssystem</title>', '<title>Führungssystem</title>\n' + head, 1)
reg = '<script>if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) navigator.serviceWorker.register("sw.js").catch(function(){});</script>\n</body>'
i = pw.rindex('</body>'); pw = pw[:i] + reg + pw[i + 7:]
wr('index.html', pw)
wr('manifest.webmanifest', '{"name":"Führungssystem","short_name":"Führungssystem","start_url":"./","scope":"./","display":"standalone","background_color":"#ffffff","theme_color":"#ffffff","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"icon-maskable-192.png","sizes":"192x192","type":"image/png","purpose":"maskable"},{"src":"icon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]}')
wr('sw.js', """const C='grfhr-%s';const F=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','icon-maskable-192.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('grfhr-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.slice(new URL('./',self.registration.scope).pathname.length).includes('/'))return;
if(e.request.mode==='navigate'||/\\/(index\\.html)?$/.test(u.pathname)){e.respondWith(fetch(e.request,{cache:'no-cache'}).then(n=>{const cp=n.clone();caches.open(C).then(c=>c.put('index.html',cp));return n;}).catch(()=>caches.match('index.html')));return;}
e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(n=>{const cp=n.clone();caches.open(C).then(c=>c.put(e.request,cp));return n;}).catch(()=>caches.match('index.html'))));});
""" % hashlib.sha1(pw.encode()).hexdigest()[:10])
print('ok', len(h), 'Bytes')
