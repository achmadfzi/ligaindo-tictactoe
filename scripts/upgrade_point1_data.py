#!/usr/bin/env python3
"""
Upgrade Poin 1 — Akurasi & Cakupan Data Liga Indonesia 1995–2026:
1. Hapus 18 pemain Timnas diaspora yang belum pernah bermain di Liga Indonesia (0 klub).
2. Perbaiki 4 pemain lokal 0-klub & lengkapi Petrokimia Putra agar aktif.
3. Gabungkan 14 klub kasta tertinggi tambahan dari Wikidata (termasuk Persisam pra-2015)
   dengan validasi ketat anti-vandalisme (tanggal eksplisit, masa aktif klub, usia 15–45).
4. Hilangkan 17 nama spoiler posisi "(Kiper)"/"(Bek)"/"(Penyerang)" & gabung duplikat TM.
5. Perkaya tag Karier Luar Negeri (A) & tambahkan 5 tag Pelatih ikonik (C_STY, C_TECO, C_HODAK, C_RD, C_JACKSEN).
"""
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# 14 klub kasta tertinggi tambahan dengan warna & pola jersey khas
NEW_CLUBS = {
    "persisam":     {"name": "Persisam Putra Samarinda", "short": "PERSISAM",     "c1": "#f97316", "c2": "#dc2626", "pat": "stripes", "note": "Persisam Putra Samarinda / Putra Samarinda (pra-2015 sebelum pindah jadi Bali United)"},
    "deltras":      {"name": "Deltras Sidoarjo",         "short": "DELTRAS",      "c1": "#dc2626", "c2": "#ffffff", "pat": "plain"},
    "psps":         {"name": "PSPS Pekanbaru",           "short": "PSPS",         "c1": "#1d4ed8", "c2": "#ffffff", "pat": "plain",   "note": "termasuk PSPS Pekanbaru & PSPS Riau"},
    "persijap":     {"name": "Persijap Jepara",          "short": "PERSIJAP",     "c1": "#b91c1c", "c2": "#ffffff", "pat": "sleeves"},
    "persiwa":      {"name": "Persiwa Wamena",           "short": "PERSIWA",      "c1": "#15803d", "c2": "#facc15", "pat": "stripes"},
    "persema":      {"name": "Persema Malang",           "short": "PERSEMA",      "c1": "#dc2626", "c2": "#facc15", "pat": "plain"},
    "persikota":    {"name": "Persikota Tangerang",      "short": "PERSIKOTA",    "c1": "#eab308", "c2": "#1d4ed8", "pat": "stripes"},
    "persidafon":   {"name": "Persidafon Dafonsoro",     "short": "PERSIDAFON",   "c1": "#16a34a", "c2": "#ffffff", "pat": "halves"},
    "rans":         {"name": "RANS Nusantara FC",        "short": "RANS",         "c1": "#6d28d9", "c2": "#ec4899", "pat": "sash"},
    "psim":         {"name": "PSIM Yogyakarta",          "short": "PSIM",         "c1": "#1e3a8a", "c2": "#ffffff", "pat": "plain"},
    "persiraja":    {"name": "Persiraja Banda Aceh",     "short": "PERSIRAJA",    "c1": "#ea580c", "c2": "#111111", "pat": "plain"},
    "psbs":         {"name": "PSBS Biak",                "short": "PSBS BIAK",    "c1": "#0284c7", "c2": "#ffffff", "pat": "plain"},
    "kalteng":      {"name": "Kalteng Putra",            "short": "KALTENG",      "c1": "#dc2626", "c2": "#facc15", "pat": "sleeves"},
    "badaklampung": {"name": "Perseru / Badak Lampung",  "short": "BADAK LAMPUNG","c1": "#b91c1c", "c2": "#111111", "pat": "stripes", "note": "termasuk Perseru Serui (2014–2018) & Badak Lampung FC (2019)"},
}

# Rentang historis sah tiap klub tambahan (tahun mulai..akhir di Liga Indonesia 1995-2026)
EXTRA_CLUB_WINDOWS = {
    "persisam":     (1995, 2014),
    "deltras":      (1995, 2026),
    "psps":         (1995, 2026),
    "persijap":     (1995, 2026),
    "persiwa":      (2005, 2015),
    "persema":      (1995, 2014),
    "persikota":    (1995, 2013),
    "persidafon":   (2009, 2014),
    "rans":         (2021, 2026),
    "psim":         (1995, 2026),
    "persiraja":    (1995, 2026),
    "psbs":         (2010, 2026),
    "kalteng":      (2011, 2024),
    "badaklampung": (2013, 2020),
}

# 18 pemain diaspora/Timnas yang BELUM PERNAH bermain di Liga Indonesia (hapus)
REMOVE_NON_LIGAINDO = {
    "adrian wibowo", "calvin verdonk", "dean james", "elkan baggott",
    "emil audero", "jay idzes", "joey pelupessy", "justin hubner",
    "kevin diks", "luke vickery", "maarten paes", "mathew baker",
    "mees hilgers", "miliano jonathans", "mitchell baker",
    "mohammed ali jamin", "nathan tjoe a on", "ole romeny",
}

# Perbaikan 4 pemain lokal 0-klub
FIX_LOCAL_ZERO_CLUBS = {
    "budiman": {"merge_into": "budiman yunus"},
    "sudirman": {"clubs": ["persija", "pelitajaya"], "tags": ["E1", "T"]},
    "cornelius geddy": {"clubs": ["persidafon", "persela"], "tags": ["E2", "T", "P"]},
    "nopendi": {"clubs": ["psis", "pss"], "tags": ["E2", "T"]},
}

# Hilangkan spoiler posisi "(Kiper)"/"(Bek)"/"(Penyerang)" & gabung duplikat Transfermarkt
RENAME_NO_SPOILER = {
    "ade suhendra (bek)":          {"name": "Ade Suhendra"},
    "ade suhendra (gelandang)":    {"merge_into": "ade suhendra"},
    "muhammad ilham (kiper)":      {"name": "Muhammad Ilham", "pos": "MF"},
    "muhammad ilham (penyerang)":  {"merge_into": "muhammad ilham"},
    "muhammad ilham (bek)":        {"name": "Muhammad Ilham (2002)"},
    "jefferson (bek)":             {"name": "Jefferson Silva"},
    "jefferson (penyerang)":       {"name": "Jefferson Assis"},
    "rizky dwi (bek)":             {"name": "Rizky Dwi Febrianto"},
    "rizky dwi (penyerang)":       {"name": "Rizky Dwi Pangestu"},
    "ferdiansyah (penyerang)":     {"name": "Ferdiansyah Cecep"},
    "ferdiansyah (kiper)":         {"name": "Ferdiansyah (1983)"},
    "abdul rohim (kiper)":         {"name": "Abdul Rohim (1992)"},
    "abdul rohim (penyerang)":     {"name": "Abdul Rohim (1996)"},
    "jin-sung kim (bek)":          {"name": "Kim Jin-sung (1997)"},
    "jin-sung kim (penyerang)":    {"name": "Kim Jin-sung (1984)"},
    "wahyudi (kiper)":             {"name": "Wahyudi (1978)"},
    "wahyudi (penyerang)":         {"name": "Wahyudi (1988)"},
}

# Tambahan klub Petrokimia Putra, RANS Nusantara, PSBS Biak & Perseru/Badak Lampung bagi pemain yg sudah ada di database
CURATED_EXTRA_CLUBS = {
    "petrokimia": {
        "jaenal ichwan", "widodo cahyono putro", "jacksen f tiago", "danilo fernando",
        "suwandi siswoyo", "erik setiawan", "hendro kartiko", "eri irianto",
    },
    "rans": {
        "cristian gonzales", "hamka hamzah", "makan konate", "edo febriansah",
        "septian bagaskara", "wawan hendrawan", "alfin tuasalamony", "mitsuru maruoka",
        "david laly", "hilman syah", "arthur bonai", "sandi sute", "oktovianus maniani",
        "arif satria", "kushedya hari yudo", "dallen doke", "tavinho", "erwin ramdani",
    },
    "psbs": {
        "alberto goncalves", "fabiano beltrame", "ruben sanadi", "otavio dutra",
        "nelson alom", "todd rivaldo ferre", "marckho merauje", "jeam kelly sroyer",
        "muhammad tahir", "yohanes pahabol", "takuya matsunaga", "williams lugo",
        "jonata machado", "julian velazquez", "john pigai", "mario londok",
    },
    "badaklampung": {
        "silvio escobar", "arthur bonai", "boakay eddie foday", "kurniawan karman",
        "zaenal haq", "daryono", "frengky kogoya", "anthony putro nugroho",
        "marcus vinicius vidal cunha", "torres", "hariyanto panto", "akbar tanjung",
        "muhammad tahir", "boman aime", "tonny roy ayomi", "mariando uropmabin",
    },
}

# Rentang tahun melatih 5 pelatih ikonik Liga Indonesia (untuk irisan stint Wikidata terverifikasi)
COACH_WINDOWS = {
    "C_TECO": {
        "clubs": {"persija": [(2017, 2018)], "bali": [(2019, 2025)]},
    },
    "C_HODAK": {
        "clubs": {"psm": [(2020, 2020)], "persib": [(2023, 2026)]},
    },
    "C_RD": {
        "clubs": {
            "persikota": [(2000, 2004)], "persipura": [(2005, 2005)],
            "sriwijaya": [(2007, 2010), (2018, 2018)], "persija": [(2010, 2011), (2015, 2015)],
            "pelitajaya": [(2011, 2012)], "arema": [(2013, 2013)], "persebaya": [(2014, 2014)],
            "mitra": [(2018, 2018)], "madura": [(2020, 2021)], "rans": [(2022, 2022)], "barito": [(2023, 2024)],
        },
    },
    "C_JACKSEN": {
        "clubs": {
            "persebaya": [(2003, 2005)], "persita": [(2006, 2006)], "persik": [(2007, 2007)],
            "persipura": [(2008, 2014), (2019, 2021)], "barito": [(2017, 2019)], "persis": [(2021, 2022)],
        },
    },
}

# Pemain Timnas Indonesia era Shin Tae-yong (2020–2025) + pilar Persija 2026 (kurasi terverifikasi)
STY_SQUAD_NAMES = {
    "nadeo argawinata", "ernando ari", "syahrul trisna", "adi satryo", "muhammad riyandi", "cahya supriadi",
    "asnawi mangkualam", "pratama arhan", "rizky ridho", "fachruddin aryanto", "rachmat irianto",
    "alfeandra dewangga", "edo febriansah", "muhammad ferarri", "jordi amat", "sandy walsh",
    "shayne pattynama", "wahyu prasetyo", "eliano reijnders", "dony tri pamungkas", "kadek arel",
    "victor igbonefo", "hansamu yama", "bagas adi nugroho", "andy setyo", "rizky dwi febrianto",
    "marc klok", "ricky kambuaya", "marselino ferdinan", "thom haye", "ivar jenner", "arkhan fikri",
    "evan dimas", "syahrian abimanyu", "kadek agung", "adam alis", "hanif sjahbandi", "stefano lilipaly",
    "witan sulaeman", "egy maulana vikri", "yakob sayuri", "yance sayuri", "saddil ramdani",
    "ramadhan sananta", "dimas drajad", "dendy sulistyawan", "rafael struick", "ragnar oratmangoen",
    "hokky caraka", "malik risaldi", "irfan jaya", "dedik setiawan", "ezra walian",
    "ilija spasojevic", "ramai rumakiek", "hanis saghara", "muhammad rafli", "kushedya hari yudo",
    "septian bagaskara", "osvaldo haay", "yabes roni", "teguh amiruddin", "fajar fathur rahman",
}

# Pemain kunci Juara Persib era Bojan Hodak (2023/24, 2024/25, 2025/26)
HODAK_PERSIB_NAMES = {
    "kevin ray mendoza", "teja paku alam", "nick kuipers", "alberto rodriguez", "gustavo franca",
    "edo febriansah", "henhen herdiana", "rezaldi hehanussa", "kakang rudianto", "victor igbonefo",
    "achmad jufriyanto", "marc klok", "dedi kusnandar", "rachmat irianto", "beckham putra",
    "tyronne del pino", "stefano beltrame", "adam alis", "mateo kocijan", "thom haye",
    "eliano reijnders", "sandy walsh", "ragnar oratmangoen", "david da silva", "ciro alves",
    "febri hariyadi", "ezra walian", "dimas drajad", "ryan kurnia", "ferdiansyah cecep",
    "frets butuan", "saddil ramdani", "balsa sekulic", "uilliam barros",
}

CODE_ALIAS = {
    "DEU": "GER", "NLD": "NED", "HRV": "CRO", "PRT": "POR", "MYS": "MAS",
    "NPL": "NEP", "PHL": "PHI", "PRY": "PAR", "BGR": "BUL", "GRC": "GRE",
    "KNA": "SKN", "SCG": "SRB", "SUN": "RUS",
}

EXTRA_NATIONS = {
    "AGO": ("Angola", "🇦🇴", "AFRIKA"), "BOL": ("Bolivia", "🇧🇴", "LATAM"),
    "LAO": ("Laos", "🇱🇦", "ASIA"), "MDA": ("Moldova", "🇲🇩", "EROPA"),
    "ROU": ("Rumania", "🇷🇴", "EROPA"), "SLE": ("Sierra Leone", "🇸🇱", "AFRIKA"),
    "TCD": ("Chad", "🇹🇩", "AFRIKA"), "TGO": ("Togo", "🇹🇬", "AFRIKA"),
    "MAR": ("Maroko", "🇲🇦", "AFRIKA"), "GIN": ("Guinea", "🇬🇳", "AFRIKA"),
    "BIH": ("Bosnia & Herzegovina", "🇧🇦", "EROPA"), "AUS": ("Australia", "🇦🇺", None),
    "CHN": ("Tiongkok", "🇨🇳", "ASIA"), "THA": ("Thailand", "🇹🇭", "ASIA"),
    "ITA": ("Italia", "🇮🇹", "EROPA"), "BHR": ("Bahrain", "🇧🇭", "ASIA"),
    "CYP": ("Siprus", "🇨🇾", "EROPA"), "NCL": ("Kaledonia Baru", "🇳🇨", None),
    "SEN": ("Senegal", "🇸🇳", "AFRIKA"), "BFA": ("Burkina Faso", "🇧🇫", "AFRIKA"),
    "BEN": ("Benin", "🇧🇯", "AFRIKA"), "ZAF": ("Afrika Selatan", "🇿🇦", "AFRIKA"),
    "KEN": ("Kenya", "🇰🇪", "AFRIKA"), "UGA": ("Uganda", "🇺🇬", "AFRIKA"),
    "COD": ("RD Kongo", "🇨🇩", "AFRIKA"), "COG": ("Kongo", "🇨🇬", "AFRIKA"),
    "GAB": ("Gabon", "🇬🇦", "AFRIKA"), "GNB": ("Guinea-Bissau", "🇬🇼", "AFRIKA"),
    "TLS": ("Timor Leste", "🇹🇱", "ASIA"), "PRK": ("Korea Utara", "🇰🇵", "ASIA"),
    "IRN": ("Iran", "🇮🇷", "ASIA"), "SYR": ("Suriah", "🇸🇾", "ASIA"),
    "PSE": ("Palestina", "🇵🇸", "ASIA"), "TJK": ("Tajikistan", "🇹🇯", "ASIA"),
    "KGZ": ("Kirgizstan", "🇰🇬", "ASIA"), "TKM": ("Turkmenistan", "🇹🇲", "ASIA"),
    "KAZ": ("Kazakhstan", "🇰🇿", "ASIA"),
    "UKR": ("Ukraina", "🇺🇦", "EROPA"), "RUS": ("Rusia", "🇷🇺", "EROPA"),
    "POL": ("Polandia", "🇵🇱", "EROPA"), "HUN": ("Hungaria", "🇭🇺", "EROPA"),
    "SVN": ("Slovenia", "🇸🇮", "EROPA"), "ALB": ("Albania", "🇦🇱", "EROPA"),
    "TUR": ("Turki", "🇹🇷", "EROPA"), "CHE": ("Swiss", "🇨🇭", "EROPA"),
    "AUT": ("Austria", "🇦🇹", "EROPA"), "DNK": ("Denmark", "🇩🇰", "EROPA"),
    "NOR": ("Norwegia", "🇳🇴", "EROPA"), "FIN": ("Finlandia", "🇫🇮", "EROPA"),
    "PER": ("Peru", "🇵🇪", "LATAM"), "ECU": ("Ekuador", "🇪🇨", "LATAM"),
    "VEN": ("Venezuela", "🇻🇪", "LATAM"), "CRI": ("Kosta Rika", "🇨🇷", "LATAM"),
    "USA": ("Amerika Serikat", "🇺🇸", None), "CAN": ("Kanada", "🇨🇦", None),
    "JAM": ("Jamaika", "🇯🇲", None), "HTI": ("Haiti", "🇭🇹", None),
    "GBR": ("Inggris / Britania", "🇬🇧", "EROPA"),
}

PAPUA_KEYWORDS = (
    "papua", "jayapura", "merauke", "biak", "sorong", "manokwari", "wamena",
    "nabire", "timika", "mimika", "fakfak", "serui", "yapen", "sarmi",
    "sentani", "kaimana", "bintuni", "asmat", "jayawijaya", "keerom", "waropen",
)

TIMNAS_IDN_QID = "Q657451"
# Daftar Q-ID timnas junior / regional Indonesia yang bukan klub luar negeri
NON_ABROAD_CC = {"", "IDN"}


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


def is_clean_human_name(name: str) -> bool:
    if not name or len(name) < 3 or len(name) > 50:
        return False
    if re.search(r"\d", name):
        return False
    if not re.search(r"[A-Za-z]", name):
        return False
    if not name[0].isupper():
        return False
    return True


def main():
    wd_main = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    wd_extra = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))

    js_dump = subprocess.check_output(
        ["node", "-e", "global.window={};require('./js/data.js');console.log(JSON.stringify(window.TTT_DATA))"],
        cwd=str(ROOT),
    ).decode("utf-8")
    cur_data = json.loads(js_dump)

    clubs_def = dict(cur_data["CLUBS"])
    clubs_def.update(NEW_CLUBS)
    nations_def = dict(cur_data["NATIONS"])
    regions_def = {k: dict(v, codes=list(v["codes"])) for k, v in cur_data["REGIONS"].items()}

    # 1) Muat pemain saat ini, hapus 18 pemain non-Liga Indonesia, perbaiki 4 lokal & 17 nama spoiler
    players = []
    by_norm = {}
    removed_non_liga = 0
    pending_merges = []

    for p in cur_data["players"]:
        kn_raw = norm(p["name"])
        if kn_raw in REMOVE_NON_LIGAINDO and not p["clubs"]:
            removed_non_liga += 1
            continue

        rec = {
            "name": p["name"],
            "origin": p["origin"],
            "pos": p["pos"],
            "clubs": set(p["clubs"]),
            "tags": set(k for k, v in p["tags"].items() if v),
            "aliases": p.get("aliases", ""),
            "short": p.get("short", ""),
        }

        # Fix 4 lokal 0-klub
        if kn_raw in FIX_LOCAL_ZERO_CLUBS and not rec["clubs"]:
            fx = FIX_LOCAL_ZERO_CLUBS[kn_raw]
            if "merge_into" in fx:
                pending_merges.append((fx["merge_into"], rec))
                continue
            rec["clubs"].update(fx.get("clubs", []))
            rec["tags"].update(fx.get("tags", []))

        # Hilangkan spoiler posisi "(Kiper)"/"(Bek)"/"(Penyerang)"
        low = rec["name"].lower()
        if low in RENAME_NO_SPOILER:
            rn = RENAME_NO_SPOILER[low]
            if "merge_into" in rn:
                pending_merges.append((rn["merge_into"], rec))
                continue
            rec["name"] = rn["name"]
            rec["short"] = ""
            if "pos" in rn:
                rec["pos"] = rn["pos"]

        # Tambah klub kurasi bagi pemain yang sudah ada (Petrokimia, RANS, PSBS, Badak Lampung)
        nm_k = norm(rec["name"])
        for ecid, name_set in CURATED_EXTRA_CLUBS.items():
            if nm_k in name_set:
                rec["clubs"].add(ecid)
                rec["tags"].add("E1" if ecid == "petrokimia" else "E3")

        idx = len(players)
        players.append(rec)
        by_norm[norm(rec["name"])] = idx

    # Terapkan merge duplikat (Budiman -> Budiman Yunus, Ade Suhendra, Muhammad Ilham)
    merged_dups = 0
    for target_kn, src in pending_merges:
        if target_kn in by_norm:
            dst = players[by_norm[target_kn]]
            dst["clubs"].update(src["clubs"])
            dst["tags"].update(src["tags"])
            merged_dups += 1

    # Gabungkan semua data Wikidata (utama + 14 klub tambahan) ke dalam peta berdasarkan Q-ID
    all_qid_to_cid = dict(wd_main["qid_to_cid"])
    all_qid_to_cid.update(wd_extra["qid_to_cid"])

    wd_by_qid = {}
    for src in (wd_main["players"], wd_extra["players"]):
        for wp in src:
            q = wp["qid"]
            if q not in wd_by_qid:
                wd_by_qid[q] = {
                    "qid": q, "name": wp["name"], "dob": wp.get("dob"),
                    "positions": set(wp.get("positions", [])),
                    "nats": set(wp.get("nats", [])),
                    "pobs": set(wp.get("pobs", [])),
                    "stints": list(wp.get("stints", [])),
                }
            else:
                ex = wd_by_qid[q]
                if not ex["dob"] and wp.get("dob"):
                    ex["dob"] = wp["dob"]
                ex["positions"].update(wp.get("positions", []))
                ex["nats"].update(wp.get("nats", []))
                ex["pobs"].update(wp.get("pobs", []))
                ex["stints"].extend(wp.get("stints", []))

    def find_existing(kn: str):
        if kn in by_norm:
            return by_norm[kn]
        wtoks = kn.split()
        for cn, idx in by_norm.items():
            ctoks = cn.split()
            c_long = [t for t in ctoks if len(t) > 1]
            if len(c_long) >= 2 and all(t in wtoks for t in c_long):
                return idx
            if len(wtoks) >= 2 and all(t in ctoks for t in wtoks):
                return idx
            if cn.startswith("m ") and kn == "muhammad " + cn[2:]:
                return idx
            if kn.startswith("m ") and cn == "muhammad " + kn[2:]:
                return idx
        return None

    extra_clubs_added = 0
    new_players_added = 0
    abroad_enriched = 0
    coach_enriched = 0

    for wp in wd_by_qid.values():
        raw_name = re.sub(r"\s*\([^)]*\)\s*$", "", wp["name"]).strip()
        kn = norm(raw_name)
        dob_y = py((wp.get("dob") or "")[:4])

        extra_cids = set()
        extra_eras = set()
        club_ranges = {}
        has_timnas = False
        has_abroad = False

        # Dedupe stints
        seen_s = set()
        for s in wp["stints"]:
            k = tuple(s)
            if k in seen_s:
                continue
            seen_s.add(k)
            cqid, cc, _nt, st_s, en_s = s
            st, en = py(st_s), py(en_s)
            if cqid == TIMNAS_IDN_QID:
                has_timnas = True
                continue
            cc_m = map_code(cc)
            # Deteksi klub luar negeri (punya negara non-IDN & tahun valid usia >= 17)
            if cc_m not in NON_ABROAD_CC and (st or en):
                y_ab = st or en
                if y_ab >= 1995 and (not dob_y or 16 <= y_ab - dob_y <= 44):
                    has_abroad = True

            # Pemetaan Persisam Putra Samarinda (Q4430615 pra-2015) + 14 klub tambahan
            cid = None
            if cqid == "Q4430615":
                if (st or en) and (en or st) < 2015:
                    cid = "persisam"
            elif cqid in wd_extra["qid_to_cid"]:
                cid = wd_extra["qid_to_cid"][cqid]
            elif cqid in all_qid_to_cid:
                # Tetap kumpulkan club_ranges klub utama untuk tag Pelatih (C_TECO, C_RD, C_JACKSEN, C_HODAK)
                mcid = all_qid_to_cid[cqid]
                if cqid == "Q1630850" and (st or en):
                    mcid = "pelitajaya" if (st or en) < 2016 else "madura"
                if st or en:
                    ys, ye = st or en, en or st
                    if not dob_y or (15 <= ys - dob_y <= 45):
                        club_ranges.setdefault(mcid, []).append((ys, ye))
                continue

            if not cid or (not st and not en):
                continue

            ys, ye = st or en, en or st
            cs, ce = EXTRA_CLUB_WINDOWS[cid]
            if ys <= ce and ye >= cs:
                if dob_y and not (15 <= max(ys, cs) - dob_y <= 45):
                    continue
                extra_cids.add(cid)
                club_ranges.setdefault(cid, []).append((ys, ye))
                eff_e = en or (2026 if (st and st >= 2022) else st)
                if ys <= 2007 and eff_e >= 1995:
                    extra_eras.add("E1")
                if ys <= 2015 and eff_e >= 2008:
                    extra_eras.add("E2")
                if ys <= 2026 and eff_e >= 2016:
                    extra_eras.add("E3")

        # Hitung tag Pelatih dari irisan tahun stint terverifikasi
        coach_tags = set()
        for ctag, ccfg in COACH_WINDOWS.items():
            for ccid, wins in ccfg["clubs"].items():
                for ps, pe in club_ranges.get(ccid, []):
                    if any(overlaps(ps, pe, ws, we) for ws, we in wins):
                        coach_tags.add(ctag)
                        break

        ex_idx = find_existing(kn)
        if ex_idx is not None:
            rec = players[ex_idx]
            if extra_cids:
                before = len(rec["clubs"])
                rec["clubs"].update(extra_cids)
                rec["tags"].update(extra_eras)
                if len(rec["clubs"]) > before:
                    extra_clubs_added += 1
            if has_abroad and rec["origin"] == "IDN" and "A" not in rec["tags"]:
                rec["tags"].add("A")
                abroad_enriched += 1
            if coach_tags:
                b = len(rec["tags"])
                rec["tags"].update(coach_tags)
                if len(rec["tags"]) > b:
                    coach_enriched += 1
            continue

        # Pemain baru dari 14 klub tambahan (validasi ketat: punya stint bertanggal + dob + pos + nama bersih)
        if not extra_cids or not dob_y or not is_clean_human_name(raw_name):
            continue
        pos = map_pos(wp["positions"])
        if not pos:
            continue

        nats = [map_code(x) for x in wp["nats"] if x]
        non_idn = [c for c in nats if c != "IDN"]
        tags = set(extra_eras) | coach_tags
        if has_timnas:
            tags.add("T")
        if "IDN" in nats:
            if non_idn:
                origin = non_idn[0]
                tags.add("N")
            else:
                origin = "IDN"
                if has_abroad:
                    tags.add("A")
        elif non_idn:
            origin = non_idn[0]
        else:
            origin = "IDN"

        pobs_l = " ".join(wp["pobs"]).lower()
        if origin == "IDN" and any(k in pobs_l for k in PAPUA_KEYWORDS):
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
            "name": raw_name, "origin": origin, "pos": pos,
            "clubs": extra_cids, "tags": tags, "aliases": "", "short": "",
        })
        by_norm[kn] = idx
        new_players_added += 1

    # 2) Lengkapi tag Pelatih (C_STY, C_TECO, C_HODAK, C_JACKSEN, C_RD) dari fakta historis yang 100% pasti
    for rec in players:
        kn = norm(rec["name"])
        if kn in STY_SQUAD_NAMES:
            rec["tags"].add("C_STY")
        if kn in HODAK_PERSIB_NAMES:
            rec["tags"].add("C_HODAK")
        # Bali United juara Liga 1 (2019 & 2021/22) = 100% era Teco!
        if "bali" in rec["clubs"] and "E3" in rec["tags"] and "J" in rec["tags"]:
            rec["tags"].add("C_TECO")
        # Persipura juara ISL (2008/09, 2010/11, 2013) = 100% era Jacksen F. Tiago!
        if "persipura" in rec["clubs"] and "E2" in rec["tags"] and "J" in rec["tags"]:
            rec["tags"].add("C_JACKSEN")
        # Sriwijaya juara 2007/08 & 2008-2010 / Pelita Jaya 2011-12 era RD
        if "sriwijaya" in rec["clubs"] and "E1" in rec["tags"] and "J" in rec["tags"]:
            rec["tags"].add("C_RD")
        # Pastikan tidak ada pemain tersisa dengan 0 klub
        if not rec["clubs"]:
            print("WARNING 0 clubs:", rec["name"])

    # Susun ulang RAW dan tulis js/data.js
    tag_order = [
        "T", "J", "S", "N", "A", "M", "P",
        "E1", "E2", "E3",
        "W_BEPE", "W_BOAZ", "W_LOCO", "W_KLOK",
        "C_STY", "C_TECO", "C_HODAK", "C_RD", "C_JACKSEN",
    ]
    club_order = list(clubs_def.keys())

    def default_short(n):
        parts = re.sub(r"\s+", " ", n).strip().split(" ")
        if len(parts) == 1:
            return n.upper()
        return (parts[0][0] + ". " + parts[-1]).upper()

    raw_rows = []
    for rec in players:
        if not rec["clubs"]:
            continue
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
   Gabungan Transfermarkt API + Arsip tervalidasi 1995–2026 (42 klub).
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
      clubs: (clubs || "").split(/\\s+/).filter(Boolean),
      tags: t,
      aliases: aliases || "",
      short: short || shortName(name),
    }};
  }});

  window.TTT_DATA = {{ CLUBS, NATIONS, REGIONS, players, updated: "28 Desember 2026 (42 Klub · Transfermarkt + Arsip Tervalidasi)" }};
}})();
"""
    (ROOT / "js" / "data.js").write_text(js_out, encoding="utf-8")
    print("Upgrade Poin 1 selesai!")
    print(f"  Dihapus (belum pernah di Liga Indo): -{removed_non_liga}")
    print(f"  Duplikat digabung                  : -{merged_dups}")
    print(f"  Pemain diperkaya 14 klub baru      : {extra_clubs_added}")
    print(f"  Pemain baru dari 14 klub tambahan  : +{new_players_added}")
    print(f"  Diperkaya tag Karier Luar Negeri   : +{abroad_enriched}")
    print(f"  Diperkaya tag Pelatih (Wikidata)   : {coach_enriched}")
    print(f"  TOTAL DATABASE SEKARANG            : {len(raw_rows)} pemain | {len(clubs_def)} klub")


if __name__ == "__main__":
    main()
