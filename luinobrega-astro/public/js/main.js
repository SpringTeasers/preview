/**
* Template Name: SnapFolio
* Template URL: https://bootstrapmade.com/snapfolio-bootstrap-portfolio-template/
* Updated: Jul 21 2025 with Bootstrap v5.3.7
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
   * Initiate glightbox
   */
  const glightbox = GLightbox({
    selector: '.glightbox'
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
   * Portfolio Flip Cards
   */
  document.querySelectorAll('[data-flip-card]').forEach(card => {
    card.addEventListener('click', function() {
      this.classList.toggle('flipped');
    });
  });

  /**
   * Testimonial Modal
   */
  const testimonialModal = new bootstrap.Modal(document.getElementById('testimonialModal'));
  const modalText = document.querySelector('.testimonial-modal-text');
  const modalClientName = document.getElementById('modalClientName');
  const modalClientPosition = document.getElementById('modalClientPosition');
  const modalClientImage = document.getElementById('modalClientImage');
  const modalClientIcon = document.getElementById('modalClientIcon');

  const modalClientLinkedIn = document.getElementById('modalClientLinkedIn');

  /**
   * Populate LinkedIn links on testimonial cards
   */
  document.querySelectorAll('.testimonial-item').forEach(item => {
    const linkedInUrl = item.getAttribute('data-testimonial-linkedin');
    const linkedInLink = item.querySelector('.linkedin-link-card');
    
    if (linkedInLink) {
      if (linkedInUrl && linkedInUrl.trim() !== '') {
        linkedInLink.href = linkedInUrl;
        linkedInLink.style.display = 'inline-flex';
      } else {
        linkedInLink.style.display = 'none';
      }
    }
  });

  document.querySelectorAll('.testimonial-clickable').forEach(testimonial => {
    testimonial.addEventListener('click', function() {
      const testimonialItem = this.closest('.testimonial-item');
      const fullText = testimonialItem.getAttribute('data-testimonial-full');
      const clientName = testimonialItem.getAttribute('data-testimonial-name');
      const clientPosition = testimonialItem.getAttribute('data-testimonial-position');
      const clientImage = testimonialItem.getAttribute('data-testimonial-image');
      const clientLinkedIn = testimonialItem.getAttribute('data-testimonial-linkedin');

      modalText.innerHTML = fullText;
      modalClientName.textContent = clientName;
      modalClientPosition.textContent = clientPosition;

      if (clientImage) {
        modalClientImage.src = clientImage;
        modalClientImage.alt = clientName;
        modalClientImage.style.display = 'block';
        modalClientIcon.style.display = 'none';
        // If image fails to load, show icon
        modalClientImage.onerror = function() {
          this.style.display = 'none';
          modalClientIcon.style.display = 'flex';
        };
        modalClientImage.onload = function() {
          modalClientIcon.style.display = 'none';
          this.style.display = 'block';
        };
      } else {
        modalClientImage.style.display = 'none';
        modalClientIcon.style.display = 'flex';
      }

      // Handle LinkedIn URL
      if (clientLinkedIn && clientLinkedIn.trim() !== '') {
        modalClientLinkedIn.href = clientLinkedIn;
        modalClientLinkedIn.style.display = 'inline-flex';
      } else {
        modalClientLinkedIn.style.display = 'none';
      }

      testimonialModal.show();
    });
  });

  /**
   * Contact Form AJAX Submit with Flip
   */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();

      const formCard = contactForm.closest('.contact-form');
      const submitBtn = contactForm.querySelector('#submit-btn');
      const originalBtnText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      const formData = new FormData(contactForm);

      fetch('/luinobrega-astro/contact.php', {
        method: 'POST',
        body: new URLSearchParams(formData),
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        }
      })
      .then(res => res.json())
      .then(data => {
        formCard.classList.add('form-flip');
        setTimeout(() => {
          if (data.status === 'success') {
            formCard.innerHTML = '<div class="form-result success">' +
              '<i class="bi bi-check-circle"></i>' +
              '<h3>Thank You!</h3>' +
              '<p>' + data.message + '</p>' +
              '</div>';
          } else {
            formCard.innerHTML = '<div class="form-result error">' +
              '<i class="bi bi-exclamation-circle"></i>' +
              '<h3>Oops!</h3>' +
              '<p>' + (data.message || 'Something went wrong. Please try again.') + '</p>' +
              '<button class="btn btn-primary mt-3" onclick="location.reload()">Try Again</button>' +
              '</div>';
          }
          formCard.classList.remove('form-flip');
          formCard.classList.add('form-flip-in');
        }, 400);
      })
      .catch(() => {
        formCard.classList.add('form-flip');
        setTimeout(() => {
          formCard.innerHTML = '<div class="form-result error">' +
            '<i class="bi bi-exclamation-circle"></i>' +
            '<h3>Oops!</h3>' +
            '<p>Something went wrong. Please try again.</p>' +
            '<button class="btn btn-primary mt-3" onclick="location.reload()">Try Again</button>' +
            '</div>';
          formCard.classList.remove('form-flip');
          formCard.classList.add('form-flip-in');
        }, 400);
      });
    });
  }

})();