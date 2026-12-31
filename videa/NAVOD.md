# Videa na webu

Web má připravená tři místa pro video. Dokud video nezapneš, návštěvník nevidí nic, ani nadpis.

| Název | Kde se ukáže | Tvar |
|---|---|---|
| `pro-fotografy` | stránka Pro fotografy | na šířku 16:9 |
| `co-je-momently` | úvod a stránka Jak to funguje | na šířku 16:9 |
| `photomatch` | stránka PhotoMatch | na výšku 9:16 |

Na úvodu se `co-je-momently` ukazuje spolu s kartami PhotoMatch a Swipe: na počítači všem, na mobilu jen nepřihlášeným.

## Jaké soubory potřebuješ

Všechny patří sem, do složky `videa`. Pro video `photomatch` to jsou:

- `photomatch.mp4`: samotné video
- `photomatch.jpg`: náhledový obrázek, který je vidět před spuštěním
- `photomatch.vtt`: české titulky

U ostatních videí je to stejné, jen s jejich názvem. Piš malými písmeny, bez diakritiky a mezer.

Video má být MP4 (obraz H.264, zvuk AAC), 1080p a do 20 MB. O to se postará skript níže.

## 1. Zmenši video

1. Jen poprvé: otevři PowerShell, napiš `winget install Gyan.FFmpeg` a stiskni Enter.
2. Původní video nech mimo tuhle složku, třeba na ploše. Velký originál na web nepatří.
3. Přetáhni ho myší na soubor `priprav-video.bat`.
4. Napiš číslo podle toho, které video to je, a stiskni Enter.

Skript uloží do složky hotové MP4 a náhledový obrázek z první vteřiny. Nakonec vypíše délku videa. Původní soubor nezmění.

Chceš jiný náhled? Ulož vlastní obrázek pod stejným názvem, třeba `photomatch.jpg`, ideálně 1920 × 1080 px (na výšku 1080 × 1920 px).

Natáčíš na iPhone? Vypni předtím HDR (Nastavení → Fotoaparát → Záznam videa → HDR video), jinak můžou být barvy po převodu vybledlé.

## 2. Přidej titulky

V Poznámkovém bloku vytvoř soubor `photomatch.vtt` a při ukládání zvol kódování UTF-8. Vypadá takhle:

```
WEBVTT

00:00:00.000 --> 00:00:03.000
Líbí se ti nějaká fotka?

00:00:03.000 --> 00:00:07.500
Nahraj ji do PhotoMatch.
```

První řádek musí být `WEBVTT`. Pod každým časem je věta, která se v tu chvíli ukáže.

## 3. Zapni video

1. Otevři `nastaveni.js` v Poznámkovém bloku.
2. Najdi název videa a změň `zapnuto: false` na `zapnuto: true`.
3. Do `delka` napiš délku, kterou vypsal skript, třeba `'0:32'`.
4. Ulož soubor a v GitHub Desktopu dej Commit a Push.

Za pár minut je video na webu. Kdyby se neukázalo, obnov stránku přes Ctrl + F5.

## Vypnutí a výměna

- Video vypneš změnou `zapnuto: true` na `zapnuto: false` a nahráním na GitHub.
- Nové video připravíš stejným postupem. Pokud má mít i nový náhled, nejdřív smaž starý soubor `.jpg`.

## Když se video neukazuje

- Chybí náhled `.jpg`, nebo se jmenuje jinak než v `nastaveni.js`. Web pak raději neukáže nic.
- V `nastaveni.js` chybí čárka nebo uvozovka. V tom případě se neukáže žádné video, zbytek webu funguje dál.

V Umami se měří dvě události, `video-spusteni` a `video-dokoukani`, obě s názvem videa.
