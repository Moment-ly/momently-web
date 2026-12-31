// Přehrávač videí pro hlavní web i statické stránky. Co se zobrazí, určuje nastaveni.js.
// Tenhle soubor není potřeba měnit.
(function () {
  var videa = window.MOMENTLY_VIDEA || {};

  var STYL =
    '.mv{width:100%;display:flex;flex-direction:column;align-items:center;gap:20px;text-align:center;color:#1F2A22}' +
    '.mv *{box-sizing:border-box}' +
    ".mv h2{margin:0;font-family:Newsreader,Newsreader_400Regular,Georgia,serif;font-weight:400;font-size:clamp(30px,4vw,42px);line-height:1.1;letter-spacing:-.015em;text-wrap:balance}" +
    '.mv-ram{width:100%;max-width:920px;padding:10px;border-radius:36px;background:linear-gradient(135deg,rgba(255,255,255,.62),rgba(255,255,255,.34) 50%,rgba(255,255,255,.5));' +
    '-webkit-backdrop-filter:blur(16px) saturate(1.8);backdrop-filter:blur(16px) saturate(1.8);' +
    'box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 1px 0 0 rgba(255,255,255,.5),inset 0 -1px 1px rgba(255,255,255,.45),0 16px 36px -18px rgba(31,42,34,.45)}' +
    '.mv-vyska .mv-ram{max-width:320px}' +
    // Místo drží poměr stran, takže se stránka při načtení náhledu ani videa nepohne
    '.mv-okno{position:relative;width:100%;aspect-ratio:16/9;border-radius:27px;overflow:hidden;background:#2c4033}' +
    '.mv-vyska .mv-okno{aspect-ratio:9/16}' +
    '.mv-okno video,.mv-okno img{position:absolute;inset:0;width:100%;height:100%;max-width:none;display:block}' +
    '.mv-okno video{object-fit:contain;background:#141c17}.mv-okno img{object-fit:cover}' +
    '.mv-hrat{position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;border-radius:27px;background:rgba(20,28,23,.12);cursor:pointer;display:flex;align-items:center;justify-content:center}' +
    '.mv-hrat span{display:flex;align-items:center;justify-content:center;width:88px;height:88px;border-radius:44px;background:#3D5443;border:3px solid #fff;box-shadow:0 14px 30px -10px rgba(0,0,0,.6);transition:transform .25s cubic-bezier(.3,1.6,.5,1)}' +
    '.mv-hrat:hover span{transform:scale(1.06)}' +
    '.mv-hrat svg{display:block;margin-left:5px}' +
    '.mv-hrat b{position:absolute;right:14px;bottom:14px;padding:5px 12px;border-radius:15px;background:rgba(20,28,23,.85);color:#fff;font:600 15px/20px Figtree,Figtree_600SemiBold,system-ui,sans-serif}' +
    '.mv .mv-hrat:focus-visible{outline:4px solid #fff!important;outline-offset:-10px!important;box-shadow:inset 0 0 0 6px #1F2A22!important}' +
    '.mv-chyba{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;background:#2c4033;color:#fff;font:500 16px/1.5 Figtree,Figtree_500Medium,system-ui,sans-serif}' +
    '.mv-odkaz{display:inline-flex;align-items:center;justify-content:center;height:54px;padding:0 28px;border-radius:27px;background:#3D5443;color:#fff;text-decoration:none;font:600 17px Figtree,Figtree_600SemiBold,system-ui,sans-serif;box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}' +
    '@media (prefers-reduced-motion:reduce){.mv-hrat span{transition:none}}';

  function prvek(znacka, trida, text) {
    var e = document.createElement(znacka);
    if (trida) e.className = trida;
    if (text) e.textContent = text;
    return e;
  }

  // Měří se jen spuštění a dokoukání, bez osobních údajů
  function zmer(udalost, klic) {
    try { if (window.umami) window.umami.track(udalost, { video: klic }); } catch (e) {}
  }

  function zastav(krome) {
    var vsechna = document.querySelectorAll('.mv video');
    for (var i = 0; i < vsechna.length; i++) if (vsechna[i] !== krome) vsechna[i].pause();
  }
  // Spuštění jednoho videa zastaví ostatní
  document.addEventListener('play', function (e) {
    if (e.target.closest && e.target.closest('.mv')) zastav(e.target);
  }, true);

  function jeZapnute(klic) {
    var v = videa[klic];
    return !!(v && v.zapnuto === true && v.video && v.nahled);
  }

  // Vloží video do připraveného místa. Vrací funkci, která ho zase odebere.
  function pripoj(misto, klic) {
    if (!misto || !jeZapnute(klic)) return function () {};
    var v = videa[klic];
    if (!document.getElementById('mv-styl')) {
      var styl = prvek('style'); styl.id = 'mv-styl'; styl.textContent = STYL;
      document.head.appendChild(styl);
    }

    var sekce = prvek('section', 'mv' + (v.format === '9:16' ? ' mv-vyska' : ''));
    sekce.setAttribute('aria-label', v.nadpis);
    sekce.appendChild(prvek('h2', '', v.nadpis));
    var ram = prvek('div', 'mv-ram'), okno = prvek('div', 'mv-okno');

    var video = prvek('video');
    video.setAttribute('preload', 'none');
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.setAttribute('aria-label', v.nadpis);

    var nahled = prvek('img');
    nahled.alt = '';
    nahled.decoding = 'async';
    // Soubory ještě nejsou na webu → raději nic než prázdný rámeček
    nahled.onerror = function () { odeber(); misto.hidden = true; };

    var hrat = prvek('button', 'mv-hrat');
    hrat.type = 'button';
    hrat.setAttribute('aria-label', 'Přehrát video: ' + v.nadpis + (v.delka ? ', délka ' + v.delka : ''));
    hrat.innerHTML = '<span aria-hidden="true"><svg width="34" height="34" viewBox="0 0 24 24" fill="#fff"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg></span>';
    if (v.delka) hrat.appendChild(prvek('b', '', v.delka));

    var chyba = false;
    function ukazChybu() {
      if (chyba) return;
      chyba = true;
      video.controls = false;
      var hlaska = prvek('div', 'mv-chyba', 'Video se teď nepodařilo načíst. Zkus to prosím později.');
      hlaska.setAttribute('role', 'alert');
      okno.appendChild(hlaska);
    }

    hrat.onclick = function () {
      // Video a titulky se začnou stahovat až tady
      video.poster = v.nahled;
      video.onerror = ukazChybu;
      if (v.titulky) {
        var stopa = prvek('track');
        stopa.kind = 'captions'; stopa.srclang = 'cs'; stopa.label = 'Čeština'; stopa.default = true;
        stopa.src = v.titulky;
        video.appendChild(stopa);
        stopa.track.mode = 'showing';
      }
      video.src = v.video;
      video.controls = true;
      okno.removeChild(hrat);
      okno.removeChild(nahled);
      var beh = video.play();
      // Zablokované automatické spuštění není chyba souboru – ovládání zůstává na místě
      if (beh && beh.catch) beh.catch(function () {});
      video.focus();
    };
    video.addEventListener('playing', function () { zmer('video-spusteni', klic); }, { once: true });
    video.addEventListener('ended', function () { zmer('video-dokoukani', klic); }, { once: true });

    okno.appendChild(video); okno.appendChild(nahled); okno.appendChild(hrat);
    ram.appendChild(okno); sekce.appendChild(ram);
    if (v.tlacitko) {
      var odkaz = prvek('a', 'mv-odkaz', v.tlacitko.text);
      odkaz.href = v.tlacitko.odkaz;
      sekce.appendChild(odkaz);
    }
    nahled.src = v.nahled;
    misto.appendChild(sekce);
    misto.hidden = false;

    function odeber() {
      video.pause();
      if (sekce.parentNode) sekce.parentNode.removeChild(sekce);
    }
    return odeber;
  }

  window.MomentlyVideo = { jeZapnute: jeZapnute, pripoj: pripoj, zastav: zastav };
})();
