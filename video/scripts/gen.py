# Genera src/data.json: escenas, subtítulos corregidos y rótulos, a partir de la transcripción.
import json, sys, re, unicodedata
tr = json.load(open(sys.argv[1]))
FPS = 30
FIX = {
 "c3": [("d'arrots compartits de BMNFP", "d'Arrels Compartides de Bemen FP"), ("es va ser en", "es basa en"),
        ("de les nougueres de la finca d'acamparcada en", "dels noguers de la finca de Can Parcala amb")],
 "c1": [("nouguers", "noguers"), ("Marésma", "Maresme"), ("per tota", "per a tota")],
 "c4": [("d'inferents", "diferents"), ("un empoll", "una ampolla"), ("aprensa", "aprens"), ("continua hi a casa", "continuï a casa")],
 "c5": [("la Finca, els Nogués i l'equip de la Fundació Ayuntament", "la finca, els noguers i l'equip de la fundació, juntament"), ("I al lluny", "I al juny")],
 "c6": [("quilòmetre a zero", "quilòmetre zero"), ("Contribuim", "Contribuïm"), ("A l'11 creen Comunitat, a l'12", "A l'11, creant comunitat; al 12,"), ("cuiden", "cuidant")],
 "a1": [("interplamentats", "implementats"), ("eslogan, arrels que fan créixer", "eslogan: «Arrels que fan créixer»")],
 "a2": [("arrels compartides", "Arrels Compartides"), ("dels nogues a la finca", "dels noguers de la finca"), ("tarjeta", "targeta"), ("i mostra", "i una mostra")],
 "a3": [("El QR porta aquesta", "El QR porta a aquesta"), ("nougat", "noguer")],
}
HL = ["noguers","noguer","ratafia","sant","joan","kit","qr","arrels","compartides","viable","web","ods","10","11","12","15","nous","verdes","famílies","empreses","discapacitat","gent","gran","botiga","experiència","març","juny","reserves","zero","créixer»","«arrels","ensenyar","finca","parcala","respecte","transparència","compromís"]
def norm(w): return re.sub(r"[^\wàèéíòóúïüç·']", "", w.lower())

def words_for(key, a, b):
    out = []
    for seg in tr[key]:
        if seg["e"] < a or seg["s"] > b: continue
        t = seg["t"]
        for o, n in FIX.get(key, []): t = t.replace(o, n)
        toks = t.split()
        ow = seg["w"]
        if len(toks) == len(ow):
            times = [(w[0], w[1]) for w in ow]
        else:
            s0, e0 = ow[0][0], ow[-1][1]; L = sum(len(x) + 1 for x in toks); acc = 0; times = []
            for x in toks:
                st = s0 + (e0 - s0) * acc / L; acc += len(x) + 1; times.append((st, s0 + (e0 - s0) * acc / L))
        for x, (s, e) in zip(toks, times):
            if s >= a - 0.05 and e <= b + 0.3:
                out.append({"t": x, "s": round(s - a, 3), "e": round(e - a, 3), "hl": norm(x) in HL})
    return out

def chunks(ws):
    res, cur = [], []
    for i, w in enumerate(ws):
        cur.append(w)
        gap = ws[i + 1]["s"] - w["e"] if i + 1 < len(ws) else 9
        if len(cur) >= 4 or re.search(r"[.,;:?!…]$", w["t"]) or gap > 0.35:
            res.append({"s": cur[0]["s"], "e": max(cur[-1]["e"], cur[0]["s"] + 0.6), "w": cur}); cur = []
    if cur: res.append({"s": cur[0]["s"], "e": cur[-1]["e"], "w": cur})
    return res

def at(ws, kw, n=0):
    hits = [w["s"] for w in ws if kw.lower() in w["t"].lower()]
    return hits[min(n, len(hits) - 1)] if hits else 0

scenes = []
def add(id, num, label, key, a, b, media, **kw):
    ws = words_for(key, a, b) if key else []
    sc = {"id": id, "num": num, "label": label, "dur": round(b - a, 3), "src": key, "from": a, "media": media, "captions": chunks(ws), "callouts": [], "punch": []}
    for k, f in kw.items(): sc[k] = f(ws) if callable(f) else f
    scenes.append(sc)

add("intro", "", "", None, 0, 4.2, {"type": "intro"})
add("quisom", "01", "Qui som", "c3", 3.6, 18.6, {"type": "talk", "file": "clips/c3.mp4"},
    callouts=lambda w: [{"type": "lower", "at": 0.3, "dur": 4.5, "title": "Equip Arrels Compartides", "sub": "Bemen FP · Repte Fundació Maresme"},
                        {"type": "card", "at": at(w, "repte"), "dur": 8, "kicker": "El repte", "title": "Treure profit dels noguers", "sub": "Productes i serveis vinculats a la ratafia", "side": "right"}],
    punch=lambda w: [at(w, "repte"), at(w, "ratafia")])
add("problema", "02", "El problema", "c1", 1.9, 24.3, {"type": "talk", "file": "clips/c1.mp4"},
    callouts=lambda w: [{"type": "card", "at": at(w, "Sant"), "dur": 4.6, "kicker": "Un cop l'any", "title": "Sant Joan", "sub": "Els noguers donen nous verdes", "side": "right", "icon": "🌳"},
                        {"type": "chips", "at": at(w, "visibilitat"), "dur": 5.5, "kicker": "Les persones del projecte", "items": ["Discapacitat intel·lectual", "Pisos tutelats", "Gent gran"], "side": "left"},
                        {"type": "chips", "at": at(w, "família"), "dur": 5, "kicker": "Ens dirigim a", "items": ["👨‍👩‍👧 Famílies", "🎁 Regal amb sentit", "🏢 Empreses"], "side": "right"},
                        {"type": "card", "at": at(w, "ampolla"), "dur": 5, "kicker": "Avui", "title": "Tot acaba en una ampolla", "side": "left", "icon": "🍾"}],
    punch=lambda w: [at(w, "Sant"), at(w, "família"), at(w, "ampolla")])
add("kit", "03", "La solució · el kit", "a2", 0.9, 27.6, {"type": "kit", "audio": "audio/a2.m4a", "video": "clips/c7.mp4", "img": "producte.jpg"},
    videoAt=lambda w: at(w, "kit"),
    callouts=lambda w: [{"type": "card", "at": 0.3, "dur": max(1, at(w, "kit") - 0.5), "kicker": "La nostra solució", "title": "Arrels Compartides", "sub": "1 hora a la finca · aprens a fer ratafia amb les persones del projecte", "side": "left"},
                        {"type": "list", "at": at(w, "nous"), "dur": 27.6 - 0.9 - at(w, "nous"), "kicker": "Dins del kit",
                         "items": [["Nous verdes", at(w, "nous") - at(w, "nous")], ["Espècies", at(w, "espècies") - at(w, "nous")], ["Aiguardent", at(w, "aiguardent") - at(w, "nous")], ["Mostra de ratafia", at(w, "mostra") - at(w, "nous")], ["Targeta amb QR", at(w, "QR") - at(w, "nous")]]},
                        {"type": "badge", "at": at(w, "aiguardent"), "dur": 27.6 - 0.9 - at(w, "aiguardent"), "title": "+18 · Consum responsable"}])
add("web", "04", "La solució · la web", "a3", 0.3, 13.6, {"type": "web", "audio": "audio/a3.m4a", "video": "clips/demo-fix.mp4", "rate": 25.5 / 13.3, "qr": "qr-kit.png"},
    callouts=lambda w: [{"type": "card", "at": 0.2, "dur": 4, "kicker": "Ja publicada", "title": "arrels-compartides.netlify.app", "side": "left", "small": True},
                        {"type": "steps", "at": at(w, "tries"), "dur": 13.3 - at(w, "tries"), "items": [["Tria dia i hora", 0], ["Places en directe", at(w, "places") - at(w, "tries")], ["Apadrina o regala", at(w, "apadrinar") - at(w, "tries")]]}])
add("innova", "05", "Innovació", "c4", 1.1, 11.5, {"type": "talk", "file": "clips/c4.mp4"},
    callouts=lambda w: [{"type": "vs", "at": at(w, "botiga"), "dur": 11.5 - 1.1 - at(w, "botiga") , "a": "Botiga", "aSub": "Compres una ampolla", "b": "Arrels Compartides", "bSub": "Aprens a fer-la i el kit continua a casa", "bAt": at(w, "canvi") - at(w, "botiga")}],
    punch=lambda w: [at(w, "botiga"), at(w, "canvi")])
add("viable", "06", "Viabilitat", "c5", 2.2, 17.6, {"type": "talk", "file": "clips/c5.mp4"},
    callouts=lambda w: [{"type": "card", "at": 0.1, "dur": 2.2, "kicker": "Des del primer dia", "title": "És viable ✓", "side": "right"},
                        {"type": "chips", "at": at(w, "comptem"), "dur": 5.6, "kicker": "Ja tenim", "items": ["🏡 La finca", "🌳 Els noguers", "🤝 L'equip", "📱 La web"], "side": "right"},
                        {"type": "timeline", "at": at(w, "març"), "dur": 15.4 - at(w, "març"), "items": [["Març", "Kits i reserves", 0], ["Juny", "Temporada", at(w, "juny") - at(w, "març")]]}],
    punch=lambda w: [at(w, "viable"), at(w, "març"), at(w, "juny")])
add("valors", "07", "Valors", "c6", 0.0, 22.3, {"type": "talk", "file": "clips/c6.mp4"},
    callouts=lambda w: [{"type": "card", "at": at(w, "quilòmetre"), "dur": 5, "kicker": "Ratafia", "title": "Quilòmetre zero", "sub": "Kit reutilitzable", "side": "right", "icon": "♻️"},
                        {"type": "card", "at": at(w, "ensenyar") - 1.2, "dur": 4.5, "kicker": "De ser ajudades", "title": "a ensenyar", "side": "left"},
                        {"type": "ods", "at": at(w, "10"), "dur": 22.3 - at(w, "10"), "items": [[10, "Reducció de desigualtats", 0], [11, "Comunitat", at(w, "11") - at(w, "10")], [12, "Consum responsable", at(w, "12") - at(w, "10")], [15, "Cuidar arbres", at(w, "15") - at(w, "10")]]}],
    punch=lambda w: [at(w, "ensenyar"), at(w, "10")])
add("final", "", "", "a1", 0.8, 15.6, {"type": "final", "audio": "audio/a1.m4a", "img": "producte.jpg"},
    callouts=lambda w: [{"type": "values", "at": 0.2, "dur": at(w, "eslogan") - 0.4, "items": [[x, at(w, x) if at(w, x) else 0] for x in ["respecte", "professionalitat", "transparència", "compromís", "acolliment"]]}],
    sloganAt=lambda w: at(w, "eslogan"), thanksAt=lambda w: at(w, "Gràcies"))

t = 0
for s in scenes:
    s["start"] = round(t, 3); t += s["dur"]
json.dump({"fps": FPS, "total": round(t, 3), "scenes": scenes}, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
print("total", round(t, 1), "s")
for s in scenes: print(s["id"], s["dur"], len(s["captions"]), [ (c["type"], round(c["at"],1)) for c in s["callouts"]])
