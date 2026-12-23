#!/usr/bin/env python3
"""
Tarik data pemain Liga Indonesia (1995–2026) dari Wikidata SPARQL API.
Menyimpan hasil mentah ke file JSON agar tahap penggabungan bisa berjalan offline.
"""
import json
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

SPARQL_URL = "https://query.wikidata.org/sparql"
API_URL = "https://www.wikidata.org/w/api.php"
HEADERS = {
    "User-Agent": "LigaIndoTikiTakaToe/1.0 (https://github.com/local/liga-indo-ttt; educational project)",
    "Accept": "application/sparql-results+json",
}

CLUB_QUERIES = {
    "persija":     ["Persija Jakarta"],
    "persib":      ["Persib Bandung"],
    "arema":       ["Arema F.C.", "Arema Indonesia", "Arema Cronus"],
    "persebaya":   ["Persebaya Surabaya", "Persebaya 1927"],
    "psm":         ["PSM Makassar"],
    "persipura":   ["Persipura Jayapura"],
    "bali":        ["Bali United F.C."],
    "sriwijaya":   ["Sriwijaya F.C."],
    "bhayangkara": ["Bhayangkara F.C.", "Bhayangkara Presisi Indonesia F.C."],
    "borneo":      ["Borneo F.C. Samarinda", "Pusamania Borneo F.C."],
    "madura":      ["Madura United F.C."],
    "persik":      ["Persik Kediri"],
    "psis":        ["PSIS Semarang"],
    "persela":     ["Persela Lamongan"],
    "mitra":       ["Mitra Kukar F.C."],
    "semenpadang": ["Semen Padang F.C."],
    "barito":      ["PS Barito Putera"],
    "pelitajaya":  ["Pelita Jaya F.C.", "Pelita Bandung Raya"],
    "persita":     ["Persita Tangerang"],
    "pss":         ["PSS Sleman"],
    "dewa":        ["Dewa United F.C."],
    "persis":      ["Persis Solo"],
    "malut":       ["Malut United F.C."],
    "psms":        ["PSMS Medan"],
    "persiba":     ["Persiba Balikpapan"],
    "petrokimia":  ["Petrokimia Putra"],
    "bandungraya": ["Bandung Raya F.C.", "Mastrans Bandung Raya"],
    "persikabo":   ["Persikabo 1973", "TIRA-Persikabo", "PS TIRA"],
}

BAD_WORDS = (
    "u-17", "u-18", "u-19", "u-20", "u-21", "u-23",
    "u17", "u18", "u19", "u20", "u21", "u23",
    "women", "putri", "academy", "season", "match", "basketball", "futsal", "volleyball", "stadium",
)


def http_json(url, params=None, retries=3):
    if params:
        url = url + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except Exception as e:
            if attempt == retries - 1:
                raise
            print(f"  retry {attempt+1} after error: {e}", file=sys.stderr)
            time.sleep(2.5 * (attempt + 1))


def resolve_club_qids():
    resolved = {}
    for cid, terms in CLUB_QUERIES.items():
        qids = []
        for term in terms:
            data = http_json(API_URL, {
                "action": "wbsearchentities",
                "search": term,
                "language": "en",
                "format": "json",
                "limit": 8,
            })
            for item in data.get("search", []):
                desc = (item.get("description") or "").lower()
                lbl = (item.get("label") or "").lower()
                if any(w in lbl for w in BAD_WORDS):
                    continue
                if any(w in desc for w in ("football", "soccer", "klub sepak bola", "sepak bola", "club")):
                    if "indonesian" in desc or "indonesia" in desc or cid in lbl.replace(" ", ""):
                        qid = item["id"]
                        if qid not in qids:
                            qids.append(qid)
                            print(f"  {cid:12s} <- {qid:10s} | {item.get('label')} ({item.get('description')})")
                        break
            time.sleep(0.12)
        resolved[cid] = qids

    # Resolve Timnas Indonesia senior Q-ID
    timnas_qid = None
    data = http_json(API_URL, {
        "action": "wbsearchentities",
        "search": "Indonesia national football team",
        "language": "en",
        "format": "json",
        "limit": 5,
    })
    for item in data.get("search", []):
        lbl = (item.get("label") or "").lower()
        if lbl == "indonesia national football team":
            timnas_qid = item["id"]
            print(f"  TIMNAS IDN   <- {timnas_qid:10s} | {item.get('label')}")
            break
    return resolved, timnas_qid


def fetch_players_for_batch(batch_qids):
    values = " ".join(f"wd:{q}" for q in batch_qids)
    # Query 1: pemain + profil + semua P54 (stint klub)
    query = f"""
    SELECT ?player ?playerLabel ?dob ?posLabel ?natCode ?originCode ?pobLabel ?club ?clubCountryCode ?isNatTeam ?start ?end WHERE {{
      VALUES ?targetClub {{ {values} }}
      ?player wdt:P31 wd:Q5 ;
              wdt:P106 wd:Q937857 ;
              p:P54 ?targetStmt .
      ?targetStmt ps:P54 ?targetClub .
      OPTIONAL {{ ?player wdt:P569 ?dob . }}
      OPTIONAL {{ ?player wdt:P413 ?pos . }}
      OPTIONAL {{
        ?player wdt:P27 ?nat .
        ?nat wdt:P298 ?natCode .
      }}
      OPTIONAL {{
        ?player wdt:P19 ?pob .
        OPTIONAL {{
          ?pob wdt:P17 ?originCountry .
          ?originCountry wdt:P298 ?originCode .
        }}
      }}
      ?player p:P54 ?stmt .
      ?stmt ps:P54 ?club .
      OPTIONAL {{ ?stmt pq:P580 ?start . }}
      OPTIONAL {{ ?stmt pq:P582 ?end . }}
      OPTIONAL {{
        ?club wdt:P17 ?clubCountry .
        ?clubCountry wdt:P298 ?clubCountryCode .
      }}
      BIND(EXISTS {{ ?club wdt:P31 wd:Q6979593 }} AS ?isNatTeam)
      SERVICE wikibase:label {{ bd:serviceParam wikibase:language "en,id". }}
    }}
    """
    res = http_json(SPARQL_URL, {"query": query, "format": "json"})
    return res["results"]["bindings"]


def main():
    out_path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/tmp/wikidata_raw.json")
    print("1) Mencari Q-ID klub Liga Indonesia di Wikidata...")
    club_qids, timnas_qid = resolve_club_qids()

    qid_to_cid = {}
    for cid, qids in club_qids.items():
        for q in qids:
            qid_to_cid[q] = cid

    all_qids = list(qid_to_cid.keys())
    print(f"\nTotal {len(all_qids)} Q-ID klub ditemukan. Mulai tarik data pemain...")

    players = {}
    batch_size = 2
    for i in range(0, len(all_qids), batch_size):
        batch = all_qids[i : i + batch_size]
        b_names = [f"{qid_to_cid[q]}({q})" for q in batch]
        print(f"Batch {i//batch_size + 1}/{(len(all_qids)+batch_size-1)//batch_size}: {', '.join(b_names)}", flush=True)
        try:
            rows = fetch_players_for_batch(batch)
        except Exception as e:
            print(f"  !! Batch gagal ({e}), coba satu per satu...", file=sys.stderr)
            rows = []
            for single in batch:
                try:
                    rows.extend(fetch_players_for_batch([single]))
                    time.sleep(1.5)
                except Exception as e2:
                    print(f"  !! Skip {single}: {e2}", file=sys.stderr)
        print(f"  -> {len(rows)} baris relasi", flush=True)
        for r in rows:
            pqid = r["player"]["value"].rsplit("/", 1)[-1]
            name = r.get("playerLabel", {}).get("value", "")
            if not name or name == pqid:
                continue
            rec = players.setdefault(pqid, {
                "qid": pqid,
                "name": name,
                "dob": None,
                "positions": set(),
                "nats": set(),
                "origins": set(),
                "pobs": set(),
                "stints": [],
            })
            if not rec["dob"] and "dob" in r:
                rec["dob"] = r["dob"]["value"][:10]
            if "posLabel" in r:
                rec["positions"].add(r["posLabel"]["value"])
            if "natCode" in r:
                rec["nats"].add(r["natCode"]["value"])
            if "originCode" in r:
                rec["origins"].add(r["originCode"]["value"])
            if "pobLabel" in r:
                rec["pobs"].add(r["pobLabel"]["value"])
            if "club" in r:
                cqid = r["club"]["value"].rsplit("/", 1)[-1]
                cc = r.get("clubCountryCode", {}).get("value", "")
                is_nt = r.get("isNatTeam", {}).get("value", "false") == "true"
                st = r.get("start", {}).get("value", "")[:4]
                en = r.get("end", {}).get("value", "")[:4]
                rec["stints"].append([cqid, cc, is_nt, st, en])
        time.sleep(0.8)

    out_players = []
    for p in players.values():
        seen = set()
        dedup_stints = []
        for s in p["stints"]:
            k = tuple(s)
            if k not in seen:
                seen.add(k)
                dedup_stints.append(s)
        out_players.append({
            "qid": p["qid"],
            "name": p["name"],
            "dob": p["dob"],
            "positions": sorted(p["positions"]),
            "nats": sorted(p["nats"]),
            "origins": sorted(p["origins"]),
            "pobs": sorted(p["pobs"]),
            "stints": dedup_stints,
        })

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps({
        "timnas_qid": timnas_qid,
        "club_qids": club_qids,
        "qid_to_cid": qid_to_cid,
        "players": out_players,
    }, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nSelesai! {len(out_players)} pemain unik disimpan ke {out_path}")


if __name__ == "__main__":
    main()
