(function () {
  'use strict';

  // Données des synopsis : la source de vérité, plus de HTML/JS mélangé.
  // textContent insère le texte de façon sûre (pas d'injection HTML).
  var SYNOPSIS = {
    'paquets':  { title: 'Paquets', text: "La vie réserve parfois des surprises désagréables qui s’avèrent au final plutôt avantageuses. Elle peut aussi faire surgir des opportunités à haut risque, des décisions prises dans une situation aveuglante de facilité, sous l’hypnose de la tentation la plus irrésistible ; des décisions qui vous métamorphosent en ce à quoi vous n’auriez jamais souhaité ressembler auparavant. Bruno, Vincent et Rémy vont s’engager sans filet dans des réseaux marécageux ; ils vont vendre de la drogue, par grandes quantités, ils vont s’acheminer avec une chance insolente vers leurs nouveaux rêves de gens riches, au risque d’y perdre leur amitié, leur liberté, leur vie. Mais les apparences sont trompeuses, surtout quand on approche du but en confiance, sans se poser trop de questions. Une réponse claire et amère va surgir d’une direction qu’ils ne pouvaient pas soupçonner." },
    'stade-2':  { title: 'Stade 2', text: "Il n’y a pas si longtemps, on se demandait encore si internet constituerait l’avenir du partage de la connaissance, si les progrès de la médecine continueraient à nous permettre de vivre plus vieux, si le tourisme sur la planète Mars deviendrait une réalité, si la recherche scientifique nous dévoilerait un jour tous les secrets de la matière qui constitue notre univers. Quand on constate que notre savoir se nourrit chaque jour de nouvelles découvertes faites dans les océans, dans les glaces de l’Antarctique, dans les sites de fouilles archéologiques, il nous semble toutefois important de regarder l’intérieur de notre maison autant que les horizons qui l’entourent. Jérôme Calais va se poser beaucoup de questions dans un contexte personnel qui, bien malgré lui, apportera des réponses qui sortiront de ce qui constitue le sommet indiscutable de la connaissance. Ce qu’il va entreprendre contre vents et marées conduira vers une révolution dans la manière dont nous percevons le monde, et la prouesse dont il sera l’architecte amènera la preuve du besoin essentiel d’élargir le champ de notre conscience sans jamais renoncer." },
    'station':  { title: 'Station de Recharge', text: "Pendant des siècles, la force et la cruauté ont été des méthodes efficaces pour obtenir l’assujettissement des peuples. En invoquant l’aide de Dieu ou en maudissant sa domination, l’ère industrielle a débouché sur le chemin d’un confort jamais égalé, puis sur celui des smartphones, des intelligences artificielles et du transhumanisme. En 2038, dans une France anesthésiée où se creuse le fossé entre les villes et les campagnes, Dominique est heureux de constater que la grande fraternité mondiale est enfin parvenue à se propager partout, que le genre social déborde le sexe biologique, que la voiture électrique « sauve la planète », que la bienveillance d’un pouvoir public fédéral permet à ses dirigeants d’exercer leurs compétences et à ses humbles administrés de rester prudemment à leur place. Les détenteurs du pouvoir effacent le passé, effacent Dieu, deviennent Dieu, ils déclarent que l’immortalité humaine sera la prochaine étape. Dominique vit pleinement dans ce présent dont les guerres ont changé de visage. Mais serait-il possible que l’eugénisme, la cruauté et la barbarie soient toujours tapis dans l’ombre de ces nouvelles conquêtes ?" },
    'ecole':    { title: "Quand j'étais à l'école", text: "Il attend. Le client est un gros poisson mais il tarde, sans explication… Pour ce rendez-vous, Olivier n’a pas le droit à l’erreur. C’est un business dans lequel il n’est que débutant. Le temps fait enfler le stress. Rester concentré. Pour tromper cette attente, il laisse remonter les souvenirs. L’école. L’internat des années 70, les règles, la rigueur d’un monde clos où chaque geste était observé, corrigé, sanctionné. Un monde dans lequel il fallait souvent se battre pour exister, ne pas se faire écraser. Et ce soir tout doit basculer, tout va basculer. Pour un sac plein de dollars. Du moins c’est ce qu’il espère. Il a confiance, ça va aller." }
  };

  // ============================================================
  //  PAGINATION DU LIVRE
  // ============================================================
  var book = document.getElementById('myBook');
  var container = document.getElementById('bookContainer');
  var marqueeBanner = document.getElementById('marqueeBanner');
  var leaves = Array.prototype.slice.call(book.querySelectorAll('.leaf'));
  var maxStep = leaves.length; // 1 étape par feuillet
  var currentStep = 0;
  var ZOOM_SCALE = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--zoom-scale')) || 1.14;

  // Sous 768px les pages défilent verticalement : toutes sont actives.
  var mobileQuery = window.matchMedia('(max-width: 768px)');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function setActiveFaces() {
    book.querySelectorAll('.page-face.is-active').forEach(function (face) {
      face.classList.remove('is-active');
    });
    var rightLeaf = leaves[currentStep];
    var leftLeaf = leaves[currentStep - 1];
    if (rightLeaf) rightLeaf.querySelector('.is-recto').classList.add('is-active');
    if (leftLeaf) leftLeaf.querySelector('.is-back').classList.add('is-active');
    // Les pages cachées sortent du parcours clavier et lecteur d'écran.
    book.querySelectorAll('.page-face').forEach(function (face) {
      face.inert = !mobileQuery.matches && !face.classList.contains('is-active');
    });
  }

  function goToStep(step) {
    currentStep = Math.max(0, Math.min(maxStep, step));

    leaves.forEach(function (leaf, index) {
      leaf.classList.toggle('is-flipped', currentStep > index);
    });
    setActiveFaces();

    // Recentrage : couverture seule, spread centré, ou page finale.
    // Le zoom ne s'applique qu'aux spreads intermédiaires.
    var isEndpoint = currentStep === 0 || currentStep === maxStep;
    var bookX = currentStep === 0 ? '-25%' : (currentStep === maxStep ? '25%' : '0%');
    var bookScale = isEndpoint ? 1 : ZOOM_SCALE;
    container.style.setProperty('--book-x', bookX);
    container.style.setProperty('--book-scale', bookScale);

    var isReading = currentStep > 0;
    book.classList.toggle('is-opened', isReading);
    container.classList.toggle('is-reading', isReading);
    if (marqueeBanner) {
      var wasHidden = marqueeBanner.classList.contains('is-hidden');
      marqueeBanner.classList.toggle('is-hidden', isReading);
      // À la réapparition, on relance l'animation depuis le bord droit.
      if (wasHidden && !isReading) {
        var marqueeText = marqueeBanner.querySelector('.marquee-text');
        marqueeText.style.animation = 'none';
        void marqueeText.offsetWidth; // force le reflow
        marqueeText.style.animation = '';
      }
    }

    updateNavButtons();
  }

  // Un bouton masqué perd le focus : on le rend à un bouton encore visible.
  function turnTo(step) {
    goToStep(step);
    if (mobileQuery.matches) return;
    var active = document.activeElement;
    if (!active || active === document.body || active.offsetParent === null || active.closest('[inert]')) {
      document.getElementById(currentStep === maxStep ? 'btnPrev' : 'btnNext').focus({ preventScroll: true });
    }
  }

  function nextPage() { turnTo(currentStep + 1); }
  function prevPage() { turnTo(currentStep - 1); }

  // Va à une double page : feuilletage sur ordinateur, défilement sur mobile.
  function openAt(step) {
    if (mobileQuery.matches) {
      leaves[step - 1].querySelector('.is-back').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      return;
    }
    turnTo(step);
  }

  mobileQuery.addEventListener('change', setActiveFaces);

  function updateNavButtons() {
    // display:none plutôt que visibility:hidden : le bouton caché est
    // retiré du flux, donc le bouton visible reste seul et parfaitement
    // centré dans .controls (qui occupe toute la largeur et justifie
    // son contenu au centre).
    document.getElementById('btnPrev').style.display = currentStep === 0 ? 'none' : '';
    document.getElementById('btnNext').style.display = currentStep === maxStep ? 'none' : '';
    // Le retour au début n'a d'intérêt qu'à partir de la 2e étape :
    // à l'étape 1, « Page précédente » ramène déjà à la couverture.
    document.getElementById('btnHome').style.display = currentStep !== maxStep ? 'none' : '';
  }

  // ============================================================
  //  MODALES (synopsis / mentions légales / contact)
  //  Les trois modales partagent exactement le même comportement
  //  (ouverture, fermeture, clic sur le fond, arrière-plan inerte). Plutôt
  //  que de dupliquer cette logique trois fois, une seule factory
  //  produit un objet { overlay, open, close } pour chacune.
  // ============================================================
  function createModal(overlayId, closeId) {
    var overlay = document.getElementById(overlayId);
    var closeBtn = document.getElementById(closeId);
    var lastFocused = null;
    var background = document.querySelectorAll('.book-container, .site-footer');

    function open() {
      overlay.classList.add('is-active');
      overlay.setAttribute('aria-hidden', 'false');
      lastFocused = document.activeElement;
      // Le reste de la page devient inerte : le focus reste dans la fenêtre.
      background.forEach(function (el) { el.inert = true; });
      closeBtn.focus();
    }

    function close() {
      overlay.classList.remove('is-active');
      overlay.setAttribute('aria-hidden', 'true');
      background.forEach(function (el) { el.inert = false; });
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    // Clic sur le fond sombre = fermeture.
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });

    closeBtn.addEventListener('click', close);

    return { overlay: overlay, open: open, close: close };
  }

  var synopsisModal = createModal('synopsisOverlay', 'synopsisClose');
  var legalModal = createModal('legalOverlay', 'legalClose');
  var contactModal = createModal('contactOverlay', 'contactClose');

  var synopsisTitleEl = document.getElementById('synopsisTitle');
  var synopsisTextEl = document.getElementById('synopsisText');

  function openSynopsis(key) {
    var data = SYNOPSIS[key];
    if (!data) return;
    synopsisTitleEl.textContent = data.title;
    synopsisTextEl.textContent = data.text;
    synopsisModal.open();
  }

  function isModalOpen(modal) {
    return modal.overlay.classList.contains('is-active');
  }

  // ============================================================
  //  ÉCOUTEURS — délégation, zéro attribut onclick dans le HTML
  // ============================================================
  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('.synopsis-trigger');
    if (trigger) { openSynopsis(trigger.getAttribute('data-synopsis')); return; }

    var tocLink = e.target.closest('[data-step]');
    if (tocLink) { openAt(Number(tocLink.getAttribute('data-step'))); return; }

    if (e.target.closest('[data-action="open-book"]')) { openAt(1); return; }
    if (e.target.closest('[data-action="open-legal"]')) { e.preventDefault(); legalModal.open(); return; }
    if (e.target.closest('[data-action="open-contact"]')) { e.preventDefault(); contactModal.open(); return; }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (isModalOpen(synopsisModal)) { synopsisModal.close(); return; }
      if (isModalOpen(legalModal)) { legalModal.close(); return; }
      if (isModalOpen(contactModal)) { contactModal.close(); return; }
    }
    // Flèches gauche / droite : tourner les pages (ordinateur).
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !mobileQuery.matches &&
        !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey &&
        ![synopsisModal, legalModal, contactModal].some(isModalOpen)) {
      if (e.key === 'ArrowRight') nextPage(); else prevPage();
      return;
    }
    // Couverture : Entrée / Espace déclenchent l'ouverture (accessibilité clavier)
    var target = e.target.closest && e.target.closest('[data-action="open-book"]');
    if (target && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      openAt(1);
    }
  });

  document.getElementById('btnPrev').addEventListener('click', prevPage);
  document.getElementById('btnNext').addEventListener('click', nextPage);
  // Retour direct à la couverture : tous les feuillets se referment d'un coup.
  document.getElementById('btnHome').addEventListener('click', function () {
    turnTo(0);
  });

  // ============================================================
  //  ADRESSE E-MAIL RECONSTITUÉE (anti-scraping)
  //  On évite d'écrire l'adresse en clair dans le HTML : elle est
  //  reconstituée ici et injectée au chargement, ce qui la rend
  //  invisible aux robots qui ne lisent que le HTML brut.
  // ============================================================
  var emailUser = 'lionel.daucourt';
  var emailHost = 'mac.com';
  var contactLink = document.getElementById('contactEmailLink');
  if (contactLink) {
    var fullEmail = emailUser + '@' + emailHost;
    contactLink.href = 'mailto:' + fullEmail;
    contactLink.textContent = fullEmail;
  }

  // ============================================================
  //  INDICATION DE SCROLL (mobile uniquement)
  //  La flèche suit la visibilité de l'écran "Bienvenue" via un
  //  IntersectionObserver : elle réapparaît chaque fois qu'on y
  //  revient et disparaît dès qu'on le quitte, dans les deux sens.
  //  Un nudge (glissement + retour) est joué une fois au chargement
  //  pour rendre le geste de scroll plus évident qu'une flèche
  //  statique ; il est annulé si l'utilisateur scrolle avant.
  //  Sans effet sur desktop : .scroll-hint y est display:none en CSS.
  // ============================================================
  var scrollHint = document.getElementById('scrollHint');
  var bookIntro = document.getElementById('bookIntro');
  var isMobile = mobileQuery.matches;

  if (scrollHint && bookIntro && isMobile) {

    if ('IntersectionObserver' in window) {
      var hintObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          scrollHint.classList.toggle('is-hidden', !entry.isIntersecting);
        });
      }, { root: container, threshold: 0.6 });
      hintObserver.observe(bookIntro);
    }

    var userHasScrolled = false;
    container.addEventListener('scroll', function () { userHasScrolled = true; }, { once: true, passive: true });

    setTimeout(function () {
      if (userHasScrolled || reducedMotion.matches) return;
      var NUDGE_DISTANCE = 100;
      var previousSnap = container.style.scrollSnapType;
      container.style.scrollSnapType = 'none'; // le snap couperait sinon l'animation en plein vol
      container.scrollTo({ top: NUDGE_DISTANCE, behavior: 'smooth' });
      setTimeout(function () {
        container.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(function () {
          container.style.scrollSnapType = previousSnap;
        }, 450);
      }, 420);
    }, 900);
  }

  goToStep(0); // état initial : livre fermé
})();
