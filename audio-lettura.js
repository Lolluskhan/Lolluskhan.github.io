/* AUDIOLETTURA: piccolo lettore discreto sotto il titolo di un articolo.

   Come usarlo in un articolo:
   1. metti il file .mp3 nella cartella dell'articolo;
   2. dentro <div class="article-header">, sotto la data, incolla:

      <div class="audio-lettura" data-src="nome-del-file.mp3" data-durata="4 min"></div>

   3. prima di </body> aggiungi (con ../ se l'articolo è in una sezione):

      <script src="../audio-lettura.js"></script>

   Lo stile è in style.css, alla voce AUDIOLETTURA. */

(function () {
  var ICONA_PLAY  = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6L13 8z"/></svg>';
  var ICONA_PAUSA = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 3h2.6v10H4.5zM8.9 3h2.6v10H8.9z"/></svg>';

  function tempo(s) {
    s = Math.max(0, Math.floor(s || 0));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  document.querySelectorAll('.audio-lettura').forEach(function (box) {
    var durata = box.getAttribute('data-durata') || '';
    var audio = new Audio();
    audio.preload = 'none';           // scarica il file solo quando si preme play
    audio.src = box.getAttribute('data-src');

    box.innerHTML =
      '<button type="button" class="audio-play" aria-label="Ascolta l\'articolo">' + ICONA_PLAY + '</button>' +
      '<div class="audio-testo">' +
        '<span class="audio-etichetta">Ascolta l\'articolo</span>' +
        '<span class="audio-meta">' + (durata ? durata + ' · ' : '') + 'letto da una voce artificiale</span>' +
        '<div class="audio-barra" role="slider" tabindex="0" aria-label="Posizione nella lettura" ' +
          'aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" hidden>' +
          '<div class="audio-barra-piena"></div>' +
        '</div>' +
      '</div>';

    var bottone = box.querySelector('.audio-play');
    var meta    = box.querySelector('.audio-meta');
    var barra   = box.querySelector('.audio-barra');
    var piena   = box.querySelector('.audio-barra-piena');
    var avviato = false;

    function aggiorna() {
      var tot = audio.duration || 0;
      var pct = tot ? audio.currentTime / tot * 100 : 0;
      piena.style.width = pct + '%';
      barra.setAttribute('aria-valuenow', Math.round(pct));
      barra.setAttribute('aria-valuetext', tempo(audio.currentTime) + ' di ' + tempo(tot));
      if (avviato) meta.textContent = tempo(audio.currentTime) + ' / ' + (tot ? tempo(tot) : durata);
    }

    bottone.addEventListener('click', function () {
      if (audio.paused) audio.play(); else audio.pause();
    });

    audio.addEventListener('play', function () {
      avviato = true;
      barra.hidden = false;
      box.classList.add('in-ascolto');
      bottone.innerHTML = ICONA_PAUSA;
      bottone.setAttribute('aria-label', 'Metti in pausa');
      aggiorna();
    });
    audio.addEventListener('pause', function () {
      bottone.innerHTML = ICONA_PLAY;
      bottone.setAttribute('aria-label', 'Riprendi l\'ascolto');
    });
    audio.addEventListener('ended', function () { audio.currentTime = 0; aggiorna(); });
    audio.addEventListener('timeupdate', aggiorna);
    audio.addEventListener('loadedmetadata', aggiorna);
    audio.addEventListener('error', function () {
      meta.textContent = 'Audio non disponibile';
      bottone.disabled = true;
    });

    function vaiA(frazione) {
      if (audio.duration) audio.currentTime = Math.min(1, Math.max(0, frazione)) * audio.duration;
    }
    barra.addEventListener('click', function (e) {
      var r = barra.getBoundingClientRect();
      vaiA((e.clientX - r.left) / r.width);
    });
    barra.addEventListener('keydown', function (e) {
      if (!audio.duration) return;
      if (e.key === 'ArrowRight') { audio.currentTime = Math.min(audio.duration, audio.currentTime + 10); e.preventDefault(); }
      if (e.key === 'ArrowLeft')  { audio.currentTime = Math.max(0, audio.currentTime - 10); e.preventDefault(); }
    });
  });
})();
