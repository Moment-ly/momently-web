// Nastavení videí pro celý web (hlavní web i statické stránky). Návod: NAVOD.md
//
// Video zapneš tak, že u něj změníš   zapnuto: false   na   zapnuto: true
// Nejdřív ale musí být ve složce videa všechny jeho soubory.
//
//   zapnuto   true = video je na webu vidět, false = nezobrazí se vůbec nic
//   nadpis    nadpis nad videem
//   video     cesta k videu (.mp4)
//   nahled    cesta k náhledovému obrázku (.jpg)
//   titulky   cesta k českým titulkům (.vtt)
//   delka     délka, která se ukáže na náhledu, např. '0:30'
//   format    '16:9' = na šířku, '9:16' = na výšku
//   tlacitko  nepovinné tlačítko pod videem

window.MOMENTLY_VIDEA = {
  // Stránka Pro fotografy, pod úvodním textem
  'pro-fotografy': {
    zapnuto: false,
    nadpis: 'Jak Momently funguje pro fotografy',
    video: '/videa/pro-fotografy.mp4',
    nahled: '/videa/pro-fotografy.jpg',
    titulky: '/videa/pro-fotografy.vtt',
    delka: '1:00',
    format: '16:9',
    tlacitko: { text: 'Vytvořit profil', odkaz: '/register' },
  },

  // Úvod (mezi katalogem a PhotoMatch) a stránka Jak to funguje
  'co-je-momently': {
    zapnuto: false,
    nadpis: 'Momently za 30 vteřin',
    video: '/videa/co-je-momently.mp4',
    nahled: '/videa/co-je-momently.jpg',
    titulky: '/videa/co-je-momently.vtt',
    delka: '0:30',
    format: '16:9',
  },

  // Stránka PhotoMatch, pod nahráváním a kroky
  'photomatch': {
    zapnuto: false,
    nadpis: 'Podívej se, jak to funguje',
    video: '/videa/photomatch.mp4',
    nahled: '/videa/photomatch.jpg',
    titulky: '/videa/photomatch.vtt',
    delka: '0:30',
    format: '9:16',
  },
};
