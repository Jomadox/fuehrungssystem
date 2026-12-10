# Word-Vorlage Befehl (src/befehl_vorlage.dotx) für den Export aus der Aktionsplanung aufbereiten.
# Ergebnis: JSON {z: [[Name, CRC, Grösse, Deflate-Base64], ...], doc/f1/f2/ct/core: Teile}.
# Teile sind Listen aus Text und Platzhaltern [Original, Gefüllt mit {{V}}, Schlüssel]: ohne Wert bleibt der Word-Platzhalter.
import base64, json, re, zipfile, zlib

zipfile.ZipExtFile._update_crc = lambda s, d: None  # Vorlage hat fehlerhafte CRC-Einträge
OWN = ('word/document.xml', 'word/footer1.xml', 'word/footer2.xml', '[Content_Types].xml', 'docProps/core.xml')

def tops(b):
    out, depth, start, name = [], 0, None, None
    for m in re.finditer(r'<(/?)w:(p|tbl|sdt|sectPr)\b[^>]*?(/?)>', b):
        close, n, selfc = m.groups()
        if depth == 0 and not close:
            if selfc: out.append(b[m.start():m.end()]); continue
            start, name, depth = m.start(), n, 1; continue
        if n == name and not selfc:
            depth += -1 if close else 1
            if depth == 0: out.append(b[start:m.end()])
    return out

def clean_rpr(r):
    return re.sub(r'<w:rStyle w:val="Platzhaltertext"/>|<w:color w:val="8E8E8E"[^>]*/>|<w:vanish/>', '', r or '')

def fill(x):
    """Inhalt des (einzigen) Textfelds durch {{V}} ersetzen."""
    f = x.replace('<w:showingPlcHdr/>', '').replace('<w:temporary/>', '')
    s = f.index('<w:sdtContent>') + 14; e = f.index('</w:sdtContent>', s); inner = f[s:e]
    m = re.search(r'<w:r\b[^>]*>(<w:rPr>.*?</w:rPr>)?', inner)
    run = '<w:r>' + clean_rpr(m.group(1)) + '<w:t xml:space="preserve">{{V}}</w:t></w:r>'
    if '<w:p' in inner:
        p0 = inner.index('</w:pPr>') + 8 if '</w:pPr>' in inner else inner.index('>', inner.index('<w:p')) + 1
        new = inner[:p0] + run + '</w:p>'
    else: new = run
    return f[:s] + new + f[e:]

def slots(x, keys):
    """Textfelder (<w:sdt> mit <w:text>) in x der Reihe nach den Schlüsseln zuordnen (None = belassen)."""
    out, pos, k = [], 0, 0
    for m in re.finditer(r'<w:sdt>.*?</w:sdt>', x, re.S):
        if '<w:text' not in m.group(0): continue
        key = keys[k]; k += 1
        if key is None: continue
        out.append(x[pos:m.start()]); out.append([m.group(0), fill(m.group(0)), key]); pos = m.end()
    out.append(x[pos:]); assert k == len(keys), (k, keys)
    return out

def txt(x): return ''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>', x))

def build(path):
    z = zipfile.ZipFile(path); E, X = [], {}
    for i in z.infolist():
        d = z.read(i.filename)
        if i.filename in OWN: X[i.filename] = d.decode('utf-8'); continue
        c = zlib.compressobj(9, zlib.DEFLATED, -15); cd = c.compress(d) + c.flush()
        E.append([i.filename, zlib.crc32(d), len(d), base64.b64encode(cd).decode()])
    d = re.sub(r' w14:(?:paraId|textId)="[^"]*"| w:rsid\w*="[^"]*"', '', X['word/document.xml']); b0 = d.index('<w:body>') + 8; b1 = d.index('</w:body>')
    T = tops(d[b0:b1]); assert len(T) == 61 and txt(T[12]) == 'Haupttitel' and 'Name Beilage' in txt(T[52]), len(T)
    tbl = T[30]; i0 = tbl.index('<w:p><w:pPr><w:pStyle w:val="BulletList1"/>'); i1 = tbl.index('</w:p>', i0) + 6
    doc = [d[:b0] + ''.join(T[0:2]) + '<w:p><w:pPr><w:rPr><w:lang w:val="de-CH"/></w:rPr></w:pPr></w:p>' + T[3]]  # Hinweis Verbandsabzeichen weg
    doc += slots(T[4], ['KOPF']); doc += slots(T[5].replace('04.02.2026', '{{DATUM}}'), ['ORT']); doc += slots(T[6], ['DECK'])
    t7 = T[7]; s = t7.index('<w:sdtContent>') + 14; e = t7.index('</w:sdtContent>')
    doc += [t7[:s], [t7[s:e], '<w:r><w:rPr><w:rFonts w:cstheme="majorHAnsi"/></w:rPr><w:t xml:space="preserve">{{V}}</w:t></w:r>', 'BETREFF'], t7[e:] + T[8]]
    doc += [['', '', 'BODY'], T[49]]
    doc += slots(T[50], ['ORG', 'NAME', 'FN']); doc += [T[51] + T[52] + T[55]]
    doc += [[T[56], fill(T[56]).replace('<w:r><w:t xml:space="preserve"> </w:t></w:r>', ''), 'GEHT']]
    doc += [''.join(T[57:61]) + d[b1:]]
    ft = lambda f: [X[f].replace('>Dokumentenersteller / Funktion<', '>{{AUTOR}}<').replace('>Dateiname<', '>{{DATEI}}<')]
    ct = X['[Content_Types].xml'].replace('wordprocessingml.template.main+xml', 'wordprocessingml.document.main+xml')
    core = re.sub(r'<cp:lastPrinted>[^<]*</cp:lastPrinted>', '', X['docProps/core.xml'])
    core = re.sub(r'(<dcterms:(created|modified)[^>]*>)[^<]*', r'\1{{NOW}}', core)
    for k in ('{{AUTOR}}', '{{DATEI}}'): assert k in ft('word/footer1.xml')[0] and k in ft('word/footer2.xml')[0]
    return {'z': E, 'doc': doc, 'f1': ft('word/footer1.xml'), 'f2': ft('word/footer2.xml'), 'ct': [ct], 'core': [core], 'tbl': [tbl[:i0], tbl[i1:]]}

if __name__ == '__main__':
    import sys; j = build(sys.argv[1]); print(len(json.dumps(j)), [x[2] for x in j['doc'] if isinstance(x, list)])
