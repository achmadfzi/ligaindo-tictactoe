#!/usr/bin/env python3
"""
Tarik data lengkap pemain Liga Indonesia (1995–2026) dan Timnas Indonesia
langsung dari Transfermarkt JSON API menggunakan SDK `transfermarkt-api`.

Hasil mentah disimpan ke file JSON (dengan dukungan resume) agar tahap
penggabungan (`scripts/merge_data.py`) dapat berjalan offline dan berulang.

Penggunaan:
    pip install transfermarkt-api
    python scripts/fetch_transfermarkt.py [output_json]
"""
import asyncio
import json
import sys
from pathlib import Path

from transfermarkt_api import Transfermarkt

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

TIMNAS_IDN_ID = "13958"
CONCURRENCY = 4
RETRIES = 4


def serialize_player(p) -> dict:
    return {
        "id": str(p.id),
        "name": p.name or "",
        "position": p.position or "",
        "nationality": list(p.nationality or []),
        "date_of_birth": p.date_of_birth.isoformat() if p.date_of_birth else None,
        "current_club": p.current_club or "",
        "joined_on": p.joined_on.isoformat() if p.joined_on else None,
        "signed_from": p.signed_from or "",
    }


async def call_with_retry(coro_fn, label: str):
    for attempt in range(RETRIES):
        try:
            return await coro_fn()
        except Exception as e:
            msg = str(e)
            # 404 = tidak ada skuad untuk musim tersebut, tidak perlu retry
            if "404" in msg or "NotFound" in type(e).__name__:
                return None
            if attempt == RETRIES - 1:
                print(f"  !! Gagal {label}: {type(e).__name__}: {e}", file=sys.stderr, flush=True)
                return None
            wait = 1.5 * (attempt + 1)
            await asyncio.sleep(wait)
    return None


async def fetch_all(out_path: Path):
    # Muat cache jika sudah ada (untuk resume)
    if out_path.exists():
        state = json.loads(out_path.read_text(encoding="utf-8"))
    else:
        state = {
            "seasons": {},       # season_id -> season_name
            "club_squads": {},   # "club_tm_id:season_id" -> [player dicts]
            "timnas_squads": {}, # "season_id" -> [player dicts]
            "champions_2025": None,
        }

    sem = asyncio.Semaphore(CONCURRENCY)

    async with Transfermarkt() as tm:
        # 1. Ambil daftar musim IN1L (1994/95 - 2026/27)
        print("1) Mengambil daftar musim Liga Indonesia (IN1L)...", flush=True)
        seasons_res = await call_with_retry(lambda: tm.competition_seasons("IN1L"), "IN1L seasons")
        if not seasons_res:
            raise RuntimeError("Gagal mengambil daftar musim IN1L dari Transfermarkt")

        target_seasons = [s for s in seasons_res.seasons if s.id.isdigit() and int(s.id) >= 1994]
        for s in target_seasons:
            state["seasons"][s.id] = s.name
        print(f"   Ditemukan {len(target_seasons)} musim ({target_seasons[-1].name} .. {target_seasons[0].name})", flush=True)

        # Cek juara musim 2025/26 jika sudah selesai
        if state.get("champions_2025") is None:
            t25 = await call_with_retry(lambda: tm.competition_table("IN1L", season_id="2025"), "table 2025")
            if t25 and getattr(t25, "tables", None):
                rows = t25.tables[0].rows
                if rows and rows[0].matches >= 30:
                    state["champions_2025"] = {
                        "tm_club_id": str(rows[0].club_id),
                        "club_name": rows[0].club_name,
                        "matches": rows[0].matches,
                    }

        # 2. Ambil daftar klub per musim untuk menentukan pasangan (club_tm_id, season_id) yang valid
        print("2) Memetakan 28 klub Liga Indonesia di setiap musim...", flush=True)
        tasks_to_fetch = []

        async def get_season_clubs(s_id):
            async with sem:
                res = await call_with_retry(
                    lambda: tm.competition_clubs("IN1L", season_id=s_id),
                    f"clubs IN1L {s_id}",
                )
                await asyncio.sleep(0.15)
                return s_id, res

        season_clubs_res = await asyncio.gather(*(get_season_clubs(s.id) for s in target_seasons))
        for s_id, res in season_clubs_res:
            if not res:
                continue
            for c in res.clubs:
                tid = str(c.id)
                if tid in CLUB_TM_IDS:
                    key = f"{tid}:{s_id}"
                    if key not in state["club_squads"]:
                        tasks_to_fetch.append((tid, s_id))

        print(f"   Total pasangan (klub, musim) yang perlu diambil: {len(tasks_to_fetch)} "
              f"(sudah di-cache: {len(state['club_squads'])})", flush=True)

        # 3. Tarik skuad tiap (klub, musim)
        done = 0
        total = len(tasks_to_fetch)

        async def fetch_club_season(tid, s_id):
            nonlocal done
            async with sem:
                res = await call_with_retry(
                    lambda: tm.club_players(tid, season_id=s_id),
                    f"squad {CLUB_TM_IDS[tid]}({tid}) {s_id}",
                )
                await asyncio.sleep(0.18)
            key = f"{tid}:{s_id}"
            state["club_squads"][key] = [serialize_player(p) for p in res.players] if res else []
            done += 1
            if done % 25 == 0 or done == total:
                out_path.parent.mkdir(parents=True, exist_ok=True)
                out_path.write_text(json.dumps(state, ensure_ascii=False), encoding="utf-8")
                print(f"   Skuad klub: {done}/{total} selesai", flush=True)

        if tasks_to_fetch:
            await asyncio.gather(*(fetch_club_season(tid, s_id) for tid, s_id in tasks_to_fetch))

        # 4. Tarik skuad Timnas Indonesia senior (1995-2026)
        timnas_years = [str(y) for y in range(1995, 2027) if str(y) not in state["timnas_squads"]]
        print(f"3) Menarik skuad Timnas Indonesia senior ({len(timnas_years)} tahun baru)...", flush=True)
        tdone = 0

        async def fetch_timnas_year(y):
            nonlocal tdone
            async with sem:
                res = await call_with_retry(
                    lambda: tm.club_players(TIMNAS_IDN_ID, season_id=y),
                    f"timnas {y}",
                )
                await asyncio.sleep(0.18)
            state["timnas_squads"][y] = [serialize_player(p) for p in res.players] if res else []
            tdone += 1
            if tdone % 10 == 0 or tdone == len(timnas_years):
                print(f"   Timnas: {tdone}/{len(timnas_years)} selesai", flush=True)

        if timnas_years:
            await asyncio.gather(*(fetch_timnas_year(y) for y in timnas_years))

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(state, ensure_ascii=False), encoding="utf-8")

    # Ringkasan
    unique_pids = set()
    for plist in state["club_squads"].values():
        for p in plist:
            unique_pids.add(p["id"])
    for plist in state["timnas_squads"].values():
        for p in plist:
            unique_pids.add(p["id"])
    print(f"\nSelesai! {len(unique_pids)} pemain unik dari {len(state['club_squads'])} skuad klub "
          f"+ {len(state['timnas_squads'])} tahun Timnas disimpan ke {out_path}", flush=True)


def main():
    out_path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("transfermarkt_raw.json")
    asyncio.run(fetch_all(out_path))


if __name__ == "__main__":
    main()
