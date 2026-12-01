# KARTU GATE — best-arcade-game-20261201-2000

```
KARTU GATE — best-arcade-game-20261201-2000
Rank key:      judge win rate (Bradley-Terry pairwise, 0–1; each game 0.6–1.0
               by margin 1–5, two calls per pair, both slot orders)
Gate:          (a) scorer Valid=1 — game_files, references, screenshots,
               dossier_matches all pass (js_parses shown, never decides);
               (b) dev-board TOP-200 cut to reach the final heat (field:
               2,800 submissions at build time; final heat takes the 200
               highest dev-board entrants; cut entries take no place);
               (c) screenshots visibly satisfy judge criterion 1 (one screen:
               score at top, lives in a corner, wave number, game over with
               final score) and score strong on criteria 2–5 by self-judge.
               Local proxy (no judge available offline): kit grade-local /
               check pass + clean live play-test (no console errors, no
               network requests) + screenshot self-review vs the 5 criteria.
Tempat berbayar: 50 (1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3, 6–14 $2,
               15–50 $1; total $100 USDC, escrow open)
Grade lokal:   (diisi setelah build — lihat "Verifikasi" di bawah)
Margin vs gate: (diisi setelah build)
Teknik:        D (judge-format, §3 metric-first-win): baca rubrik judge di
               requirements; generate 6 konsep BERBEDA, self-judge vs 5
               kriteria resmi, pilih 1.
Fee:           null / $0 — tidak ada modal; aturan 99,99% tidak berlaku.
Keputusan submit: (diisi setelah verifikasi — GO hanya jika (a)+(c) lolos)
```

## Konsep yang dipertimbangkan (teknik D — self-judge vs 5 kriteria resmi)

Kriteria judge (paling penting dulu): (1) arcade game lengkap di screenshot
(score atas, lives di sudut, nomor wave, game over + final score); (2) fun &
depth — satu aturan dipelajari 10 detik, pola makin sulit dengan terbaca,
skor membayar risiko; (3) feel & polish — restart instan, kontrol menjawab
di frame yang sama, alasan jelas tiap kematian; (4) look & originality —
sprite tebal terbaca, kontras tinggi, bukan tiruan cabinet game; (5) struktur
— source terpisah per file dengan satu tugas jelas, nama sesuai fungsinya.

| # | Konsep | Verdict |
|---|---|---|
| 1 | **MOTHLIGHT** — ngengat lentera kumpulkan serbuk sari emas yang jatuh, hindari wisp bayangan; graze (lewat dekat wisp) mengisi meter Flare; Flare bersihkan layar; combo naik tiap serbuk beruntun, reset kalau serbuk jatuh terlewat; wave 1–∞ pola spawn makin sulit (stream, ring, hunter dari wave 3) | **DIPILIH.** Skor membayar risiko paling kuat (graze + combo), eskalasi paling terbaca di still, look neon night-garden paling orisinal, bukan tiruan game komersial mana pun. |
| 2 | TIDEKEEPER — mercusuar putar sinar untuk zap makhluk laut sebelum capai pantai; sinar overheat | Kalah: aiming rotasi sulit dibaca di screenshot kecil; kriteria 1 lebih lemah. |
| 3 | SCRAP ORBIT — kapal magnet kumpulkan scrap, hindari ranjau | Kalah: visual dekat Asteroids — risiko kriteria 4 (tiruan). |
| 4 | SIGNAL DRIFT — antena radio tangkap paket sinyal, hindari static | Kalah: screenshot terbaca seperti UI, bukan arcade game (kriteria 1 lemah). |
| 5 | ROOTBOUND — tunas bela akar dari grub penggali | Kalah: tempo lambat, eskalasi kurang terbaca di still. |
| 6 | NOVA HARVEST — harvester di hujan meteor, bonus graze | Runner-up; tema luar angkasa generik, kriteria 4 lebih lemah dari Mothlight. |

## Verifikasi (diisi setelah build)

- `node cli/makefun.mjs grade-local` / check: (hasil)
- Live play-test Firefox (Playwright): (hasil)
- Screenshots 4x (1-start, 2-play, 3-flare, 4-end): (hasil review)
- `MAKEFUN_OUTPUT_DIR=out node main.ts`: (hasil)
