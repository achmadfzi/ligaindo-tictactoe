#!/usr/bin/env python3
"""
Tarik pemain dari 14 klub kasta tertinggi Liga Indonesia tambahan (era 1995–2026)
langsung lewat Wikidata SPARQL API (tanpa panggilan wbsearchentities berulang).
"""
import json
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

SPARQL_URL = "https://query.wikidata.org/sparql"
HEADERS = {
    "User-Agent": "LigaIndoTikiTakaToe/1.2 (https://github.com/achmadfzi/ligaindo-tictactoe)",
    "Accept": "application/sparql-results+json",
}

# Q-ID yang sudah terverifikasi sebelumnya
KNOWN_QIDS = {
    "psbs":         ["Q7120610"],
    "rans":         ["Q18171761"],
    "persiraja":    ["Q3958194"],
    "psim":         ["Q3359860"],
    "persijap":     ["Q1816244"],
    "kalteng":      ["Q7170101"],
    "badaklampung": ["Q65082841"],
    "psps":         ["Q3303160"],
}

# Cari sisanya dalam 1 query SPARQL tunggal berdasarkan label
LABEL_TO_CID = {
    "Deltras F.C.": "deltras",
    "Deltras Sidoarjo": "deltras",
    "Persiwa Wamena": "persiwa",
    "Bontang F.C.": "bontang",
    "PKT Bontang": "bontang",
    "Persema Malang": "persema",
    "Persikota Tangerang": "persikota",
    "Persidafon Dafonsoro": "persidafon",
    "Badak Lampung F.C.": "badaklampung",
}


def sparql(query, retries=4):
    url = SPARQL_URL + "?" + urllib.parse.urlencode({"query": query, "format": "json"})
    req = urllib.request.Request(url, headers=HEADERS)
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                return json.loads(resp.read().decode("utf-8"))["results"]["bindings"]
        except Exception as e:
            if attempt == retries - 1:
                raise
            wait = 4 * (attempt + 1)
            print(f"  retry {attempt+1} in {wait}s: {e}", file=sys.stderr, flush=True)
            time.sleep(wait)


def resolve_remaining():
    vals = " ".join(f'"{lbl}"@en "{lbl}"@id' for lbl in LABEL_TO_CID)
    q = f"""
    SELECT DISTINCT ?club ?lbl WHERE {{
      VALUES ?lbl {{ {vals} }}
      ?club rdfs:label ?lbl ;
            wdt:P17 wd:Q252 .
    }}
    """
    rows = sparql(q)
    out = {k: list(v) for k, v in KNOWN_QIDS.items()}
    for r in rows:
        qid = r["club"]["value"].rsplit("/", 1)[-1]
        lbl = r["lbl"]["value"]
        cid = LABEL_TO_CID.get(lbl)
        if cid:
            out.setdefault(cid, [])
            if qid not in out[cid]:
                out[cid].append(qid)
                print(f"  {cid:14s} <- {qid:10s} | {lbl}", flush=True)
    return out


def fetch_batch(batch_qids):
    values = " ".join(f"wd:{q}" for q in batch_qids)
    query = f"""
    SELECT ?player ?playerLabel ?dob ?posLabel ?natCode ?pobLabel ?club ?clubCountryCode ?start ?end WHERE {{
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
      OPTIONAL {{ ?player wdt:P19 ?pob . }}
      ?player p:P54 ?stmt .
      ?stmt ps:P54 ?club .
      OPTIONAL {{ ?stmt pq:P580 ?start . }}
      OPTIONAL {{ ?stmt pq:P582 ?end . }}
      OPTIONAL {{
        ?club wdt:P17 ?clubCountry .
        ?clubCountry wdt:P298 ?clubCountryCode .
      }}
      SERVICE wikibase:label {{ bd:serviceParam wikibase:language "en,id". }}
    }}
    """
    return sparql(query)


def main():
    out_path = Path(sys.argv[1])
    print("1) Menyelesaikan Q-ID 14 klub tambahan via SPARQL tunggal...", flush=True)
    club_qids = resolve_remaining()
    qid_to_cid = {q: cid for cid, qs in club_qids.items() for q in qs}
    all_qids = list(qid_to_cid.keys())
    print(f"\nTotal {len(all_qids)} Q-ID siap ({len(club_qids)} klub). Mulai tarik pemain...", flush=True)

    players = {}
    batch_size = 3
    for i in range(0, len(all_qids), batch_size):
        batch = all_qids[i : i + batch_size]
        names = [f"{qid_to_cid[q]}({q})" for q in batch]
        print(f"Batch {i//batch_size + 1}/{(len(all_qids)+batch_size-1)//batch_size}: {', '.join(names)}", flush=True)
        try:
            rows = fetch_batch(batch)
        except Exception as e:
            print(f"  !! Batch gagal ({e}), coba satu per satu...", file=sys.stderr, flush=True)
            rows = []
            for s in batch:
                try:
                    rows.extend(fetch_batch([s]))
                    time.sleep(2.5)
                except Exception as e2:
                    print(f"  !! Skip {s}: {e2}", file=sys.stderr, flush=True)
        print(f"  -> {len(rows)} baris relasi", flush=True)
        for r in rows:
            pqid = r["player"]["value"].rsplit("/", 1)[-1]
            name = r.get("playerLabel", {}).get("value", "")
            if not name or name == pqid:
                continue
            rec = players.setdefault(pqid, {
                "qid": pqid, "name": name, "dob": None,
                "positions": set(), "nats": set(), "pobs": set(), "stints": [],
            })
            if not rec["dob"] and "dob" in r:
                rec["dob"] = r["dob"]["value"][:10]
            if "posLabel" in r:
                rec["positions"].add(r["posLabel"]["value"])
            if "natCode" in r:
                rec["nats"].add(r["natCode"]["value"])
            if "pobLabel" in r:
                rec["pobs"].add(r["pobLabel"]["value"])
            if "club" in r:
                cqid = r["club"]["value"].rsplit("/", 1)[-1]
                cc = r.get("clubCountryCode", {}).get("value", "")
                st = r.get("start", {}).get("value", "")[:4]
                en = r.get("end", {}).get("value", "")[:4]
                rec["stints"].append([cqid, cc, False, st, en])
        time.sleep(2.0)

    out_players = []
    for p in players.values():
        seen = set()
        stints = []
        for s in p["stints"]:
            k = tuple(s)
            if k not in seen:
                seen.add(k)
                stints.append(s)
        out_players.append({
            "qid": p["qid"], "name": p["name"], "dob": p["dob"],
            "positions": sorted(p["positions"]), "nats": sorted(p["nats"]),
            "pobs": sorted(p["pobs"]), "stints": stints,
        })

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps({
        "club_qids": club_qids, "qid_to_cid": qid_to_cid, "players": out_players,
    }, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nSelesai! {len(out_players)} pemain unik disimpan ke {out_path}", flush=True)


if __name__ == "__main__":
    main()
