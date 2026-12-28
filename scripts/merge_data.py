#!/usr/bin/env python3
"""
Gabungkan database kurasi (scripts/curated.json) dengan:
1. Hasil tarikan langsung Transfermarkt API (`scripts/fetch_transfermarkt.py` -> `transfermarkt_raw.json`)
   yang mencakup 28 klub Liga Indonesia (1994/95–2026/27) & Timnas Indonesia senior (1995–2026).
2. (Opsional) Dataset Transfermarkt `salimt/football-datasets` (--datasets <path>)
   untuk memperkaya riwayat transfer/karier luar negeri, nama lengkap, & pemain diaspora.

Menghasilkan `js/data.js` yang bersih, terverifikasi, tanpa duplikasi, dan tanpa Wikidata.

Penggunaan:
    python scripts/merge_data.py <path-transfermarkt_raw.json> [--datasets <path-football-datasets>]
"""
import argparse
import csv
import json
import re
import unicodedata
from collections import defaultdict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Pemetaan Transfermarkt club_id -> club_id di CLUBS (semua 28 klub Liga Indonesia)
CLUB_TM_IDS = {
    "14107": "persija",
    "14105": "persib",
    "12971": "arema",        # Arema FC / Arema Cronus
    "87201": "arema",        # Arema Indonesia / Arema Malang
    "31444": "persebaya",    # Persebaya Surabaya / Persebaya 1927
    "14104": "psm",
    "14111": "persipura",
    "49425": "bali",         # Bali United FC (sejak 2015)
    "28329": "sriwijaya",
    "53944": "bhayangkara",  # Bhayangkara FC / Bhayangkara Presisi
    "50276": "borneo",       # Borneo FC Samarinda / Pusamania Borneo FC
    "41654": "madura",       # Madura United FC (sejak 2016)
    "14106": "persik",
    "20646": "psis",
    "34723": "persela",
    "31442": "mitra",
    "34826": "semenpadang",
    "36633": "barito",
    "20377": "pelitajaya",   # Pelita Jaya / Pelita Bandung Raya
    "14112": "persita",
    "38560": "pss",
    "72710": "dewa",         # Dewa United FC
    "31450": "persis",
    "97916": "malut",        # Malut United FC
    "16145": "psms",
    "25493": "persiba",
    "86831": "petrokimia",   # Petrokimia Putra
    "86285": "bandungraya",  # Bandung Raya FC
    "59553": "persikabo",    # Persikabo 1973 / PS TIRA / PS TNI
    "34632": "persikabo",    # Persikabo Bogor
}

# Juara kasta tertinggi Liga Indonesia per season_id Transfermarkt (1994/95–2025/26)
SEASON_CHAMPIONS = {
    "1994": {"persib"},
    "1995": {"bandungraya"},
    "1996": {"persebaya"},
    "1998": {"psis"},
    "1999": {"psm"},
    "2000": {"persija"},
    "2001": {"petrokimia"},
    "2002": {"persik"},
    "2003": {"persebaya"},
    "2004": {"persipura"},
    "2005": {"persik"},
    "2007": {"sriwijaya"},
    "2008": {"persipura"},
    "2009": {"arema"},
    "2010": {"persipura"},
    "2011": {"sriwijaya", "semenpadang"},
    "2012": {"persipura"},
    "2013": {"persib"},
    "2016": {"bhayangkara"},
    "2017": {"persija"},
    "2018": {"bali"},
    "2021": {"bali"},
    "2022": {"psm"},
    "2023": {"persib"},
    "2024": {"persib"},
    "2025": {"persib"},
}

TIMNAS_IDN_TEAM_ID = "13958"
INDO_COMP_IDS = {"IN1L", "INP1", "INPP", "INPI", "INP2", "IN2L"}

KNOWN_TIMNAS_SENIOR = {
    "elkan baggott",
    "mees hilgers",
    "nathan tjoe a on",
    "miliano jonathans",
    "ivar jenner",
    "sandy walsh",
    "shayne pattynama",
    "witan sulaeman",
    "witan",
}

# Pencocokan eksplisit variasi ejaan Transfermarkt -> nama di curated.json
EXACT_CURATED_ALIASES = {
    "andritany": "andritany ardhiyasa",
    "jaime": "jaimerson xavier",
    "supardi": "supardi nasir",
    "uilliam": "uilliam barros",
    "lerby": "lerby eliandry",
    "yandri pitoy": "jendry pitoy",
    "hasim kipuw": "hasyim kipuw",
    "maman abdurahman": "maman abdurrahman",
    "zaenal arif": "zaenal arief",
    "mohammad nasuha": "m nasuha",
    "deden natshir": "m natshir",
    "muhammad hargianto": "m hargianto",
    "m ridwan": "muhammad ridwan",
    "muhammad arfan": "muhammad arfan",
    "fachrudin aryanto": "fachruddin aryanto",
    "beto": "alberto goncalves",
    "witan": "witan sulaeman",
    "tyronne": "tyronne del pino",
    "jaja": "hugo gomes",
    "spaso": "ilija spasojevic",
    "boaz solossa": "boaz solossa",
    "ferinando pahabol": "yohanes pahabol",
    "putu gede": "putu gede juni antara",
    "awan setho": "awan setho raharjo",
    "fajar fathurrahman": "fajar fathur rahman",
    "ilham udin": "ilham udin armaiyn",
    "bagas adi": "bagas adi nugroho",
    "kadek agung": "kadek agung",
    "markus haris maulana": "markus horison",
    "edward junior wilson": "edward wilson junior",
    "fabiano": "fabiano beltrame",
    "ronald fagundez": "ronald fagundez",
    "patricio jimenez diaz": "patricio jimenez",
    "dejan glusevic": "dejan gluscevic",
    "carlos fortes": "carlos fortes",
    "marcio souza": "marcio souza",
    "gustavo lopez": "gustavo lopez",
    "srdan lopicic": "srdan lopicic",
    "ezechiel ndouassel": "ezechiel n douassel",
    "david da silva": "david da silva",
    "marko simic": "marko simic",
    "ondrej kudela": "ondrej kudela",
    "michael krmencik": "michael krmencik",
    "vladimir vujovic": "vladimir vujovic",
    "makan konate": "makan konate",
    "aleksandar rakic": "aleksandar rakic",
    "moussa sidibe": "moussa sidibe",
    "flavio silva": "flavio silva",
    "paulo sergio": "paulo sergio",
    "adilson maringa": "adilson maringa",
    "tijani belaid": "tijani belaid",
    "alberto rodriguez": "alberto rodriguez",
    "balsa sekulic": "balsa sekulic",
    "julio lopez": "julio lopez",
}

COUNTRY_NAME_TO_CODE = {
    "indonesia": "IDN",
    "brazil": "BRA",
    "argentina": "ARG",
    "uruguay": "URY",
    "chile": "CHL",
    "paraguay": "PAR",
    "mexico": "MEX",
    "colombia": "COL",
    "peru": "PER",
    "ecuador": "ECU",
    "venezuela": "VEN",
    "bolivia": "BOL",
    "costa rica": "CRI",
    "honduras": "HND",
    "panama": "PAN",
    "el salvador": "SLV",
    "nicaragua": "NIC",
    "cuba": "CUB",
    "jamaica": "JAM",
    "haiti": "HTI",
    "curacao": "CUW",
    "curaçao": "CUW",
    "bonaire": "BES",
    "guadeloupe": "GLP",
    "suriname": "SUR",
    "trinidad and tobago": "TTO",
    "st. vincent & grenadinen": "VCT",
    "saint vincent and the grenadines": "VCT",
    "martinique": "MTQ",
    "united states": "USA",
    "canada": "CAN",
    "australia": "AUS",
    "new zealand": "NZL",
    "guam": "GUM",
    "netherlands": "NED",
    "spain": "ESP",
    "montenegro": "MNE",
    "croatia": "CRO",
    "portugal": "POR",
    "slovakia": "SVK",
    "england": "ENG",
    "scotland": "SCO",
    "wales": "WAL",
    "northern ireland": "NIR",
    "serbia": "SRB",
    "italy": "ITA",
    "belgium": "BEL",
    "sweden": "SWE",
    "bulgaria": "BUL",
    "czech republic": "CZE",
    "germany": "GER",
    "france": "FRA",
    "austria": "AUT",
    "switzerland": "CHE",
    "luxembourg": "LUX",
    "poland": "POL",
    "romania": "ROU",
    "bosnia-herzegovina": "BIH",
    "bosnia and herzegovina": "BIH",
    "north macedonia": "MKD",
    "albania": "ALB",
    "slovenia": "SVN",
    "hungary": "HUN",
    "ukraine": "UKR",
    "russia": "RUS",
    "belarus": "BLR",
    "greece": "GRE",
    "denmark": "DNK",
    "norway": "NOR",
    "finland": "FIN",
    "ireland": "IRL",
    "turkey": "TUR",
    "türkiye": "TUR",
    "georgia": "GEO",
    "armenia": "ARM",
    "moldova": "MDA",
    "lithuania": "LTU",
    "latvia": "LVA",
    "estonia": "EST",
    "cyprus": "CYP",
    "cameroon": "CMR",
    "nigeria": "NGA",
    "mali": "MLI",
    "ghana": "GHA",
    "cote d'ivoire": "CIV",
    "côte d'ivoire": "CIV",
    "ivory coast": "CIV",
    "liberia": "LBR",
    "cape verde": "CPV",
    "comoros": "COM",
    "chad": "TCD",
    "tunisia": "TUN",
    "morocco": "MAR",
    "algeria": "DZA",
    "egypt": "EGY",
    "senegal": "SEN",
    "guinea": "GIN",
    "guinea-bissau": "GNB",
    "equatorial guinea": "GNQ",
    "sierra leone": "SLE",
    "togo": "TGO",
    "benin": "BEN",
    "burkina faso": "BFA",
    "dr congo": "COD",
    "congo": "COG",
    "gabon": "GAB",
    "central african republic": "CAF",
    "kenya": "KEN",
    "uganda": "UGA",
    "tanzania": "TZA",
    "zimbabwe": "ZWE",
    "zambia": "ZMB",
    "namibia": "NAM",
    "south africa": "ZAF",
    "angola": "AGO",
    "mozambique": "MOZ",
    "madagascar": "MDG",
    "gambia": "GMB",
    "burundi": "BDI",
    "rwanda": "RWA",
    "malawi": "MWI",
    "ethiopia": "ETH",
    "sudan": "SDN",
    "southern sudan": "SSD",
    "south sudan": "SSD",
    "libya": "LBY",
    "botswana": "BWA",
    "niger": "NER",
    "sao tome and principe": "STP",
    "réunion": "REU",
    "reunion": "REU",
    "singapore": "SGP",
    "japan": "JPN",
    "korea, south": "KOR",
    "south korea": "KOR",
    "korea, north": "PRK",
    "malaysia": "MAS",
    "thailand": "THA",
    "philippines": "PHI",
    "nepal": "NEP",
    "iraq": "IRQ",
    "timor-leste": "TLS",
    "vietnam": "VNM",
    "myanmar": "MMR",
    "cambodia": "KHM",
    "laos": "LAO",
    "brunei darussalam": "BRN",
    "china": "CHN",
    "hong kong": "HKG",
    "hongkong": "HKG",
    "chinese taipei": "TWN",
    "uzbekistan": "UZB",
    "tajikistan": "TJK",
    "kyrgyzstan": "KGZ",
    "turkmenistan": "TKM",
    "kazakhstan": "KAZ",
    "afghanistan": "AFG",
    "iran": "IRN",
    "syria": "SYR",
    "lebanon": "LBN",
    "palestine": "PSE",
    "jordan": "JOR",
    "saudi arabia": "SAU",
    "qatar": "QAT",
    "india": "IND",
    "pakistan": "PAK",
    "bangladesh": "BGD",
    "bahrain": "BHR",
    "st. kitts & nevis": "SKN",
}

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
    "NIC": ("Nikaragua", "🇳🇮", "LATAM"),
    "CUB": ("Kuba", "🇨🇺", "LATAM"),
    "JAM": ("Jamaika", "🇯🇲", None),
    "HTI": ("Haiti", "🇭🇹", None),
    "CUW": ("Curaçao", "🇨🇼", None),
    "BES": ("Bonaire", "🇧🇶", None),
    "GLP": ("Guadeloupe", "🇬🇵", None),
    "SUR": ("Suriname", "🇸🇷", None),
    "TTO": ("Trinidad & Tobago", "🇹🇹", None),
    "VCT": ("Saint Vincent & Grenadines", "🇻🇨", None),
    "MTQ": ("Martinik", "🇲🇶", None),
    "USA": ("Amerika Serikat", "🇺🇸", None),
    "CAN": ("Kanada", "🇨🇦", None),
    "AUS": ("Australia", "🇦🇺", None),
    "GUM": ("Guam", "🇬🇺", None),
    "FRA": ("Prancis", "🇫🇷", "EROPA"),
    "AUT": ("Austria", "🇦🇹", "EROPA"),
    "CHE": ("Swiss", "🇨🇭", "EROPA"),
    "LUX": ("Luksemburg", "🇱🇺", "EROPA"),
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
    "CYP": ("Siprus", "🇨🇾", "EROPA"),
    "SCO": ("Skotlandia", "🏴󠁧󠁢󠁳󠁣󠁴󠁿", "EROPA"),
    "WAL": ("Wales", "🏴󠁧󠁢󠁷󠁬󠁳󠁿", "EROPA"),
    "NIR": ("Irlandia Utara", "🇬🇧", "EROPA"),
    "MAR": ("Maroko", "🇲🇦", "AFRIKA"),
    "DZA": ("Aljazair", "🇩🇿", "AFRIKA"),
    "EGY": ("Mesir", "🇪🇬", "AFRIKA"),
    "SEN": ("Senegal", "🇸🇳", "AFRIKA"),
    "GIN": ("Guinea", "🇬🇳", "AFRIKA"),
    "GNB": ("Guinea-Bissau", "🇬🇼", "AFRIKA"),
    "GNQ": ("Guinea Khatulistiwa", "🇬🇶", "AFRIKA"),
    "SLE": ("Sierra Leone", "🇸🇱", "AFRIKA"),
    "TGO": ("Togo", "🇹🇬", "AFRIKA"),
    "BEN": ("Benin", "🇧🇯", "AFRIKA"),
    "BFA": ("Burkina Faso", "🇧🇫", "AFRIKA"),
    "COD": ("RD Kongo", "🇨🇩", "AFRIKA"),
    "COG": ("Kongo", "🇨🇬", "AFRIKA"),
    "GAB": ("Gabon", "🇬🇦", "AFRIKA"),
    "CAF": ("Republik Afrika Tengah", "🇨🇫", "AFRIKA"),
    "KEN": ("Kenya", "🇰🇪", "AFRIKA"),
    "UGA": ("Uganda", "🇺🇬", "AFRIKA"),
    "TZA": ("Tanzania", "🇹🇿", "AFRIKA"),
    "ZWE": ("Zimbabwe", "🇿🇼", "AFRIKA"),
    "ZMB": ("Zambia", "🇿🇲", "AFRIKA"),
    "NAM": ("Namibia", "🇳🇦", "AFRIKA"),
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
    "SSD": ("Sudan Selatan", "🇸🇸", "AFRIKA"),
    "LBY": ("Libya", "🇱🇾", "AFRIKA"),
    "BWA": ("Botswana", "🇧🇼", "AFRIKA"),
    "NER": ("Niger", "🇳🇪", "AFRIKA"),
    "STP": ("São Tomé & Príncipe", "🇸🇹", "AFRIKA"),
    "REU": ("Réunion", "🇷🇪", "AFRIKA"),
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
    "QAT": ("Qatar", "🇶🇦", "ASIA"),
    "IND": ("India", "🇮🇳", "ASIA"),
    "PAK": ("Pakistan", "🇵🇰", "ASIA"),
    "BGD": ("Bangladesh", "🇧🇩", "ASIA"),
    "BHR": ("Bahrain", "🇧🇭", "ASIA"),
}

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

PAPUA_KEYWORDS = (
    "papua", "jayapura", "merauke", "biak", "sorong", "manokwari", "wamena",
    "nabire", "timika", "mimika", "fakfak", "serui", "yapen", "sarmi",
    "sentani", "kaimana", "bintuni", "asmat", "jayawijaya", "keerom", "waropen",
)


def overlaps(a1: int, a2: int, b1: int, b2: int) -> bool:
    return a1 <= b2 and b1 <= a2


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = re.sub(r"[^a-z0-9 ]", " ", s.lower())
    return re.sub(r"\s+", " ", s).strip()


def clean_tm_name(raw: str) -> str:
    name = re.sub(r"\s*\(\d+\)\s*$", "", raw or "").strip()
    return re.sub(r"\s+", " ", name)


def parse_season_years(s: str):
    s = (s or "").strip()
    m = re.match(r"^(\d{2})/(\d{2})$", s)
    if m:
        a, b = int(m.group(1)), int(m.group(2))
        y1 = 1900 + a if a >= 50 else 2000 + a
        y2 = 1900 + b if b >= 50 else 2000 + b
        return (y1, y2)
    m4 = re.match(r"^(\d{4})$", s)
    if m4:
        y = int(m4.group(1))
        return (y, y)
    return None


def season_id_to_years(s_id: str, s_name: str = ""):
    yrs = parse_season_years(s_name)
    if yrs:
        return yrs
    if s_id and s_id.isdigit():
        y = int(s_id)
        return (y, y + 1)
    return None


def parse_year_from_date(s: str):
    if not s:
        return None
    m = re.match(r"^(\d{4})", s.strip())
    if m:
        return int(m.group(1))
    m2 = re.search(r"(\d{4})$", s.strip())
    if m2:
        return int(m2.group(1))
    return None


def map_tm_position(pos: str, fallback: str = "") -> str:
    for raw in (pos, fallback):
        p = (raw or "").strip().lower()
        if not p:
            continue
        if "goalkeeper" in p:
            return "GK"
        if "back" in p or "defender" in p or "sweeper" in p:
            return "DF"
        if any(k in p for k in ("forward", "striker", "winger", "attack")):
            return "FW"
        if "midfield" in p:
            return "MF"
    return ""


def map_nat_list(nats) -> list:
    codes = []
    for n in nats or []:
        c = COUNTRY_NAME_TO_CODE.get((n or "").strip().lower())
        if c and c not in codes:
            codes.append(c)
    return codes


def parse_csv_citizenships(raw: str) -> list:
    parts = [p.strip() for p in re.split(r"\s{2,}", (raw or "").strip()) if p.strip()]
    return map_nat_list(parts)


def compute_teammate_tags(kn: str, club_ranges: dict, timnas_ranges: list) -> set:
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


def resolve_tm_csv_dir(arg_path: str) -> Path:
    p = Path(arg_path).resolve()
    if (p / "datalake" / "transfermarkt").is_dir():
        return p / "datalake" / "transfermarkt"
    if (p / "player_profiles").is_dir():
        return p
    raise FileNotFoundError(f"Direktori Transfermarkt CSV tidak ditemukan di {p}")


def load_sources(api_json_path: Path, datasets_dir: str | None):
    """Gabungkan Transfermarkt API raw JSON + (opsional) salimt/football-datasets CSV berdasarkan player_id."""
    players = {}  # tm_pid -> unified dict

    def ensure_player(pid: str):
        return players.setdefault(pid, {
            "id": pid,
            "name": "",
            "home_name": "",
            "pos": "",
            "cits": [],
            "dob": None,
            "pob": "",
            "clubs": set(),
            "club_ranges": defaultdict(list),
            "timnas_years": set(),
            "is_champion": False,
            "has_abroad": False,
            "from_api": False,
            "from_csv": False,
        })

    # 1) Muat hasil Transfermarkt API (transfermarkt_raw.json)
    api_data = json.loads(api_json_path.read_text(encoding="utf-8"))
    seasons_map = api_data.get("seasons", {})

    for key, plist in api_data.get("club_squads", {}).items():
        tm_cid, s_id = key.split(":", 1)
        cid = CLUB_TM_IDS.get(tm_cid)
        if not cid:
            continue
        yrs = season_id_to_years(s_id, seasons_map.get(s_id, ""))
        champ_clubs = SEASON_CHAMPIONS.get(s_id, set())
        for p in plist:
            pid = str(p["id"])
            rec = ensure_player(pid)
            rec["from_api"] = True
            if p.get("name") and not rec["name"]:
                rec["name"] = clean_tm_name(p["name"])
            if p.get("position") and not rec["pos"]:
                rec["pos"] = map_tm_position(p["position"])
            nats = map_nat_list(p.get("nationality"))
            if nats and not rec["cits"]:
                rec["cits"] = nats
            if p.get("date_of_birth") and not rec["dob"]:
                rec["dob"] = p["date_of_birth"]
            rec["clubs"].add(cid)
            if yrs:
                rec["club_ranges"][cid].append(yrs)
            if cid in champ_clubs:
                rec["is_champion"] = True

    for y_str, plist in api_data.get("timnas_squads", {}).items():
        y = int(y_str) if y_str.isdigit() else None
        for p in plist:
            nats = map_nat_list(p.get("nationality"))
            # Pastikan hanya pemain berkewarganegaraan Indonesia yang dihitung Timnas Indonesia
            if nats and "IDN" not in nats:
                continue
            pid = str(p["id"])
            rec = ensure_player(pid)
            rec["from_api"] = True
            if p.get("name") and not rec["name"]:
                rec["name"] = clean_tm_name(p["name"])
            if p.get("position") and not rec["pos"]:
                rec["pos"] = map_tm_position(p["position"])
            if nats and not rec["cits"]:
                rec["cits"] = nats
            if p.get("date_of_birth") and not rec["dob"]:
                rec["dob"] = p["date_of_birth"]
            if y:
                rec["timnas_years"].add(y)

    # 2) Opsional: perkaya dari salimt/football-datasets CSV (riwayat transfer, karier luar negeri, diaspora)
    if datasets_dir:
        csv_dir = resolve_tm_csv_dir(datasets_dir)
        print(f"Memperkaya dari salimt/football-datasets CSV di {csv_dir} ...")

        csv_profiles = {}
        csv_indo_primary = set()
        csv_club_pids = set()

        with open(csv_dir / "player_profiles" / "player_profiles.csv", encoding="utf-8") as f:
            for r in csv.DictReader(f):
                pid = r["player_id"]
                csv_profiles[pid] = r
                cits = parse_csv_citizenships(r.get("citizenship", ""))
                if cits and cits[0] == "IDN":
                    csv_indo_primary.add(pid)
                if CLUB_TM_IDS.get(r.get("current_club_id", "")):
                    csv_club_pids.add(pid)

        # National team
        csv_timnas = {}
        with open(csv_dir / "player_national_performances" / "player_national_performances.csv", encoding="utf-8") as f:
            for r in csv.DictReader(f):
                if r.get("team_id") == TIMNAS_IDN_TEAM_ID:
                    pid = r["player_id"]
                    matches = int(r["matches"]) if (r.get("matches") or "").isdigit() else 0
                    dy = parse_year_from_date(r.get("debut", ""))
                    csv_timnas[pid] = (matches, dy)

        # Performances (klub Liga Indo + deteksi karier luar negeri)
        csv_abroad = set()
        csv_perf_clubs = defaultdict(list)
        with open(csv_dir / "player_performances" / "player_performances.csv", encoding="utf-8") as f:
            for r in csv.DictReader(f):
                pid = r["player_id"]
                cid = CLUB_TM_IDS.get(r.get("team_id", ""))
                comp = r.get("competition_id", "")
                yrs = parse_season_years(r.get("season_name", ""))
                if cid:
                    if not yrs or yrs[1] >= 1995:
                        csv_club_pids.add(pid)
                        csv_perf_clubs[pid].append((cid, yrs))
                elif comp and comp not in INDO_COMP_IDS:
                    csv_abroad.add(pid)

        # Transfers
        csv_tr_clubs = defaultdict(list)
        with open(csv_dir / "transfer_history" / "transfer_history.csv", encoding="utf-8") as f:
            for r in csv.DictReader(f):
                pid = r["player_id"]
                yrs = parse_season_years(r.get("season_name", ""))
                ty = parse_year_from_date(r.get("transfer_date", ""))
                if not yrs and ty:
                    yrs = (ty, ty)
                if yrs and yrs[1] < 1995:
                    continue
                for col in ("from_team_id", "to_team_id"):
                    cid = CLUB_TM_IDS.get(r.get(col, ""))
                    if cid:
                        csv_club_pids.add(pid)
                        csv_tr_clubs[pid].append((cid, yrs))

        # Gabungkan hanya pemain yang relevan (sudah ada dari API, atau main di 28 klub, atau pemain Indonesia)
        relevant_csv = (set(players.keys()) | csv_club_pids | csv_indo_primary | set(csv_timnas.keys())) & set(csv_profiles.keys())
        for pid in relevant_csv:
            prof = csv_profiles[pid]
            rec = ensure_player(pid)
            rec["from_csv"] = True
            if not rec["name"]:
                rec["name"] = clean_tm_name(prof.get("player_name", ""))
            if prof.get("name_in_home_country") and not rec["home_name"]:
                rec["home_name"] = prof["name_in_home_country"].strip()
            if not rec["pos"]:
                rec["pos"] = map_tm_position(prof.get("position", ""), prof.get("main_position", ""))
            if not rec["cits"]:
                rec["cits"] = parse_csv_citizenships(prof.get("citizenship", ""))
            if not rec["dob"] and prof.get("date_of_birth"):
                rec["dob"] = prof["date_of_birth"]
            if prof.get("place_of_birth") and not rec["pob"]:
                rec["pob"] = prof["place_of_birth"]

            cur_cid = CLUB_TM_IDS.get(prof.get("current_club_id", ""))
            if cur_cid:
                rec["clubs"].add(cur_cid)
                jy = parse_year_from_date(prof.get("joined", "")) or 2025
                rec["club_ranges"][cur_cid].append((max(1995, jy), 2026))
            for cid, yrs in csv_perf_clubs.get(pid, []):
                rec["clubs"].add(cid)
                if yrs:
                    rec["club_ranges"][cid].append(yrs)
            for cid, yrs in csv_tr_clubs.get(pid, []):
                rec["clubs"].add(cid)
                if yrs:
                    rec["club_ranges"][cid].append(yrs)
            if pid in csv_timnas:
                matches, dy = csv_timnas[pid]
                if matches >= 1:
                    rec["has_timnas_csv"] = True
                    if dy:
                        rec["timnas_years"].add(dy)
            if pid in csv_abroad:
                rec["has_abroad"] = True

    return players


def main():
    parser = argparse.ArgumentParser(description="Bangun js/data.js dari kurasi + Transfermarkt API (+ opsional football-datasets CSV)")
    parser.add_argument("api_json", help="Path ke transfermarkt_raw.json hasil scripts/fetch_transfermarkt.py")
    parser.add_argument("--datasets", help="Opsional: path ke repo salimt/football-datasets untuk pengayaan tambahan")
    args = parser.parse_args()

    curated = json.loads((ROOT / "scripts" / "curated.json").read_text(encoding="utf-8"))
    clubs_def = curated["CLUBS"]
    nations_def = dict(curated["NATIONS"])
    regions_def = {k: dict(v, codes=list(v["codes"])) for k, v in curated["REGIONS"].items()}

    # 1. Muat pemain kurasi sebagai basis utama
    merged = []
    by_norm = {}
    alias_to_idx = defaultdict(set)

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
        if aliases:
            alias_to_idx[norm(aliases)].add(idx)
            for tok in aliases.split():
                t = norm(tok)
                if len(t) >= 4:
                    alias_to_idx[t].add(idx)

    # 2. Muat & gabungkan sumber Transfermarkt
    tm_players = load_sources(Path(args.api_json), args.datasets)
    print(f"Total profil unik dari Transfermarkt: {len(tm_players)}")

    def find_curated_match(tm_name: str, home_name: str, tm_pos: str, tm_clubs: set):
        candidates = [norm(tm_name)]
        if home_name:
            hn = norm(home_name)
            if hn and hn not in candidates:
                candidates.append(hn)

        def is_homonym_conflict(idx: int) -> bool:
            rec = merged[idx]
            if not tm_pos or not rec["pos"] or rec["pos"] == tm_pos:
                return False
            if tm_clubs and not (rec["clubs"] & tm_clubs):
                if (rec["pos"] == "GK") != (tm_pos == "GK"):
                    return True
                if {rec["pos"], tm_pos} in ({"DF", "MF"}, {"DF", "FW"}):
                    return True
            return False

        # 1) Explicit alias map (ejaan berbeda)
        for kn in candidates:
            target = EXACT_CURATED_ALIASES.get(kn)
            if target and target in by_norm and not is_homonym_conflict(by_norm[target]):
                return by_norm[target]

        # 2) Exact match nama kurasi
        for kn in candidates:
            if kn in by_norm and not is_homonym_conflict(by_norm[kn]):
                return by_norm[kn]

        # 3) Exact match alias unik
        for kn in candidates:
            idxs = alias_to_idx.get(kn)
            if idxs and len(idxs) == 1:
                idx = next(iter(idxs))
                if not is_homonym_conflict(idx):
                    return idx

        # 4) Token subset match (>= 2 token signifikan)
        for kn in candidates:
            wtoks = [t for t in kn.split() if len(t) > 1]
            if len(wtoks) < 2:
                continue
            for cn, idx in by_norm.items():
                if not merged[idx]["curated"] or is_homonym_conflict(idx):
                    continue
                ctoks = [t for t in cn.split() if len(t) > 1]
                if len(ctoks) >= 2 and all(t in wtoks for t in ctoks):
                    return idx
                if len(wtoks) >= 2 and all(t in ctoks for t in wtoks):
                    return idx
                # Tangani singkatan "m ..." <-> "muhammad ..."
                if cn.startswith("m ") and kn == "muhammad " + cn[2:]:
                    return idx
        return None

    added = 0
    enriched = 0
    skipped_nopos = 0
    skipped_nonlatin = 0
    skipped_empty = 0

    for pid in sorted(tm_players, key=lambda x: tm_players[x]["name"]):
        tp = tm_players[pid]
        raw_name = tp["name"]
        home_name = tp["home_name"]
        if not raw_name or len(raw_name) < 2:
            skipped_empty += 1
            continue
        if not re.search(r"[A-Za-z]", raw_name):
            skipped_nonlatin += 1
            continue

        kn = norm(raw_name)
        cits = tp["cits"]
        club_ids = set(tp["clubs"])
        club_ranges = tp["club_ranges"]
        timnas_years = tp["timnas_years"]
        pos = tp["pos"]

        is_indo_player = (bool(cits) and cits[0] == "IDN") or bool(timnas_years) or (kn in KNOWN_TIMNAS_SENIOR)
        if not club_ids and not is_indo_player:
            skipped_empty += 1
            continue

        # Hitung era dari rentang musim Liga Indonesia
        eras = set()
        for cid, ranges in club_ranges.items():
            for (y_start, y_end) in ranges:
                if y_start <= 2007 and y_end >= 1995:
                    eras.add("E1")
                if y_start <= 2015 and y_end >= 2008:
                    eras.add("E2")
                if y_start <= 2026 and y_end >= 2016:
                    eras.add("E3")

        # Hitung rentang Timnas Indonesia senior
        has_timnas = bool(timnas_years) or bool(tp.get("has_timnas_csv")) or (kn in KNOWN_TIMNAS_SENIOR)
        timnas_ranges = [(min(timnas_years), max(timnas_years))] if timnas_years else []

        tm_tags = compute_teammate_tags(kn, club_ranges, timnas_ranges)

        # Cocokkan dengan data kurasi terlebih dahulu
        match_idx = find_curated_match(raw_name, home_name, pos, club_ids)
        if match_idx is not None:
            rec = merged[match_idx]
            before_c = len(rec["clubs"])
            before_t = len(rec["tags"])
            rec["clubs"].update(club_ids)
            if has_timnas:
                rec["tags"].add("T")
            if tp["is_champion"]:
                rec["tags"].add("J")
            rec["tags"].update(eras)
            rec["tags"].update(tm_tags)
            if kn != norm(rec["name"]) and kn not in norm(rec["aliases"]):
                rec["aliases"] = (rec["aliases"] + " " + raw_name.lower()).strip()
            if len(rec["clubs"]) > before_c or len(rec["tags"]) > before_t:
                enriched += 1
            continue

        # Pemain baru dari Transfermarkt
        if not pos:
            skipped_nopos += 1
            continue

        # Tangani homonim (nama identik dengan pemain lain yang sudah masuk)
        display_name = raw_name
        if kn in by_norm:
            if home_name and re.search(r"[A-Za-z]", home_name) and norm(home_name) != kn:
                display_name = home_name
            else:
                # Cek apakah benar-benar pemain sama (posisi & klub tumpang tindih) -> gabungkan
                existing = merged[by_norm[kn]]
                if existing["pos"] == pos and (existing["clubs"] & club_ids):
                    existing["clubs"].update(club_ids)
                    existing["tags"].update(eras | tm_tags)
                    if has_timnas:
                        existing["tags"].add("T")
                    if tp["is_champion"]:
                        existing["tags"].add("J")
                    continue

        tags = set(eras) | tm_tags
        if has_timnas:
            tags.add("T")
        if tp["is_champion"]:
            tags.add("J")

        non_idn_cits = [c for c in cits if c != "IDN"]
        if "IDN" in cits:
            if non_idn_cits:
                origin = non_idn_cits[0]
                tags.add("N")
            else:
                origin = "IDN"
                if tp["has_abroad"]:
                    tags.add("A")
        elif non_idn_cits:
            origin = non_idn_cits[0]
        else:
            origin = "IDN"

        # Daftarkan negara ke NATIONS & REGIONS jika belum ada
        if origin not in nations_def:
            if origin in EXTRA_NATIONS:
                nm, fl, rg = EXTRA_NATIONS[origin]
                nations_def[origin] = {"name": nm, "flag": fl}
                if rg and origin not in regions_def[rg]["codes"]:
                    regions_def[rg]["codes"].append(origin)
            else:
                nations_def[origin] = {"name": origin, "flag": "🏳️"}

        # Deteksi Putra Papua dari tempat lahir
        if origin == "IDN" and tp["pob"]:
            if any(k in tp["pob"].lower() for k in PAPUA_KEYWORDS):
                tags.add("P")

        # Fallback era dari tahun Timnas atau tahun lahir jika belum punya era klub
        if not (tags & {"E1", "E2", "E3"}):
            for ty in timnas_years:
                if 1995 <= ty <= 2007:
                    tags.add("E1")
                elif 2008 <= ty <= 2015:
                    tags.add("E2")
                elif ty >= 2016:
                    tags.add("E3")
        if not (tags & {"E1", "E2", "E3"}):
            dob_year = parse_year_from_date(tp["dob"] or "")
            if dob_year:
                if dob_year >= 1995:
                    tags.add("E3")
                elif dob_year <= 1978:
                    tags.add("E1")
                else:
                    tags.add("E2")
            else:
                tags.add("E3")

        # Alias bersih berbasis Latin
        alias = ""
        if home_name:
            latin_parts = [
                p.strip()
                for p in re.split(r"[,;/]", home_name)
                if re.search(r"[A-Za-z]", p) and not re.search(r"[^\x00-\u024F\s\-'.]", p)
            ]
            clean_home = " ".join(latin_parts).strip()
            if clean_home and norm(clean_home) != norm(display_name):
                alias = clean_home.lower()
        if display_name != raw_name and norm(raw_name) not in norm(alias):
            alias = (alias + " " + raw_name.lower()).strip()

        idx = len(merged)
        merged.append({
            "name": display_name,
            "origin": origin,
            "pos": pos,
            "clubs": club_ids,
            "tags": tags,
            "aliases": alias,
            "short": "",
            "curated": False,
        })
        by_norm[norm(display_name)] = idx
        added += 1

    # Lengkapi tag rekan setim untuk pemain kurasi utama
    for rec in merged:
        if not rec["curated"]:
            continue
        kn = norm(rec["name"])
        if kn != "boaz solossa" and "persipura" in rec["clubs"] and ("E2" in rec["tags"] or "J" in rec["tags"]):
            rec["tags"].add("W_BOAZ")
        if kn != "bambang pamungkas" and "persija" in rec["clubs"] and ("E2" in rec["tags"] or ("E1" in rec["tags"] and "J" in rec["tags"])):
            rec["tags"].add("W_BEPE")
        if kn != "cristian gonzales" and (
            ("arema" in rec["clubs"] and "E2" in rec["tags"] and "E3" in rec["tags"])
            or ("persik" in rec["clubs"] and "E1" in rec["tags"] and "J" in rec["tags"])
            or ("persib" in rec["clubs"] and "E2" in rec["tags"] and "T" in rec["tags"])
        ):
            rec["tags"].add("W_LOCO")
        if kn != "marc klok" and "persib" in rec["clubs"] and "E3" in rec["tags"] and "J" in rec["tags"]:
            rec["tags"].add("W_KLOK")

    # Disambiguasi homonim persis (mis. dua pemain berbeda bernama sama seperti "Ferdiansyah" GK vs FW)
    pos_label_id = {"GK": "Kiper", "DF": "Bek", "MF": "Gelandang", "FW": "Penyerang"}
    name_groups = defaultdict(list)
    for rec in merged:
        name_groups[norm(rec["name"])].append(rec)
    for kn, grp in name_groups.items():
        if len(grp) <= 1:
            continue
        pos_seen = defaultdict(int)
        for rec in grp:
            pos_seen[rec["pos"]] += 1
        for rec in grp:
            base = rec["name"]
            if pos_seen[rec["pos"]] == 1:
                rec["name"] = f"{base} ({pos_label_id.get(rec['pos'], rec['pos'])})"
            elif rec["clubs"]:
                first_club = clubs_def[sorted(rec["clubs"])[0]]["short"].title()
                rec["name"] = f"{base} ({pos_label_id.get(rec['pos'], rec['pos'])}, {first_club})"
            if norm(base) not in norm(rec["aliases"]):
                rec["aliases"] = (rec["aliases"] + " " + base.lower()).strip()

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

    updated_str = f"{date.today().strftime('%d %b %Y')} (Kurasi + Transfermarkt API)"
    js_content = f"""/* =====================================================================
   DATABASE PEMAIN LIGA INDONESIA 1995 – 2026 & TIMNAS INDONESIA
   ---------------------------------------------------------------------
   Gabungan data kurasi + Transfermarkt API (di-generate oleh scripts/merge_data.py).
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
    const clubList = (clubs || "").split(/\\s+/).filter(Boolean);
    clubList.forEach((c) => {{
      if (!CLUBS[c]) console.warn("Klub tidak dikenal:", c, "untuk", name);
    }});
    return {{
      id: i,
      name,
      origin,
      pos,
      clubs: clubList,
      tags: t,
      aliases: aliases || "",
      short: short || shortName(name),
    }};
  }});

  window.TTT_DATA = {{ CLUBS, NATIONS, REGIONS, players, updated: "{updated_str}" }};
}})();
"""
    out_file = ROOT / "js" / "data.js"
    out_file.write_text(js_content, encoding="utf-8")
    print("Merge selesai!")
    print(f"  Kurasi awal       : {len(curated['players'])}")
    print(f"  Kurasi diperkaya  : {enriched} pemain (riwayat klub / juara / timnas / era dari Transfermarkt)")
    print(f"  Pemain baru       : +{added} pemain dari Transfermarkt")
    print(f"  Dilewati          : tanpa posisi={skipped_nopos}, non-latin={skipped_nonlatin}, kosong={skipped_empty}")
    print(f"  TOTAL DATABASE    : {len(raw_rows)} pemain di {out_file}")


if __name__ == "__main__":
    main()
