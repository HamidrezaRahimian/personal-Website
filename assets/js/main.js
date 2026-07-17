/**
* Template Name: iPortfolio
* Template URL: https://bootstrapmade.com/iportfolio-bootstrap-portfolio-websites-template/
* Updated: Jun 29 2024 with Bootstrap v5.3.3
* Author: BootstrapMade.com
* License: https://bootstrapmade.com/license/
*/

(function() {
  "use strict";

  /**
   * Header toggle
   */
  const headerToggleBtn = document.querySelector('.header-toggle');

  function headerToggle() {
    document.querySelector('#header').classList.toggle('header-show');
    headerToggleBtn.classList.toggle('bi-list');
    headerToggleBtn.classList.toggle('bi-x');
  }
  headerToggleBtn.addEventListener('click', headerToggle);

  /**
   * Hide mobile nav on same-page/hash links
   */
  document.querySelectorAll('#navmenu a').forEach(navmenu => {
    navmenu.addEventListener('click', () => {
      if (document.querySelector('.header-show')) {
        headerToggle();
      }
    });

  });

  /**
   * Toggle mobile nav dropdowns
   */
  document.querySelectorAll('.navmenu .toggle-dropdown').forEach(navmenu => {
    navmenu.addEventListener('click', function(e) {
      e.preventDefault();
      this.parentNode.classList.toggle('active');
      this.parentNode.nextElementSibling.classList.toggle('dropdown-active');
      e.stopImmediatePropagation();
    });
  });

  /**
   * Preloader
   */
  const preloader = document.querySelector('#preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      preloader.remove();
    });
  }

  /**
   * Scroll top button
   */
  let scrollTop = document.querySelector('.scroll-top');

  function toggleScrollTop() {
    if (scrollTop) {
      window.scrollY > 100 ? scrollTop.classList.add('active') : scrollTop.classList.remove('active');
    }
  }
  scrollTop.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  window.addEventListener('load', toggleScrollTop);
  document.addEventListener('scroll', toggleScrollTop);

  /**
   * Animation on scroll function and init
   */
  function aosInit() {
    AOS.init({
      duration: 600,
      easing: 'ease-in-out',
      once: true,
      mirror: false
    });
  }
  window.addEventListener('load', aosInit);

  /**
   * Init typed.js
   */
  const selectTyped = document.querySelector('.typed');
  if (selectTyped) {
    let typed_strings = selectTyped.getAttribute('data-typed-items');
    typed_strings = typed_strings.split(',');
    new Typed('.typed', {
      strings: typed_strings,
      loop: true,
      typeSpeed: 100,
      backSpeed: 50,
      backDelay: 2000
    });
  }

  /**
   * Initiate Pure Counter
   */
  new PureCounter();

  /**
   * Animate the skills items on reveal
   */
  let skillsAnimation = document.querySelectorAll('.skills-animation');
  skillsAnimation.forEach((item) => {
    new Waypoint({
      element: item,
      offset: '80%',
      handler: function(direction) {
        let progress = item.querySelectorAll('.progress .progress-bar');
        progress.forEach(el => {
          el.style.width = el.getAttribute('aria-valuenow') + '%';
        });
      }
    });
  });

  /**
   * Build portfolio cards for every image in the portfolio asset folder.
   * GitHub Pages cannot enumerate folders at runtime, so this manifest keeps
   * the "All" collection complete while preserving the hand-written cards.
   */
  const portfolioImages = [
    '6f2cae41-d485-4e67-8fb6-b5a99a79804b.JPEG', 'IMG_0124.JPEG', 'IMG_0135.JPEG',
    'IMG_0424.JPEG', 'IMG_0716.JPEG', 'IMG_0911.JPEG', 'IMG_0990.JPEG', 'IMG_2310.JPEG',
    'IMG_2550.JPEG', 'IMG_2604.JPEG', 'IMG_3077.JPEG', 'IMG_4447.JPEG', 'IMG_5325.JPEG',
    'IMG_5664.JPEG', 'IMG_5743.JPEG', 'IMG_5859.JPEG', 'IMG_6935.JPEG', 'IMG_6974.JPEG',
    'IMG_8057.JPEG', 'IMG_8238.JPEG', 'IMG_8272.JPEG', 'IMG_8343.JPEG', 'IMG_8923.JPEG',
    'IMG_8965.JPEG', 'IMG_9046.JPEG', 'IMG_9063.JPEG', 'IMG_9089 (1).JPEG', 'IMG_9259.JPEG',
    'IMG_9424.JPEG', 'IMG_9453.JPEG', 'IMG_9591.JPEG', 'IMG_9919.JPEG', 'my-profile-img.jpg',
    'travel-amsterdam.jpg', 'travel-amsterdam2.jpg', 'travel-badmergentheim.jpg',
    'travel-badmergentheim2.jpg', 'travel-bilbao.jpg', 'travel-bilbao2.jpg',
    'travel-copenhagen.jpg', 'travel-db.jpg', 'travel-denmark.jpg', 'travel-denmark2.jpg',
    'travel-dubai1.jpg', 'travel-dubai2.jpg', 'travel-dubai4.jpg', 'travel-dubai5.jpg',
    'travel-dubai6.jpg', 'travel-dunelapilat.jpg', 'travel-frankfurt.jpg', 'travel-hamburg.jpg',
    'travel-hamburg2.jpg', 'travel-hamburg3.jpg', 'travel-iran.jpg', 'travel-isfahan.jpg',
    'travel-kish.jpg', 'travel-kish2.jpg', 'travel-kish3.jpg', 'travel-kish4.jpg',
    'travel-luxamburg.jpg', 'travel-luxamburg2.jpg', 'travel-luxamburg3.jpg',
    'travel-mallorca.jpg', 'travel-paris2.jpg', 'travel-paris3.jpg', 'travel-paris4.jpg',
    'travel-shk.jpg', 'travel-wurzburg.jpg', 'Vparis.jpg'
  ];

  const portfolioGrid = document.querySelector('#portfolio .isotope-container');
  if (portfolioGrid) {
    const existingImages = new Set(
      [...portfolioGrid.querySelectorAll('.portfolio-content img')]
        .map(image => decodeURIComponent(image.src.split('/').pop()).toLowerCase())
    );

    const getPortfolioMeta = (filename) => {
      const name = filename.toLowerCase();
      const europePlaces = ['amsterdam', 'badmergentheim', 'bilbao', 'copenhagen', 'denmark',
        'dunelapilat', 'frankfurt', 'hamburg', 'luxamburg', 'mallorca', 'paris', 'wurzburg'];
      const middleEastPlaces = ['dubai', 'iran', 'isfahan', 'kish'];
      const cityPlaces = ['amsterdam', 'bilbao', 'copenhagen', 'dubai', 'frankfurt', 'hamburg',
        'isfahan', 'luxamburg', 'paris', 'wurzburg'];
      const naturePlaces = ['badmergentheim', 'denmark', 'dunelapilat', 'kish', 'mallorca'];
      const titleSource = filename.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ').replace(/\s+/g, ' ').trim();
      const title = titleSource.startsWith('IMG') || /^[0-9a-f-]{20,}$/i.test(titleSource)
        ? 'Personal Travel Moment'
        : titleSource.replace(/^travel\s+/i, '').replace(/\b\w/g, letter => letter.toUpperCase());
      const filters = [];
      if (europePlaces.some(place => name.includes(place))) filters.push('filter-europe');
      if (middleEastPlaces.some(place => name.includes(place))) filters.push('filter-middle-east');
      if (cityPlaces.some(place => name.includes(place))) filters.push('filter-cities');
      if (naturePlaces.some(place => name.includes(place))) filters.push('filter-nature');
      if (name.startsWith('img_') || name.includes('profile') || /^[0-9a-f-]{20,}/.test(name)) {
        filters.push('filter-personal');
      }
      if (!filters.length) filters.push('filter-personal');
      return { title, filters: [...new Set(filters)] };
    };

    portfolioImages.forEach(filename => {
      if (existingImages.has(filename.toLowerCase())) return;
      const { title, filters } = getPortfolioMeta(filename);
      const item = document.createElement('div');
      item.className = `col-lg-4 col-md-6 portfolio-item isotope-item ${filters.join(' ')}`;
      const content = document.createElement('div');
      content.className = 'portfolio-content h-100';
      const image = document.createElement('img');
      image.src = `assets/img/portfolio/${filename}`;
      image.className = 'img-fluid';
      image.loading = 'lazy';
      image.alt = `${title} from Alex Rahimian's travel and personal portfolio`;
      const info = document.createElement('div');
      info.className = 'portfolio-info';
      const heading = document.createElement('h4');
      heading.textContent = title;
      const description = document.createElement('p');
      description.textContent = 'Travel and personal photography';
      const preview = document.createElement('a');
      preview.href = image.src;
      preview.title = title;
      preview.className = 'glightbox preview-link';
      preview.setAttribute('data-gallery', 'portfolio-gallery');
      preview.setAttribute('aria-label', `Open ${title} image`);
      preview.innerHTML = '<i class="bi bi-zoom-in"></i>';
      info.append(heading, description, preview);
      content.append(image, info);
      item.appendChild(content);
      portfolioGrid.appendChild(item);
    });
  }

  /**
   * Initiate glightbox
   */
  const glightbox = GLightbox({
    selector: '.glightbox',
    touchNavigation: true,
    loop: true,
    closeButton: true,
    zoomable: true,
    draggable: true
  });

  /**
   * Init isotope layout and filters
   */
  document.querySelectorAll('.isotope-layout').forEach(function(isotopeItem) {
    let layout = isotopeItem.getAttribute('data-layout') ?? 'masonry';
    let filter = isotopeItem.getAttribute('data-default-filter') ?? '*';
    let sort = isotopeItem.getAttribute('data-sort') ?? 'original-order';

    let initIsotope;
    imagesLoaded(isotopeItem.querySelector('.isotope-container'), function() {
      initIsotope = new Isotope(isotopeItem.querySelector('.isotope-container'), {
        itemSelector: '.isotope-item',
        layoutMode: layout,
        filter: filter,
        sortBy: sort
      });
    });

    isotopeItem.querySelectorAll('.isotope-filters li').forEach(function(filters) {
      filters.addEventListener('click', function() {
        isotopeItem.querySelector('.isotope-filters .filter-active').classList.remove('filter-active');
        this.classList.add('filter-active');
        initIsotope.arrange({
          filter: this.getAttribute('data-filter')
        });
        if (typeof aosInit === 'function') {
          aosInit();
        }
      }, false);
    });

  });

  /**
   * Init swiper sliders
   */
  function initSwiper() {
    document.querySelectorAll(".init-swiper").forEach(function(swiperElement) {
      let config = JSON.parse(
        swiperElement.querySelector(".swiper-config").innerHTML.trim()
      );

      if (swiperElement.classList.contains("swiper-tab")) {
        initSwiperWithCustomPagination(swiperElement, config);
      } else {
        new Swiper(swiperElement, config);
      }
    });
  }

  window.addEventListener("load", initSwiper);

  /**
   * Correct scrolling position upon page load for URLs containing hash links.
   */
  window.addEventListener('load', function(e) {
    if (window.location.hash) {
      if (document.querySelector(window.location.hash)) {
        setTimeout(() => {
          let section = document.querySelector(window.location.hash);
          let scrollMarginTop = getComputedStyle(section).scrollMarginTop;
          window.scrollTo({
            top: section.offsetTop - parseInt(scrollMarginTop),
            behavior: 'smooth'
          });
        }, 100);
      }
    }
  });

  /**
   * Navmenu Scrollspy
   */
  let navmenulinks = document.querySelectorAll('.navmenu a');

  function navmenuScrollspy() {
    navmenulinks.forEach(navmenulink => {
      if (!navmenulink.hash) return;
      let section = document.querySelector(navmenulink.hash);
      if (!section) return;
      let position = window.scrollY + 200;
      if (position >= section.offsetTop && position <= (section.offsetTop + section.offsetHeight)) {
        document.querySelectorAll('.navmenu a.active').forEach(link => link.classList.remove('active'));
        navmenulink.classList.add('active');
      } else {
        navmenulink.classList.remove('active');
      }
    })
  }
  window.addEventListener('load', navmenuScrollspy);
  document.addEventListener('scroll', navmenuScrollspy);

  /**
   * Spatial motion system: scroll depth, cursor feedback and tactile cards.
   * Kept framework-free and disabled when reduced motion is requested.
   */
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.portfolio-content, .service-item, .project-card, .portfolio-story-card').forEach(card => {
      card.classList.add('motion-tilt');
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.setProperty('--tilt-x', `${-y * 9}deg`);
        card.style.setProperty('--tilt-y', `${x * 11}deg`);
        card.style.setProperty('--glow-x', `${(x + .5) * 100}%`);
        card.style.setProperty('--glow-y', `${(y + .5) * 100}%`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });
  }

  document.addEventListener('pointerdown', (event) => {
    if (reducedMotion) return;
    const ripple = document.createElement('span');
    ripple.className = 'motion-ripple';
    ripple.style.left = `${event.clientX}px`;
    ripple.style.top = `${event.clientY}px`;
    document.body.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });

  document.querySelectorAll('a[href]').forEach(link => {
    link.addEventListener('click', (event) => {
      const url = new URL(link.href, location.href);
      const isPageMove = url.origin === location.origin && url.pathname !== location.pathname;
      if (!isPageMove || reducedMotion || event.ctrlKey || event.metaKey || link.target === '_blank') return;
      event.preventDefault();
      document.body.classList.add('is-page-leaving');
      setTimeout(() => { location.href = url.href; }, 720);
    });
  });

})();
