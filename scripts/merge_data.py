#!/usr/bin/env python3
"""
Gabungkan database kurasi (scripts/curated.json) dengan hasil tarikan Wikidata
(wikidata_raw.json) lalu hasilkan js/data.js yang bersih, terverifikasi, dan cepat.
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Negara tambahan yang umum di Liga Indonesia (ISO 3166-1 alpha-3 -> nama Indonesia + bendera + region)
EXTRA_NATIONS = {
    "COL": ("Kolombia", "🇨🇴", "LATAM"),
    "PER": ("Peru", "🇵🇪", "LATAM"),
    "ECU": ("Ekuador", "🇪🇨", "LATAM"),
    "VEN": ("Venezuela", "🇻🇪", "LATAM"),
    "BOL": ("Bolivia", "🇧🇴", "LATAM"),
    "CRI": ("Kosta Rika", "🇨🇷", "LATAM"),
    "HND": ("Honduras", "🇭🇳", "LATAM"),
    "PAN": ("Panama", "🇵🇦", "LATAM"),
    "SLV": ("El Salvador", "🇸🇻", "LATAM"),
    "CUB": ("Kuba", "🇨🇺", "LATAM"),
    "JAM": ("Jamaika", "🇯🇲", None),
    "HTI": ("Haiti", "🇭🇹", None),
    "CUW": ("Curaçao", "🇨🇼", None),
    "SUR": ("Suriname", "🇸🇷", None),
    "TTO": ("Trinidad & Tobago", "🇹🇹", None),
    "USA": ("Amerika Serikat", "🇺🇸", None),
    "CAN": ("Kanada", "🇨🇦", None),
    "AUS": ("Australia", "🇦🇺", None),
    "FRA": ("Prancis", "🇫🇷", "EROPA"),
    "AUT": ("Austria", "🇦🇹", "EROPA"),
    "CHE": ("Swiss", "🇨🇭", "EROPA"),
    "POL": ("Polandia", "🇵🇱", "EROPA"),
    "ROU": ("Rumania", "🇷🇴", "EROPA"),
    "BIH": ("Bosnia & Herzegovina", "🇧🇦", "EROPA"),
    "MKD": ("Makedonia Utara", "🇲🇰", "EROPA"),
    "ALB": ("Albania", "🇦🇱", "EROPA"),
    "SVN": ("Slovenia", "🇸🇮", "EROPA"),
    "HUN": ("Hungaria", "🇭🇺", "EROPA"),
    "UKR": ("Ukraina", "🇺🇦", "EROPA"),
    "RUS": ("Rusia", "🇷🇺", "EROPA"),
    "BLR": ("Belarus", "🇧🇾", "EROPA"),
    "GRE": ("Yunani", "🇬🇷", "EROPA"),
    "GRC": ("Yunani", "🇬🇷", "EROPA"),
    "DNK": ("Denmark", "🇩🇰", "EROPA"),
    "NOR": ("Norwegia", "🇳🇴", "EROPA"),
    "FIN": ("Finlandia", "🇫🇮", "EROPA"),
    "IRL": ("Irlandia", "🇮🇪", "EROPA"),
    "TUR": ("Turki", "🇹🇷", "EROPA"),
    "GEO": ("Georgia", "🇬🇪", "EROPA"),
    "ARM": ("Armenia", "🇦🇲", "EROPA"),
    "MDA": ("Moldova", "🇲🇩", "EROPA"),
    "LTU": ("Lituania", "🇱🇹", "EROPA"),
    "LVA": ("Latvia", "🇱🇻", "EROPA"),
    "EST": ("Estonia", "🇪🇪", "EROPA"),
    "GBR": ("Inggris / Britania", "🇬🇧", "EROPA"),
    "MAR": ("Maroko", "🇲🇦", "AFRIKA"),
    "DZA": ("Aljazair", "🇩🇿", "AFRIKA"),
    "EGY": ("Mesir", "🇪🇬", "AFRIKA"),
    "SEN": ("Senegal", "🇸🇳", "AFRIKA"),
    "GIN": ("Guinea", "🇬🇳", "AFRIKA"),
    "GNB": ("Guinea-Bissau", "🇬🇼", "AFRIKA"),
    "SLE": ("Sierra Leone", "🇸🇱", "AFRIKA"),
    "TGO": ("Togo", "🇹🇬", "AFRIKA"),
    "BEN": ("Benin", "🇧🇯", "AFRIKA"),
    "BFA": ("Burkina Faso", "🇧🇫", "AFRIKA"),
    "COD": ("RD Kongo", "🇨🇩", "AFRIKA"),
    "COG": ("Kongo", "🇨🇬", "AFRIKA"),
    "GAB": ("Gabon", "🇬🇦", "AFRIKA"),
    "KEN": ("Kenya", "🇰🇪", "AFRIKA"),
    "UGA": ("Uganda", "🇺🇬", "AFRIKA"),
    "TZA": ("Tanzania", "🇹🇿", "AFRIKA"),
    "ZWE": ("Zimbabwe", "🇿🇼", "AFRIKA"),
    "ZMB": ("Zambia", "🇿🇲", "AFRIKA"),
    "ZAF": ("Afrika Selatan", "🇿🇦", "AFRIKA"),
    "AGO": ("Angola", "🇦🇴", "AFRIKA"),
    "MOZ": ("Mozambik", "🇲🇿", "AFRIKA"),
    "MDG": ("Madagaskar", "🇲🇬", "AFRIKA"),
    "GMB": ("Gambia", "🇬🇲", "AFRIKA"),
    "BDI": ("Burundi", "🇧🇮", "AFRIKA"),
    "RWA": ("Rwanda", "🇷🇼", "AFRIKA"),
    "MWI": ("Malawi", "🇲🇼", "AFRIKA"),
    "ETH": ("Etiopia", "🇪🇹", "AFRIKA"),
    "SDN": ("Sudan", "🇸🇩", "AFRIKA"),
    "LBY": ("Libya", "🇱🇾", "AFRIKA"),
    "TLS": ("Timor Leste", "🇹🇱", "ASIA"),
    "VNM": ("Vietnam", "🇻🇳", "ASIA"),
    "MMR": ("Myanmar", "🇲🇲", "ASIA"),
    "KHM": ("Kamboja", "🇰🇭", "ASIA"),
    "LAO": ("Laos", "🇱🇦", "ASIA"),
    "BRN": ("Brunei", "🇧🇳", "ASIA"),
    "CHN": ("Tiongkok", "🇨🇳", "ASIA"),
    "PRK": ("Korea Utara", "🇰🇵", "ASIA"),
    "HKG": ("Hong Kong", "🇭🇰", "ASIA"),
    "TWN": ("Taiwan", "🇹🇼", "ASIA"),
    "UZB": ("Uzbekistan", "🇺🇿", "ASIA"),
    "TJK": ("Tajikistan", "🇹🇯", "ASIA"),
    "KGZ": ("Kirgizstan", "🇰🇬", "ASIA"),
    "TKM": ("Turkmenistan", "🇹🇲", "ASIA"),
    "KAZ": ("Kazakhstan", "🇰🇿", "ASIA"),
    "AFG": ("Afganistan", "🇦🇫", "ASIA"),
    "IRN": ("Iran", "🇮🇷", "ASIA"),
    "SYR": ("Suriah", "🇸🇾", "ASIA"),
    "LBN": ("Lebanon", "🇱🇧", "ASIA"),
    "PSE": ("Palestina", "🇵🇸", "ASIA"),
    "JOR": ("Yordania", "🇯🇴", "ASIA"),
    "SAU": ("Arab Saudi", "🇸🇦", "ASIA"),
    "IND": ("India", "🇮🇳", "ASIA"),
    "PAK": ("Pakistan", "🇵🇰", "ASIA"),
    "BGD": ("Bangladesh", "🇧🇩", "ASIA"),
    "BHR": ("Bahrain", "🇧🇭", "ASIA"),
    "CYP": ("Siprus", "🇨🇾", "EROPA"),
    "NCL": ("Kaledonia Baru", "🇳🇨", None),
}

CODE_ALIAS = {
    "DEU": "GER",
    "NLD": "NED",
    "HRV": "CRO",
    "PRT": "POR",
    "MYS": "MAS",
    "NPL": "NEP",
    "PHL": "PHI",
    "PRY": "PAR",
    "BGR": "BUL",
    "GRC": "GRE",
    "KNA": "SKN",
    "SCG": "SRB",
}

TIMNAS_IDN_QID = "Q657451"
# Koreksi entri Wikidata yang keliru mencantumkan kewarganegaraan ganda untuk pemain lokal
FORCE_LOCAL_IDN = {"alan martha", "jandia eka putra"}

# Rentang musim untuk kategori "Rekan Setim" (club_id -> list of (start, end))
TEAMMATE_WINDOWS = {
    "W_BEPE": {
        "self": "bambang pamungkas",
        "clubs": {
            "persija": [(1999, 2005), (2007, 2012), (2015, 2019)],
            "pelitajaya": [(2014, 2014)],
        },
        "timnas": (1999, 2012),
    },
    "W_BOAZ": {
        "self": "boaz solossa",
        "clubs": {
            "persipura": [(2005, 2021)],
            "borneo": [(2021, 2022)],
            "pss": [(2022, 2023)],
        },
        "timnas": (2004, 2018),
    },
    "W_LOCO": {
        "self": "cristian gonzales",
        "clubs": {
            "psm": [(2003, 2005)],
            "persik": [(2005, 2008)],
            "persib": [(2009, 2011)],
            "arema": [(2013, 2017)],
            "madura": [(2018, 2018)],
            "pss": [(2018, 2018)],
        },
        "timnas": (2010, 2015),
    },
    "W_KLOK": {
        "self": "marc klok",
        "clubs": {
            "psm": [(2017, 2020)],
            "persija": [(2020, 2021)],
            "persib": [(2021, 2026)],
        },
        "timnas": (2022, 2025),
    },
}


def overlaps(a1, a2, b1, b2):
    return a1 <= b2 and b1 <= a2


def compute_teammate_tags(kn, club_ranges, timnas_ranges):
    out = set()
    for tag, cfg in TEAMMATE_WINDOWS.items():
        if kn == cfg["self"]:
            continue
        matched = False
        for cid, wins in cfg["clubs"].items():
            for (ps, pe) in club_ranges.get(cid, []):
                for (ws, we) in wins:
                    if overlaps(ps, pe, ws, we):
                        matched = True
                        break
                if matched:
                    break
            if matched:
                break
        if not matched and cfg.get("timnas") and timnas_ranges:
            ts, te = cfg["timnas"]
            for (ps, pe) in timnas_ranges:
                if overlaps(ps, pe, ts, te):
                    matched = True
                    break
        if matched:
            out.add(tag)
    return out

PAPUA_KEYWORDS = (
    "papua", "jayapura", "merauke", "biak", "sorong", "manokwari", "wamena",
    "nabire", "timika", "mimika", "fakfak", "serui", "yapen", "sarmi",
    "sentani", "kaimana", "bintuni", "asmat", "jayawijaya", "keerom", "waropen",
)


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = re.sub(r"[^a-z0-9 ]", " ", s.lower())
    return re.sub(r"\s+", " ", s).strip()


def clean_name(name: str) -> str:
    name = re.sub(r"\s*\([^)]*\)\s*$", "", name).strip()
    return re.sub(r"\s+", " ", name)


def map_code(code: str) -> str:
    c = (code or "").upper().strip()
    return CODE_ALIAS.get(c, c)


def map_pos(positions) -> str:
    joined = " ".join(p.lower() for p in positions)
    if any(k in joined for k in ("goalkeeper", "keeper", "penjaga gawang", "kiper")):
        return "GK"
    if any(k in joined for k in ("defender", "back", "sweeper", "bek", "stopper")):
        return "DF"
    if any(k in joined for k in ("forward", "striker", "attacker", "penyerang", "winger")):
        # Note: winger sometimes listed with midfielder; prefer FW if forward/striker present
        if "midfielder" in joined and not any(k in joined for k in ("forward", "striker", "attacker", "penyerang")):
            return "MF"
        return "FW"
    if any(k in joined for k in ("midfielder", "gelandang", "playmaker")):
        return "MF"
    return ""


def parse_year(y: str):
    if y and re.match(r"^\d{4}$", y):
        return int(y)
    return None


def main():
    raw_path = Path(sys.argv[1])
    curated = json.loads((ROOT / "scripts" / "curated.json").read_text(encoding="utf-8"))
    wd = json.loads(raw_path.read_text(encoding="utf-8"))

    clubs_def = curated["CLUBS"]
    nations_def = dict(curated["NATIONS"])
    regions_def = {k: dict(v, codes=list(v["codes"])) for k, v in curated["REGIONS"].items()}

    # Index curated players by normalized name and aliases
    merged = []
    by_norm = {}

    for row in curated["players"]:
        name, origin, pos, clubs_s, tags_s, aliases, short = row
        rec = {
            "name": name,
            "origin": origin,
            "pos": pos,
            "clubs": set(clubs_s.split()),
            "tags": set(tags_s.split()),
            "aliases": aliases,
            "short": short,
            "curated": True,
        }
        idx = len(merged)
        merged.append(rec)
        by_norm[norm(name)] = idx

    qid_to_cid = wd["qid_to_cid"]
    timnas_qid = wd.get("timnas_qid") or TIMNAS_IDN_QID

    def find_curated_match(kn: str):
        if kn in by_norm:
            return by_norm[kn]
        wtoks = kn.split()
        for cn, idx in by_norm.items():
            if not merged[idx]["curated"]:
                continue
            ctoks = cn.split()
            c_long = [t for t in ctoks if len(t) > 1]
            if len(c_long) >= 2 and all(t in wtoks for t in c_long):
                return idx
            if len(wtoks) >= 2 and all(t in ctoks for t in wtoks):
                return idx
            if cn.startswith("m ") and kn == "muhammad " + cn[2:]:
                return idx
        return None

    added = 0
    enriched = 0
    skipped_pre95 = 0
    skipped_nopos = 0
    skipped_nonlatin = 0

    for wp in wd["players"]:
        raw_name = clean_name(wp["name"])
        if not raw_name or len(raw_name) < 2:
            continue
        # Pastikan nama berbasis alfabet Latin (hindari label karakter non-Latin)
        if not re.search(r"[A-Za-z]", raw_name):
            skipped_nonlatin += 1
            continue

        # Filter stints klub yang kita lacak untuk 1995-2026
        club_ids = set()
        club_ranges = {}
        timnas_ranges = []
        eras = set()
        has_timnas = False
        has_abroad = False
        any_stint_date = False
        has_post95_stint = False

        for cqid, cc, is_nt, st_s, en_s in wp["stints"]:
            st = parse_year(st_s)
            en = parse_year(en_s)
            if cqid == timnas_qid:
                has_timnas = True
                if st or en:
                    ts = st if st else en
                    te = en if en else (2026 if (st and st >= 2021) else ts + 2)
                    timnas_ranges.append((ts, te))
                continue
            cc_mapped = map_code(cc)
            if not is_nt and cc_mapped and cc_mapped != "IDN":
                has_abroad = True

            cid = qid_to_cid.get(cqid)
            if not cid:
                continue

            # Tangani riwayat perubahan nama / lisensi klub di Wikidata:
            # - Q1630850 (Pelita Jaya / PBR -> Madura United mulai 2016)
            # - Q4430615 (Persisam Putra Samarinda -> Bali United mulai 2015)
            mapped_cids = [cid]
            if cqid == "Q1630850":
                if st or en:
                    y_s = st if st else en
                    y_e = en if en else (2026 if (st and st >= 2016) else st)
                    mapped_cids = []
                    if y_s < 2016:
                        mapped_cids.append("pelitajaya")
                    if y_e >= 2016:
                        mapped_cids.append("madura")
            elif cqid == "Q4430615":
                if st or en:
                    y_e = en if en else st
                    if y_e and y_e < 2015:
                        continue  # Persisam Putra Samarinda (pra-Bali United)

            if st or en:
                any_stint_date = True
                y_start = st if st else en
                y_end = en if en else (st if st else 2026)
                if y_end < 1995 or y_start > 2026:
                    continue
                has_post95_stint = True
                club_ids.update(mapped_cids)
                eff_end = en if en else (2026 if (st and st >= 2022) else st)
                for mc in mapped_cids:
                    club_ranges.setdefault(mc, []).append((y_start, eff_end))
                if y_start <= 2007 and eff_end >= 1995:
                    eras.add("E1")
                if y_start <= 2015 and eff_end >= 2008:
                    eras.add("E2")
                if y_start <= 2026 and eff_end >= 2016:
                    eras.add("E3")
            else:
                club_ids.update(mapped_cids)

        if not club_ids:
            skipped_pre95 += 1
            continue

        # Cek tanggal lahir jika tidak ada tanggal stint di klub kita
        dob_year = parse_year((wp.get("dob") or "")[:4])
        if not has_post95_stint:
            if any_stint_date:
                skipped_pre95 += 1
                continue
            if dob_year and dob_year < 1963:
                skipped_pre95 += 1
                continue

        # Cek apakah sudah ada di curated (termasuk variasi nama lengkap)
        kn = norm(raw_name)
        tm_tags = compute_teammate_tags(kn, club_ranges, timnas_ranges)
        match_idx = find_curated_match(kn)
        if match_idx is not None:
            rec = merged[match_idx]
            before_c = len(rec["clubs"])
            rec["clubs"].update(club_ids)
            if has_timnas:
                rec["tags"].add("T")
            rec["tags"].update(eras)
            rec["tags"].update(tm_tags)
            if kn != norm(rec["name"]) and kn not in norm(rec["aliases"]):
                rec["aliases"] = (rec["aliases"] + " " + raw_name.lower()).strip()
            if len(rec["clubs"]) > before_c:
                enriched += 1
            continue

        # Pemain baru dari Wikidata
        pos = map_pos(wp.get("positions", []))
        if not pos:
            skipped_nopos += 1
            continue

        nats = [map_code(x) for x in wp.get("nats", []) if x]
        origins = [map_code(x) for x in wp.get("origins", []) if x]

        # Tentukan asal negara & naturalisasi (hanya dari P27 ganda, bukan P19 homonim)
        tags = set(eras) | tm_tags
        if has_timnas:
            tags.add("T")

        non_idn_nats = [c for c in nats if c != "IDN"]
        non_idn_origins = [c for c in origins if c != "IDN"]

        if kn in FORCE_LOCAL_IDN:
            origin = "IDN"
            if has_abroad:
                tags.add("A")
        elif "IDN" in nats:
            if non_idn_nats:
                origin = non_idn_nats[0]
                tags.add("N")
            else:
                origin = "IDN"
                if has_abroad:
                    tags.add("A")
        elif non_idn_nats:
            origin = non_idn_nats[0]
        elif non_idn_origins:
            origin = non_idn_origins[0]
        else:
            origin = "IDN"

        # Pastikan kode negara terdaftar di NATIONS (dan REGIONS jika sesuai)
        if origin not in nations_def:
            if origin in EXTRA_NATIONS:
                nm, fl, rg = EXTRA_NATIONS[origin]
                nations_def[origin] = {"name": nm, "flag": fl}
                if rg and origin not in regions_def[rg]["codes"]:
                    regions_def[rg]["codes"].append(origin)
            else:
                # Negara jarang — tetap simpan dengan flag putih
                nations_def[origin] = {"name": origin, "flag": "🏳️"}

        # Deteksi Putra Papua dari tempat lahir
        if origin == "IDN":
            pobs_l = " ".join(wp.get("pobs", [])).lower()
            if any(k in pobs_l for k in PAPUA_KEYWORDS):
                tags.add("P")

        # Fallback era dari tahun lahir jika belum punya era dari stint
        if not (tags & {"E1", "E2", "E3"}):
            if dob_year:
                if dob_year >= 1998:
                    tags.add("E3")
                elif dob_year >= 1990:
                    tags.update(["E2", "E3"])
                elif dob_year <= 1978:
                    tags.add("E1")
                else:
                    tags.add("E2")

        idx = len(merged)
        merged.append({
            "name": raw_name,
            "origin": origin,
            "pos": pos,
            "clubs": club_ids,
            "tags": tags,
            "aliases": "",
            "short": "",
            "curated": False,
        })
        by_norm[kn] = idx
        added += 1

    # Lengkapi tag rekan setim bagi pemain kurasi yg belum tercocokkan via Wikidata
    # (mis. pemain Persib 2023-2026 era Klok, Persipura era Boaz, Persija era Bepe)
    for rec in merged:
        if not rec["curated"]:
            continue
        kn = norm(rec["name"])
        if kn != "boaz solossa" and "persipura" in rec["clubs"] and ("E2" in rec["tags"] or "J" in rec["tags"]):
            rec["tags"].add("W_BOAZ")
        if kn != "bambang pamungkas" and "persija" in rec["clubs"] and ("E2" in rec["tags"] or ("E1" in rec["tags"] and "J" in rec["tags"])):
            rec["tags"].add("W_BEPE")
        if kn != "marc klok" and "persib" in rec["clubs"] and "E3" in rec["tags"] and "J" in rec["tags"]:
            rec["tags"].add("W_KLOK")

    # Urutkan: pemain kurasi dulu, lalu alfabetis
    tag_order = ["T", "J", "S", "N", "A", "M", "P", "E1", "E2", "E3", "W_BEPE", "W_BOAZ", "W_LOCO", "W_KLOK"]
    club_order = list(clubs_def.keys())

    raw_rows = []
    for rec in merged:
        c_sorted = sorted(rec["clubs"], key=lambda x: club_order.index(x) if x in club_order else 999)
        t_sorted = [t for t in tag_order if t in rec["tags"]]
        row = [rec["name"], rec["origin"], rec["pos"], " ".join(c_sorted), " ".join(t_sorted)]
        if rec["aliases"] or rec["short"]:
            row.append(rec["aliases"])
        if rec["short"]:
            row.append(rec["short"])
        raw_rows.append(row)

    # Tulis js/data.js
    js_content = f"""/* =====================================================================
   DATABASE PEMAIN LIGA INDONESIA 1995 – 2026
   ---------------------------------------------------------------------
   Gabungan data kurasi + Wikidata (otomatis di-generate oleh scripts/merge_data.py).
   Total pemain: {len(raw_rows)} | Total klub: {len(clubs_def)}

   Format tiap pemain:
   [ "Nama Lengkap", "ASAL", "POSISI", "klub1 klub2 ...", "TAG", "alias", "NAMA PENDEK" ]
   ===================================================================== */

(function () {{
  const CLUBS = {json.dumps(clubs_def, ensure_ascii=False, indent=2)};

  const NATIONS = {json.dumps(nations_def, ensure_ascii=False, indent=2)};

  const REGIONS = {json.dumps(regions_def, ensure_ascii=False, indent=2)};

  const RAW = {json.dumps(raw_rows, ensure_ascii=False)};

  function shortName(n) {{
    const parts = n.replace(/\\s+/g, " ").trim().split(" ");
    if (parts.length === 1) return n.toUpperCase();
    return (parts[0][0] + ". " + parts[parts.length - 1]).toUpperCase();
  }}

  const players = RAW.map((r, i) => {{
    const [name, origin, pos, clubs, tags, aliases, short] = r;
    const t = {{}};
    (tags || "").split(/\\s+/).filter(Boolean).forEach((k) => (t[k] = true));
    clubs.split(/\\s+/).forEach((c) => {{
      if (!CLUBS[c]) console.warn("Klub tidak dikenal:", c, "untuk", name);
    }});
    return {{
      id: i,
      name,
      origin,
      pos,
      clubs: clubs.split(/\\s+/).filter(Boolean),
      tags: t,
      aliases: aliases || "",
      short: short || shortName(name),
    }};
  }});

  window.TTT_DATA = {{ CLUBS, NATIONS, REGIONS, players, updated: "23 Desember 2026 (Kurasi + Wikidata)" }};
}})();
"""
    out_file = ROOT / "js" / "data.js"
    out_file.write_text(js_content, encoding="utf-8")
    print(f"Merge selesai!")
    print(f"  Kurasi awal       : {len(curated['players'])}")
    print(f"  Kurasi diperkaya  : {enriched} pemain (tambahan riwayat klub dari Wikidata)")
    print(f"  Pemain baru       : +{added} pemain dari Wikidata")
    print(f"  Dilewati          : pre-1995={skipped_pre95}, tanpa posisi={skipped_nopos}, non-latin={skipped_nonlatin}")
    print(f"  TOTAL DATABASE    : {len(raw_rows)} pemain di {out_file}")


if __name__ == "__main__":
    main()
