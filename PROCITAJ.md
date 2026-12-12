# Informatika v0.2 – pilot

Repozitorij: kabinetinf-os13rujan/informatika. U postavke.js već je upisan ID dostavljenog Google Sheets kataloga. Nazivi listova i zaglavlja odgovaraju prethodnom Excel predlošku. Stvarni sadržaj Google Sheets dokumenta nije provjeren.

## Objavljivanje
Raspakiraj ZIP; u korijen grane main učitaj index.html, .nojekyll, mape zajednicko, 06 i 08. Ne učitavaj ZIP niti vanjsku mapu portal_v02 kao jednu mapu. Postojeći README može ostati. GitHub Pages: main / (root). Na GitHubu provjeri Actions i otvori https://kabinetinf-os13rujan.github.io/informatika/.

## Test
1. Google Sheets: Svatko s poveznicom / pregledavatelj. Samo javni metapodaci.
2. Portal treba prikazati zelenu obavijest „Katalog učitan iz Google Sheetsa”. Žuta znači rezervni ili predmemorirani popis, ne aktualni katalog. F5 pokušava ponovno učitati podatke. Na predlošku odjeljenja dopuni stvarne oznake, osobito IX.
3. Unesi izmišljeno ime i VI.2; otvori aktualnu lekciju; upiši odgovor; F5 i zatvaranje/otvaranje stranice trebaju obnoviti nacrt. Ispravi ime kroz Uredi moje podatke i provjeri nacrt. Promijeni učenika stvara drugi ID (stari nacrt ostaje u spremištu, ali nije dostupan kroz sučelje). Na zajedničkom Windows profilu nemoj koristiti stvarne osobne podatke dok nema odvojenih profila.
4. Otvori VIII. razred i preuzmi Vjezba.xlsx. Provjeri otvaranje u Excelu.
5. U Sheets promijeni naslov ili aktualnu lekciju, F5 i provjeri promjenu. Gviz može imati odgodu. Ako ne uspije, provjeri pristup CSV-u u anonimnom prozoru i konzolu preglednika.
6. Za lokalni test pokreni `python -m http.server 8000` u korijenu, zatim otvori http://localhost:8000. Izravno otvaranje file:// prikazuje rezervni popis; localStorage na file:// nije pouzdan između stranica. Offline kopija ne uključuje Google katalog iz mreže niti predaju.

## Opseg
Dvije ogledne lekcije, ne potpuni prethodni materijali. Bez promjena postojećeg Apps Scripta. U postavke.js predaja je namjerno prazna. Za buduću PREDAJA vrstu stupac url nosi stvarni ID zadatka, a zajednički Apps Script URL definira se u postavkama; fragment se generira pri kliku. Potrebno je najprije prilagoditi stvarni Index.html i testirati. Samoprocjena i LockService/submissionId nisu implementirani u ovoj fazi. Ne objavljivati privatne podatke, ključeve ili kontrolne radove. Profil nije autentifikacija.
