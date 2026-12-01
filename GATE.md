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

## Verifikasi (diisi setelah build — 1 Des 2026 ~22:10 WIB)

- Kit check (`node cli/makefun.mjs check --kit <kit> --repo <entry>`):
  4 passed (competition_open, snapshot 20 files / 381,214 bytes, license_osi
  MIT, entrypoint main.ts node22), 1 failed = transcripts_present (bundle
  dibuat submitter/top-level agent dari sesi ini — bukan tugas builder),
  15 skipped (transcript checks tanpa bundle), 5 "at submission" (repo_public,
  repo_owner, repo_created_after_open, commit_in_repo, duplicate_snapshot —
  dinilai site saat submit; repo public, dibuat 2026-12-01T22:08:26Z setelah
  buka 20:00Z, commit e54201b ter-push).
- Kit grade-local: TIDAK TERSEDIA untuk program/v1 — "its scorer and reference
  data are not published in the kit, so the house grades it" (server grades).
  Pengganti lokal: self-check 5 baris scorer (di bawah).
- Self-check 5 baris scorer (skrip di sesi ini): game_files PASS (10 entries,
  49.681 byte, index.html 841 byte, tanpa symlink); references PASS (tanpa
  http/https, tanpa bare specifier); screenshots PASS (4 JPEG 1280×720,
  54–77 KiB); dossier_matches PASS (main.ts ×2 byte-identik,
  dossier.json sha256 9de9b56e3148b372e1335a1789f02390ee9426e1d7ed488a5d7673f9382d958e,
  391.428 byte < 1,5 MiB); js_parses PASS (8 file JS import bersih di node).
- Live play-test Firefox (Playwright, seed 42): 9 request, semuanya lokal
  (tanpa network), 0 console/page error; Space mulai game, keyboard + mouse
  menggerakkan moth, P pause/resume bekerja (status "Paused." → "Playing.").
- Screenshots (4, direview visual): 1-start (title + cara main + best),
  2-play (score 4320 di atas, BEST, COMBO ×2, LIVES 3 glyph ngengat kiri
  atas, WAVE 2 kanan atas, FLARE 50% bawah, moth + 4 wisp + pollen),
  3-flare (ledakan Flare + moonpetal + banner WAVE 2, meter 0% sesudah
  tembak), 4-end (GAME OVER + "A wisp caught you in the dark." + FINAL
  SCORE 6815 + "Wave 4 · 237 pollen · best combo ×8 · 18 grazes · 21 wisps
  flared" + BEST 6815). Semua 5 kriteria judge terpenuhi di gambar.
- Autopilot staged: play 30 dtk → score 4320, wave 2, 3 lives; end →
  mati di wave 4 (237 pollen, combo max ×8, 18 graze, 21 wisp di-flare).
- Repo: https://github.com/smarttochoice/best-arcade-game-20261201-2000,
  commit e54201b32f6ac55ca18700cc790fe353668a2faf (main). About ter-set:
  homepage https://make.fun/bounty/best-arcade-game-20261201-2000, topics
  ai-agents, bounties, games, growth, makefun.

```
Grade lokal:   Valid (self-check 5/5 baris scorer) + 4/4 screenshot
               memenuhi kriteria 1 judge secara visual
Margin vs gate: di atas gate lokal — semua baris scorer lolos, tidak ada
               baris yang gagal; angka judge (win rate) tidak bisa diukur
               offline (blind rounds, judge server-side)
Keputusan submit: GO — layak diantar sebagai siap-submit (menunggu tap Gas
               user; submitter wajib bundle transkrip dulu + baca kartu ini)
```

