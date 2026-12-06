/**
* Template Name: MyResume
* Updated: Jul 27 2023 with Bootstrap v5.3.1
* Template URL: https://bootstrapmade.com/free-html-bootstrap-template-my-resume/
* Author: BootstrapMade.com
* License: https://bootstrapmade.com/license/
*/
(function() {
  "use strict";

  /**
   * Easy selector helper function
   */
  const select = (el, all = false) => {
    el = el.trim()
    if (all) {
      return [...document.querySelectorAll(el)]
    } else {
      return document.querySelector(el)
    }
  }

  /**
   * Easy event listener function
   */
  const on = (type, el, listener, all = false) => {
    let selectEl = select(el, all)
    if (selectEl) {
      if (all) {
        selectEl.forEach(e => e.addEventListener(type, listener))
      } else {
        selectEl.addEventListener(type, listener)
      }
    }
  }

  /**
   * Easy on scroll event listener 
   */
  const onscroll = (el, listener) => {
    el.addEventListener('scroll', listener)
  }

  /**
   * Navbar links active state on scroll
   */
  let navbarlinks = select('#navbar .scrollto', true)
  const navbarlinksActive = () => {
    let position = window.scrollY + 200
    navbarlinks.forEach(navbarlink => {
      if (!navbarlink.hash) return
      let section = select(navbarlink.hash)
      if (!section) return
      if (position >= section.offsetTop && position <= (section.offsetTop + section.offsetHeight)) {
        navbarlink.classList.add('active')
      } else {
        navbarlink.classList.remove('active')
      }
    })
  }
  window.addEventListener('load', navbarlinksActive)
  onscroll(document, navbarlinksActive)

  /**
   * Scrolls to an element with header offset
   */
  const scrollto = (el) => {
    let elementPos = select(el).offsetTop
    window.scrollTo({
      top: elementPos,
      behavior: 'smooth'
    })
  }

  /**
   * Back to top button
   */
  let backtotop = select('.back-to-top')
  if (backtotop) {
    const toggleBacktotop = () => {
      if (window.scrollY > 100) {
        backtotop.classList.add('active')
      } else {
        backtotop.classList.remove('active')
      }
    }
    window.addEventListener('load', toggleBacktotop)
    onscroll(document, toggleBacktotop)
  }

  /**
   * Mobile nav toggle
   */
  on('click', '.mobile-nav-toggle', function(e) {
    select('body').classList.toggle('mobile-nav-active')
    this.classList.toggle('bi-list')
    this.classList.toggle('bi-x')
  })

  /**
   * Scrool with ofset on links with a class name .scrollto
   */
  on('click', '.scrollto', function(e) {
    if (select(this.hash)) {
      e.preventDefault()

      let body = select('body')
      if (body.classList.contains('mobile-nav-active')) {
        body.classList.remove('mobile-nav-active')
        let navbarToggle = select('.mobile-nav-toggle')
        navbarToggle.classList.toggle('bi-list')
        navbarToggle.classList.toggle('bi-x')
      }
      scrollto(this.hash)
    }
  }, true)

  /**
   * Scroll with ofset on page load with hash links in the url
   */
  window.addEventListener('load', () => {
    if (window.location.hash) {
      if (select(window.location.hash)) {
        scrollto(window.location.hash)
      }
    }
  });

  /**
   * Preloader
   */
  let preloader = select('#preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      preloader.remove()
    });
  }

  /**
   * Hero type effect
   */
  const typed = select('.typed')
  if (typed) {
    let typed_strings = typed.getAttribute('data-typed-items')
    typed_strings = typed_strings.split(',')
    new Typed('.typed', {
      strings: typed_strings,
      loop: true,
      typeSpeed: 100,
      backSpeed: 50,
      backDelay: 2000
    });
  }

  /**
   * Skills animation
   */
  let skilsContent = select('.skills-content');
  if (skilsContent) {
    new Waypoint({
      element: skilsContent,
      offset: '80%',
      handler: function(direction) {
        let progress = select('.progress .progress-bar', true);
        progress.forEach((el) => {
          el.style.width = el.getAttribute('aria-valuenow') + '%'
        });
      }
    })
  }

  /**
   * Porfolio isotope and filter
   */
  window.addEventListener('load', () => {
    let portfolioContainer = select('.portfolio-container');
    if (portfolioContainer) {
      let portfolioIsotope = new Isotope(portfolioContainer, {
        itemSelector: '.portfolio-item',
        layoutMode: 'masonry',
        masonry: {
          columnWidth: '.portfolio-item'
        },
        percentPosition: true
      });

      let portfolioFilters = select('#portfolio-flters li', true);

      on('click', '#portfolio-flters li', function(e) {
        e.preventDefault();
        portfolioFilters.forEach(function(el) {
          el.classList.remove('filter-active');
        });
        this.classList.add('filter-active');

        portfolioIsotope.arrange({
          filter: this.getAttribute('data-filter')
        });
        portfolioIsotope.on('arrangeComplete', function() {
          AOS.refresh()
        });
      }, true);
    }

  });

  /**
   * Initiate portfolio lightbox 
   */
  const portfolioLightbox = GLightbox({
    selector: '.portfolio-lightbox'
  });

  /**
   * Initiate portfolio details lightbox 
   */
  const portfolioDetailsLightbox = GLightbox({
    selector: '.portfolio-details-lightbox',
    width: '90%',
    height: '90vh'
  });

  /**
   * Portfolio details slider
   */
  new Swiper('.portfolio-details-slider', {
    speed: 400,
    loop: true,
    autoplay: {
      delay: 5000,
      disableOnInteraction: false
    },
    pagination: {
      el: '.swiper-pagination',
      type: 'bullets',
      clickable: true
    }
  });

  /**
   * Testimonials slider
   */
  new Swiper('.testimonials-slider', {
    speed: 600,
    loop: true,
    autoplay: {
      delay: 5000,
      disableOnInteraction: false
    },
    slidesPerView: 'auto',
    pagination: {
      el: '.swiper-pagination',
      type: 'bullets',
      clickable: true
    }
  });

  /**
   * Animation on scroll
   */
  window.addEventListener('load', () => {
    AOS.init({
      duration: 1000,
      easing: 'ease-in-out',
      once: true,
      mirror: false
    })
  });

  /**
   * Initiate Pure Counter 
   */
  new PureCounter();

  /**
   * On-Demand Photography Gallery Modal
   */
  const photographyItems = [
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Acre 1.jpg', city: 'Acre', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Acre 2.jpg', city: 'Acre', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Acre 3.jpg', city: 'Acre', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Acre 4.jpg', city: 'Acre', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Acre 5.jpg', city: 'Acre', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Acre 6.jpg', city: 'Acre', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Acre 7.jpg', city: 'Acre', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Amsterdam 1.jpg', city: 'Amsterdam', country: 'The Netherlands' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Amsterdam 2.jpg', city: 'Amsterdam', country: 'The Netherlands' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Amsterdam 3.jpg', city: 'Amsterdam', country: 'The Netherlands' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Amsterdam 4.jpg', city: 'Amsterdam', country: 'The Netherlands' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Big Basin Redwoods State Park 2.jpg', city: 'Big Basin Redwoods State Park', country: 'CA, USA' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Bruges 2.jpg', city: 'Bruges', country: 'Belgium' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Bruges 3.jpg', city: 'Bruges', country: 'Belgium' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Bruges 4.jpg', city: 'Bruges', country: 'Belgium' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Brussels 1.jpg', city: 'Brussels', country: 'Belgium' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Brussels 2.jpg', city: 'Brussels', country: 'Belgium' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Kfar Saba 1.jpg', city: 'Kfar Saba', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Kfar Saba 2.jpg', city: 'Kfar Saba', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Kfar Saba 3.jpg', city: 'Kfar Saba', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Kfar Saba 4.jpg', city: 'Kfar Saba', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Kfar Saba 5.jpg', city: 'Kfar Saba', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Manhattan 1.jpg', city: 'Manhattan', country: 'NYC, USA' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Manhattan 2.jpg', city: 'Manhattan', country: 'NYC, USA' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Manhattan 3.jpg', city: 'Manhattan', country: 'NYC, USA' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Manhattan 4.jpg', city: 'Manhattan', country: 'NYC, USA' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Manhattan 5.jpg', city: 'Manhattan', country: 'NYC, USA' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Manhattan 6.jpg', city: 'Manhattan', country: 'NYC, USA' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Manhattan 8.jpg', city: 'Manhattan', country: 'NYC, USA' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 1.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 2.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 3.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 4.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 5.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 6.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 7.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 8.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 9.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Rome 1.jpg', city: 'Rome', country: 'Italy' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Rome 2.jpg', city: 'Rome', country: 'Italy' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Rome 3.jpg', city: 'Rome', country: 'Italy' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Rome 4.jpg', city: 'Rome', country: 'Italy' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Tel-Aviv 1.jpg', city: 'Tel-Aviv', country: 'Israel' },
    { category: 'street', src: 'assets/img/photography/street/001.jpg' },
    { category: 'street', src: 'assets/img/photography/street/002.jpg' },
    { category: 'street', src: 'assets/img/photography/street/003.jpg' },
    { category: 'street', src: 'assets/img/photography/street/004.jpg' },
    { category: 'street', src: 'assets/img/photography/street/005.jpg' },
    { category: 'street', src: 'assets/img/photography/street/006.jpg' },
    { category: 'street', src: 'assets/img/photography/street/007.jpg' },
    { category: 'street', src: 'assets/img/photography/street/009.jpg' },
    { category: 'street', src: 'assets/img/photography/street/010.jpg' },
    { category: 'street', src: 'assets/img/photography/street/011.jpg' },
    { category: 'street', src: 'assets/img/photography/street/012.jpg' },
    { category: 'street', src: 'assets/img/photography/street/013.jpg' },
    { category: 'street', src: 'assets/img/photography/street/014.jpg' },
    { category: 'street', src: 'assets/img/photography/street/015.jpg' },
    { category: 'street', src: 'assets/img/photography/street/016.jpg' },
    { category: 'street', src: 'assets/img/photography/street/017.jpg' },
    { category: 'street', src: 'assets/img/photography/street/018.jpg' },
    { category: 'street', src: 'assets/img/photography/street/019.jpg' },
    { category: 'street', src: 'assets/img/photography/street/020.jpg' },
    { category: 'street', src: 'assets/img/photography/street/021.jpg' },
    { category: 'street', src: 'assets/img/photography/street/022.jpg' },
    { category: 'street', src: 'assets/img/photography/street/023.jpg' }
  ];

  let photoModalLightbox = null;
  const photoModal = select('#photo-gallery-modal');
  const photoModalGrid = select('#photo-modal-grid');
  const photoModalScroll = select('#photo-modal-scroll');
  const photoModalCount = select('#photo-modal-count');
  const photoFilterBtns = select('.photo-filter-btn', true);

  const renderPhotoModalItems = (filter) => {
    if (!photoModalGrid) return;
    const filtered = filter === 'all'
      ? photographyItems
      : photographyItems.filter(item => item.category === filter);

    if (photoModalCount) {
      photoModalCount.textContent = filtered.length + ' Photos';
    }

    photoFilterBtns.forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-gallery-filter') === filter);
    });

    photoModalGrid.innerHTML = filtered.map(item => {
      const label = item.city ? (item.city + ', ' + item.country) : 'Street Photography';
      const metaHtml = item.city
        ? '<div class="photo-item-caption"><h4>' + item.city + '</h4><p>' + item.country + '</p></div>'
        : '<div class="photo-item-caption"><h4>Street Photography</h4></div>';
      return (
        '<div class="photo-modal-item">' +
          '<a href="' + item.src + '" class="photo-modal-lightbox" data-gallery="modalPhotoGallery" title="' + (item.city ? label : '') + '">' +
            '<img src="' + item.src + '" alt="' + label + '" loading="lazy">' +
            '<div class="photo-modal-item-overlay">' +
              metaHtml +
              '<span class="photo-item-zoom"><i class="bi bi-arrows-angle-expand"></i></span>' +
            '</div>' +
          '</a>' +
        '</div>'
      );
    }).join('');

    if (photoModalScroll) {
      photoModalScroll.scrollTop = 0;
    }

    if (photoModalLightbox) {
      photoModalLightbox.destroy();
    }
    photoModalLightbox = GLightbox({
      selector: '.photo-modal-lightbox'
    });
  };

  const openPhotoModal = (filter = 'all') => {
    if (!photoModal) return;
    renderPhotoModalItems(filter);
    photoModal.classList.add('is-open');
    photoModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closePhotoModal = () => {
    if (!photoModal) return;
    photoModal.classList.remove('is-open');
    photoModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  on('click', '[data-open-gallery]', function(e) {
    e.preventDefault();
    const filter = this.getAttribute('data-open-gallery') || 'all';
    openPhotoModal(filter);
  }, true);

  on('keydown', '.photo-collection-card[data-open-gallery]', function(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const filter = this.getAttribute('data-open-gallery') || 'all';
      openPhotoModal(filter);
    }
  }, true);

  on('click', '.photo-filter-btn', function(e) {
    e.preventDefault();
    const filter = this.getAttribute('data-gallery-filter') || 'all';
    renderPhotoModalItems(filter);
  }, true);

  on('click', '[data-close-gallery]', function(e) {
    e.preventDefault();
    closePhotoModal();
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && photoModal && photoModal.classList.contains('is-open')) {
      if (!document.body.classList.contains('glightbox-open')) {
        closePhotoModal();
      }
    }
  });

  /**
   * On-Demand Research Publications Gallery Modal
   */
  const researchPapers = [
    {
      category: 'systems',
      title: 'QuiCK: A Queuing System in CloudKit',
      venue: 'SIGMOD, 2021',
      award: '',
      color: 'blue',
      icon: 'bx bx-add-to-queue',
      pdf: 'assets/docs/QuiCK.pdf',
      paragraphs: [
        "As part of my work in the ACS Applied Research Team, I was the TL of QuiCK - a queuing system built for managing asynchronous tasks in CloudKit, Apple's storage backend service.",
        "It was a great experience working on QuiCK and bringing it from idea to production at scale."
      ],
      extraLinks: [
        { label: 'Watch Presentation', url: 'https://www.youtube.com/watch?v=I9mNENkZT90', icon: 'bi bi-play-circle' }
      ]
    },
    {
      category: 'theory',
      title: 'FairLedger: A Fair Blockchain Protocol for Financial Institutions',
      venue: 'OPODIS, 2019',
      award: 'Best Paper Award',
      color: 'orange',
      icon: 'bi bi-bank',
      pdf: 'assets/docs/FairLedger.pdf',
      paragraphs: [
        "Working closely with Sasha (Alexander) on this was a fantastic journey. Back in the days when blockchain (i.e., a shared distributed history) was the fastest emerging topic in the neighborhood, we asked what it would take for selfish players to run such a protocol fairly.",
        "Our answer was this work."
      ],
      extraLinks: []
    },
    {
      category: 'theory',
      title: 'Composing Ordered Sequential Consistency',
      venue: 'Inf. Process. Lett., 2017',
      award: '',
      color: 'pink',
      icon: 'bi bi-bricks',
      pdf: 'assets/docs/composing-ipl.pdf',
      paragraphs: [
        'While taking a small break to sleep while working hard on the proof for our "Modular Composition of Coordination Services" paper, I remember not letting go of thoughts about possible execution histories. Then, out of nowhere, I realized I could generalize two known correctness criteria under one definition (linearizability and sequential consistency) and prove the composition of that new abstraction.',
        "It was a small win, but my favorite one in my Ph.D."
      ],
      extraLinks: []
    },
    {
      category: 'systems',
      title: 'Slicer: Auto-Sharding for Datacenter Applications',
      venue: 'OSDI, 2016',
      award: '',
      color: 'yellow',
      icon: 'bx bx-map',
      pdf: 'assets/docs/Slicer.pdf',
      paragraphs: [
        "On my first internship at Google, I received a task to design a new load-balancing algorithm for Slicer - Google's internal Sharding-As-A-Service system, replacing an existing variant of consistent hashing in use.",
        "We designed a generic algorithm that we named \u201cWeighted Moves\u201d - the idea was to evaluate a few types of small load changes iteratively (i.e., \u201cmoves\u201d) with respect to a user-defined cost function and to make progress as long as there's an allowance for them."
      ],
      extraLinks: []
    },
    {
      category: 'systems',
      title: 'Modular Composition of Coordination Services',
      venue: 'USENIX ATC, 2016',
      award: '',
      color: 'red',
      icon: 'bx bxs-cat',
      pdf: 'assets/docs/ZooNet.pdf',
      paragraphs: [
        "I received this project during my internship at Yahoo! Research. The initial goal was to design and implement a way to work with multiple instances of ZooKeeper while maintaining the semantics.",
        "I started by examining ZooKeeper and learning its internals. Then, we identified possible improvements in ZooKeeper's performance and contributed them to the project along with a system test that generates corresponding workloads.",
        "For the construction of multiple instances, we proposed the modular composition approach, a client-side solution that I really liked."
      ],
      extraLinks: [
        { label: 'Presentation Slides', url: 'assets/docs/atc16_slides_lev-ari.pdf', icon: 'bi bi-easel' }
      ]
    },
    {
      category: 'theory',
      title: 'On Correctness of Data Structures under Reads-Write Concurrency',
      venue: 'DISC, 2014',
      award: '',
      color: 'teal',
      icon: 'bx bxs-share-alt',
      pdf: 'assets/docs/On_Correctness_of_Data_Structures_under_Reads-Write_Concurrency.pdf',
      paragraphs: [
        "This is the first scientific paper I wrote. I remember how amazed I was by how much time it takes to squeeze the essence of what you're trying to say to present your findings concisely."
      ],
      extraLinks: []
    }
  ];

  const papersModal = select('#papers-gallery-modal');
  const papersModalGrid = select('#papers-modal-grid');
  const papersModalScroll = select('#papers-modal-scroll');
  const papersModalCount = select('#papers-modal-count');
  const papersFilterBtns = select('.papers-filter-btn', true);

  const escapeHtml = (str) => str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const renderPapersModalItems = (filter) => {
    if (!papersModalGrid) return;
    const filtered = filter === 'all'
      ? researchPapers
      : researchPapers.filter(paper => paper.category === filter);

    if (papersModalCount) {
      papersModalCount.textContent = filtered.length + (filtered.length === 1 ? ' Paper' : ' Papers');
    }

    papersFilterBtns.forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-papers-filter') === filter);
    });

    papersModalGrid.innerHTML = filtered.map(paper => {
      const awardHtml = paper.award
        ? '<span class="paper-award-badge"><i class="bi bi-trophy-fill"></i> ' + escapeHtml(paper.award) + '</span>'
        : '';
      const paragraphsHtml = paper.paragraphs
        .map(p => '<p>' + escapeHtml(p) + '</p>')
        .join('');
      const extraLinksHtml = paper.extraLinks
        .map(link => (
          '<a href="' + link.url + '" target="_blank" rel="noopener noreferrer" class="paper-action-btn paper-action-secondary">' +
            '<i class="' + link.icon + '"></i> ' + escapeHtml(link.label) +
          '</a>'
        ))
        .join('');

      return (
        '<article class="paper-modal-card paper-card-' + paper.color + '">' +
          '<div class="paper-modal-card-top">' +
            '<a href="' + paper.pdf + '" target="_blank" rel="noopener noreferrer" class="paper-modal-icon" aria-label="Open PDF for ' + escapeHtml(paper.title) + '">' +
              '<i class="' + paper.icon + '"></i>' +
            '</a>' +
            '<div class="paper-modal-badges">' +
              '<span class="paper-venue-badge">' + escapeHtml(paper.venue) + '</span>' +
              awardHtml +
            '</div>' +
          '</div>' +
          '<h4><a href="' + paper.pdf + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(paper.title) + '</a></h4>' +
          '<div class="paper-modal-desc">' + paragraphsHtml + '</div>' +
          '<div class="paper-modal-actions">' +
            '<a href="' + paper.pdf + '" target="_blank" rel="noopener noreferrer" class="paper-action-btn paper-action-primary">' +
              '<i class="bi bi-file-earmark-pdf"></i> Read PDF' +
            '</a>' +
            extraLinksHtml +
          '</div>' +
        '</article>'
      );
    }).join('');

    if (papersModalScroll) {
      papersModalScroll.scrollTop = 0;
    }
  };

  const openPapersModal = (filter = 'all') => {
    if (!papersModal) return;
    renderPapersModalItems(filter);
    papersModal.classList.add('is-open');
    papersModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closePapersModal = () => {
    if (!papersModal) return;
    papersModal.classList.remove('is-open');
    papersModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  on('click', '[data-open-papers]', function(e) {
    e.preventDefault();
    const filter = this.getAttribute('data-open-papers') || 'all';
    openPapersModal(filter);
  }, true);

  on('keydown', '.paper-collection-card[data-open-papers]', function(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const filter = this.getAttribute('data-open-papers') || 'all';
      openPapersModal(filter);
    }
  }, true);

  on('click', '.papers-filter-btn', function(e) {
    e.preventDefault();
    const filter = this.getAttribute('data-papers-filter') || 'all';
    renderPapersModalItems(filter);
  }, true);

  on('click', '[data-close-papers]', function(e) {
    e.preventDefault();
    closePapersModal();
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && papersModal && papersModal.classList.contains('is-open')) {
      closePapersModal();
    }
  });

})()