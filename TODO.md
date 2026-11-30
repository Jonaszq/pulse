# Do zrobienia

## Kierunek wizualny (ustalony 2026-11-30)

- Element główny: **czarne ziarno kawy 3D z graffiti** (od 2026-11-30 po polsku: PULS, RYTM, ENERGIA, KAWA, POBUDKA, TEMPO…), bijące w rytmie „pum pum – przerwa”.
  Kawa i puls = stały rytm dnia.
- Paleta **„Espresso nocą”**: ciemne tło `#120A06`, bursztynowa poświata `#D2702E` / `#F0B26A`, rdza `#7A2C17`,
  tekst `#F7ECDF`, akcent i przyciski `#F2A65A`. Szklane kafelki z rozmyciem, dużo pustej przestrzeni.
- Bez tęczowych efektów RGB. Maskotki 3D (Sowa, Turbo, Mruczek, Ośmiorka, Bzyk) — **porzucone**.
- Model: `assets/ziarno/ziarno.glb` (kopia w `server/public/assets/`), źródło w Blenderze: `Documents\ziarno_kawy\ziarno_kawy.blend`.

## Zrobione

- [x] Ekran startowy + logowanie + rejestracja z ziarnem 3D i animacjami przejść (`server/public/login.html`, `auth.css`, `auth.js`)
- [x] `register.html` przekierowuje na `login.html#register`
- [x] Ukryte wymuszanie animacji: `?animacje=1` / `?animacje=0` albo potrójne kliknięcie w logo

## Logowanie i konto

- [ ] Przetestować udaną rejestrację i udane logowanie (testy były tylko na błędach)
- [ ] Zapisać token po zalogowaniu i przenieść użytkownika dalej (teraz tylko komunikat „Zalogowano!”)
- [ ] Wylogowanie w interfejsie (`POST /logout` już jest na serwerze)
- [ ] Reset hasła („Nie pamiętasz hasła?” to na razie atrapa)
- [ ] Ukryć podgląd odpowiedzi serwera (`<details>`) przed wersją dla ludzi

## Ziarno 3D

- [ ] Obrazek zastępczy (poster) na czas ładowania modelu i gdy WebGL nie działa — najpierw nowy render `ziarno_render.png` (obecny jest ze starej wersji ziarna)
- [ ] `model-viewer` i fonty pobrać lokalnie, żeby apka działała bez internetu
- [ ] Sprawdzić płynność na słabszym telefonie (model 568 KB, Draco + WebP)
- [ ] Blender: podpiąć nowe tekstury z polskimi napisami (`assets/ziarno/ziarno_*.png`), żeby kolejny eksport ich nie nadpisał
- [ ] Blender: usunąć pomocniczy obiekt `Ziarno_export` (ukryty, służy do eksportu) albo zostawić do kolejnych eksportów

## Reszta ekranów w nowym stylu

- [ ] Stoper — wybór aktywności
- [ ] Stoper — trwa sesja (ziarno albo jego puls jako tarcza?)
- [ ] Historia sesji
- [ ] Nowa aktywność
- [ ] Szklane kafelki w sekcjach — max 2–3 na ekran, żeby nie osaczały

## Figma

- [ ] Przenieść nowe ekrany do Figmy (plan Starter szybko wyczerpuje limit wywołań MCP)
- [ ] Do decyzji: usunąć planszę „Opiekunowie v2” i archiwalne ziarno v1 (z tęczą)?

## Repo

- [ ] Pull request z gałęzi `nowy-ekran-logowania` do `main`
- [ ] Do decyzji: czy trzymać w repo `assets/ziarno/v1/` i tekstury źródłowe (ok. 13 MB)
