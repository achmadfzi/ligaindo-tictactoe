/* =====================================================================
   DATABASE PEMAIN LIGA INDONESIA 1995 – 2026
   ---------------------------------------------------------------------
   Gabungan data kurasi + Wikidata (otomatis di-generate oleh scripts/merge_data.py).
   Total pemain: 1355 | Total klub: 28

   Format tiap pemain:
   [ "Nama Lengkap", "ASAL", "POSISI", "klub1 klub2 ...", "TAG", "alias", "NAMA PENDEK" ]
   ===================================================================== */

(function () {
  const CLUBS = {
  "persija": {
    "name": "Persija Jakarta",
    "short": "PERSIJA",
    "c1": "#e8471d",
    "c2": "#ffffff",
    "pat": "plain"
  },
  "persib": {
    "name": "Persib Bandung",
    "short": "PERSIB",
    "c1": "#1546b3",
    "c2": "#ffffff",
    "pat": "plain"
  },
  "arema": {
    "name": "Arema",
    "short": "AREMA",
    "c1": "#1e3a8a",
    "c2": "#60a5fa",
    "pat": "stripes",
    "note": "termasuk Arema Malang, Arema Indonesia, Arema Cronus & Arema FC"
  },
  "persebaya": {
    "name": "Persebaya Surabaya",
    "short": "PERSEBAYA",
    "c1": "#0f7a3c",
    "c2": "#ffffff",
    "pat": "plain",
    "note": "termasuk Persebaya 1927"
  },
  "psm": {
    "name": "PSM Makassar",
    "short": "PSM",
    "c1": "#8b1a1a",
    "c2": "#f3d38b",
    "pat": "plain"
  },
  "persipura": {
    "name": "Persipura Jayapura",
    "short": "PERSIPURA",
    "c1": "#d71920",
    "c2": "#111111",
    "pat": "halves"
  },
  "bali": {
    "name": "Bali United",
    "short": "BALI UTD",
    "c1": "#c8102e",
    "c2": "#111111",
    "pat": "sleeves",
    "note": "Bali United sejak 2015"
  },
  "sriwijaya": {
    "name": "Sriwijaya FC",
    "short": "SRIWIJAYA",
    "c1": "#f6c700",
    "c2": "#0b7a3b",
    "pat": "sleeves"
  },
  "bhayangkara": {
    "name": "Bhayangkara FC",
    "short": "BHAYANGKARA",
    "c1": "#0c2340",
    "c2": "#c9a227",
    "pat": "sash",
    "note": "termasuk Bhayangkara Surabaya United, Bhayangkara FC & Bhayangkara Presisi"
  },
  "borneo": {
    "name": "Borneo FC",
    "short": "BORNEO",
    "c1": "#f47b20",
    "c2": "#111111",
    "pat": "plain",
    "note": "termasuk Pusamania Borneo FC"
  },
  "madura": {
    "name": "Madura United",
    "short": "MADURA UTD",
    "c1": "#c0392b",
    "c2": "#ffffff",
    "pat": "sash",
    "note": "Madura United sejak 2016"
  },
  "persik": {
    "name": "Persik Kediri",
    "short": "PERSIK",
    "c1": "#6b2fa0",
    "c2": "#ffffff",
    "pat": "plain"
  },
  "psis": {
    "name": "PSIS Semarang",
    "short": "PSIS",
    "c1": "#1d4ed8",
    "c2": "#ffffff",
    "pat": "stripes"
  },
  "persela": {
    "name": "Persela Lamongan",
    "short": "PERSELA",
    "c1": "#38bdf8",
    "c2": "#ffffff",
    "pat": "plain"
  },
  "mitra": {
    "name": "Mitra Kukar",
    "short": "MITRA KUKAR",
    "c1": "#dc2626",
    "c2": "#facc15",
    "pat": "hoop"
  },
  "semenpadang": {
    "name": "Semen Padang",
    "short": "SEMEN PADANG",
    "c1": "#b91c1c",
    "c2": "#111111",
    "pat": "plain"
  },
  "barito": {
    "name": "Barito Putera",
    "short": "BARITO",
    "c1": "#facc15",
    "c2": "#1e3a8a",
    "pat": "sleeves"
  },
  "pelitajaya": {
    "name": "Pelita Jaya",
    "short": "PELITA JAYA",
    "c1": "#facc15",
    "c2": "#16a34a",
    "pat": "stripes",
    "note": "termasuk Pelita Solo, Pelita Krakatau Steel, Pelita Jaya Karawang & Pelita Bandung Raya"
  },
  "persita": {
    "name": "Persita Tangerang",
    "short": "PERSITA",
    "c1": "#7c3aed",
    "c2": "#ffffff",
    "pat": "stripes"
  },
  "pss": {
    "name": "PSS Sleman",
    "short": "PSS",
    "c1": "#166534",
    "c2": "#ffffff",
    "pat": "stripes"
  },
  "dewa": {
    "name": "Dewa United",
    "short": "DEWA UTD",
    "c1": "#111827",
    "c2": "#d4a017",
    "pat": "plain"
  },
  "persis": {
    "name": "Persis Solo",
    "short": "PERSIS",
    "c1": "#b91c1c",
    "c2": "#ffffff",
    "pat": "plain"
  },
  "malut": {
    "name": "Malut United",
    "short": "MALUT UTD",
    "c1": "#dc2626",
    "c2": "#111111",
    "pat": "sash"
  },
  "psms": {
    "name": "PSMS Medan",
    "short": "PSMS",
    "c1": "#15803d",
    "c2": "#ffffff",
    "pat": "plain"
  },
  "persiba": {
    "name": "Persiba Balikpapan",
    "short": "PERSIBA",
    "c1": "#2563eb",
    "c2": "#ffffff",
    "pat": "hoop"
  },
  "petrokimia": {
    "name": "Petrokimia Putra",
    "short": "PETROKIMIA",
    "c1": "#eab308",
    "c2": "#15803d",
    "pat": "plain"
  },
  "bandungraya": {
    "name": "Bandung Raya",
    "short": "BANDUNG RAYA",
    "c1": "#0e7490",
    "c2": "#ffffff",
    "pat": "stripes",
    "note": "Mastrans Bandung Raya (1995–1997)"
  },
  "persikabo": {
    "name": "Persikabo",
    "short": "PERSIKABO",
    "c1": "#14532d",
    "c2": "#ffffff",
    "pat": "hoop",
    "note": "termasuk PS TNI, PS TIRA, Tira-Persikabo & Persikabo 1973"
  }
};

  const NATIONS = {
  "IDN": {
    "name": "Indonesia",
    "flag": "🇮🇩"
  },
  "BRA": {
    "name": "Brasil",
    "flag": "🇧🇷"
  },
  "ARG": {
    "name": "Argentina",
    "flag": "🇦🇷"
  },
  "URY": {
    "name": "Uruguay",
    "flag": "🇺🇾"
  },
  "CHL": {
    "name": "Chile",
    "flag": "🇨🇱"
  },
  "PAR": {
    "name": "Paraguay",
    "flag": "🇵🇾"
  },
  "MEX": {
    "name": "Meksiko",
    "flag": "🇲🇽"
  },
  "NED": {
    "name": "Belanda",
    "flag": "🇳🇱"
  },
  "ESP": {
    "name": "Spanyol",
    "flag": "🇪🇸"
  },
  "MNE": {
    "name": "Montenegro",
    "flag": "🇲🇪"
  },
  "CRO": {
    "name": "Kroasia",
    "flag": "🇭🇷"
  },
  "POR": {
    "name": "Portugal",
    "flag": "🇵🇹"
  },
  "SVK": {
    "name": "Slovakia",
    "flag": "🇸🇰"
  },
  "ENG": {
    "name": "Inggris",
    "flag": "🏴󠁧󠁢󠁥󠁮󠁧󠁿"
  },
  "SRB": {
    "name": "Serbia",
    "flag": "🇷🇸"
  },
  "ITA": {
    "name": "Italia",
    "flag": "🇮🇹"
  },
  "BEL": {
    "name": "Belgia",
    "flag": "🇧🇪"
  },
  "SWE": {
    "name": "Swedia",
    "flag": "🇸🇪"
  },
  "BUL": {
    "name": "Bulgaria",
    "flag": "🇧🇬"
  },
  "CZE": {
    "name": "Ceko",
    "flag": "🇨🇿"
  },
  "GER": {
    "name": "Jerman",
    "flag": "🇩🇪"
  },
  "CMR": {
    "name": "Kamerun",
    "flag": "🇨🇲"
  },
  "NGA": {
    "name": "Nigeria",
    "flag": "🇳🇬"
  },
  "MLI": {
    "name": "Mali",
    "flag": "🇲🇱"
  },
  "GHA": {
    "name": "Ghana",
    "flag": "🇬🇭"
  },
  "CIV": {
    "name": "Pantai Gading",
    "flag": "🇨🇮"
  },
  "LBR": {
    "name": "Liberia",
    "flag": "🇱🇷"
  },
  "CPV": {
    "name": "Tanjung Verde",
    "flag": "🇨🇻"
  },
  "COM": {
    "name": "Komoro",
    "flag": "🇰🇲"
  },
  "TCD": {
    "name": "Chad",
    "flag": "🇹🇩"
  },
  "TUN": {
    "name": "Tunisia",
    "flag": "🇹🇳"
  },
  "SGP": {
    "name": "Singapura",
    "flag": "🇸🇬"
  },
  "JPN": {
    "name": "Jepang",
    "flag": "🇯🇵"
  },
  "KOR": {
    "name": "Korea Selatan",
    "flag": "🇰🇷"
  },
  "MAS": {
    "name": "Malaysia",
    "flag": "🇲🇾"
  },
  "THA": {
    "name": "Thailand",
    "flag": "🇹🇭"
  },
  "PHI": {
    "name": "Filipina",
    "flag": "🇵🇭"
  },
  "NEP": {
    "name": "Nepal",
    "flag": "🇳🇵"
  },
  "IRQ": {
    "name": "Irak",
    "flag": "🇮🇶"
  },
  "NZL": {
    "name": "Selandia Baru",
    "flag": "🇳🇿"
  },
  "SKN": {
    "name": "Saint Kitts & Nevis",
    "flag": "🇰🇳"
  },
  "FRA": {
    "name": "Prancis",
    "flag": "🇫🇷"
  },
  "EST": {
    "name": "Estonia",
    "flag": "🇪🇪"
  },
  "GAB": {
    "name": "Gabon",
    "flag": "🇬🇦"
  },
  "BIH": {
    "name": "Bosnia & Herzegovina",
    "flag": "🇧🇦"
  },
  "CHN": {
    "name": "Tiongkok",
    "flag": "🇨🇳"
  },
  "MDA": {
    "name": "Moldova",
    "flag": "🇲🇩"
  },
  "ROU": {
    "name": "Rumania",
    "flag": "🇷🇴"
  },
  "AGO": {
    "name": "Angola",
    "flag": "🇦🇴"
  },
  "BHR": {
    "name": "Bahrain",
    "flag": "🇧🇭"
  },
  "AUS": {
    "name": "Australia",
    "flag": "🇦🇺"
  },
  "SLE": {
    "name": "Sierra Leone",
    "flag": "🇸🇱"
  },
  "ZMB": {
    "name": "Zambia",
    "flag": "🇿🇲"
  },
  "SYR": {
    "name": "Suriah",
    "flag": "🇸🇾"
  },
  "MAR": {
    "name": "Maroko",
    "flag": "🇲🇦"
  },
  "BFA": {
    "name": "Burkina Faso",
    "flag": "🇧🇫"
  },
  "RUS": {
    "name": "Rusia",
    "flag": "🇷🇺"
  },
  "GIN": {
    "name": "Guinea",
    "flag": "🇬🇳"
  },
  "LVA": {
    "name": "Latvia",
    "flag": "🇱🇻"
  },
  "MKD": {
    "name": "Makedonia Utara",
    "flag": "🇲🇰"
  },
  "TGO": {
    "name": "Togo",
    "flag": "🇹🇬"
  },
  "UKR": {
    "name": "Ukraina",
    "flag": "🇺🇦"
  },
  "IRN": {
    "name": "Iran",
    "flag": "🇮🇷"
  },
  "UZB": {
    "name": "Uzbekistan",
    "flag": "🇺🇿"
  },
  "PRK": {
    "name": "Korea Utara",
    "flag": "🇰🇵"
  },
  "GBR": {
    "name": "Inggris / Britania",
    "flag": "🇬🇧"
  },
  "COL": {
    "name": "Kolombia",
    "flag": "🇨🇴"
  },
  "JOR": {
    "name": "Yordania",
    "flag": "🇯🇴"
  },
  "NCL": {
    "name": "Kaledonia Baru",
    "flag": "🇳🇨"
  },
  "TKM": {
    "name": "Turkmenistan",
    "flag": "🇹🇲"
  },
  "LBN": {
    "name": "Lebanon",
    "flag": "🇱🇧"
  },
  "TTO": {
    "name": "Trinidad & Tobago",
    "flag": "🇹🇹"
  },
  "IRL": {
    "name": "Irlandia",
    "flag": "🇮🇪"
  },
  "USA": {
    "name": "Amerika Serikat",
    "flag": "🇺🇸"
  },
  "CYP": {
    "name": "Siprus",
    "flag": "🇨🇾"
  },
  "LAO": {
    "name": "Laos",
    "flag": "🇱🇦"
  },
  "ZAF": {
    "name": "Afrika Selatan",
    "flag": "🇿🇦"
  },
  "SVN": {
    "name": "Slovenia",
    "flag": "🇸🇮"
  },
  "MMR": {
    "name": "Myanmar",
    "flag": "🇲🇲"
  },
  "BLR": {
    "name": "Belarus",
    "flag": "🇧🇾"
  },
  "TJK": {
    "name": "Tajikistan",
    "flag": "🇹🇯"
  }
};

  const REGIONS = {
  "LATAM": {
    "name": "Amerika Latin",
    "short": "AMERIKA LATIN",
    "icon": "🌎",
    "codes": [
      "BRA",
      "ARG",
      "URY",
      "CHL",
      "PAR",
      "MEX",
      "COL"
    ]
  },
  "AFRIKA": {
    "name": "Afrika",
    "short": "AFRIKA",
    "icon": "🌍",
    "codes": [
      "CMR",
      "NGA",
      "MLI",
      "GHA",
      "CIV",
      "LBR",
      "CPV",
      "COM",
      "TCD",
      "TUN",
      "GAB",
      "AGO",
      "SLE",
      "ZMB",
      "MAR",
      "BFA",
      "GIN",
      "TGO",
      "ZAF"
    ]
  },
  "EROPA": {
    "name": "Eropa",
    "short": "EROPA",
    "icon": "🏰",
    "codes": [
      "NED",
      "ESP",
      "MNE",
      "CRO",
      "POR",
      "SVK",
      "ENG",
      "SRB",
      "ITA",
      "BEL",
      "SWE",
      "BUL",
      "CZE",
      "GER",
      "FRA",
      "EST",
      "BIH",
      "MDA",
      "ROU",
      "RUS",
      "LVA",
      "MKD",
      "UKR",
      "GBR",
      "IRL",
      "CYP",
      "SVN",
      "BLR"
    ]
  },
  "ASIA": {
    "name": "Asia (luar Indonesia)",
    "short": "ASIA",
    "icon": "🌏",
    "codes": [
      "SGP",
      "JPN",
      "KOR",
      "MAS",
      "THA",
      "PHI",
      "NEP",
      "IRQ",
      "CHN",
      "BHR",
      "SYR",
      "IRN",
      "UZB",
      "PRK",
      "JOR",
      "TKM",
      "LBN",
      "LAO",
      "MMR",
      "TJK"
    ]
  }
};

  const RAW = [["Boaz Solossa", "IDN", "FW", "persipura borneo pss", "T J S P E1 E2 E3 W_BEPE", "boci bochi", "B. SOLOSSA"], ["Ian Louis Kabes", "IDN", "MF", "persipura", "T J P E1 E2 E3 W_BEPE W_BOAZ", "ian kabes", "I. KABES"], ["Ricardo Salampessy", "IDN", "DF", "persebaya persipura", "T J E1 E2 E3 W_BEPE W_BOAZ", "", "R. SALAMPESSY"], ["Titus Bonai", "IDN", "FW", "psm persipura sriwijaya borneo semenpadang", "T J P E2 E3 W_BEPE W_BOAZ W_LOCO", "tibo", "T. BONAI"], ["Imanuel Wanggai", "IDN", "MF", "persipura borneo", "T J P E1 E2 E3 W_BEPE W_BOAZ", "manu wanggai", "I. WANGGAI"], ["Ortizan Solossa", "IDN", "DF", "persija arema psm persipura", "T J P E1 E2 W_BEPE W_BOAZ W_LOCO", "orti", "O. SOLOSSA"], ["Eduard Ivakdalam", "IDN", "MF", "persipura", "T J P E1 E2 W_BEPE W_BOAZ", "edu", "E. IVAKDALAM"], ["Gerald Pangkali", "IDN", "MF", "persija persipura pelitajaya", "J P E1 E2 W_BEPE W_BOAZ", "", "G. PANGKALI"], ["Lukas Mandowen", "IDN", "FW", "persipura", "J P E2 W_BOAZ", "", "L. MANDOWEN"], ["Ruben Sanadi", "IDN", "DF", "persebaya persipura bhayangkara pelitajaya psms", "T J P E2 E3 W_BOAZ W_LOCO", "ruben karel sanadi", "R. SANADI"], ["Christian Worabay", "IDN", "DF", "persipura", "J P E1 E2 W_BOAZ", "", "C. WORABAY"], ["Jack Komboy", "IDN", "DF", "psm persipura", "T J P E1 E2 W_BEPE W_BOAZ W_LOCO", "", "J. KOMBOY"], ["Elie Aiboy", "IDN", "MF", "persija arema persipura semenpadang psms", "T A P E1 E2 W_BEPE W_BOAZ W_LOCO", "eli aiboy", "E. AIBOY"], ["Patrich Wanggai", "IDN", "FW", "persib persebaya psm persipura sriwijaya borneo", "T P E2 E3 W_BEPE W_BOAZ", "patrich", "P. WANGGAI"], ["Oktovianus Maniani", "IDN", "MF", "arema sriwijaya borneo barito psms persiba", "T P E2 E3 W_BEPE W_BOAZ W_LOCO", "okto maniani", "O. MANIANI"], ["Yohanes Pahabol", "IDN", "FW", "persebaya persipura persik", "T J P E2 E3 W_BOAZ", "ferinando pahabol feri pahabol yohanes ferinando pahabol", "Y. PAHABOL"], ["Nelson Alom", "IDN", "MF", "persebaya persipura madura", "J P E2 E3 W_BOAZ", "", "N. ALOM"], ["Todd Rivaldo Ferre", "IDN", "MF", "persipura pss", "A P E3", "todd ferre", "T. FERRE"], ["Ramai Rumakiek", "IDN", "FW", "persipura", "T P E3", "", "R. RUMAKIEK"], ["Marinus Wanewar", "IDN", "FW", "persipura bhayangkara persis", "P E3", "", "M. WANEWAR"], ["Erol Iba", "IDN", "DF", "arema persebaya persipura sriwijaya persik semenpadang pelitajaya", "T P E1 E2 E3 W_BEPE W_BOAZ W_LOCO", "", "E. IBA"], ["Alexander Pulalo", "IDN", "DF", "persija persib arema psm psis mitra semenpadang pelitajaya", "T P E1 E2 W_BEPE", "alex pulalo", "A. PULALO"], ["Vendry Mofu", "IDN", "MF", "sriwijaya bhayangkara semenpadang", "T P E2 E3 W_BEPE W_BOAZ W_LOCO", "", "V. MOFU"], ["Victor Igbonefo", "NGA", "DF", "persib arema persipura pelitajaya", "T J N E1 E2 E3 W_BOAZ W_LOCO W_KLOK", "igbonefo", "V. IGBONEFO"], ["Bio Paulin", "CMR", "DF", "persipura sriwijaya mitra", "T J N E1 E2 E3 W_BOAZ W_LOCO", "bio paulin pierre", "B. PAULIN"], ["Alberto Gonçalves", "BRA", "FW", "arema persipura sriwijaya madura", "T J S N E2 E3 W_BOAZ", "beto goncalves", "BETO"], ["Zah Rahan Krangar", "LBR", "MF", "persipura sriwijaya madura", "J E1 E2 E3 W_BOAZ", "zah rahan", "ZAH RAHAN"], ["Yoo Jae-hoon", "KOR", "GK", "persipura bali mitra barito", "J E2 E3 W_BOAZ", "yoo jaehoon", "Y. JAE-HOON"], ["Boakay Eddie Foday", "LBR", "FW", "persija persipura sriwijaya", "E2 W_BEPE W_BOAZ", "boakay foday", "B. FODAY"], ["Bambang Pamungkas", "IDN", "FW", "persija persib pelitajaya", "T J S A E1 E2 E3 W_BOAZ W_LOCO W_KLOK", "bepe bp20", "B. PAMUNGKAS"], ["Ismed Sofyan", "IDN", "DF", "persija sriwijaya", "T J E1 E2 E3 W_BEPE", "bang haji", "I. SOFYAN"], ["Andritany Ardhiyasa", "IDN", "GK", "persija sriwijaya", "T J E2 E3 W_BEPE W_BOAZ W_LOCO", "bagol", "A. ARDHIYASA"], ["Riko Simanjuntak", "IDN", "MF", "persija semenpadang pss", "T J E2 E3 W_BEPE", "", "R. SIMANJUNTAK"], ["Maman Abdurrahman", "IDN", "DF", "persija persib sriwijaya psis persita", "T J E1 E2 E3 W_BEPE W_KLOK", "", "M. ABDURRAHMAN"], ["Tony Sucipto", "IDN", "DF", "persija persib sriwijaya", "T J E1 E2 E3 W_BEPE W_BOAZ W_LOCO W_KLOK", "toncip", "T. SUCIPTO"], ["Rezaldi Hehanussa", "IDN", "DF", "persija persib", "T J E3 W_KLOK", "bule", "R. HEHANUSSA"], ["Novri Setiawan", "IDN", "MF", "persija persebaya bali sriwijaya", "J E2 E3 W_BEPE", "", "N. SETIAWAN"], ["Ramdani Lestaluhu", "IDN", "MF", "persija bali sriwijaya pss", "T J E1 E2 E3 W_BEPE W_BOAZ W_LOCO", "rizky ramdani lestaluhu", "R. LESTALUHU"], ["Sandi Sute", "IDN", "MF", "persija arema bali borneo", "J E2 E3 W_BEPE", "sandi darma sute", "S. SUTE"], ["Widodo Cahyono Putro", "IDN", "FW", "persija petrokimia", "T J E1 W_BEPE", "widodo c putro", "W.C. PUTRO"], ["Imran Nahumarury", "IDN", "MF", "persija persib persita", "T J E1 W_BEPE W_BOAZ", "", "I. NAHUMARURY"], ["Nur'alim", "IDN", "DF", "persija persib persita bandungraya", "T J E1 W_BEPE", "nuralim jabrik", "NUR'ALIM"], ["Rochy Putiray", "IDN", "FW", "persija psm sriwijaya pss", "T A E1 W_BEPE W_BOAZ", "rochy", "R. PUTIRAY"], ["Ilham Jaya Kesuma", "IDN", "FW", "persija sriwijaya mitra persita", "T S E1 E2 W_BEPE W_BOAZ", "ijk", "I.J. KESUMA"], ["Gendut Doni Christiawan", "IDN", "FW", "persija persib arema persebaya sriwijaya psis pelitajaya persiba", "T E1 E2 W_BEPE W_BOAZ", "gendut doni", "GENDUT DONI"], ["Aliyudin", "IDN", "FW", "persija persib sriwijaya", "T E1 E2 W_BEPE", "", "ALIYUDIN"], ["Rizky Ridho", "IDN", "DF", "persija persebaya", "T E3", "", "R. RIDHO"], ["Witan Sulaeman", "IDN", "FW", "persija bhayangkara", "T A E3", "", "W. SULAEMAN"], ["Muhammad Ferarri", "IDN", "DF", "persija", "T E3 W_KLOK", "ferarri", "M. FERARRI"], ["Dony Tri Pamungkas", "IDN", "DF", "persija", "T E3", "dony tri", "D. PAMUNGKAS"], ["Cahya Supriadi", "IDN", "GK", "persija", "T E3", "", "C. SUPRIADI"], ["Hanif Sjahbandi", "IDN", "MF", "persija arema persiba", "T E3 W_LOCO", "", "H. SJAHBANDI"], ["Syahrian Abimanyu", "IDN", "MF", "persija sriwijaya madura", "T A E3", "abi", "S. ABIMANYU"], ["Gunawan Dwi Cahyo", "IDN", "DF", "persija arema bali sriwijaya persik psis mitra", "T J E2 E3 W_BEPE W_BOAZ W_LOCO", "", "G. CAHYO"], ["Jordi Amat", "ESP", "DF", "persija", "T N E3", "", "J. AMAT"], ["Shayne Pattynama", "NED", "DF", "persija", "T N E3", "", "S. PATTYNAMA"], ["Greg Nwokolo", "NGA", "FW", "persija arema persebaya sriwijaya madura psis pelitajaya persis psms", "T N E1 E2 E3 W_BEPE W_BOAZ W_LOCO", "greg", "G. NWOKOLO"], ["Marko Šimić", "CRO", "FW", "persija", "J S E3", "simic super simic", "M. ŠIMIĆ"], ["Rohit Chand", "NEP", "MF", "persija persik", "J E2 E3 W_BEPE", "", "R. CHAND"], ["Jaimerson Xavier", "BRA", "DF", "persija bali madura persis", "J E3", "jaimerson da silva", "J. XAVIER"], ["Luciano Leandro", "BRA", "MF", "persija psm", "J E1 W_BEPE", "", "L. LEANDRO"], ["Gustavo Almeida", "BRA", "FW", "persija arema", "E3", "", "G. ALMEIDA"], ["Ryo Matsumura", "JPN", "FW", "persija persis", "E3", "", "R. MATSUMURA"], ["Otavio Dutra", "BRA", "DF", "persija persebaya persipura bhayangkara madura", "T J N E2 E3 W_BEPE W_BOAZ", "dutra", "O. DUTRA"], ["Renan Silva", "BRA", "MF", "persija bhayangkara borneo madura persik", "J E3", "", "R. SILVA"], ["Ondřej Kúdela", "CZE", "DF", "persija", "E3", "kudela", "O. KÚDELA"], ["Michael Krmenčík", "CZE", "FW", "persija", "E3", "krmencik", "M. KRMENČÍK"], ["Hanno Behrens", "GER", "MF", "persija", "E3", "", "H. BEHRENS"], ["Alexander Jeremejeff", "SWE", "FW", "persija", "E3", "jeremejeff", "A. JEREMEJEFF"], ["Emmanuel Kenmogne", "CMR", "FW", "persija persebaya persela", "S E2 W_BEPE", "pacho kenmogne", "E. KENMOGNE"], ["Robby Darwis", "IDN", "DF", "persib", "T J E1", "", "R. DARWIS"], ["Yusuf Bachtiar", "IDN", "MF", "persib", "T J E1", "", "Y. BACHTIAR"], ["Sutiono Lamso", "IDN", "FW", "persib", "J E1", "", "S. LAMSO"], ["Nandang Kurnaedi", "IDN", "DF", "persib", "J E1", "", "N. KURNAEDI"], ["Zaenal Arief", "IDN", "FW", "persib persita", "T E1 E2", "", "Z. ARIEF"], ["Eka Ramdani", "IDN", "MF", "persija persib sriwijaya persela semenpadang pelitajaya", "T E1 E2 E3 W_BEPE W_BOAZ W_LOCO", "", "E. RAMDANI"], ["Nova Arianto", "IDN", "DF", "persib persebaya sriwijaya psis pelitajaya pss", "T E1 E2 W_BEPE W_BOAZ W_LOCO", "suster ngesot", "N. ARIANTO"], ["Firman Utina", "IDN", "MF", "persija persib arema sriwijaya bhayangkara pelitajaya persita", "T J E1 E2 E3 W_BEPE W_KLOK", "", "F. UTINA"], ["Atep", "IDN", "MF", "persija persib", "T J E1 E2 E3 W_BEPE W_KLOK", "atep rizal lord atep", "ATEP"], ["Muhammad Ridwan", "IDN", "MF", "persib sriwijaya psis pelitajaya", "T J E1 E2 E3 W_BEPE W_BOAZ W_KLOK", "m ridwan", "M. RIDWAN"], ["Supardi Nasir", "IDN", "DF", "persib sriwijaya pelitajaya psms", "T J E1 E2 E3 W_BEPE W_BOAZ W_KLOK", "", "S. NASIR"], ["Achmad Jufriyanto", "IDN", "DF", "persib arema sriwijaya bhayangkara pelitajaya persita", "T J A E1 E2 E3 W_BOAZ W_LOCO W_KLOK", "jupe", "A. JUFRIYANTO"], ["I Made Wirawan", "IDN", "GK", "persib persiba", "T J E1 E2 E3 W_BEPE W_BOAZ W_LOCO W_KLOK", "", "I.M. WIRAWAN"], ["Hariono", "IDN", "MF", "persib bali", "T J E2 E3 W_BEPE W_BOAZ W_LOCO W_KLOK", "mas har", "HARIONO"], ["Ferdinand Sinaga", "IDN", "FW", "persib psm sriwijaya semenpadang pelitajaya persis", "T J A E2 E3 W_BEPE W_BOAZ W_LOCO W_KLOK", "", "F. SINAGA"], ["Airlangga Sucipto", "IDN", "FW", "persib sriwijaya mitra semenpadang", "T J E1 E2 E3 W_BEPE W_BOAZ W_KLOK", "ronggo", "A. SUCIPTO"], ["Tantan", "IDN", "FW", "persib sriwijaya", "T J E2 E3 W_BOAZ W_LOCO W_KLOK", "", "TANTAN"], ["Febri Hariyadi", "IDN", "FW", "persib", "T J E3 W_KLOK", "bow", "F. HARIYADI"], ["Beckham Putra", "IDN", "MF", "persib", "T J E3 W_KLOK", "beckham putra nugraha", "B. PUTRA"], ["Teja Paku Alam", "IDN", "GK", "persib sriwijaya semenpadang", "J E2 E3 W_KLOK", "", "T. ALAM"], ["Dedi Kusnandar", "IDN", "MF", "persib arema persebaya pelitajaya", "T J A E2 E3 W_BOAZ W_LOCO W_KLOK", "dado", "D. KUSNANDAR"], ["Rachmat Irianto", "IDN", "MF", "persib persebaya", "T J E3 W_KLOK", "rian", "R. IRIANTO"], ["Edo Febriansah", "IDN", "DF", "persib persita", "T J E3 W_KLOK", "", "E. FEBRIANSAH"], ["Kakang Rudianto", "IDN", "DF", "persib", "J E3 W_KLOK", "", "K. RUDIANTO"], ["Dimas Drajad", "IDN", "FW", "persib psms persikabo", "T J E3 W_KLOK", "", "D. DRAJAD"], ["Frets Butuan", "IDN", "FW", "persib malut psms", "J E3 W_KLOK", "frets listanto butuan", "F. BUTUAN"], ["Adam Alis", "IDN", "MF", "persija persib arema sriwijaya bhayangkara borneo barito", "T J A E2 E3 W_BEPE W_KLOK", "adam alis setyano", "A. ALIS"], ["M. Natshir", "IDN", "GK", "persib arema pelitajaya dewa", "J E2 E3 W_LOCO W_KLOK", "deden natshir muhammad natshir", "M. NATSHIR"], ["Shahar Ginanjar", "IDN", "GK", "persija persib psm mitra barito pelitajaya dewa", "T J E2 E3 W_BEPE W_BOAZ W_LOCO W_KLOK", "", "S. GINANJAR"], ["Ricky Kambuaya", "IDN", "MF", "persib persebaya pss dewa", "T P E3", "", "R. KAMBUAYA"], ["Marc Klok", "NED", "MF", "persija persib psm", "T J N E3", "", "M. KLOK"], ["Ezra Walian", "NED", "FW", "persib psm persik", "T J N E3 W_KLOK", "", "E. WALIAN"], ["Sergio van Dijk", "NED", "FW", "persib", "T N E2 E3 W_BOAZ W_LOCO", "svd", "S. DIJK"], ["Raphael Maitimo", "NED", "MF", "persija persib arema persebaya psm sriwijaya madura mitra persita", "T N E2 E3 W_BEPE W_BOAZ W_LOCO", "maitimo", "R. MAITIMO"], ["Kim Jeffrey Kurniawan", "GER", "MF", "persib madura pelitajaya pss", "T N E2 E3 W_BEPE W_BOAZ W_LOCO", "kim kurniawan", "K. KURNIAWAN"], ["Esteban Vizcarra", "ARG", "MF", "persib arema sriwijaya madura semenpadang pelitajaya pss", "T N E2 E3 W_LOCO", "vizcarra", "E. VIZCARRA"], ["Fabiano Beltrame", "BRA", "DF", "persija persib arema madura persela persis", "N E1 E2 E3 W_BEPE W_LOCO", "fabiano fabiano da rosa beltrame", "F. BELTRAME"], ["Thom Haye", "NED", "MF", "persib", "T J N E3 W_KLOK", "profesor", "T. HAYE"], ["Eliano Reijnders", "NED", "DF", "persib", "T J N E3 W_KLOK", "", "E. REIJNDERS"], ["Sandy Walsh", "BEL", "DF", "persib", "T N E3", "pak kumis", "S. WALSH"], ["Ragnar Oratmangoen", "NED", "FW", "persib", "T N E3", "wak haji oratmangoen", "R. ORATMANGOEN"], ["Balša Sekulić", "MNE", "FW", "persib", "E3", "balsa sekulic sekulic", "B. SEKULIĆ"], ["Uilliam Barros", "BRA", "FW", "persib", "E3", "", "U. BARROS"], ["Makan Konaté", "MLI", "MF", "persija persib arema persebaya sriwijaya barito", "J E2 E3 W_BEPE W_KLOK", "konate", "M. KONATÉ"], ["Vladimir Vujović", "MNE", "DF", "persib bhayangkara", "J E2 E3 W_KLOK", "vujovic vlado", "V. VUJOVIĆ"], ["David da Silva", "BRA", "FW", "persib persebaya malut", "J S E3 W_KLOK", "dds", "D. DA SILVA"], ["Ciro Alves", "BRA", "FW", "persib malut persikabo", "J E3 W_KLOK", "", "C. ALVES"], ["Nick Kuipers", "NED", "DF", "persib dewa", "J E3 W_KLOK", "", "N. KUIPERS"], ["Tyronne del Pino", "ESP", "MF", "persib malut", "J E3 W_KLOK", "tyronne", "T. PINO"], ["Kevin Ray Mendoza", "PHI", "GK", "persib", "J E3 W_KLOK", "mendoza", "K. MENDOZA"], ["Alberto Rodríguez", "ESP", "DF", "persib", "J E3 W_KLOK", "alberto rodriguez", "A. RODRÍGUEZ"], ["Stefano Beltrame", "ITA", "MF", "persib", "J E3 W_KLOK", "", "S. BELTRAME"], ["Gustavo França", "BRA", "DF", "persib", "J E3 W_KLOK", "gustavo franca", "G. FRANÇA"], ["Ezechiel N'Douassel", "TCD", "FW", "persib arema bhayangkara", "E3", "king eze ndouassel", "E. N'DOUASSEL"], ["Suchao Nuchnum", "THA", "MF", "persib", "E2 W_LOCO", "", "S. NUCHNUM"], ["Oh In-kyun", "KOR", "MF", "persib arema persipura persela mitra psms", "E2 E3 W_BOAZ", "in kyun", "O. IN-KYUN"], ["Michael Essien", "GHA", "MF", "persib", "M E3", "essien", "M. ESSIEN"], ["Carlton Cole", "ENG", "FW", "persib", "M E3", "", "C. COLE"], ["Kurnia Meiga", "IDN", "GK", "arema", "T J E2 E3 W_BEPE W_BOAZ W_LOCO", "entong kurnia meiga hermansyah", "K. MEIGA"], ["Ahmad Bustomi", "IDN", "MF", "persija arema madura persela mitra", "T J E2 E3 W_BEPE W_BOAZ W_LOCO", "cimot", "A. BUSTOMI"], ["Benny Wahyudi", "IDN", "DF", "arema psm madura psis", "T J E2 E3 W_BEPE W_BOAZ W_LOCO W_KLOK", "", "B. WAHYUDI"], ["Zulkifli Syukur", "IDN", "DF", "persib arema psm sriwijaya borneo mitra", "T J E2 E3 W_KLOK", "", "Z. SYUKUR"], ["Dendi Santoso", "IDN", "MF", "arema", "T J E2 E3", "", "D. SANTOSO"], ["Johan Alfarizi", "IDN", "DF", "persija arema", "T J E2 E3 W_BEPE", "john alfarizi", "J. ALFARIZI"], ["Hendro Siswanto", "IDN", "MF", "arema borneo psis persela persiba", "T E2 E3 W_BOAZ W_LOCO", "", "H. SISWANTO"], ["Arif Suyono", "IDN", "MF", "arema sriwijaya mitra", "T J E1 E2 E3 W_BEPE W_BOAZ W_LOCO", "keceng", "A. SUYONO"], ["Purwaka Yudhi", "IDN", "DF", "persib arema", "T J E1 E2 E3 W_BEPE W_BOAZ W_KLOK", "", "P. YUDHI"], ["Dedik Setiawan", "IDN", "FW", "arema", "T E3 W_LOCO", "", "D. SETIAWAN"], ["Arkhan Fikri", "IDN", "MF", "arema", "T E3", "", "A. FIKRI"], ["Muhammad Rafli", "IDN", "FW", "arema", "T E3", "", "M. RAFLI"], ["Bagas Adi Nugroho", "IDN", "DF", "arema bali bhayangkara semenpadang pss", "T E3", "bagas adi adi nugroho", "B. NUGROHO"], ["Evan Dimas", "IDN", "MF", "persija arema persebaya bhayangkara persik psis barito", "T J A E2 E3 W_BEPE W_BOAZ W_LOCO", "evan dimas darmono", "E. DIMAS"], ["Aji Santoso", "IDN", "DF", "arema persebaya psm", "T J E1 W_BEPE", "", "A. SANTOSO"], ["Cristian Gonzales", "URY", "FW", "persib arema psm madura persik pss", "T J S N E1 E2 E3 W_BEPE W_BOAZ W_KLOK", "el loco gonzales", "C. GONZALES"], ["Noh Alam Shah", "SGP", "FW", "persib arema pss", "J E2", "along", "N. SHAH"], ["Muhammad Ridhuan", "SGP", "MF", "arema", "J E2", "m ridhuan", "M. RIDHUAN"], ["Pierre Njanka", "CMR", "DF", "persija arema mitra", "J E2 W_BEPE", "", "P. NJANKA"], ["Roman Chmelo", "SVK", "MF", "arema psm", "J E2", "", "R. CHMELO"], ["Gustavo López", "ARG", "MF", "arema persela", "E1 E2 W_LOCO", "gustavo lopez gustavo fabian lopez", "G. LÓPEZ"], ["Adilson Maringá", "BRA", "GK", "arema bali", "E3", "maringa", "A. MARINGÁ"], ["Dalberto", "BRA", "FW", "arema madura", "E3", "dalberto luan", "DALBERTO"], ["Careca", "BRA", "FW", "arema", "E3", "raianderson da costa morais", "CARECA"], ["Bejo Sugiantoro", "IDN", "DF", "persebaya mitra", "T J E1 E2 W_BEPE W_BOAZ", "", "B. SUGIANTORO"], ["Uston Nawawi", "IDN", "MF", "persija persebaya", "T J E1 E2 W_BEPE", "", "U. NAWAWI"], ["Anang Ma'ruf", "IDN", "DF", "persija persebaya", "T J E1 E2 W_BEPE", "anang maruf", "A. MA'RUF"], ["Eri Irianto", "IDN", "MF", "persebaya", "T J E1", "", "E. IRIANTO"], ["Hendro Kartiko", "IDN", "GK", "persija arema persebaya psm sriwijaya mitra", "T J E1 E2 W_BEPE W_BOAZ W_LOCO", "fabien barthez indonesia", "H. KARTIKO"], ["Andik Vermansah", "IDN", "FW", "persebaya bhayangkara madura", "T A E2 E3", "andik vermansyah", "A. VERMANSAH"], ["Marselino Ferdinan", "IDN", "MF", "persija persebaya", "T A E3", "lino marceng", "M. FERDINAN"], ["Osvaldo Haay", "IDN", "FW", "persija persebaya persipura bhayangkara", "T P E3", "osvaldo ardiles haay", "O. HAAY"], ["Irfan Jaya", "IDN", "FW", "persebaya bali pss", "T J E3", "", "I. JAYA"], ["Ernando Ari", "IDN", "GK", "persebaya", "T E3", "ernando ari sutaryadi", "E. ARI"], ["Hansamu Yama", "IDN", "DF", "persija persebaya bhayangkara barito", "T E2 E3 W_BEPE", "hansamu yama pranata", "H. YAMA"], ["Malik Risaldi", "IDN", "FW", "persebaya madura persela", "T E3", "", "M. RISALDI"], ["Samsul Arif", "IDN", "FW", "persib arema persebaya persela barito persita persis", "T E2 E3 W_BEPE W_BOAZ W_LOCO", "", "S. ARIF"], ["Jacksen F. Tiago", "BRA", "FW", "persebaya psm petrokimia", "J S E1", "jacksen tiago", "J. TIAGO"], ["Carlos de Mello", "BRA", "MF", "persebaya psm", "J E1", "", "C. DE MELLO"], ["Danilo Fernando", "BRA", "MF", "persebaya borneo persik petrokimia", "J E1 E2 W_LOCO", "", "D. FERNANDO"], ["Bruno Moreira", "BRA", "FW", "persebaya", "E3", "", "B. MOREIRA"], ["Taisei Marukawa", "JPN", "MF", "persebaya psis dewa", "E3", "", "T. MARUKAWA"], ["Sho Yamamoto", "JPN", "MF", "persebaya persis", "E3", "", "S. YAMAMOTO"], ["Francisco Rivera", "MEX", "MF", "persebaya madura", "E3", "rivera", "F. RIVERA"], ["Flávio Silva", "POR", "FW", "persebaya persik", "E3", "flavio silva", "F. SILVA"], ["Kurniawan Dwi Yulianto", "IDN", "FW", "persija persebaya psm persela pelitajaya pss psms", "T J A E1 E2 W_BEPE W_BOAZ", "si kurus", "KURNIAWAN"], ["Bima Sakti", "IDN", "MF", "psm mitra pelitajaya persiba", "T J A E1 E2 W_BEPE", "", "B. SAKTI"], ["Kurnia Sandy", "IDN", "GK", "arema persebaya psm persik mitra pelitajaya", "T A E1 E2 W_LOCO", "", "K. SANDY"], ["Yeyen Tumena", "IDN", "DF", "persija persebaya psm psms", "T E1 W_BEPE", "", "Y. TUMENA"], ["Miro Baldo Bento", "IDN", "FW", "persija psm psis persela persiba", "T J E1 E2 W_BEPE", "", "M. BENTO"], ["Ponaryo Astaman", "IDN", "MF", "persija arema psm sriwijaya borneo", "T J A E1 E2 E3 W_BEPE W_LOCO", "popon", "P. ASTAMAN"], ["Syamsul Chaeruddin", "IDN", "MF", "persija psm sriwijaya", "T E1 E2 W_BEPE W_BOAZ W_LOCO", "", "S. CHAERUDDIN"], ["Hamka Hamzah", "IDN", "DF", "persija arema persebaya psm persipura sriwijaya borneo persik mitra persita", "T E1 E2 E3 W_BEPE W_BOAZ W_LOCO", "bang hamka", "H. HAMZAH"], ["Rasyid Bakri", "IDN", "MF", "psm", "T J E2 E3 W_BEPE W_BOAZ W_LOCO", "", "R. BAKRI"], ["Rizky Pellu", "IDN", "MF", "psm bali mitra pelitajaya persita persis", "T J E2 E3 W_BEPE W_BOAZ W_LOCO", "", "R. PELLU"], ["Muhammad Arfan", "IDN", "MF", "psm", "T J E3", "m arfan", "M. ARFAN"], ["Asnawi Mangkualam", "IDN", "DF", "psm", "T A E3", "asnawi mangkualam bahar", "A. MANGKUALAM"], ["Yakob Sayuri", "IDN", "FW", "psm barito malut", "T J P E3", "", "Y. SAYURI"], ["Yance Sayuri", "IDN", "DF", "psm malut", "T J P E3", "", "Y. SAYURI"], ["Reza Arya Pratama", "IDN", "GK", "psm", "T J E3", "", "R. PRATAMA"], ["Ramadhan Sananta", "IDN", "FW", "persebaya psm persis persikabo", "T J A E3", "sananta", "R. SANANTA"], ["Oscar Aravena", "CHL", "FW", "psm", "S E1", "", "O. ARAVENA"], ["Aldo Barreto", "PAR", "FW", "psm bhayangkara persiba", "S E1 E2", "", "A. BARRETO"], ["Abanda Herman", "CMR", "DF", "persija persib psm barito", "E1 E2 W_BEPE W_LOCO", "", "A. HERMAN"], ["Wiljan Pluim", "NED", "MF", "psm borneo", "J E3", "pluim", "W. PLUIM"], ["Yuran Fernandes", "CPV", "DF", "psm", "J E3", "", "Y. FERNANDES"], ["Kenzo Nambu", "JPN", "FW", "psm bali borneo", "J E3", "", "K. NAMBU"], ["Everton Nascimento", "BRA", "FW", "psm", "J E3", "", "E. NASCIMENTO"], ["Charis Yulianto", "IDN", "DF", "persija persib arema psm sriwijaya persela", "T J E1 E2 W_BEPE W_BOAZ W_LOCO", "", "C. YULIANTO"], ["Ferry Rotinsulu", "IDN", "GK", "persebaya sriwijaya", "T J E1 E2 W_BEPE W_BOAZ W_LOCO", "", "F. ROTINSULU"], ["Isnan Ali", "IDN", "DF", "persib sriwijaya mitra barito persita", "T J E1 E2 W_BEPE W_LOCO", "", "I. ALI"], ["M. Nasuha", "IDN", "DF", "persija persib sriwijaya", "T J E2 W_BEPE", "", "M. NASUHA"], ["Mahyadi Panggabean", "IDN", "DF", "sriwijaya persik psms", "T J E1 E2 W_BEPE W_BOAZ W_LOCO", "", "M. PANGGABEAN"], ["Fachruddin Aryanto", "IDN", "DF", "persija sriwijaya madura pss", "T E1 E2 E3 W_BEPE W_BOAZ W_LOCO", "fachrudin", "F. ARYANTO"], ["Yanto Basna", "IDN", "DF", "persib sriwijaya bhayangkara mitra", "T A E2 E3", "", "Y. BASNA"], ["Keith Kayamba Gumbs", "SKN", "FW", "arema sriwijaya barito", "J E1 E2 W_LOCO", "keith gumbs kayamba", "K. GUMBS"], ["Anoure Obiora", "NGA", "MF", "persebaya psm sriwijaya", "J E1 E2", "", "A. OBIORA"], ["Thierry Gathuessi", "CMR", "DF", "arema sriwijaya", "J E2 E3 W_LOCO", "", "T. GATHUESSI"], ["Hilton Moreira", "BRA", "FW", "persib persipura sriwijaya", "J E2 E3 W_BOAZ W_LOCO W_KLOK", "", "H. MOREIRA"], ["Tijani Belaïd", "TUN", "MF", "sriwijaya borneo", "M E3", "tijani belaid", "T. BELAÏD"], ["Ilija Spasojević", "MNE", "FW", "persib psm bali bhayangkara mitra semenpadang pelitajaya", "T J S N E2 E3 W_KLOK", "spaso spasojevic", "I. SPASOJEVIĆ"], ["Stefano Lilipaly", "NED", "MF", "persija bali borneo semenpadang dewa", "T J N E2 E3 W_BEPE W_BOAZ W_LOCO", "fano", "S. LILIPALY"], ["Jens Raven", "NED", "FW", "bali", "T N E3", "", "J. RAVEN"], ["Irfan Bachdim", "IDN", "FW", "arema bali persik pss persis", "T J A E2 E3 W_BEPE W_BOAZ W_LOCO", "", "I. BACHDIM"], ["Nadeo Argawinata", "IDN", "GK", "persija bali borneo", "T J E3", "", "N. ARGAWINATA"], ["Ricky Fajrin", "IDN", "DF", "bali", "T J E2 E3", "", "R. FAJRIN"], ["Fadil Sausu", "IDN", "MF", "bali persik mitra", "J E2 E3 W_LOCO", "", "F. SAUSU"], ["Wawan Hendrawan", "IDN", "GK", "bali borneo madura mitra pelitajaya persita persiba", "J E1 E2 E3", "spiderwan", "W. HENDRAWAN"], ["Leonard Tupamahu", "IDN", "DF", "persija arema bali borneo barito pelitajaya pss", "J E1 E2 E3 W_BEPE", "", "L. TUPAMAHU"], ["Kadek Agung", "IDN", "MF", "bali", "T J E3", "kadek agung widnyana putra i kadek agung widnyana", "K. AGUNG"], ["Kadek Arel", "IDN", "DF", "bali", "T E3", "", "K. AREL"], ["Yabes Roni", "IDN", "FW", "bali", "T J E3", "yabes roni malaifani", "Y. RONI"], ["I Gede Sukadana", "IDN", "MF", "arema bali persela pss", "T E2 E3 W_BOAZ W_LOCO", "gede sukadana i gede sukadana pratama", "I. SUKADANA"], ["Paulo Sérgio", "POR", "MF", "bali bhayangkara", "J E3", "paulo sergio", "P. SÉRGIO"], ["Willian Pacheco", "BRA", "DF", "persija bali", "J E3", "", "W. PACHECO"], ["Melvin Platje", "NED", "FW", "bali bhayangkara", "J E3", "", "M. PLATJE"], ["Brwa Nouri", "IRQ", "MF", "bali", "J E3", "", "B. NOURI"], ["Privat Mbarga", "CMR", "FW", "bali dewa", "J E3", "", "P. MBARGA"], ["Eber Bessa", "BRA", "MF", "bali persita", "J E3", "", "E. BESSA"], ["Sylvano Comvalius", "NED", "FW", "arema persipura bali", "S E3", "comvalius", "S. COMVALIUS"], ["Teppei Yachida", "JPN", "MF", "bali", "E3", "yachida", "T. YACHIDA"], ["Indra Kahfi", "IDN", "DF", "bhayangkara", "J E3", "", "I. KAHFI"], ["Putu Gede Juni Antara", "IDN", "DF", "persib persebaya bhayangkara", "T J E2 E3 W_KLOK", "putu gede", "P. ANTARA"], ["Awan Setho Raharjo", "IDN", "GK", "bali bhayangkara", "T J E3", "awan setho", "A. RAHARJO"], ["M. Hargianto", "IDN", "MF", "persija persebaya bhayangkara", "T J E2 E3 W_BEPE", "hargianto muhammad hargianto", "M. HARGIANTO"], ["Ilham Udin Armaiyn", "IDN", "FW", "arema psm bhayangkara malut", "T J A E3", "ilham udin", "I. ARMAIYN"], ["Zulfiandi", "IDN", "MF", "persebaya sriwijaya bhayangkara madura", "T J E3", "", "ZULFIANDI"], ["Saddil Ramdani", "IDN", "FW", "persib bhayangkara persela", "T A E3", "", "S. RAMDANI"], ["Dendy Sulistyawan", "IDN", "FW", "bhayangkara persela", "T E3", "", "D. SULISTYAWAN"], ["Lee Yu-jun", "KOR", "MF", "bhayangkara madura", "J N E3", "lee yujun", "L. YU-JUN"], ["Radja Nainggolan", "BEL", "MF", "bhayangkara", "M E3", "nainggolan", "R. NAINGGOLAN"], ["Lerby Eliandry", "IDN", "FW", "bali borneo madura", "T E2 E3", "", "L. ELIANDRY"], ["Terens Puhiri", "IDN", "FW", "borneo", "T A E2 E3", "", "T. PUHIRI"], ["Fajar Fathur Rahman", "IDN", "DF", "borneo", "T E3", "fajar fathurrahman", "F. RAHMAN"], ["Diego Michiels", "NED", "DF", "arema sriwijaya borneo mitra pelitajaya", "T N E2 E3 W_BEPE W_BOAZ W_LOCO", "", "D. MICHIELS"], ["Matheus Pato", "BRA", "FW", "borneo", "S E3", "", "M. PATO"], ["Mariano Peralta", "ARG", "FW", "borneo", "E3", "peralta", "M. PERALTA"], ["Kei Hirose", "JPN", "MF", "borneo persela", "E3", "", "K. HIROSE"], ["Shane Smeltz", "NZL", "FW", "borneo", "M E3", "", "S. SMELTZ"], ["Slamet Nurcahyono", "IDN", "MF", "persebaya madura pss persiba", "T E1 E2 E3", "", "S. NURCAHYONO"], ["Bayu Gatra", "IDN", "MF", "psm bali sriwijaya madura persela", "T E2 E3 W_BOAZ W_LOCO", "", "B. GATRA"], ["Hugo Gomes", "BRA", "MF", "madura dewa", "E3", "jaja", "H. GOMES"], ["Peter Odemwingie", "NGA", "FW", "madura", "M E3", "odemwingie", "P. ODEMWINGIE"], ["Dimitar Mitkov", "BUL", "FW", "madura", "E3", "mitkov", "D. MITKOV"], ["Budi Sudarsono", "IDN", "FW", "persija persib persebaya sriwijaya persik", "T J A E1 E2 W_BEPE W_BOAZ W_LOCO", "ular phyton si phyton", "B. SUDARSONO"], ["Musikan", "IDN", "FW", "persik", "J E1", "", "MUSIKAN"], ["Harianto", "IDN", "MF", "persija arema persebaya persik mitra", "J E1 E2 W_BEPE W_LOCO", "", "HARIANTO"], ["Ronald Fagúndez", "URY", "MF", "psm persik psis", "J E1 E2 W_LOCO", "ronald fagundez ronald daian fagundez olivera", "R. FAGÚNDEZ"], ["Tugiyo", "IDN", "FW", "psis", "T J E1", "maradona purwodadi", "TUGIYO"], ["Agung Setyabudi", "IDN", "DF", "persebaya psis persis", "T J E1 E2 W_BEPE W_BOAZ", "", "A. SETYABUDI"], ["Pratama Arhan", "IDN", "DF", "persija psis", "T A E3", "arhan", "P. ARHAN"], ["Alfeandra Dewangga", "IDN", "DF", "persib psis", "T E3", "dewangga", "A. DEWANGGA"], ["Wahyu Prasetyo", "IDN", "DF", "psis malut", "T E3", "hulk", "W. PRASETYO"], ["Septian David Maulana", "IDN", "MF", "psis mitra", "T E2 E3", "septian david", "S. MAULANA"], ["Adi Satryo", "IDN", "GK", "arema persik psis pss", "T E3", "", "A. SATRYO"], ["Carlos Fortes", "POR", "FW", "arema psis", "E3", "carlos manuel santos fortes", "C. FORTES"], ["Julio López", "CHL", "FW", "persib psm psis persiba", "E1 E2", "julio lopez", "J. LÓPEZ"], ["Choirul Huda", "IDN", "GK", "persela", "T E1 E2 E3 W_BOAZ W_LOCO", "", "C. HUDA"], ["Márcio Souza", "BRA", "FW", "persib arema persela semenpadang", "E1 E2 W_LOCO", "marcio souza márcio souza da silva", "M. SOUZA"], ["Bayu Pradana", "IDN", "MF", "mitra barito persis", "T E2 E3", "", "B. PRADANA"], ["Hendra Bayauw", "IDN", "FW", "persija bali mitra semenpadang malut persikabo", "T E2 E3 W_BEPE W_BOAZ W_LOCO", "", "H. BAYAUW"], ["Dian Agus Prasetyo", "IDN", "GK", "arema sriwijaya borneo persela mitra barito pelitajaya", "T E1 E2 E3 W_BEPE W_BOAZ", "", "D. PRASETYO"], ["Jendry Pitoy", "IDN", "GK", "persija persib persebaya persipura bhayangkara", "T J E1 E2 E3 W_BEPE W_BOAZ W_KLOK", "", "J. PITOY"], ["Rivky Mokodompit", "IDN", "GK", "persija persebaya psm sriwijaya mitra semenpadang persita dewa", "E2 E3 W_BEPE", "", "R. MOKODOMPIT"], ["Srđan Lopičić", "MNE", "MF", "persib arema persebaya borneo persela persiba", "E2 E3", "srdan lopicic lopicic", "S. LOPIČIĆ"], ["Mohamed Sissoko", "MLI", "MF", "mitra", "M E3", "momo sissoko", "M. SISSOKO"], ["Hengky Ardiles", "IDN", "DF", "semenpadang", "T E1 E2 E3 W_BEPE W_BOAZ W_LOCO", "", "H. ARDILES"], ["Edward Wilson Junior", "LBR", "FW", "semenpadang", "E2", "edward junior wilson", "E. JUNIOR"], ["Didier Zokora", "CIV", "MF", "semenpadang", "M E3", "zokora", "D. ZOKORA"], ["Rizky Pora", "IDN", "MF", "barito persita", "T E2 E3 W_BOAZ W_LOCO", "", "R. PORA"], ["Bagas Kaffa", "IDN", "DF", "barito", "E3", "", "B. KAFFA"], ["Egy Maulana Vikri", "IDN", "FW", "dewa", "T A E3", "egy", "E. VIKRI"], ["Septian Bagaskara", "IDN", "FW", "persik dewa", "T E3", "", "S. BAGASKARA"], ["Rafael Struick", "NED", "FW", "dewa", "T N E3", "struick", "R. STRUICK"], ["Ivar Jenner", "NED", "MF", "dewa", "T N E3", "jenner", "I. JENNER"], ["Alex Martins", "BRA", "FW", "bhayangkara dewa", "S E3", "alex martins ferreira", "A. MARTINS"], ["Sonny Stevens", "NED", "GK", "dewa", "E3", "", "S. STEVENS"], ["Alexis Messidoro", "ARG", "MF", "dewa persis", "E3", "messidoro", "A. MESSIDORO"], ["Denilson Junior", "BRA", "FW", "dewa", "E3", "denilson pereira", "D. JUNIOR"], ["Jean Mangabeira", "BRA", "MF", "dewa", "E3", "mangabeira", "J. MANGABEIRA"], ["Alexandre Ramalingom", "COM", "FW", "persita", "E3", "ramalingom", "A. RAMALINGOM"], ["Hokky Caraka", "IDN", "FW", "pss", "T E3 W_BOAZ", "", "H. CARAKA"], ["Manahati Lestusen", "IDN", "DF", "persebaya barito malut persikabo", "T E2 E3 W_BOAZ W_LOCO", "", "M. LESTUSEN"], ["Abduh Lestaluhu", "IDN", "DF", "persija pss persis persikabo", "T E2 E3 W_BEPE", "", "A. LESTALUHU"], ["Osas Saha", "NGA", "FW", "persija psm bhayangkara semenpadang psms persikabo", "T N E2 E3 W_BEPE", "osas marvel", "O. SAHA"], ["Markus Horison", "IDN", "GK", "persib arema persik psms", "T E1 E2", "markus haris maulana", "M. HORISON"], ["Saktiawan Sinaga", "IDN", "FW", "borneo persik mitra semenpadang pss psms", "T E1 E2 W_BEPE W_BOAZ W_LOCO", "", "S. SINAGA"], ["Legimin Raharjo", "IDN", "MF", "arema persik pelitajaya psms", "T E1 E2 E3 W_BEPE W_BOAZ W_LOCO", "", "L. RAHARJO"], ["Cristian Carrasco", "CHL", "FW", "persija persebaya persipura persita psms", "E1 E2 W_BEPE W_BOAZ", "spiderman", "C. CARRASCO"], ["Patricio Jiménez", "CHL", "DF", "persib sriwijaya psis semenpadang psms", "E1 E2", "patricio jimenez patricio jimenez diaz", "P. JIMÉNEZ"], ["Safee Sali", "MAS", "FW", "arema pelitajaya", "E2 W_LOCO", "mohd safee mohd sali", "S. SALI"], ["Roger Milla", "CMR", "FW", "pelitajaya", "M E1", "", "R. MILLA"], ["Mario Kempes", "ARG", "FW", "pelitajaya", "M E1", "el matador", "M. KEMPES"], ["Peri Sandria", "IDN", "FW", "persib bandungraya", "T J S E1", "", "P. SANDRIA"], ["Ajat Sudrajat", "IDN", "FW", "bandungraya", "T J E1", "", "A. SUDRAJAT"], ["Dejan Gluščević", "SRB", "FW", "bandungraya", "J S E1", "dejan glusevic", "D. GLUŠČEVIĆ"], ["Aleksandar Rakić", "MNE", "FW", "madura barito persikabo", "S E3", "rakic", "A. RAKIĆ"], ["Ramiro Fergonzi", "ARG", "FW", "bhayangkara persik persita", "E3", "fergonzi", "R. FERGONZI"], ["Moussa Sidibé", "MLI", "FW", "persis", "E3", "moussa sidibe", "M. SIDIBÉ"], ["Hendra Ridwan", "IDN", "MF", "persib arema psm persipura mitra", "E2 W_BOAZ W_LOCO"], ["Yandi Munawar", "IDN", "FW", "persib arema", "A E2 W_LOCO"], ["Waluyo", "IDN", "DF", "persib arema pss", "E2 W_LOCO"], ["Muhammad Yasir", "IDN", "GK", "persija arema sriwijaya", "E1 E2 W_BEPE"], ["Erik Setiawan", "IDN", "DF", "persija persib arema persebaya pelitajaya persiba", "T E1 E2 W_BEPE W_BOAZ"], ["Egi Melgiansyah", "IDN", "MF", "persija arema borneo pelitajaya", "E1 E2"], ["Dicky Firasat", "IDN", "FW", "persib arema persela", "E1 E2"], ["Dadang Sudrajat", "IDN", "GK", "persib arema mitra", "E1 E2 W_LOCO"], ["Boy Jati Asmara", "IDN", "FW", "persib arema persipura sriwijaya psms", "T E1 E2 W_BOAZ"], ["Udo Fortune", "NGA", "FW", "persib arema", "E2"], ["Jaenal Ichwan", "IDN", "FW", "persija arema persebaya persela persita pss", "T E1 E2 W_BEPE"], ["Rubén Darío Larrosa", "ARG", "FW", "persib", "E1"], ["Alan Aciar", "ARG", "DF", "persija", "E2 W_BEPE"], ["Robertino Pugliara", "ARG", "MF", "persija persib psm persipura persiba", "E1 E2 E3 W_BEPE W_BOAZ"], ["Jean-Pierre Fiala", "CMR", "MF", "persija", "E1"], ["Layvin Kurzawa", "FRA", "DF", "persib", "E3 W_KLOK"], ["Satoshi Otomo", "PHI", "MF", "persib persela", "E2 W_LOCO"], ["Patricio Matricardi", "ARG", "DF", "persib", "E3 W_KLOK"], ["Christian Bekamenga", "CMR", "FW", "persib", "E1 E2"], ["Sam Ayorinde", "NGA", "FW", "persija", "E1 W_BEPE"], ["José Oscar Herrera", "URY", "DF", "persib", "E1"], ["Georges Parfait Mbida Messi", "CMR", "MF", "persib", "E2"], ["Martin Vunk", "EST", "MF", "persija", "E2 W_BEPE"], ["Lévy Madinda", "GAB", "MF", "persib barito", "E3 W_KLOK"], ["Baihakki Khaizan", "SGP", "DF", "persija persib", "E2 W_BEPE W_LOCO"], ["Fahrudin Mustafić", "BIH", "MF", "persija persela", "E2 W_BEPE"], ["Precious Emuejeraye", "SGP", "DF", "persija sriwijaya persiba", "E2 W_BEPE"], ["Agu Casmir", "NGA", "FW", "persija persebaya", "E2 W_BEPE"], ["Pradit Taweechai", "THA", "DF", "persib", "E1"], ["Sinthaweechai Hathairattanakool", "THA", "GK", "persib", "E1 E2 W_LOCO"], ["Marco Motta", "ITA", "DF", "persija", "E3 W_KLOK"], ["Gerard Ambassa Guy", "CHN", "DF", "persija", "E1 W_BEPE"], ["Lam Hok Hei", "CHN", "FW", "persija", "E2"], ["Julius Akosah", "CMR", "FW", "persija", "E2 W_BEPE"], ["Pierre Boya", "CMR", "FW", "persija", "E3 W_BEPE"], ["Evgheni Hmaruc", "MDA", "GK", "persija", "E1 E2 W_BEPE"], ["Rachmat Afandi", "IDN", "FW", "persija persib arema persebaya mitra pelitajaya psms", "E1 E2 W_BEPE W_LOCO"], ["Serge Emaleu Ngomgoue", "CMR", "FW", "persija arema persela", "E1 E2 W_BEPE"], ["Markus Haris Maulana", "IDN", "GK", "persib arema psm persik psms", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Leontin Chițescu", "ROU", "FW", "persib arema psm", "E1 E2 W_LOCO"], ["Herman Dzumafo", "CMR", "FW", "persib arema sriwijaya mitra", "N E2"], ["Hasyim Kipuw", "IDN", "DF", "persija arema persebaya", "T E2 W_BEPE W_BOAZ W_LOCO"], ["Syaiful Cahya", "IDN", "DF", "persija arema persik", "T E2 E3 W_BOAZ W_LOCO"], ["Hermawan", "IDN", "DF", "persib arema persela pelitajaya", "E1 E2 E3 W_BEPE W_LOCO"], ["Johan Ahmad Farizi", "IDN", "DF", "persija arema", "T E2 W_BOAZ W_LOCO"], ["Roni Tri Prasnanto", "IDN", "GK", "persija persebaya persela", "E2 W_BEPE"], ["Jejen Zainal Abidin", "IDN", "MF", "persib pelitajaya", "E2 W_LOCO"], ["Xandão", "BRA", "DF", "persija", "E3 W_BEPE"], ["Moses Sakyi", "GHA", "FW", "persib", "E2"], ["Rubén Cecco", "ARG", "MF", "persija", "E1 E2 W_BEPE"], ["O.K. John", "IDN", "DF", "persija persebaya persik mitra", "E2 W_BEPE"], ["Javier Roca", "CHL", "MF", "persija persebaya persis psms persiba", "E1 E2 W_BEPE"], ["I Wayan Gangga Mudana", "IDN", "MF", "persija borneo persela persiba", "E1 E2 W_BEPE"], ["Aang Suparman", "IDN", "DF", "persib persiba", "E2"], ["Pedro Velázquez", "PAR", "FW", "persija borneo persela semenpadang", "E1 E2 E3 W_BEPE"], ["Shohei Matsunaga", "JPN", "MF", "persib psis persiba", "E2 E3 W_LOCO"], ["Mahadirga Lasut", "IDN", "MF", "persija sriwijaya mitra persita", "E2"], ["Gustavo Chena", "ARG", "MF", "persija persebaya psis psms", "E1 E2 W_BEPE"], ["Widodo C Putro", "IDN", "FW", "persija", "T E1 W_BEPE"], ["Suwandi Siswoyo", "IDN", "DF", "persija persib psm mitra persita", "T E1 W_BEPE"], ["Supriyono Salimin", "IDN", "DF", "persija persebaya psm psis persita psms", "T E1 E2 W_BEPE W_BOAZ"], ["Rendy Irawan", "IDN", "MF", "persija persebaya persik mitra", "T E2 W_BEPE W_BOAZ W_LOCO"], ["Ambrizal", "IDN", "DF", "persija persebaya sriwijaya semenpadang", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Agus Indra Kurniawan", "IDN", "MF", "persija pelitajaya", "T E1 E2 W_BEPE W_BOAZ"], ["Nyeck Nyobe", "CMR", "DF", "persib persela psms", "E1 E2"], ["Kenji Adachihara", "JPN", "FW", "persib psm persita persiba", "E2"], ["Edi Kurnia", "IDN", "GK", "persib pelitajaya psms", "E1 E2 W_LOCO"], ["Ali Sunan", "IDN", "MF", "persija psis persela", "T E1 W_BEPE"], ["Pablo Francés", "ARG", "FW", "persib", "E2 W_LOCO"], ["Aldo Mores", "ARG", "DF", "persija", "E1 W_BEPE"], ["Michele Di Piedi", "ITA", "FW", "persib", "E2"], ["Vata Matanu Garcia", "AGO", "FW", "persija", "E1 W_BEPE"], ["Patrick da Silva", "BRA", "FW", "persija", "E3 W_BEPE"], ["Ivan Bošnjak", "CRO", "FW", "persija", "E2"], ["Louis Berty Ayock", "CMR", "MF", "persija persib sriwijaya", "E1 W_BEPE"], ["Juan Belencoso", "ESP", "FW", "persib", "E3"], ["Christian René Martínez", "PAR", "DF", "persib", "E2 W_LOCO"], ["I Gusti Bayu Sutha", "IDN", "DF", "persib mitra pelitajaya", "T E1 E2 W_BEPE W_BOAZ"], ["Supaham", "IDN", "FW", "persija persebaya persela persita", "E1 E2 W_BEPE"], ["Andrian Mardiansyah", "IDN", "MF", "persija persib psis persiba", "T E1 E2 W_BEPE"], ["Abdulla Yusuf Helal", "BHR", "FW", "persija", "E3"], ["Jaime Bragança", "POR", "MF", "persija", "E2 W_BEPE"], ["Želimir Terkeš", "BIH", "FW", "persija", "E2"], ["Ernest Emako-Siankam", "CMR", "FW", "persija", "E1 W_BEPE"], ["Robert Gaspar", "AUS", "MF", "persib persita persiba", "E1 E2 W_LOCO"], ["Mustafa Sama", "SLE", "DF", "persija", "E1 E2 W_BEPE"], ["Marcel Sacramento", "BRA", "FW", "persib semenpadang", "E3"], ["Fábio Lopes Alcântara", "BRA", "FW", "persija persib", "E2 W_BEPE W_LOCO"], ["Phillimon Chepita", "ZMB", "FW", "persib", "E2"], ["Miljan Radović", "MNE", "MF", "persib pelitajaya", "E2 W_LOCO"], ["Oliver Makor", "LBR", "MF", "persija persik", "E2 W_BEPE"], ["Alfin Tuasalamony", "IDN", "DF", "persija persebaya", "A E2"], ["Vava Mario Yagalo", "IDN", "DF", "persija persebaya", "E2"], ["Naser Al Sebai", "SYR", "DF", "persib", "E2"], ["Frank Seator", "LBR", "FW", "persija sriwijaya persis psms", "E1 E2 W_BEPE"], ["Redouane Barkaoui", "MAR", "FW", "persib persela pelitajaya", "E1 E2"], ["Emanuel De Porras", "ARG", "FW", "persija psis", "E1 W_BEPE"], ["Brahima Traoré", "BFA", "MF", "persib", "E1"], ["Roger Batoum", "CMR", "FW", "persija persebaya", "E2 W_BEPE"], ["Jamie Coyne", "AUS", "DF", "persib sriwijaya", "E2"], ["Zdravko Dragićević", "MNE", "FW", "persib", "E2 W_LOCO"], ["Mario Costas", "ARG", "FW", "persija psm persela psms", "E2"], ["Rafael Alves Bastos", "BRA", "FW", "persib", "E2 W_LOCO"], ["Hong Soon-hak", "KOR", "MF", "persija", "E3 W_BEPE"], ["Park Kyung-min", "KOR", "MF", "persija pelitajaya", "E2 W_BEPE"], ["Harry Saputra", "IDN", "DF", "persija persib persebaya persis psms", "T E1 E2 W_BEPE W_BOAZ"], ["Johan Yoga Utama", "IDN", "FW", "persib psis persis persiba", "E2 W_LOCO"], ["David Pagbe", "CMR", "DF", "persib persela semenpadang", "E2"], ["Mauro Zijlstra", "NED", "FW", "persija", "N E3"], ["Al Hamra Hehanussa", "IDN", "DF", "persija", "E3"], ["Wirya Kumandra", "IDN", "DF", "persija persebaya", "E2 W_BEPE"], ["Windu Hanggono Putra", "IDN", "MF", "persija persita", "E2 W_BEPE"], ["Mulky Alifa Hakim", "IDN", "DF", "persija", "E1 W_BEPE"], ["Muhammad Roby", "IDN", "DF", "persija bali persik barito", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Fahreza Agamal", "IDN", "DF", "persija", "E2 W_BEPE"], ["Eric Arsène Bayemi Maemble", "CMR", "DF", "persija", "E2 W_BEPE"], ["Delton Stevano", "IDN", "MF", "persija", "E2 W_BEPE"], ["Amarzukih", "IDN", "MF", "persija", "E2 W_BEPE"], ["Ambrizal Umanailo", "IDN", "MF", "persija", "E2 E3"], ["Defri Rizki", "IDN", "MF", "persija mitra semenpadang", "E2 E3"], ["Agung Supriyanto", "IDN", "FW", "persija persebaya", "T E2 W_BOAZ W_LOCO"], ["Syahrizal Syahbuddin", "IDN", "DF", "persija mitra", "A E2"], ["Syamsidar", "IDN", "GK", "persija persebaya psm mitra semenpadang pss", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Sigit Hermawan", "IDN", "FW", "persija persib", "E2 W_BEPE W_LOCO"], ["Gustavo Ortiz", "ARG", "MF", "persija psis", "E1 E2 W_BEPE"], ["Ritham Madubun", "IDN", "DF", "persija psm persipura pelitajaya", "T E1 W_BEPE"], ["Richard Caceres", "PAR", "MF", "persija persiba", "E2 W_BEPE"], ["Markus Bachtiar", "IDN", "DF", "persija sriwijaya persiba", "E2 W_BEPE"], ["Lorenzo Cabanas", "PAR", "MF", "persija persib persiba", "E1 E2 W_BEPE W_LOCO"], ["Johan Juansyah", "IDN", "MF", "persija", "T E2 W_BEPE W_BOAZ W_LOCO"], ["Jeong Kwang-sik", "KOR", "MF", "persija", "E2 W_BEPE"], ["Ardi Warsidi", "IDN", "DF", "persija", "T E1 W_BEPE W_BOAZ"], ["Yevgeni Kabayev", "RUS", "FW", "persija", "E2 W_BEPE"], ["Anan Lestaluhu", "IDN", "DF", "persija bali", "E3"], ["Pandi Ahmad Lestaluhu", "IDN", "FW", "persija", "E2 E3"], ["Rinto Ali", "IDN", "MF", "persija", "E2"], ["Yan Pieter Nasadit", "IDN", "MF", "persija", "P E2 E3"], ["Resky Fandi Witriawan", "IDN", "MF", "persija", "E3"], ["Nugroho Fatchurahman", "IDN", "MF", "persija", "E2 E3"], ["Wander Luiz", "BRA", "FW", "persija", "E2 E3"], ["Irfandy Zein Al Zubeidy", "IDN", "MF", "persija", "E2 E3"], ["Gilbert Dwaramury", "IDN", "MF", "persija", "P E2"], ["Dany Saputra", "IDN", "DF", "persija persebaya", "E2"], ["Victor Pae", "IDN", "DF", "persija persipura borneo", "P E2 W_BOAZ"], ["Mumin Aliyansyah", "IDN", "DF", "persija", "E2"], ["Jendri Pitoy", "IDN", "GK", "persija persib persebaya persipura", "T E1 E2 W_BEPE W_LOCO"], ["Frenky Irawan", "IDN", "GK", "persija psm", "E1 E2 W_BEPE"], ["Francis Wewengkang", "IDN", "MF", "persija", "T E1 W_BEPE"], ["Djet Donald La'ala", "IDN", "DF", "persija psm", "T E1 W_BEPE W_BOAZ W_LOCO"], ["Aples Tecuari", "IDN", "DF", "persija pelitajaya", "T P E1 W_BEPE W_BOAZ"], ["Antonio Claudio", "BRA", "DF", "persija persib semenpadang", "E1 E2 W_BEPE"], ["Ahmad Ikhwan", "IDN", "FW", "persija", "E2 W_BEPE"], ["AA Ngurah Wahyu", "IDN", "DF", "persija sriwijaya", "E2 W_BEPE"], ["Elvis Nelson Anes", "IDN", "DF", "persija mitra", "E2 W_BEPE"], ["Rizky Darmawan", "IDN", "GK", "persija", "E2 E3"], ["Firmansyah", "IDN", "GK", "persija sriwijaya persela", "E2 W_BEPE"], ["Daryono", "IDN", "GK", "persija", "E2"], ["Adixi Lenzivio", "IDN", "GK", "persija", "E2 W_BEPE"], ["Syahroni", "IDN", "MF", "persija barito", "E2"], ["Sansan Fauzi Husaeni", "IDN", "FW", "persija", "E2 W_BEPE"], ["Sahroni", "IDN", "DF", "persija persita psms", "E1 E2 W_BEPE"], ["Leo Saputra", "IDN", "DF", "persija persebaya sriwijaya pelitajaya persita", "E1 E2 W_BEPE"], ["Galih Sudaryono", "IDN", "GK", "persija borneo persiba", "E2 W_BEPE"], ["Feri Komul", "IDN", "MF", "persija", "E2 W_BEPE"], ["Budiman Yunus", "IDN", "DF", "persija bandungraya", "T E1 W_BEPE"], ["April Hadi", "IDN", "MF", "persija", "E2"], ["Aliyudin Ali", "IDN", "FW", "persija persib sriwijaya pelitajaya", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Alan Martha", "IDN", "FW", "persija sriwijaya", "E2 W_BEPE"], ["Ade Suhendra", "IDN", "MF", "persija sriwijaya", "E2 W_BEPE"], ["Rahmad Darmawan", "IDN", "MF", "persija", "T A E1"], ["Mohammad Nasuha", "IDN", "DF", "persija persib sriwijaya pelitajaya", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Aron da Silva", "BRA", "FW", "persib", "E2"], ["Ekene Ikenwa", "NGA", "FW", "persib persik pelitajaya", "E1 W_LOCO"], ["Maman Abdurahman", "IDN", "DF", "persib sriwijaya psis persita", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Zaenal Arif", "IDN", "FW", "persib persela persita", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Muhammad Taufiq", "IDN", "MF", "persib persebaya", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Asri Akbar", "IDN", "MF", "persib psm sriwijaya semenpadang psms persiba", "T E1 E2 W_BOAZ"], ["Abdul Rahman Sulaeman", "IDN", "DF", "persib sriwijaya semenpadang pelitajaya persita", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Usep Munandar", "IDN", "DF", "persib borneo persik barito pss psms persiba", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Ansyari Lubis", "IDN", "MF", "persib pelitajaya", "T E1"], ["Aldi Rinaldi", "IDN", "DF", "persib semenpadang", "E2 W_LOCO"], ["Uilian Souza", "BRA", "MF", "persib", "E1 E2"], ["Todd Howarth", "AUS", "MF", "persib", "E2"], ["Tema Mursadat", "IDN", "GK", "persib pelitajaya persita", "E1 E2 W_BEPE W_LOCO"], ["Cucu Hidayat", "IDN", "MF", "persib persebaya persita", "E1 E2 W_LOCO"], ["Edi Hafid", "IDN", "DF", "persib pelitajaya", "E1 E2 W_LOCO"], ["Ricky Kayame", "IDN", "FW", "persib persipura", "P E2 E3 W_BOAZ"], ["David Laly", "IDN", "MF", "persib persipura madura pelitajaya", "P E2 E3 W_BEPE W_BOAZ"], ["Eka Santika", "IDN", "FW", "persib sriwijaya mitra pss persiba", "E1 E2"], ["Wildansyah", "IDN", "DF", "persib sriwijaya pelitajaya", "E2 W_BEPE W_LOCO"], ["Muhammad Shobran", "IDN", "DF", "persib sriwijaya pss persiba", "E1 E2 W_LOCO"], ["Cecep Supriatna", "IDN", "GK", "persib sriwijaya", "E1 E2 W_LOCO"], ["Zaenal Arifin", "IDN", "MF", "persib persela", "E1"], ["Yudi Khoerudin", "IDN", "DF", "persib persiba", "E2 W_LOCO"], ["Jajang Sukmara", "IDN", "DF", "persib", "E2 W_LOCO"], ["Dias Angga Putra", "IDN", "DF", "persib pelitajaya", "E2 W_LOCO"], ["Djibril Coulibaly", "MLI", "FW", "persib barito", "E2"], ["Budiawan", "IDN", "MF", "persib", "E2 W_LOCO"], ["Gilang Angga", "IDN", "DF", "persib", "E1 E2 W_LOCO"], ["Rendi Saputra", "IDN", "GK", "persib persik pelitajaya persiba", "E2 W_LOCO"], ["Kazuki Takahashi", "JPN", "MF", "persib", "E2 E3"], ["Moch Al Amin Syukur Fisabilillah", "IDN", "DF", "persib", "E2 E3"], ["Angga Febryanto Putra", "IDN", "FW", "persib", "E2 E3"], ["Jusmadi", "IDN", "DF", "persib persela", "E2 W_LOCO"], ["Syaeful Anwar", "IDN", "DF", "persib", "E2 E3"], ["Indra Mustafa", "IDN", "DF", "persib", "E3"], ["Aqil Savik", "IDN", "GK", "persib", "E3"], ["Henhen Herdiana", "IDN", "GK", "persib", "E2 E3"], ["Rachmad Hidayat", "IDN", "FW", "persib madura pelitajaya", "E2 E3"], ["Rudiyana", "IDN", "FW", "persib", "E2"], ["Muhammad Agung Pribadi", "IDN", "DF", "persib", "E2 W_LOCO"], ["Munadi", "IDN", "MF", "persib pelitajaya", "E2 W_LOCO"], ["Émile Mbamba", "CMR", "FW", "arema persebaya", "E1 E2"], ["Bruno Casimir", "CMR", "DF", "arema persita pss", "E1 E2 W_LOCO"], ["Yohan Ibo", "IDN", "DF", "arema persebaya barito pelitajaya", "P E1 E2"], ["Slamet Nurcahyo", "IDN", "MF", "persebaya pss", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Marcelo Cirelli", "ARG", "DF", "persebaya persis", "E2"], ["Fernando Gaston Soler", "ARG", "FW", "persebaya persipura borneo persiba", "E1 E2"], ["Fellipe Bertoldo", "BRA", "FW", "arema mitra", "E3 W_LOCO"], ["Julio Larrea", "PAR", "MF", "persebaya", "E2"], ["Alexandre da Silva Mariano", "BRA", "MF", "persebaya", "E2"], ["Mario Karlovic", "AUS", "MF", "persebaya", "E2"], ["Jimmy Suparno", "IDN", "MF", "arema persipura persela", "E1 E2 W_LOCO"], ["Khabib Syukron", "IDN", "DF", "persebaya", "E2"], ["Rivaldo Costa Amaral Filho", "BRA", "FW", "arema", "E1"], ["Guy Junior Ondoua", "CMR", "FW", "persebaya", "N E2"], ["Rahmat Rivai", "IDN", "FW", "persebaya persipura sriwijaya", "T E1 E2 W_BEPE W_BOAZ"], ["Muhammad Kusen", "IDN", "DF", "persebaya", "E2"], ["Ahmad Sembiring Usman", "IDN", "MF", "arema persiba", "E2"], ["Aji Saka", "IDN", "GK", "arema pss", "E2 W_LOCO"], ["Dedi Iman", "IDN", "GK", "persebaya persela barito", "E2"], ["Hery Prasetyo", "IDN", "GK", "persebaya persik", "E2"], ["Nicolás Abot", "ARG", "FW", "persebaya", "E2"], ["Camara Fassawa", "GIN", "MF", "persebaya psm", "N E2"], ["Muhammad Bahtiar", "IDN", "MF", "arema persipura mitra persiba", "T E1 E2 W_BEPE W_BOAZ"], ["Marthen Tao", "IDN", "FW", "arema psis", "P E1"], ["Irfan Raditya", "IDN", "DF", "arema mitra", "E2"], ["I Ngurah Komang Arya", "IDN", "GK", "arema psm persiba", "E2"], ["Esaiah Pello Benson", "LBR", "DF", "arema psis persita", "E1 E2"], ["Joko Sasongko", "IDN", "MF", "arema pelitajaya", "E2"], ["Boubacar Keita", "GIN", "DF", "arema pelitajaya", "E1 E2"], ["Amadeus Suropati", "IDN", "FW", "arema bali borneo", "A E2 W_LOCO"], ["Alain N'Kong", "CMR", "MF", "arema persebaya", "E2"], ["Nasir", "IDN", "MF", "arema", "E2 E3"], ["Ridwan Tawainella", "IDN", "MF", "arema", "E2 E3"], ["Gustavo Giron Marulanda", "AUS", "FW", "arema", "E2"], ["Edemar Garcia", "AUS", "MF", "arema", "E2 W_LOCO"], ["I Made Wardana", "IDN", "DF", "arema pelitajaya", "E2"], ["Steve Lewis Hesketh", "AUS", "DF", "arema", "E2"], ["Souleymane Traore", "GIN", "MF", "arema pss", "E1 E2"], ["Rodrigo Santoni", "ARG", "FW", "arema psis", "E2 W_LOCO"], ["Marko Krasić", "SRB", "MF", "arema", "E2 W_LOCO"], ["Marcellin Gaha Djiadeu", "CMR", "DF", "arema", "E2"], ["Landry Poulangoye", "GAB", "MF", "arema", "E2"], ["Gherry Setya", "IDN", "FW", "arema persela pelitajaya", "E2"], ["Esteban Guillén", "URY", "MF", "arema pelitajaya psms persiba", "E1 E2"], ["Dede Sulaiman", "IDN", "GK", "arema persipura sriwijaya", "E1 E2 W_BOAZ W_LOCO"], ["Anthony Jomah Ballah", "LBR", "MF", "arema persebaya psm psis persita", "E1 E2"], ["Achmad Kurniawan", "IDN", "GK", "arema persik semenpadang persita", "E1 E2 W_LOCO"], ["Patricio Eliseo Morales Gaete", "CHL", "FW", "arema persebaya persik", "E1 E2"], ["Gilang Ginarsa", "IDN", "DF", "arema pelitajaya", "E2"], ["Seme Pierre Pattrick", "CMR", "DF", "arema", "E2"], ["Deniss Romanovs", "LVA", "GK", "arema pelitajaya", "E2 W_BEPE W_LOCO"], ["Srđan Ostojić", "SRB", "GK", "arema", "E3"], ["Nemanja Vidaković", "SRB", "FW", "persebaya bali", "E2 E3"], ["Ricardo Ramos", "BRA", "DF", "persebaya", "E1"], ["Dejan Antonić", "SRB", "DF", "persebaya persita", "E1"], ["Michael Cvetkovski", "AUS", "DF", "persebaya", "E2"], ["Sackie Teah Doe", "LBR", "MF", "persebaya barito", "E2"], ["Walter Brizuela", "ARG", "MF", "persebaya pelitajaya", "E2"], ["Sutikno", "IDN", "DF", "arema borneo mitra persiba", "E2"], ["Sutaji", "IDN", "MF", "arema persebaya pss", "E1 E2"], ["Suroso", "IDN", "DF", "arema persebaya persik persela", "E1 E2 W_LOCO"], ["Wahyu Gunawan", "IDN", "DF", "arema", "E2"], ["Syaifudin", "IDN", "GK", "arema persebaya persela", "E2"], ["I Putu Gede", "IDN", "MF", "arema persebaya persita", "T E1 E2 W_BEPE W_BOAZ"], ["Qischil Gandrum Minny", "IDN", "FW", "arema persik barito", "E2"], ["Putut Waringin Jati", "IDN", "MF", "arema psis semenpadang persita psms", "E1 E2 W_LOCO"], ["Muhammad Fakhrudin", "IDN", "MF", "arema psm sriwijaya persiba", "E1 E2"], ["Juan Revi", "IDN", "MF", "arema pss", "T E2 W_BOAZ W_LOCO"], ["I Gusti Made Astawa", "IDN", "DF", "arema", "E2"], ["Feri Aman Saragih", "IDN", "MF", "arema borneo mitra", "E1 E2 W_LOCO"], ["Agustiar Batubara", "IDN", "DF", "persebaya persela barito", "E1 E2"], ["Daniel Moncharé", "CMR", "DF", "persebaya", "E2"], ["Andrew Barisic", "AUS", "FW", "arema persebaya", "E2"], ["Kim Yong-hee", "KOR", "MF", "arema sriwijaya persiba", "E2 W_LOCO"], ["Somen Tchoyi", "CMR", "MF", "arema", "E2 W_LOCO"], ["Takafumi Akahoshi", "JPN", "MF", "arema", "E3"], ["Andriyas Francisco", "IDN", "GK", "arema", "E3"], ["Dalmiansyah Matutu", "IDN", "FW", "arema", "E2 E3"], ["Leo Soputan", "IDN", "DF", "arema sriwijaya persita", "E1"], ["Waskito Sujarwoko", "IDN", "DF", "arema", "E2"], ["Sunar Sulaiman", "IDN", "DF", "arema psm persela barito persita", "T E1 E2 W_BEPE"], ["Roman Golian", "SVK", "DF", "arema persela persiba", "E2"], ["Nurul Maulidi", "IDN", "DF", "arema", "E2"], ["Franco Hita", "ARG", "FW", "arema persela mitra", "E1 E2"], ["Fandy Mochtar", "IDN", "DF", "arema sriwijaya borneo persiba", "T E2 W_BEPE W_BOAZ W_LOCO"], ["Deny Marcel", "IDN", "GK", "arema persebaya psm persela persiba", "E1 E2"], ["Akbar Rasyid", "IDN", "MF", "arema persebaya psm borneo", "E1 E2 W_LOCO"], ["Vikrian Akbar", "IDN", "MF", "arema", "E3"], ["Jayus Hariono", "IDN", "MF", "arema", "E3"], ["Ikhfanul Alam", "IDN", "DF", "arema", "E2"], ["Utam Rusdiana", "IDN", "GK", "arema", "E2 E3"], ["Oky Derry Andryan", "IDN", "DF", "arema", "E2 E3"], ["Junda Irawan", "IDN", "DF", "arema", "E2 E3"], ["Yericho Christiantoko", "IDN", "DF", "arema", "A E2 W_LOCO"], ["Yongki Aribowo", "IDN", "FW", "arema persik barito pelitajaya", "T E2 W_BEPE W_BOAZ W_LOCO"], ["Yoewanto Setya Beny", "IDN", "GK", "arema", "E2 W_LOCO"], ["Marcus Mokaké", "CMR", "MF", "persebaya", "E2"], ["Éric Djemba-Djemba", "CMR", "MF", "persebaya bhayangkara", "E2 E3"], ["Patrice Nzekou Nguenheu", "CMR", "MF", "persebaya persiba", "E2"], ["Goran Gančev", "MKD", "DF", "persebaya borneo semenpadang psms", "E2 E3"], ["Jairon Feliciano Damasio", "BRA", "FW", "persebaya", "E2"], ["Claude Parfait Ngon A Djam", "CMR", "FW", "persebaya", "E2"], ["Velimir Zdravković", "SRB", "GK", "persebaya", "E1 E2"], ["Agil Munawar", "IDN", "DF", "arema", "E2 E3"], ["Rivaldi Bawuo", "IDN", "FW", "arema", "E2 E3"], ["Febri Setiadi Hamzah", "IDN", "FW", "arema borneo", "E2"], ["Sengbah Kennedy", "LBR", "MF", "arema", "E2 W_LOCO"], ["Tommy Pranata", "IDN", "MF", "arema psms", "E1 E2"], ["Tarik El Janaby", "IDN", "MF", "arema sriwijaya", "A E1 E2"], ["Ahmad Noviandani", "IDN", "MF", "arema psis", "E2 W_LOCO"], ["Teguh Amiruddin", "IDN", "GK", "arema barito", "E2 E3 W_LOCO"], ["Ronny Firmansyah", "IDN", "MF", "arema persela psms", "E1 E2"], ["Rasmoyo", "IDN", "MF", "arema persela pss persiba", "E1 E2"], ["Munhar", "IDN", "DF", "arema persebaya", "E2"], ["Kusnul Yuli", "IDN", "MF", "arema persebaya persik", "E2 W_LOCO"], ["Jaya Teguh Angga", "IDN", "FW", "arema", "E2 W_LOCO"], ["Galih Firmansyah", "IDN", "GK", "arema", "E1"], ["Firmansyah Aprillianto", "IDN", "MF", "arema", "E2"], ["Dudi Hidayat", "IDN", "MF", "arema", "E2"], ["Catur Pamungkas", "IDN", "MF", "arema persela", "E2"], ["Arif Ariyanto", "IDN", "MF", "arema persebaya persela", "E1 E2"], ["Anggo Yulian", "IDN", "MF", "arema pelitajaya persiba", "E2 W_BEPE"], ["Agung Suprayogi", "IDN", "FW", "arema persela", "E2"], ["Lucky Wahyu", "IDN", "MF", "persebaya barito", "E1 E2"], ["Vedran Muratović", "CRO", "FW", "persebaya", "E2"], ["Daniel Ola", "GHA", "DF", "persebaya", "E2"], ["Robert Alviž", "CRO", "MF", "persebaya", "E2"], ["John Tarkpor Sonkaley", "LBR", "MF", "persebaya pelitajaya", "E2"], ["Isaac Pupo", "LBR", "MF", "persebaya", "E2"], ["Boo Young-tae", "KOR", "FW", "persebaya", "E2"], ["Jeon Byung-guk", "KOR", "MF", "persebaya", "E2"], ["Benito Montalvo", "ARG", "MF", "persebaya", "E2"], ["Josh Maguire", "AUS", "MF", "persebaya", "E2"], ["Yesaya Desnam", "IDN", "DF", "persebaya", "T P E2 W_BEPE W_BOAZ W_LOCO"], ["Andik Vermansyah", "IDN", "MF", "persebaya", "T A E2 W_BEPE W_BOAZ W_LOCO"], ["Yusuf Ekodono", "IDN", "MF", "persebaya psis", "T E1"], ["Satrio Syam", "IDN", "DF", "persebaya psm semenpadang pelitajaya persita psms", "T E2 W_BEPE W_BOAZ W_LOCO"], ["Mursyid Effendi", "IDN", "DF", "persebaya", "T E1"], ["Djayusman Triasdi", "IDN", "DF", "persebaya psm persela", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Haryanto Prasetyo", "IDN", "MF", "persebaya sriwijaya pelitajaya pss", "T E1 W_BEPE"], ["Wijay", "IDN", "MF", "persebaya sriwijaya mitra persita psms", "T E1 E2 W_BEPE W_BOAZ"], ["Asep Berlian", "IDN", "MF", "persebaya madura persik", "E2"], ["Firly Apriansyah", "IDN", "DF", "persebaya pelitajaya", "E1 E2"], ["I Made Wirahadi", "IDN", "FW", "persebaya pelitajaya persita", "E1 E2"], ["Muhammad Fauzan Jamal", "MAS", "MF", "persebaya semenpadang", "E2"], ["Eddy Gunawan", "IDN", "DF", "persebaya persela barito persiba", "E2"], ["Fandi Eko Utomo", "IDN", "MF", "persebaya persela semenpadang", "E2 E3"], ["Feri Ariawan", "IDN", "FW", "persebaya psis persela persiba", "E2"], ["Endra Prasetya", "IDN", "GK", "persebaya bali persela", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Anderson Da Silva", "BRA", "DF", "persebaya persik mitra pss", "E1 E2"], ["Bobby Satria", "IDN", "DF", "persebaya bali sriwijaya mitra persita", "E1 E2"], ["Muhammad Hamzah", "IDN", "DF", "persebaya", "E2"], ["Taufik Soleh", "IDN", "MF", "persebaya", "E2"], ["Ade Iwan Setiawan", "IDN", "DF", "persebaya", "E2"], ["Jean Paul Boumsong", "CMR", "FW", "persebaya persik", "E2"], ["M. Erfan Hidayatullah", "IDN", "FW", "persebaya", "E2"], ["Djaledjete Bedalbe", "TGO", "DF", "persebaya", "E2"], ["Ari Supriatna", "IDN", "MF", "persebaya borneo", "E2"], ["Andi Oddang", "IDN", "FW", "persebaya psm sriwijaya", "E1 E2 W_LOCO"], ["Achmad Hisyam Tolle", "IDN", "MF", "persebaya borneo", "E2"], ["Ilham Udin Armyn", "IDN", "FW", "persebaya", "E2"], ["Andri Muliadi", "IDN", "DF", "persebaya", "E2 E3"], ["Reky Rahayu", "IDN", "GK", "persebaya", "E2 E3"], ["Thomas Ryan Bayu", "IDN", "GK", "persebaya", "E2"], ["Miswar Saputra", "IDN", "GK", "persebaya", "E2 E3"], ["Daniel Karamoy", "IDN", "DF", "persebaya", "E2"], ["Elisa Yahya Basna", "IDN", "MF", "persebaya", "P E2 E3"], ["Samuel Reimas", "IDN", "GK", "persebaya", "P E2 E3"], ["Mikko Ardianto", "IDN", "FW", "persebaya", "E2"], ["Abu Rizal Maulana", "IDN", "DF", "persebaya", "E2 E3"], ["Misbakus Solikin", "IDN", "MF", "persebaya", "E2 E3"], ["Muhammad Fatchurohman", "IDN", "DF", "persebaya", "E2 E3"], ["Muhammad Hidayat", "IDN", "MF", "persebaya", "E2 E3"], ["Wahyu Suboseto", "IDN", "MF", "persebaya", "E2 E3"], ["Daniel Soares Neves", "BRA", "MF", "psm", "E2"], ["Yevhen Bokhashvili", "UKR", "FW", "persipura pss", "E3 W_BOAZ"], ["Boman Irie Aimé", "CIV", "DF", "psm", "E2"], ["Lanciné Koné", "CIV", "MF", "persipura bali sriwijaya", "E2 W_BOAZ"], ["Claudiu Răducanu", "ROU", "FW", "psm", "E2"], ["Ali Khaddafi", "TGO", "MF", "psm sriwijaya", "E1 E2"], ["Nemanja Vučićević", "SRB", "FW", "psm", "E2"], ["Nenad Begović", "SRB", "DF", "psm", "E2"], ["Sergio Vargas", "ARG", "GK", "psm", "E1 W_LOCO"], ["Kwon Jun", "KOR", "DF", "psm", "E2"], ["Richard Knopper", "NED", "MF", "psm", "E2"], ["Fodé Camara", "GIN", "FW", "psm", "E1"], ["Febrianto Wijaya", "IDN", "FW", "psm persipura persela", "E2 W_BOAZ"], ["Marwan Sayedeh", "SYR", "FW", "psm pelitajaya", "E2 W_BEPE"], ["Cristian Febre", "CHL", "DF", "psm bali", "E2"], ["Kim Jong-kyung", "KOR", "DF", "persipura", "E2 W_BOAZ"], ["Daryoush Ayyoubi", "IRN", "FW", "psm", "E2"], ["Tang Tian", "CHN", "DF", "persipura", "E2 W_BOAZ"], ["Park Jung-hwan", "KOR", "FW", "psm sriwijaya persiba", "E2"], ["Lim Joon-sik", "KOR", "DF", "persipura sriwijaya", "E2 W_BOAZ"], ["Park Won-hong", "KOR", "MF", "persipura", "E2 W_BOAZ"], ["Claudio Pronetto", "ARG", "MF", "psm", "E2"], ["Joo Ki-hwan", "KOR", "DF", "psm", "E2"], ["Hernán Caputto", "ARG", "GK", "psm", "E1 W_LOCO"], ["Michael Baird", "AUS", "FW", "psm", "E2"], ["Stevie Bonsapia", "IDN", "DF", "persipura semenpadang", "T P E1 E2 W_BOAZ W_LOCO"], ["Steven Hendambo", "IDN", "DF", "persipura", "P E2 W_BOAZ"], ["Fauzi Toldo", "IDN", "GK", "psm sriwijaya persik", "E1 E2 W_LOCO"], ["Ernest Jeremiah Chukwuma", "NGA", "FW", "persipura persiba", "E1 E2 W_BOAZ"], ["Lukas Rumkabu", "IDN", "FW", "persipura", "P E1"], ["Rendy Siregar", "IDN", "DF", "psm sriwijaya persela persiba", "E2"], ["Mayona Amtop", "IDN", "FW", "psm psis", "P E2"], ["Luis Alejandro Peña", "CHL", "MF", "psm psms", "E2"], ["Jules Basile Onambele", "CMR", "MF", "psm psis", "E2"], ["Iqbal Samad", "IDN", "DF", "psm persiba", "E1 E2"], ["Handi Hamzah", "IDN", "DF", "psm persiba", "E2"], ["Herman Batak", "IDN", "GK", "psm persik", "E2"], ["Yusar Fandy Djavar", "IDN", "DF", "psm mitra persiba", "E2"], ["John Scarlet", "IDN", "DF", "persipura persela", "P E1 E2 W_BOAZ"], ["Shin Hyun-joon", "KOR", "MF", "psm psms", "E2"], ["Srećko Mitrović", "AUS", "MF", "psm", "E2"], ["Hussein El Dor", "CIV", "DF", "psm", "E3 W_KLOK"], ["Goran Šubara", "AUS", "DF", "psm", "E2"], ["Yustinus Pae", "IDN", "MF", "persipura", "T P E1 W_BOAZ W_LOCO"], ["Yohanis Tjoe", "IDN", "DF", "persipura psms", "T P E2 W_BOAZ W_LOCO"], ["Rachmat Latief", "IDN", "DF", "psm sriwijaya borneo mitra persiba", "T E1 E2 W_BEPE W_BOAZ"], ["Rahmat Syamsuddin", "IDN", "FW", "psm", "T E2 W_BEPE W_BOAZ W_LOCO"], ["M. Rahmat", "IDN", "FW", "psm", "T E2 W_BEPE W_BOAZ W_LOCO"], ["Irsyad Aras", "IDN", "DF", "psm persela", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Christian Warobay", "IDN", "DF", "persipura sriwijaya", "T P E1 E2 W_BEPE W_BOAZ"], ["Chris Yarangga", "IDN", "MF", "persipura", "T P E1"], ["Ardan Aras", "IDN", "MF", "psm mitra barito pelitajaya", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Ansar Razak", "IDN", "FW", "psm", "T E1"], ["Aditya Putra Dewa", "IDN", "MF", "psm", "T E2 W_BEPE W_BOAZ W_LOCO"], ["Ronny Wabia", "IDN", "FW", "persipura", "T P E1"], ["Imanuel Permenas Padwa", "IDN", "MF", "persipura sriwijaya", "T P E2 W_BOAZ W_LOCO"], ["Andi Muhammad Guntur", "IDN", "GK", "psm", "T E2 W_BEPE W_BOAZ W_LOCO"], ["Fandry Imbiri", "IDN", "DF", "persipura semenpadang", "P E2 E3 W_BOAZ"], ["Armand Joel Banaken Bassoken", "CMR", "DF", "psm semenpadang", "E2"], ["Agung Prasetyo", "IDN", "DF", "psm mitra semenpadang persis", "E1 E2 E3"], ["Matthew Mayora", "AUS", "FW", "persipura", "E2 W_BOAZ"], ["Adrian Trinidad", "ARG", "FW", "persipura persik persiba", "E1 E2 W_BOAZ"], ["Choi Dong-soo", "KOR", "FW", "persipura psms", "E2 W_BOAZ"], ["Qu Cheng", "CHN", "FW", "persipura", "E2 W_BOAZ"], ["Alfredo Figueroa", "CHL", "FW", "psm psis", "E1 E2"], ["Dominggus Fakdawer", "IDN", "DF", "persipura persita", "P E2 W_BOAZ"], ["Sadissou Bako", "CMR", "FW", "persipura persita psms", "E1"], ["Vagner Luis de Oliveira Marins", "BRA", "DF", "psm pelitajaya psms", "E1 E2"], ["Mario Londok", "IDN", "GK", "persipura", "E2 E3"], ["David Rumakiek", "IDN", "DF", "persipura", "P E3"], ["Israel Wamiau", "IDN", "DF", "persipura", "P E2 E3"], ["Gunansar Mandowen", "IDN", "MF", "persipura", "P E3"], ["Ronaldo Wanma", "IDN", "DF", "persipura", "P E3"], ["Muhammad Tahir", "IDN", "DF", "persipura", "P E2 E3"], ["Nerius Alom", "IDN", "MF", "persipura", "E2 E3"], ["Boas Atururi", "IDN", "DF", "persipura", "P E2 E3"], ["Mario Reyaan", "IDN", "GK", "persipura", "P E3 W_BOAZ"], ["Roni Beroperay", "IDN", "DF", "persipura", "P E2 W_BOAZ"], ["Thiago Fernandes", "BRA", "MF", "persipura", "N E2 E3"], ["Izaac Johanes Wanggai", "IDN", "MF", "persipura", "P E2 W_BOAZ"], ["Moses Naserat Romario Banggo", "IDN", "MF", "persipura", "P E2 W_BOAZ"], ["Marco Kabiay", "IDN", "DF", "persipura", "P E2 W_BOAZ"], ["David da Rocha", "BRA", "MF", "psm persipura", "E1 E2 W_BOAZ"], ["Daniel Tata", "IDN", "DF", "persipura", "P E2 W_BOAZ"], ["Panggih Prio", "IDN", "GK", "persipura", "E3"], ["Christian Lenglolo", "CMR", "FW", "persipura sriwijaya", "E1 E2 W_BOAZ"], ["Selsius Gebze", "IDN", "GK", "persipura sriwijaya", "P E2 W_BOAZ"], ["Ardiles Rumbiak", "IDN", "MF", "persipura sriwijaya", "P E2 W_BOAZ"], ["Ferdiansyah", "IDN", "GK", "persipura persita", "E1 W_BOAZ"], ["Edison Ames", "IDN", "DF", "persipura", "P E2 W_BOAZ"], ["David Christian Uron", "IDN", "MF", "persipura", "P E2 W_BOAZ"], ["Andri Ibo", "IDN", "DF", "persipura", "P E2 W_BOAZ"], ["Alex da Silva de Souza", "BRA", "MF", "psm", "E2 E3"], ["Aji Kurniawan", "IDN", "MF", "psm", "E3"], ["Saldi Amiruddin", "IDN", "MF", "psm", "E2 E3"], ["Hilman Syah", "IDN", "GK", "psm", "E2 E3"], ["Nurhidayat", "IDN", "DF", "psm", "E3"], ["Andri Faisal Amru", "IDN", "FW", "psm", "E2 E3"], ["Syaiful", "IDN", "GK", "psm", "E2 E3"], ["Wasyiat Hasbullah", "IDN", "DF", "psm", "E2 E3"], ["Kurniawan Karman", "IDN", "MF", "psm", "E2"], ["Fathlul Rahman", "IDN", "DF", "psm persela mitra barito", "E1 E2"], ["Hendra Wijaya", "IDN", "DF", "psm", "E2"], ["Taufik Hidayat", "IDN", "DF", "psm", "E2 E3"], ["Jaime Rojas", "CHL", "MF", "psm psms", "E1"], ["Muchlis Hadi Ning Syaifulloh", "IDN", "FW", "psm", "E2"], ["Mamadou Lamarana Diallo", "GIN", "FW", "psm pss", "N E2"], ["Maldini Pali", "IDN", "MF", "psm", "E2 E3"], ["Henry Njobi Elad", "CMR", "DF", "psm barito", "E2"], ["Diva Tarkas", "IDN", "MF", "psm", "E1 E2"], ["I Ketut Mahendra", "IDN", "DF", "psm", "E2"], ["Rahmad", "IDN", "DF", "psm psms", "E1 E2"], ["Goran Ljubojević", "CRO", "FW", "sriwijaya", "E2"], ["Pavel Solomin", "UZB", "FW", "sriwijaya", "E2"], ["Sin Yong-nam", "PRK", "MF", "sriwijaya", "E2"], ["Marko Dugandžić", "CRO", "FW", "bali", "E3"], ["Lee Dong-won", "KOR", "DF", "sriwijaya", "E2"], ["Supriyadi", "IDN", "DF", "barito persita persiba", "E1 E2"], ["Indriyanto Nugroho", "IDN", "FW", "sriwijaya persik psis pelitajaya persiba", "T E1 E2 W_LOCO"], ["Diogo Santos Rangel", "BRA", "DF", "sriwijaya", "E2"], ["Lucas Patinho", "BRA", "MF", "bali", "E3"], ["Riski Novriansyah", "IDN", "FW", "sriwijaya pelitajaya persita persiba", "A E1 E2"], ["Dian Irawan", "IDN", "MF", "semenpadang", "E1"], ["Usman Pribadi", "IDN", "GK", "persik persita psms", "E1 E2"], ["Sultan Samma", "IDN", "FW", "sriwijaya persiba", "E2"], ["Júlio César Mendes Moreira", "BRA", "DF", "sriwijaya", "E2"], ["Syamsir Alam", "IDN", "FW", "sriwijaya madura pelitajaya", "E2 E3 W_BEPE"], ["Sumardi", "IDN", "GK", "bali mitra", "T E2 W_BEPE"], ["Joko Sidik", "IDN", "DF", "persiba", "E2"], ["Wilfred Bamnjo", "CMR", "MF", "sriwijaya", "E1"], ["Claudiano Alves dos Santos", "BRA", "DF", "sriwijaya", "E2"], ["Firdaus Ramadhan", "IDN", "DF", "sriwijaya pelitajaya persita", "E2"], ["Dodok Anang Zuanto", "IDN", "DF", "sriwijaya persela mitra", "E2"], ["Marcel Mahouvé", "CMR", "MF", "persita", "E1 E2"], ["Frank Ongfiang", "CMR", "MF", "sriwijaya", "E2"], ["Aaron Nguimbat", "CMR", "DF", "sriwijaya", "E1 E2"], ["Morimakan Koïta", "MLI", "MF", "sriwijaya", "E2"], ["Abdoulaye Maïga", "MLI", "DF", "sriwijaya", "E2"], ["Mehdi Ben Dhifallah", "TUN", "FW", "bali", "E2"], ["Alan Leandro", "BRA", "FW", "sriwijaya", "E2"], ["James Robinson", "GBR", "MF", "sriwijaya", "E2"], ["Stephen Nagbe Mennoh", "LBR", "MF", "sriwijaya semenpadang persita", "E1 E2"], ["Lewis Weeks", "LBR", "MF", "sriwijaya borneo mitra", "E2"], ["Rudi Widodo", "IDN", "FW", "sriwijaya persela pelitajaya pss persis", "T E1 E2 W_BEPE W_BOAZ"], ["Mu Yongjie", "CHN", "MF", "sriwijaya", "E2"], ["Ikpefua Osas Marvelous", "NGA", "FW", "sriwijaya psms", "E2"], ["Sílvio Escobar", "PAR", "FW", "bali", "N E3"], ["Amirul Mukminin", "IDN", "MF", "sriwijaya barito", "T E1 E2 W_BOAZ W_LOCO"], ["Jajang Mulyana", "IDN", "FW", "sriwijaya mitra pelitajaya", "T A E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Slamet Riyadi", "IDN", "DF", "sriwijaya persela semenpadang psms", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Vali Khorsandi", "IRN", "DF", "sriwijaya", "E2"], ["Seftia Hadi", "IDN", "DF", "sriwijaya mitra semenpadang psms", "E2"], ["Fajar Legian Siswanto", "IDN", "MF", "bali semenpadang", "E2"], ["Agus Nova Wiantara", "IDN", "DF", "bali semenpadang", "E2 E3"], ["Rivki Mokodompit", "IDN", "GK", "sriwijaya mitra semenpadang persita", "E2 E3"], ["Tri Setyo Nugroho", "IDN", "DF", "psis", "E2"], ["Yogi Triana", "IDN", "GK", "sriwijaya persita", "E2"], ["Rishadi Fauzi", "IDN", "FW", "sriwijaya persita", "E2"], ["Victor Simon Badawi", "IDN", "DF", "mitra persita", "E2"], ["Taufiq Kasrun", "IDN", "DF", "sriwijaya persela", "E1 E2"], ["Roby Andika", "IDN", "MF", "sriwijaya", "E3"], ["Beri Rahmada", "IDN", "DF", "sriwijaya", "E3"], ["Samuel Christianson Simanjuntak", "IDN", "DF", "sriwijaya pss", "E3"], ["Zalnando", "IDN", "DF", "sriwijaya", "E2 E3"], ["Septariyanto", "IDN", "MF", "sriwijaya barito", "E2"], ["Ichsan Kurniawan", "IDN", "MF", "sriwijaya", "E2 E3"], ["Ruly Saputra", "IDN", "MF", "sriwijaya", "E2"], ["Rizky Dwi Ramadhana", "IDN", "FW", "sriwijaya", "E2"], ["Khoirul Huda", "IDN", "MF", "sriwijaya", "E2"], ["Fauzal Mubaraq", "IDN", "GK", "sriwijaya persela", "E1 E2"], ["Eki Nurhakim", "IDN", "FW", "sriwijaya pelitajaya persiba", "E1 E2"], ["Cristian Rotinsulu", "IDN", "DF", "sriwijaya", "E2"], ["Hendra Sandi", "IDN", "MF", "sriwijaya", "E2 E3"], ["Hapit Ibrahim", "IDN", "MF", "sriwijaya", "E2 E3"], ["Syakir Sulaiman", "IDN", "MF", "sriwijaya persiba", "E2"], ["Jacques Joel Tsimi", "CMR", "DF", "sriwijaya", "E2"], ["Rifan Nahumarury", "IDN", "MF", "sriwijaya", "E2 E3"], ["Muhammad Rafif Putra", "IDN", "MF", "sriwijaya", "E3"], ["Hambali Tolib", "IDN", "FW", "sriwijaya", "E3"], ["Marckho Sandy Meraudje", "IDN", "DF", "sriwijaya", "P E2 E3"], ["Muhammad Rifky", "IDN", "FW", "sriwijaya persiba", "E2"], ["Alamsyah Nasution", "IDN", "MF", "sriwijaya psms", "E1 E2"], ["Syaiful Lewenusa", "IDN", "DF", "persiba", "E2"], ["Aldaier Makatindu", "IDN", "FW", "borneo", "E2"], ["Ha Dae-won", "KOR", "DF", "bali barito", "E2"], ["Dallen Doke", "IDN", "DF", "bali", "E3"], ["Martinus Novianto", "IDN", "FW", "bali", "E2"], ["Arapenta Poerba", "IDN", "MF", "bali", "E3"], ["Azka Fauzi", "IDN", "MF", "bali", "E2 E3"], ["Ahn Byung-keon", "KOR", "DF", "bali", "E2"], ["Sutanto Tan", "IDN", "FW", "bali", "E2"], ["Samuel Chebli", "LBR", "MF", "bali", "E1"], ["I Made Andhika Wijaya", "IDN", "DF", "bali", "E3"], ["Miftahul Hamdi", "IDN", "MF", "bali", "E2 E3"], ["Adi Parwa", "IDN", "DF", "bali", "E2 E3"], ["Dicky Indrayana", "IDN", "GK", "bali", "E2 E3"], ["Rio Ramandika", "IDN", "DF", "bali", "E2"], ["Indra Sjafri", "IDN", "MF", "bali", "E1"], ["Samsul Pellu", "IDN", "FW", "bali", "E2 E3"], ["Feby Eka Putra", "IDN", "MF", "bali", "E3"], ["Hanis Saghara Putra", "IDN", "FW", "bali", "E3"], ["Haudi Abdillah", "IDN", "DF", "bali", "E2 E3"], ["Alsan Sanda", "IDN", "DF", "bali", "E2 E3"], ["Junius R. Bate", "IDN", "DF", "bali", "E2 E3"], ["I Nyoman Sukarja", "IDN", "FW", "bali", "E2"], ["Sani Rizki", "IDN", "MF", "bhayangkara", "E3"], ["Teuku Ichsan", "IDN", "MF", "bhayangkara", "E2 E3"], ["Julien Faubert", "FRA", "DF", "borneo", "E3"], ["Eduard Văluță", "MDA", "DF", "borneo", "E2"], ["Martin Kovachev", "BUL", "DF", "borneo", "E2"], ["Basri Lohy", "IDN", "MF", "borneo psis pelitajaya", "E2 W_BEPE"], ["Ade Jantra Lukmana", "IDN", "FW", "borneo persita", "E2"], ["Diego Gama de Oliveira", "BRA", "FW", "borneo", "E2"], ["Mujib Riduan", "IDN", "DF", "borneo mitra", "E2"], ["Heri Saputra", "IDN", "MF", "borneo", "E2"], ["Muhammad Sihran", "IDN", "MF", "borneo", "E3"], ["Makarius Suruan", "IDN", "DF", "borneo", "E2 E3"], ["Wahyudi Setiawan Hamisi", "IDN", "MF", "borneo", "E2 E3"], ["Hermansyah Muchlis", "IDN", "MF", "borneo", "E2"], ["Afriyandi", "IDN", "DF", "borneo", "E2"], ["Fandi Achmad", "IDN", "MF", "borneo", "E2"], ["Mochammad Solechudin", "IDN", "MF", "pelitajaya persiba", "E2 W_BEPE"], ["Carlos Eduardo Bizarro", "BRA", "DF", "pelitajaya", "E2"], ["Pedro Pasculli", "ARG", "FW", "pelitajaya", "E1"], ["James Koko Lomell", "LBR", "MF", "semenpadang barito pelitajaya psms", "E1 E2"], ["Guy Bertrand Ngon Mamoun", "CMR", "MF", "persik", "E2"], ["Gastón Castaño", "ARG", "FW", "psis pelitajaya pss psms persiba", "E1 E2"], ["Nemanja Obrić", "SRB", "MF", "mitra pelitajaya", "E2"], ["Tiago Gaúcho", "BRA", "MF", "pelitajaya", "E2"], ["Aleksandar Bajevski", "MKD", "FW", "pelitajaya", "E2"], ["Jumadi Abdi", "IDN", "MF", "madura persiba", "E1"], ["Evilasio Leite da Costa", "BRA", "FW", "pelitajaya", "E2"], ["Dramane Coulibaly", "FRA", "FW", "pelitajaya", "E2"], ["Emmanuel Maboang", "CMR", "FW", "pelitajaya", "E1"], ["Georges-Andre Machia", "CMR", "FW", "persik persis", "E2"], ["Dane Milovanović", "AUS", "MF", "pelitajaya", "E2"], ["Giuseppe Accardi", "ITA", "DF", "pelitajaya", "E1"], ["Cristiano Lopes", "BRA", "FW", "persik psis pelitajaya persita", "E1 E2"], ["Muhammad Yusuf", "IDN", "MF", "persik psis", "E2 W_LOCO"], ["Mijo Dadić", "CRO", "DF", "pelitajaya persiba", "E2 W_BEPE"], ["Tomoyuki Sakai", "JPN", "MF", "pelitajaya", "E2"], ["Wahyudi", "IDN", "GK", "persik", "E2 W_LOCO"], ["Edison Fonseca", "COL", "FW", "pelitajaya", "E2"], ["Saša Radivojević", "SRB", "GK", "pelitajaya", "E2"], ["Miodrag Božović", "MNE", "DF", "pelitajaya", "E1"], ["Jules Onana", "CMR", "DF", "pelitajaya", "E1"], ["Stanislav Zhekov", "BUL", "DF", "pelitajaya", "E2"], ["Sékou Camara", "MLI", "FW", "pelitajaya", "E2"], ["Mbom Mbom Julien", "CMR", "MF", "mitra pelitajaya persita persis psms", "E1 E2"], ["Lamin Conteh", "SLE", "MF", "pelitajaya", "E1"], ["Christian Rontini", "ITA", "MF", "madura persita", "E3"], ["Yuttajak Kornchan", "THA", "MF", "pelitajaya", "E2"], ["Imanol García Lugea", "ESP", "MF", "persik", "E3"], ["Marco Mourmada", "TCD", "MF", "pelitajaya psms", "E1"], ["Siraj Al-Tall", "JOR", "FW", "pelitajaya", "E2"], ["Ante Bakmazs", "AUS", "MF", "madura persik", "E3"], ["Mickael Partodikromo", "NCL", "MF", "madura", "E3"], ["Yuichi Shibakoya", "JPN", "DF", "pelitajaya", "E2"], ["Fallah Johnson", "LBR", "DF", "persik persita", "E1 E2 W_LOCO"], ["Boban Nikolić", "SRB", "DF", "pelitajaya", "E2"], ["Mekan Nasyrow", "TKM", "MF", "persik barito", "E2"], ["Na Byung-yul", "KOR", "MF", "persik persita", "E2"], ["Dolly Gultom", "IDN", "MF", "pelitajaya persis", "E2"], ["Ebi Sukore", "NGA", "MF", "persik psis semenpadang persis", "E1 E2 W_LOCO"], ["Leandro Camilo", "BRA", "DF", "pelitajaya", "E2"], ["Juan Manuel Cavallo", "ARG", "FW", "persik", "E1 W_LOCO"], ["Ivan Jerković", "CRO", "MF", "pelitajaya", "E1 E2"], ["Jhon van Beukering", "NED", "FW", "pelitajaya", "T E2 W_BEPE W_BOAZ W_LOCO"], ["Eko Purdjianto", "IDN", "DF", "psis pelitajaya", "T E1 W_BEPE"], ["I Made Pasek Wijaya", "IDN", "MF", "pelitajaya", "T E1 W_BEPE"], ["Elly Idris", "IDN", "MF", "persita", "T E1"], ["Troy Hearfield", "AUS", "DF", "pelitajaya", "E2"], ["Chris Doig", "GBR", "DF", "pelitajaya", "E2"], ["Gugum Gumilar", "IDN", "FW", "semenpadang pelitajaya", "E2"], ["Antonio Teles", "BRA", "FW", "madura psis persita persiba", "E2"], ["Rafid Lestaluhu", "IDN", "MF", "pelitajaya persita", "E2 W_BEPE"], ["Hari Novian Caniago", "IDN", "DF", "persik persita", "E2"], ["Slamet Sampurno", "IDN", "DF", "persik", "E2"], ["Arif Yanggi Rahman", "IDN", "MF", "persik", "E2 E3"], ["Gitra Yuda Furton", "IDN", "DF", "persik", "E2 E3"], ["Guntur Ariyadi", "IDN", "DF", "persik barito", "E1 E2 W_LOCO"], ["Teddy Heri Setiawan", "IDN", "GK", "persik", "E2"], ["Khokok Roniarto", "IDN", "DF", "persik", "E2 W_LOCO"], ["Tamsil Sijaya", "IDN", "MF", "persik persela", "E2"], ["Dimas Galih Gumilang", "IDN", "FW", "persik", "E2"], ["Faris Aditama", "IDN", "MF", "persik", "E2"], ["Wawan Widiantoro", "IDN", "DF", "persik psms", "E1 E2 W_LOCO"], ["Amarildo Luis de Souza", "BRA", "MF", "persik", "E2"], ["Mitchell Nere", "IDN", "MF", "pelitajaya psms", "E1 E2"], ["Ghozali Muharam Siregar", "IDN", "FW", "pelitajaya persiba", "E2 E3"], ["Imam Pathuroman", "IDN", "FW", "pelitajaya", "E2"], ["Wawan Febrianto", "IDN", "MF", "pelitajaya", "E2 W_BEPE"], ["Asep Mulyana", "IDN", "MF", "pelitajaya", "E2 W_BEPE"], ["Andesi Setyo Prabowo", "IDN", "MF", "pelitajaya", "E2"], ["Ali Barkah", "IDN", "GK", "persela pelitajaya", "E2"], ["Ipan Priyanto", "IDN", "DF", "pelitajaya", "E2"], ["Maqdis Shalim Alfarizi", "IDN", "MF", "pelitajaya", "E2"], ["Alfonsius Kelvan", "IDN", "GK", "pelitajaya", "E2"], ["Jeki Arisandi", "IDN", "DF", "madura", "E2 E3"], ["Aditya Harlan", "IDN", "GK", "madura barito", "E2"], ["Tri Rahmad Priadi", "IDN", "DF", "pelitajaya", "E2"], ["Riyandi Ramadhana", "IDN", "DF", "pelitajaya", "E2"], ["Juan Andres Noguera Ramirez", "PAR", "FW", "pelitajaya", "E2"], ["Feriansyah Mas'ud", "IDN", "FW", "pelitajaya", "E2"], ["Erik Dwi Ermawansyah", "IDN", "FW", "madura", "E2 E3"], ["Rama Pratama", "IDN", "DF", "pelitajaya", "E2"], ["Adi Sulistya", "IDN", "FW", "pelitajaya", "E2"], ["Chairul Rifan", "IDN", "DF", "pelitajaya", "E2 W_BEPE"], ["Mokhamad Syaifudin", "IDN", "DF", "pelitajaya pss", "E2"], ["Muhammad Arsyad", "IDN", "MF", "pelitajaya", "E2"], ["Jajang", "IDN", "DF", "pelitajaya", "E2"], ["Denny Rumba", "IDN", "DF", "psis psms", "E1 E2"], ["Valentino Telaubun", "IDN", "DF", "psis persela persita", "T E2 W_BEPE W_BOAZ W_LOCO"], ["Kim Yong-han", "KOR", "MF", "persela", "E2"], ["Indra Setiawan", "IDN", "FW", "psis", "E2"], ["Varney Pas Boakay", "LBR", "FW", "persela", "E2"], ["Park Chul-hyung", "KOR", "DF", "persela mitra semenpadang", "E2"], ["Dedi Indra Sampurna", "IDN", "DF", "persela", "E2"], ["Anderson dos Santos", "BRA", "DF", "psis psms", "E1 E2"], ["Karim Guédé", "SVK", "MF", "psis", "E3"], ["Han Sang-min", "KOR", "MF", "persela", "E2"], ["Amâncio Fortes", "AGO", "FW", "psis", "E2"], ["Edesio Sergio Ribeiro de Oliveira", "BRA", "MF", "persela", "E1"], ["Julio Alcorsé", "ARG", "FW", "psis psms", "E2"], ["Gustave Bahoken", "CMR", "DF", "persela mitra", "E2"], ["Zada", "BRA", "MF", "persela psms", "E2"], ["Carlos Sciucatti", "ARG", "FW", "persela", "E2"], ["Maximiliano Vallejo", "ARG", "FW", "persela", "E1"], ["Balša Božović", "MNE", "MF", "persela", "E2"], ["Abdelaziz Dnibi", "MAR", "MF", "psis", "E2"], ["Emile Linkers", "NED", "FW", "psis", "E2"], ["Pitono", "IDN", "DF", "persela persis", "E2"], ["I Komang Putra", "IDN", "GK", "psis persela persis", "T E1 E2 W_BEPE"], ["Igor Joksimović", "BIH", "FW", "psis", "E1"], ["Addison Alves de Oliveira", "BRA", "FW", "psis persela", "E2"], ["Ham Hyeong-kyu", "KOR", "FW", "persela", "E2"], ["Morris Bayour Power", "LBR", "DF", "psis", "E2"], ["Alexander Romeo Robinson", "LBR", "MF", "persela persiba", "E2"], ["Kristian Adelmund", "NED", "DF", "persela pss", "E2 E3"], ["Salomon Bengondo", "CMR", "FW", "psis", "E2"], ["Bijahil Chalwa", "IDN", "FW", "persela", "E2"], ["Miguel Domínguez", "PAR", "MF", "psis", "E1"], ["Tomoaki Komorida", "JPN", "MF", "persela", "E2"], ["Mahmoud El Ali", "LBN", "FW", "persela persiba", "E2"], ["Herry Susilo", "IDN", "DF", "psis persiba", "E2"], ["Samsul Arifin", "IDN", "DF", "persela", "E2 E3"], ["Iman Budi Hernandi", "IDN", "MF", "persela", "E2 E3"], ["Finky Pasamba", "IDN", "MF", "psis", "E2 E3"], ["Arif Satria", "IDN", "DF", "persela", "E2 E3"], ["Riyatno Abiyoso", "IDN", "MF", "persela", "E3"], ["Sugeng Efendi", "IDN", "DF", "persela", "E3"], ["Ahmad Birrul Walidain", "IDN", "DF", "persela", "E2 E3"], ["Mochammad Zaenuri", "IDN", "DF", "persela", "E2 E3"], ["Ahmad Nur Hardianto", "IDN", "FW", "persela", "E2 E3"], ["Andik Rendika Rama", "IDN", "DF", "persela", "E2 E3"], ["Mohammad Fahmi Al-Ayyubi", "IDN", "FW", "persela", "E3"], ["Eky Taufik Febriyanto", "IDN", "DF", "persela", "E2"], ["Muhammad Radikal Idealis", "IDN", "DF", "persela", "E2"], ["M. Zainal Haq", "IDN", "DF", "persela", "E2 E3"], ["Moch. As'ari", "IDN", "MF", "persela", "E2"], ["Mario Rokhmanto", "IDN", "DF", "persela", "E2"], ["F.X. Yanuar Wahyu", "IDN", "DF", "persela", "E2"], ["Aris Alfiansyah", "IDN", "FW", "persela", "E2"], ["Dadang Apridianto", "IDN", "MF", "persela", "E2 E3"], ["Yogi Novrian", "IDN", "MF", "persela", "E2 E3"], ["Ghifari Vaiz Adhitya", "IDN", "DF", "persela", "E3"], ["Juprianto Alexander", "IDN", "GK", "persela", "E2 E3"], ["Shunsuke Nakamura", "JPN", "MF", "persela", "E2 E3"], ["Ramon Rodrigues De Mesquita", "BRA", "DF", "persela", "E2"], ["Achmad Baasith", "IDN", "MF", "persela", "E2 E3"], ["Gian Zola", "IDN", "MF", "persela", "E3"], ["Asep Budi", "IDN", "DF", "persela", "E2 E3"], ["Guntur Triaji", "IDN", "MF", "persela", "E2 E3"], ["Tommy Rifka Putra", "IDN", "DF", "persela semenpadang", "E2"], ["Dhanu Rosadhe", "IDN", "MF", "persela", "E2"], ["Ryan Wiradinata", "IDN", "MF", "persela", "E2 E3"], ["Delvin Rumbino", "IDN", "MF", "persela", "P E2 E3"], ["Paolo Vivar", "CHL", "FW", "persela", "E1"], ["Modestus Setiawan", "IDN", "MF", "psis", "E2"], ["Wildan Ramdhani", "IDN", "FW", "psis", "E3"], ["Frendi Saputra", "IDN", "DF", "psis", "E2 E3"], ["Bayu Nugroho", "IDN", "MF", "psis", "E2 E3"], ["Bruno Silva", "BRA", "FW", "psis", "E2 E3"], ["Komarudin", "GBR", "FW", "psis", "E2 E3"], ["Ruud Gullit Sagaf Yunus", "IDN", "MF", "psis", "E2 E3"], ["Muhammad Rio Saputra", "IDN", "DF", "psis", "E2 E3"], ["Ahmad Agung", "IDN", "MF", "psis", "E2 E3"], ["Hari Nur Yulianto", "IDN", "FW", "psis", "E2"], ["Endang Subrata", "IDN", "GK", "psis", "E2 E3"], ["Abdoulaye Djibril Diallo", "GIN", "MF", "psis semenpadang", "E1 E2"], ["Tegar Infantri", "IDN", "MF", "psis", "E3"], ["Aji Bayu Putra", "IDN", "GK", "psis", "E2 E3"], ["Franky Mahendra", "IDN", "MF", "psis", "E2 E3"], ["Leonardo Osses", "CHL", "DF", "psis", "E2"], ["Bruno Zandonaide", "BRA", "MF", "psis persita persiba", "E2"], ["Bienvenue Nnengue", "CMR", "FW", "psis", "E2"], ["Melcior Majefat", "IDN", "FW", "psis", "P E2 E3"], ["Vitor Borges", "BRA", "FW", "psis", "E2"], ["Wahyu Wijiastanto", "IDN", "DF", "semenpadang persis", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Ezequiel González", "ARG", "FW", "semenpadang", "E2"], ["Paolo Frangipane", "ARG", "MF", "mitra", "E2"], ["Kacung Khoirul", "IDN", "DF", "mitra", "E1 E2"], ["Jajang Paliama", "IDN", "MF", "semenpadang", "T E2 W_BEPE W_BOAZ W_LOCO"], ["Alfian Habibi", "IDN", "DF", "mitra psms persiba", "E1 E2"], ["Satyo Husodo", "IDN", "FW", "mitra barito", "E2"], ["Rudianto", "IDN", "DF", "semenpadang", "E2"], ["Reynold Carrington", "TTO", "MF", "mitra", "E1"], ["Rommy Diaz Putra", "IDN", "DF", "semenpadang psms", "E1 E2"], ["Anda Hendrawan", "IDN", "DF", "semenpadang", "E2"], ["Jovo Pavlović", "AUS", "DF", "mitra", "E2"], ["Dedy Sutanto", "IDN", "GK", "semenpadang barito", "E2"], ["Jesse Pinto", "AUS", "MF", "mitra", "E2"], ["Yoo Hyun-goo", "KOR", "MF", "semenpadang", "E2"], ["Esteban José Herrera", "ARG", "FW", "mitra", "E2"], ["Roy O'Donovan", "IRL", "FW", "mitra", "E2"], ["Nil Maizar", "IDN", "DF", "semenpadang", "T A E1"], ["Marcus Bent", "GBR", "FW", "mitra", "E2"], ["Reinaldo Lobo", "BRA", "FW", "mitra", "E2"], ["Cristian Portilla", "ESP", "MF", "mitra", "E2"], ["Cristóbal Márquez Crespo", "ESP", "DF", "mitra", "E2"], ["Seiji Kaneko", "JPN", "DF", "mitra", "E2"], ["Lee Sang-min", "KOR", "MF", "mitra", "E2"], ["Guillermo Fernández Hierro", "ESP", "FW", "semenpadang", "E3"], ["Zulchrizal Abdul Gamal", "IDN", "DF", "mitra semenpadang", "E2"], ["Nicky Salapu", "USA", "GK", "mitra", "E2"], ["Dragan Ljubisavljević", "SRB", "DF", "mitra", "E2"], ["Luis Durán", "CHL", "DF", "mitra persita persis", "E1 E2"], ["Kubay Quaiyan", "LBR", "DF", "semenpadang", "E2"], ["Oskar Martin", "ESP", "FW", "mitra", "E2"], ["Kazaki Nakagawa", "JPN", "MF", "semenpadang", "E2 E3"], ["Yoseph Ostanika", "IDN", "FW", "semenpadang psms", "E2"], ["Cássio Francisco de Jesus", "BRA", "DF", "semenpadang barito", "E3"], ["Anthony Skorich", "AUS", "FW", "mitra", "E2"], ["Jandia Eka Putra", "IDN", "GK", "semenpadang", "E2"], ["Salahudin", "IDN", "DF", "mitra barito pss", "T E1"], ["Novan Setyo Sasongko", "IDN", "DF", "semenpadang", "T E2 W_BEPE W_BOAZ W_LOCO"], ["Ricky Ohorella", "IDN", "DF", "semenpadang", "T E2 W_BEPE W_BOAZ W_LOCO"], ["Fakrurrazi", "IDN", "GK", "semenpadang", "E2"], ["Novi Handriawan", "IDN", "DF", "semenpadang psms", "E1 E2"], ["Dedy Gusmawan", "IDN", "DF", "mitra", "T A E2 W_BOAZ W_LOCO"], ["Gbeneme Friday", "NGA", "FW", "semenpadang", "E1 E2"], ["Handi Ramdhan", "IDN", "DF", "semenpadang", "T E2 W_BEPE W_BOAZ W_LOCO"], ["Saepulloh Maulana", "IDN", "DF", "semenpadang", "E2"], ["Joice Sorongan", "IDN", "GK", "mitra persita", "E1 E2"], ["Ronald Setmot", "IDN", "FW", "mitra", "A E3"], ["Gusripen Efendi", "IDN", "MF", "semenpadang", "E2"], ["Ramadhan Saputra", "IDN", "DF", "semenpadang persita psms", "E2"], ["Muhammad Luthfi Kamal Baharsyah", "IDN", "MF", "mitra", "E3"], ["Marzuki Badriawan", "IDN", "DF", "mitra", "T E1"], ["Manda Cingi", "IDN", "MF", "semenpadang", "E2 E3"], ["Arsyad Yusgiantoro", "IDN", "FW", "semenpadang pss", "E2 E3"], ["Diego Santos", "BRA", "FW", "semenpadang psms persiba", "E2 E3"], ["Kenneth Ngwoke", "NGA", "FW", "semenpadang", "E2 E3"], ["Aries Tuansyah", "IDN", "DF", "semenpadang", "E2"], ["Zico Aipa", "IDN", "DF", "semenpadang", "E2 E3"], ["Tambun Naibaho", "IDN", "FW", "semenpadang psms", "E2 E3"], ["Rendy Oscario Sroyer", "IDN", "GK", "semenpadang", "E3"], ["Syaiful Ramadhan", "IDN", "DF", "mitra semenpadang", "E2"], ["Muhammad Alwi Slamat", "IDN", "MF", "semenpadang", "E2 E3"], ["Leo Guntara", "IDN", "MF", "semenpadang", "E2 E3"], ["Dimas Sumantri", "IDN", "DF", "semenpadang", "E2 E3"], ["Rudi", "IDN", "MF", "semenpadang", "E2"], ["Zulkifli Kosepa", "IDN", "DF", "semenpadang", "P E2 E3"], ["Dwi Geno Nofiansyah", "IDN", "MF", "semenpadang", "E3"], ["Wiganda Pradika", "IDN", "DF", "semenpadang psms", "E2 E3"], ["Ocvian Chanigio", "IDN", "MF", "semenpadang pss", "E3"], ["Fridolin Yoku", "IDN", "MF", "semenpadang", "P E2 E3"], ["Mariando Uropmabin", "IDN", "FW", "semenpadang", "E2 E3"], ["Amin Syarifudin", "IDN", "GK", "mitra persita", "E1 E2"], ["Yogi Rahadian", "IDN", "FW", "mitra", "E2"], ["Marlon da Silva de Moura", "BRA", "FW", "mitra", "E2 E3"], ["Aldino Herdianto", "IDN", "DF", "mitra", "E2"], ["Mahdi Fahri Albaar", "IDN", "DF", "mitra", "E2 E3"], ["Dinan Yahdian Javier", "IDN", "FW", "mitra", "E2 E3"], ["Putra Aprilianto", "IDN", "FW", "mitra", "E2 E3"], ["Andre Agustiar Prakoso", "IDN", "DF", "mitra", "E2 E3"], ["Yus Arfandy Djafar", "IDN", "MF", "mitra", "E2"], ["Arpani", "IDN", "MF", "mitra", "E2 E3"], ["Rodrigo Ost Dos Santos", "BRA", "MF", "mitra", "E2"], ["Tigam Alif Farisma", "IDN", "DF", "mitra", "E2"], ["Misriadi Didiet", "IDN", "MF", "mitra", "E2"], ["Rafli Mursalim", "IDN", "FW", "mitra", "E3"], ["Listianto Raharjo", "IDN", "GK", "mitra", "E1"], ["Arthur Cunha da Rocha", "BRA", "DF", "mitra", "E2 E3"], ["Ravi Murdianto", "IDN", "GK", "mitra", "E2 E3"], ["Artur Vieira", "BRA", "DF", "barito", "E3"], ["Ivan Cesar Asenjo", "CHL", "MF", "barito psms", "E1"], ["Shaka Bangura", "USA", "FW", "barito", "E2"], ["Arnaldo Villalba Benitez", "PAR", "FW", "barito persis psms", "E1 E2"], ["Luiz Carlos Caetano de Azevedo Júnior", "BRA", "FW", "barito", "E3"], ["Igor Radusinović", "MNE", "DF", "barito", "E2"], ["M. Rizki Mirzamah", "IDN", "DF", "barito", "E2"], ["David Faristian", "IDN", "MF", "barito", "E2"], ["Alekos Alekou", "CYP", "FW", "barito", "E2"], ["Tonnie Cusell", "NED", "MF", "barito", "T E2 W_BEPE W_BOAZ W_LOCO"], ["Agus Cima", "IDN", "DF", "barito psms", "E1 E2"], ["Noor Hadi", "IDN", "FW", "barito", "E2"], ["Paulo Sitanggang", "IDN", "MF", "barito", "E2"], ["Michael Orah", "IDN", "DF", "barito", "E2"], ["Nehemia Solossa", "IDN", "FW", "barito", "P E2"], ["Husin Mugni", "IDN", "GK", "barito", "E1 E2"], ["Dandi Maulana", "IDN", "DF", "barito", "E3"], ["Ady Setiawan", "IDN", "DF", "barito", "E2 E3"], ["Antoni Putro Nugroho", "IDN", "FW", "barito", "E2"], ["Donny Haroid Monim", "IDN", "DF", "barito", "P E2 E3"], ["Arie Sandy", "IDN", "MF", "barito", "E2 E3"], ["M. Raffi Syarahil", "IDN", "MF", "barito", "E3"], ["Donald Bissa", "IDN", "FW", "barito", "E2"], ["Nazar Nurzaidin", "IDN", "DF", "barito", "E2 E3"], ["Nazarul Fahmi", "IDN", "MF", "barito", "E2 E3"], ["Willian Lira", "BRA", "FW", "barito", "E2 E3"], ["Ichsan Pratama", "IDN", "FW", "barito", "E2 E3"], ["Muhammad Riyandi", "IDN", "GK", "barito", "E3"], ["Mohammadou Al Hadji", "CMR", "DF", "barito", "E2"], ["Agi Pratama", "IDN", "FW", "barito", "E2 E3"], ["Ibrahim Conteh", "SLE", "MF", "barito", "E2 E3"], ["Muhammad Rifqi", "IDN", "DF", "barito", "E2 E3"], ["Joko Ribowo", "IDN", "GK", "barito", "E2"], ["Sugeng Wahyudi", "IDN", "FW", "barito", "E2"], ["Juan Acuña", "PAR", "FW", "barito", "E2"], ["Ana Supriatna", "IDN", "MF", "barito", "E2"], ["Syaifullah Nazar", "IDN", "FW", "barito", "E1"], ["Epalla Jordan", "CMR", "FW", "persita", "E1"], ["Leonardo Adrián Verón", "ARG", "FW", "persita", "E2"], ["Kita Sysavanh", "LAO", "MF", "pss", "E1"], ["Kushedya Hari Yudo", "IDN", "FW", "pss", "E2 E3"], ["Try Hamdani Goentara", "IDN", "GK", "pss", "E2 E3"], ["Jalwandi", "IDN", "MF", "persita", "E2"], ["Chandra Waskito", "IDN", "FW", "persita", "E2 E3"], ["Sirvi Arfani", "IDN", "FW", "persita", "E2"], ["Hari Habrian", "IDN", "MF", "persita", "E2 E3"], ["Mfundo Cecil Mathonsi", "ZAF", "FW", "persita", "E2"], ["George Oyebode Oyedepo", "NGA", "FW", "pss", "E1 E2"], ["Amos Marah", "LBR", "FW", "pss", "E1"], ["Dwi Joko Prihatin", "IDN", "DF", "persita persis persiba", "E1 E2"], ["Kim Kang-hyun", "KOR", "MF", "persita", "E2"], ["Jafad Moradi", "IRN", "MF", "persita persis", "E2"], ["Georges Nicolas Djone", "CMR", "MF", "persita persis", "E2"], ["Ledi Utomo", "IDN", "DF", "persita psms", "T E1 E2 W_BEPE W_BOAZ"], ["Maman", "IDN", "MF", "persita", "T E2 W_BEPE"], ["Muhammad Toha", "IDN", "DF", "persita", "E2 E3"], ["Irvan Mofu", "IDN", "MF", "persita", "E2 E3"], ["Roy Budiansyah", "IDN", "DF", "persita persiba", "E2"], ["Dibyo Previan Caesario", "IDN", "FW", "persita", "E2"], ["Adittia Gigis", "IDN", "MF", "persita", "E3"], ["Aldi Al Achya", "IDN", "FW", "persita", "E2 E3"], ["Ronaldo Meosido", "IDN", "MF", "persita", "P E2 E3"], ["Ganjar Mukti", "IDN", "DF", "persita", "E2 E3"], ["Fabrício Bastos", "BRA", "MF", "persita psms", "E2"], ["Muhammad Isnaini", "IDN", "FW", "pss", "E2"], ["Asyraq Gufron", "IDN", "DF", "pss", "E2 E3"], ["Rangga Muslim", "IDN", "MF", "pss", "E2 E3"], ["Jefri Kurniawan", "CHN", "MF", "pss", "E2 E3"], ["Asmad", "IDN", "MF", "pss", "E1"], ["Wahyu Sukarta", "IDN", "MF", "pss", "E2 E3"], ["Yudha Alkanza", "IDN", "MF", "pss", "E2 E3"], ["Dave Mustaine", "IDN", "MF", "pss", "E2 E3"], ["Irkham Zahrul Milla", "IDN", "FW", "pss", "E3"], ["Haris Tuharea", "IDN", "FW", "pss", "E2 E3"], ["Ardi Idrus", "IDN", "DF", "pss", "E2 E3"], ["Ega Rizky", "IDN", "GK", "pss", "E2 E3"], ["Stevan Račić", "SRB", "FW", "persis", "E2"], ["David Micevski", "AUS", "MF", "persis", "E2"], ["Žarko Lazetić", "SRB", "FW", "persis", "E2"], ["Michael Onwatuegwu", "NGA", "DF", "persis", "E2"], ["Aleks Vrteski", "AUS", "GK", "persis", "E2"], ["Sergey Litvinov", "RUS", "DF", "persis", "E2"], ["Wahyu Tri Nugroho", "IDN", "GK", "persis", "T E1 E2 W_BEPE W_BOAZ W_LOCO"], ["Diego Mendieta", "PAR", "FW", "persis", "E2"], ["Rusdiansyah", "IDN", "DF", "persis persiba", "E2"], ["Slamet Budiyono", "IDN", "FW", "persis", "E2 E3"], ["Jalwandi Jamal", "IDN", "MF", "persis", "E2 E3"], ["Heru Setyawan", "IDN", "MF", "persis", "E2 E3"], ["Kingsley Chioma", "NGA", "DF", "persis", "E2"], ["Hapidin", "IDN", "FW", "persis", "E2 E3"], ["Soni Setiawan", "IDN", "DF", "persis", "E2 E3"], ["Anam Syahrul Fitrianto", "IDN", "DF", "persis persiba", "E1 E2"], ["Zulkarnain", "IDN", "MF", "psms", "E2"], ["Murphy Komunple Nagbe", "LBR", "MF", "psms", "E1 E2"], ["Muhammad Sabani", "IDN", "GK", "psms", "E2"], ["Luis Eduardo Hicks", "CHL", "MF", "psms", "E1"], ["Jaya Hartono", "IDN", "DF", "psms", "E1"], ["Juan Daniel Salaberry", "URY", "MF", "psms", "E2"], ["Henry Makinwa", "NGA", "FW", "psms", "E2"], ["Francois Mpessa", "CMR", "DF", "psms", "E1 E2"], ["Arie Supriyatna", "IDN", "FW", "psms", "E2"], ["Anton Samba", "IDN", "MF", "psms", "E2"], ["Anderson Ribeiro Pereira", "BRA", "FW", "psms", "E2"], ["Zainal Anwar", "IDN", "DF", "psms", "E2"], ["Ahmad Maulana Putra", "IDN", "DF", "psms", "E2"], ["Andrés valor", "ARG", "FW", "psms", "E1 E2"], ["Nastja Čeh", "SVN", "MF", "psms", "E2"], ["Saša Zečević", "SRB", "DF", "psms", "E2"], ["Ary Pratama", "IDN", "MF", "psms", "E2"], ["Adolphus Nagbe", "LBR", "DF", "psms", "E2"], ["Bima Alfareza", "IDN", "DF", "psms", "E3"], ["Akbar Dohodongan Rambe", "IDN", "FW", "psms", "E3"], ["Fredyan Wahyu", "IDN", "DF", "psms", "E3"], ["Choiril Hidayat", "IDN", "FW", "psms", "E2 E3"], ["Dani Pratama", "IDN", "DF", "psms", "E2 E3"], ["Gusti Sandria", "IDN", "DF", "psms", "E2 E3"], ["Roni Fatahillah", "IDN", "DF", "psms", "E2 E3"], ["Donni Dio Hasibuan", "IDN", "MF", "psms", "E2 E3"], ["Abdul Rohim", "IDN", "GK", "psms", "E2 E3"], ["Firza Andika", "IDN", "DF", "psms", "E3"], ["Dwi Candra Rukmana", "IDN", "FW", "psms", "E2 E3"], ["N'Guessan Yessoh", "CIV", "FW", "psms", "E2 E3"], ["Suhandi", "IDN", "MF", "psms", "E2 E3"], ["Hardiantono", "IDN", "DF", "psms", "E2"], ["Erwin Ramdani", "IDN", "MF", "psms", "E2 E3"], ["Wanda Syahputra", "IDN", "DF", "psms", "E2 E3"], ["Safrudin Tahar", "IDN", "DF", "psms", "E2 E3"], ["Alex Freeman", "LBR", "MF", "psms", "E1"], ["Maycon Rogerio Silva Calijuri", "BRA", "FW", "persiba", "E3"], ["Irvin Museng", "IDN", "FW", "persiba", "E2"], ["Donny Fernando Siregar", "IDN", "FW", "persiba", "E2"], ["Yanuar Tri Firmanda", "IDN", "GK", "persiba", "E2"], ["Brima Pepito", "SLE", "FW", "persiba", "E2"], ["Kurniawan Kartika Ajie", "IDN", "GK", "persiba", "E2 E3"], ["Ryan Townsend", "AUS", "DF", "persiba", "E1 E2"], ["Kabir Bello", "NGA", "FW", "persiba", "E2"], ["Muhammad Albicho", "SYR", "FW", "persiba", "E2"], ["Ansu Toure", "LBR", "FW", "persiba", "E2"], ["Amir Yusuf Pohan", "IDN", "MF", "persiba", "T E1 W_BEPE W_BOAZ"], ["Carlos Javier González Ozuna", "PAR", "FW", "persiba", "E2"], ["Tsvetan Zarev", "BUL", "DF", "persiba", "E2"], ["Kim Young-kwang", "KOR", "FW", "persiba", "E2"], ["Júlio César Rodrigues de Souza", "BRA", "MF", "persiba", "E1"], ["Mustaid Billah", "IDN", "MF", "persiba", "E2"], ["Bryan Cesar", "IDN", "MF", "persiba", "E2 E3"], ["Abdul Rahman", "IDN", "MF", "persiba", "E2"], ["Riki Pambudi", "IDN", "GK", "persiba", "E2 E3"], ["Heri Susanto", "IDN", "FW", "persiba", "E2 E3"], ["Abdul Aziz Lutfi Akbar", "IDN", "MF", "persiba", "E2 E3"], ["Dirkir Glay", "LBR", "DF", "persiba", "E2 E3"], ["Vinicius Reis", "BRA", "FW", "persiba", "E2 E3"], ["Hendri Satriadi", "IDN", "MF", "persiba", "E2 E3"], ["Dhika Bayangkara", "IDN", "GK", "persiba", "E2"], ["Franck Bezi", "CIV", "DF", "persiba", "E2"], ["Fengky Turnando", "IDN", "MF", "persiba", "E2"], ["Mostafa El Qasaa", "LBN", "FW", "persiba", "E2"], ["Khairul Amri", "SGP", "FW", "persiba", "E2"], ["Ahmadi", "IDN", "GK", "persiba", "E2"], ["Abdul Hamid Mony", "IDN", "MF", "persiba", "E2"], ["Stevanus Bungaran", "IDN", "MF", "persiba", "E2"], ["Muhammadan", "IDN", "DF", "persiba", "E2"], ["Luka Savić", "SRB", "MF", "persiba", "E2"], ["Aidin Elmi", "IDN", "DF", "persiba", "E2"], ["Timo Scheunemann", "GER", "FW", "persiba", "E1"], ["Absor Fauzi", "IDN", "DF", "persiba", "E2"], ["Tomislav Labudović", "CRO", "DF", "persiba", "E2"], ["Bryan Aldave", "URY", "FW", "persiba", "E2"], ["Habib Bamogo", "BFA", "FW", "persikabo", "E2"], ["Myat Kaung Khant", "MMR", "MF", "persikabo", "E3"], ["Artyom Sokol", "BLR", "DF", "persikabo", "E3"], ["Dzmitry Rekish", "BLR", "MF", "persikabo", "E3"], ["Sergey Pushnyakov", "BLR", "MF", "persikabo", "E3"], ["Herry Kiswanto", "IDN", "DF", "bandungraya", "T E1"], ["Andy Setyo", "IDN", "DF", "persikabo", "E2 E3"], ["Angga Saputra", "IDN", "GK", "persikabo", "E2 E3"], ["Zoubairou Garba", "CMR", "DF", "persikabo", "E2"], ["Khurshed Beknazarov", "TJK", "DF", "persikabo", "E2 E3"]];

  function shortName(n) {
    const parts = n.replace(/\s+/g, " ").trim().split(" ");
    if (parts.length === 1) return n.toUpperCase();
    return (parts[0][0] + ". " + parts[parts.length - 1]).toUpperCase();
  }

  const players = RAW.map((r, i) => {
    const [name, origin, pos, clubs, tags, aliases, short] = r;
    const t = {};
    (tags || "").split(/\s+/).filter(Boolean).forEach((k) => (t[k] = true));
    clubs.split(/\s+/).forEach((c) => {
      if (!CLUBS[c]) console.warn("Klub tidak dikenal:", c, "untuk", name);
    });
    return {
      id: i,
      name,
      origin,
      pos,
      clubs: clubs.split(/\s+/).filter(Boolean),
      tags: t,
      aliases: aliases || "",
      short: short || shortName(name),
    };
  });

  window.TTT_DATA = { CLUBS, NATIONS, REGIONS, players, updated: "23 Desember 2026 (Kurasi + Wikidata)" };
})();
