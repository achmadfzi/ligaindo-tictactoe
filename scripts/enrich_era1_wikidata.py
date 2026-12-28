#!/usr/bin/env python3
"""
Pengayaan ketat Era 1995–2007 (Ligina / Divisi Utama) & Putra Papua dari Wikidata
ke atas database utama Transfermarkt (`js/data.js`), TANPA menghapus atau menimpa
data Transfermarkt yang sudah ada.

Validasi anti-vandalisme yang diterapkan:
1. Hanya menerima stint klub dengan tanggal eksplisit (start/end) yang tumpang-tindih 1995–2007.
2. Validasi masa aktif historis klub (mis. Bali United baru ada 2015, Madura United 2016,
   Sriwijaya FC 2004, Mitra Kukar 2003, Bandung Raya s.d. 1997, Petrokimia s.d. 2005).
3. Validasi usia biologis pemain saat bermain (15–45 tahun) berdasarkan tanggal lahir wajib.
4. Validasi posisi wajib & nama alfabet Latin berkapitalisasi wajar (menolak label vandalisme).
5. Pemetaan ejaan ganda eksplisit + pencocokan token agar nol duplikasi terhadap 2.417 pemain TM.
6. Data Transfermarkt (nama, asal, posisi, klub era 2008–2026) 100% dipertahankan utuh.
"""
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Rentang historis sah tiap klub di era 1995–2007
CLUB_VALID_E1 = {
    "persija": (1995, 2007),
    "persib": (1995, 2007),
    "arema": (1995, 2007),
    "persebaya": (1995, 2007),
    "psm": (1995, 2007),
    "persipura": (1995, 2007),
    "sriwijaya": (2004, 2007),
    "persik": (1995, 2007),
    "psis": (1995, 2007),
    "persela": (1995, 2007),
    "mitra": (2003, 2007),
    "semenpadang": (1995, 2007),
    "barito": (1995, 2007),
    "pelitajaya": (1995, 2007),
    "persita": (1995, 2007),
    "pss": (1995, 2007),
    "persis": (1995, 2007),
    "psms": (1995, 2007),
    "persiba": (1995, 2007),
    "petrokimia": (1995, 2005),
    "bandungraya": (1995, 1997),
}

# Rentang historis sah tiap klub di era 2008–2015 (ISL/IPL) untuk melengkapi arsip TM yang bolong
CLUB_VALID_E2 = {
    "persija": (2008, 2015),
    "persib": (2008, 2015),
    "arema": (2008, 2015),
    "persebaya": (2008, 2015),
    "psm": (2008, 2015),
    "persipura": (2008, 2015),
    "sriwijaya": (2008, 2015),
    "borneo": (2014, 2015),
    "bali": (2015, 2015),
    "persik": (2008, 2015),
    "psis": (2008, 2015),
    "persela": (2008, 2015),
    "mitra": (2008, 2015),
    "semenpadang": (2008, 2015),
    "barito": (2008, 2015),
    "pelitajaya": (2008, 2015),
    "persita": (2008, 2015),
    "pss": (2008, 2015),
    "persis": (2008, 2015),
    "psms": (2008, 2015),
    "persiba": (2008, 2015),
}

# Pemetaan ejaan Wikidata -> nama kanonik pemain yang sudah ada di Transfermarkt/kurasi
SPELLING_MAP = {
    "evgheni hmaruc": "eugen hmaruc",
    "edi kurnia": "eddy kurnia",
    "dede sulaeman": "dede sulaiman",
    "jendri pitoy": "jendry pitoy",
    "aliyudin ali": "aliyudin",
    "maman abdurahman": "maman abdurrahman",
    "zaenal arif": "zaenal arief",
    "zaenal arifin": "zainal arifin",
    "slamet nurcahyo": "slamet nurcahyono",
    "rahmat rivai": "rachmat rivai",
    "ahmad amirudin": "ahmad amiruddin",
    "feri aman saragih": "feri saragih",
    "deny marcel": "deny marsel",
    "firly apriansyah": "firli apriansyah",
    "i made wirahadi": "made wirahadi",
    "fathlul rahman": "fathul rahman",
    "novi handriawan": "novi hendrawan",
    "dwi joko prihatin": "dwi prihatin",
    "widodo c putro": "widodo cahyono putro",
    "markus haris maulana": "markus horison",
    "mohammad nasuha": "m nasuha",
    "atep rizal": "atep",
}

# Koreksi entri Wikidata spesifik yang terverifikasi secara manual
QID_FIXES = {
    "Q524134": {"name": "Andrés Formento"},          # Label Wikidata sempat tervandalisasi ("Andrés valor")
    "Q7686062": {"origin": "MAR", "not_nat": True},  # Tarik El Janaby adalah pemain Maroko (bukan IDN)
    "Q932459": {"extra_tags": ["M"]},                # Pedro Pasculli (Juara Piala Dunia 1986, Pelita Jaya 1996)
}

# Abaikan nama 1 kata ambigu dari Wikidata
SKIP_AMBIGUOUS = {"rahmad", "asmad"}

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

EXTRA_NATIONS = {
    "AGO": ("Angola", "🇦🇴", "AFRIKA"),
    "BOL": ("Bolivia", "🇧🇴", "LATAM"),
    "LAO": ("Laos", "🇱🇦", "ASIA"),
    "MDA": ("Moldova", "🇲🇩", "EROPA"),
    "ROU": ("Rumania", "🇷🇴", "EROPA"),
    "SLE": ("Sierra Leone", "🇸🇱", "AFRIKA"),
    "TCD": ("Chad", "🇹🇩", "AFRIKA"),
    "TGO": ("Togo", "🇹🇬", "AFRIKA"),
    "MAR": ("Maroko", "🇲🇦", "AFRIKA"),
    "GIN": ("Guinea", "🇬🇳", "AFRIKA"),
    "BIH": ("Bosnia & Herzegovina", "🇧🇦", "EROPA"),
    "AUS": ("Australia", "🇦🇺", None),
    "CHN": ("Tiongkok", "🇨🇳", "ASIA"),
    "THA": ("Thailand", "🇹🇭", "ASIA"),
    "ITA": ("Italia", "🇮🇹", "EROPA"),
}

PAPUA_KEYWORDS = (
    "papua", "jayapura", "merauke", "biak", "sorong", "manokwari", "wamena",
    "nabire", "timika", "mimika", "fakfak", "serui", "yapen", "sarmi",
    "sentani", "kaimana", "bintuni", "asmat", "jayawijaya", "keerom", "waropen",
)

TIMNAS_IDN_QID = "Q657451"

TEAMMATE_WINDOWS = {
    "W_BEPE": {
        "self": "bambang pamungkas",
        "clubs": {"persija": [(1999, 2005), (2007, 2012), (2015, 2019)], "pelitajaya": [(2014, 2014)]},
        "timnas": (1999, 2012),
    },
    "W_BOAZ": {
        "self": "boaz solossa",
        "clubs": {"persipura": [(2005, 2021)], "borneo": [(2021, 2022)], "pss": [(2022, 2023)]},
        "timnas": (2004, 2018),
    },
    "W_LOCO": {
        "self": "cristian gonzales",
        "clubs": {
            "psm": [(2003, 2005)], "persik": [(2005, 2008)], "persib": [(2009, 2011)],
            "arema": [(2013, 2017)], "madura": [(2018, 2018)], "pss": [(2018, 2018)],
        },
        "timnas": (2010, 2015),
    },
}


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]", " ", s.lower())).strip()


def py(y):
    return int(y) if y and re.match(r"^\d{4}$", y) else None


def map_code(c):
    c = (c or "").upper().strip()
    return CODE_ALIAS.get(c, c)


def map_pos(positions):
    joined = " ".join(p.lower() for p in positions)
    if any(k in joined for k in ("goalkeeper", "keeper", "kiper")):
        return "GK"
    if any(k in joined for k in ("defender", "back", "sweeper", "bek")):
        return "DF"
    if any(k in joined for k in ("forward", "striker", "attacker", "penyerang")):
        return "FW"
    if any(k in joined for k in ("midfielder", "gelandang", "winger")):
        return "MF"
    return ""


def overlaps(a1, a2, b1, b2):
    return a1 <= b2 and b1 <= a2


def compute_tm_tags(kn, club_ranges, timnas_ranges):
    out = set()
    for tag, cfg in TEAMMATE_WINDOWS.items():
        if kn == cfg["self"]:
            continue
        hit = False
        for cid, wins in cfg["clubs"].items():
            for ps, pe in club_ranges.get(cid, []):
                if any(overlaps(ps, pe, ws, we) for ws, we in wins):
                    hit = True
                    break
            if hit:
                break
        if not hit and cfg.get("timnas"):
            ts, te = cfg["timnas"]
            if any(overlaps(ps, pe, ts, te) for ps, pe in timnas_ranges):
                hit = True
        if hit:
            out.add(tag)
    return out


def is_clean_human_name(name: str) -> bool:
    if not name or len(name) < 3 or len(name) > 50:
        return False
    if re.search(r"\d", name):
        return False
    if not re.search(r"[A-Za-z]", name):
        return False
    # Pastikan kata pertama berawalan huruf kapital (menolak label vandalisme huruf kecil semua)
    if not name[0].isupper():
        return False
    return True


def main():
    wd_path = Path(sys.argv[1])
    wd = json.loads(wd_path.read_text(encoding="utf-8"))

    # Muat data Transfermarkt + kurasi yang ada saat ini di js/data.js tanpa menghapus 1 pun pemain
    js_dump = subprocess.check_output(
        ["node", "-e", "global.window={};require('./js/data.js');console.log(JSON.stringify(window.TTT_DATA))"],
        cwd=str(ROOT),
    ).decode("utf-8")
    cur_data = json.loads(js_dump)

    clubs_def = cur_data["CLUBS"]
    nations_def = dict(cur_data["NATIONS"])
    regions_def = {k: dict(v, codes=list(v["codes"])) for k, v in cur_data["REGIONS"].items()}

    players = []
    by_norm = {}
    for p in cur_data["players"]:
        rec = {
            "name": p["name"],
            "origin": p["origin"],
            "pos": p["pos"],
            "clubs": set(p["clubs"]),
            "tags": set(k for k, v in p["tags"].items() if v),
            "aliases": p.get("aliases", ""),
            "short": p.get("short", ""),
        }
        idx = len(players)
        players.append(rec)
        by_norm[norm(rec["name"])] = idx

    def find_existing(kn: str):
        mapped = SPELLING_MAP.get(kn, kn)
        if mapped in by_norm:
            return by_norm[mapped]
        wtoks = mapped.split()
        for cn, idx in by_norm.items():
            ctoks = cn.split()
            c_long = [t for t in ctoks if len(t) > 1]
            if len(c_long) >= 2 and all(t in wtoks for t in c_long):
                return idx
            if len(wtoks) >= 2 and all(t in ctoks for t in wtoks):
                return idx
            if cn.startswith("m ") and mapped == "muhammad " + cn[2:]:
                return idx
            if mapped.startswith("m ") and cn == "muhammad " + mapped[2:]:
                return idx
        return None

    q2c = wd["qid_to_cid"]
    enriched_e1 = 0
    enriched_papua = 0
    added_e1 = 0
    skipped = 0

    for wp in wd["players"]:
        qid = wp["qid"]
        fix = QID_FIXES.get(qid, {})
        raw_name = fix.get("name") or re.sub(r"\s*\([^)]*\)\s*$", "", wp["name"]).strip()
        kn = norm(raw_name)
        dob_y = py((wp.get("dob") or "")[:4])

        # Cek Putra Papua dari tempat lahir Wikidata (hanya untuk WNI)
        pobs_l = " ".join(wp.get("pobs", [])).lower()
        is_papua_pob = any(k in pobs_l for k in PAPUA_KEYWORDS)

        # Ekstrak stint tervalidasi
        e1_clubs = set()
        e2_clubs = set()
        club_ranges = {}
        timnas_ranges = []
        has_timnas = False

        for cqid, cc, is_nt, st_s, en_s in wp["stints"]:
            st, en = py(st_s), py(en_s)
            if cqid == TIMNAS_IDN_QID:
                has_timnas = True
                if st or en:
                    ts = st or en
                    te = en or (ts + 2)
                    timnas_ranges.append((ts, te))
                continue
            cid = q2c.get(cqid)
            if not cid or (not st and not en):
                continue
            # Pisahkan lisensi historis Pelita Jaya (pra-2016) vs Madura United & Persisam vs Bali United
            if cqid == "Q1630850":
                cid = "pelitajaya" if (st or en) < 2016 else "madura"
            if cqid == "Q4430615" and (en or st) < 2015:
                continue

            ys, ye = st or en, en or st
            if cid in CLUB_VALID_E1:
                cs, ce = CLUB_VALID_E1[cid]
                if ys <= ce and ye >= cs:
                    if dob_y:
                        age = max(ys, cs) - dob_y
                        if not (15 <= age <= 45):
                            continue
                    e1_clubs.add(cid)
                    club_ranges.setdefault(cid, []).append((ys, ye))
            if cid in CLUB_VALID_E2:
                cs2, ce2 = CLUB_VALID_E2[cid]
                if ys <= ce2 and ye >= cs2:
                    if not dob_y or (15 <= max(ys, cs2) - dob_y <= 45):
                        e2_clubs.add(cid)
                        club_ranges.setdefault(cid, []).append((ys, ye))

        # 1) Cek apakah pemain sudah ada di Transfermarkt (2.417 pemain)
        ex_idx = find_existing(kn)
        if ex_idx is not None:
            rec = players[ex_idx]
            changed = False
            before = (len(rec["clubs"]), "E1" in rec["tags"], "E2" in rec["tags"])
            if e1_clubs:
                rec["clubs"].update(e1_clubs)
                rec["tags"].add("E1")
            if e2_clubs and dob_y:
                rec["clubs"].update(e2_clubs)
                rec["tags"].add("E2")
            if e1_clubs or e2_clubs:
                if has_timnas:
                    rec["tags"].add("T")
                rec["tags"].update(compute_tm_tags(norm(rec["name"]), club_ranges, timnas_ranges))
            if (len(rec["clubs"]), "E1" in rec["tags"], "E2" in rec["tags"]) != before:
                changed = True
            if is_papua_pob and rec["origin"] == "IDN" and "P" not in rec["tags"]:
                rec["tags"].add("P")
                enriched_papua += 1
            if changed:
                enriched_e1 += 1
            continue

        # 2) Pemain baru: HANYA yang punya stint Era 1995–2007 tervalidasi ketat
        if not e1_clubs:
            continue
        if kn in SKIP_AMBIGUOUS or not is_clean_human_name(raw_name):
            skipped += 1
            continue
        pos = map_pos(wp.get("positions", []))
        if not dob_y or not pos:
            skipped += 1
            continue

        nats = [map_code(x) for x in wp.get("nats", []) if x]
        tags = {"E1"}
        if e2_clubs:
            tags.add("E2")
        if has_timnas:
            tags.add("T")
        tags.update(compute_tm_tags(kn, club_ranges, timnas_ranges))
        for et in fix.get("extra_tags", []):
            tags.add(et)

        if "origin" in fix:
            origin = fix["origin"]
        else:
            non_idn = [c for c in nats if c != "IDN"]
            if "IDN" in nats:
                if non_idn and not fix.get("not_nat"):
                    origin = non_idn[0]
                    tags.add("N")
                else:
                    origin = "IDN"
            elif non_idn:
                origin = non_idn[0]
            else:
                origin = "IDN"

        if origin == "IDN" and is_papua_pob:
            tags.add("P")

        if origin not in nations_def:
            if origin in EXTRA_NATIONS:
                nm, fl, rg = EXTRA_NATIONS[origin]
                nations_def[origin] = {"name": nm, "flag": fl}
                if rg and origin not in regions_def[rg]["codes"]:
                    regions_def[rg]["codes"].append(origin)
            else:
                nations_def[origin] = {"name": origin, "flag": "🏳️"}

        idx = len(players)
        players.append({
            "name": raw_name,
            "origin": origin,
            "pos": pos,
            "clubs": e1_clubs | e2_clubs,
            "tags": tags,
            "aliases": "",
            "short": "",
        })
        by_norm[kn] = idx
        added_e1 += 1

    # Susun ulang RAW dan tulis js/data.js
    tag_order = ["T", "J", "S", "N", "A", "M", "P", "E1", "E2", "E3", "W_BEPE", "W_BOAZ", "W_LOCO", "W_KLOK"]
    club_order = list(clubs_def.keys())

    def default_short(n):
        parts = re.sub(r"\s+", " ", n).strip().split(" ")
        if len(parts) == 1:
            return n.upper()
        return (parts[0][0] + ". " + parts[-1]).upper()

    raw_rows = []
    for rec in players:
        c_sorted = sorted(rec["clubs"], key=lambda x: club_order.index(x) if x in club_order else 999)
        t_sorted = [t for t in tag_order if t in rec["tags"]]
        row = [rec["name"], rec["origin"], rec["pos"], " ".join(c_sorted), " ".join(t_sorted)]
        custom_short = rec["short"] if rec["short"] and rec["short"] != default_short(rec["name"]) else ""
        if rec["aliases"] or custom_short:
            row.append(rec["aliases"])
        if custom_short:
            row.append(custom_short)
        raw_rows.append(row)

    js_out = f"""/* =====================================================================
   DATABASE PEMAIN LIGA INDONESIA 1995 – 2026
   ---------------------------------------------------------------------
   Gabungan data kurasi + Transfermarkt API (utama) + arsip tervalidasi Era 1995–2007 (Wikidata).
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
    (clubs || "").split(/\\s+/).filter(Boolean).forEach((c) => {{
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

  window.TTT_DATA = {{ CLUBS, NATIONS, REGIONS, players, updated: "28 Desember 2026 (Transfermarkt + Arsip 1995–2007)" }};
}})();
"""
    out_file = ROOT / "js" / "data.js"
    out_file.write_text(js_out, encoding="utf-8")
    print("Pengayaan Era 1995–2007 selesai!")
    print(f"  Pemain Transfermarkt dipertahankan : {len(cur_data['players'])} (100% utuh)")
    print(f"  Diperkaya stint/tag Era 1995–2007  : {enriched_e1} pemain")
    print(f"  Diperkaya tag Putra Papua (P)      : {enriched_papua} pemain")
    print(f"  Pemain baru Era 1995–2007 valid    : +{added_e1} pemain")
    print(f"  Ditolak validasi ketat             : {skipped} kandidat")
    print(f"  TOTAL DATABASE SEKARANG            : {len(raw_rows)} pemain")


if __name__ == "__main__":
    main()
