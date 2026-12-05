/**
 * Spring Innovation - Main JavaScript
 */

document.addEventListener('DOMContentLoaded', function() {
    
    // Smooth scroll for anchor links
    initSmoothScroll();
    
    // Navbar scroll effect
    initNavbarScroll();
    
    // Mobile menu close on link click
    initMobileMenuClose();
    
    // Animate elements on scroll
    initScrollAnimations();
    
    // Full screen mobile menu
    initFullScreenMobileMenu();
    
});

/**
 * Smooth scroll for anchor links
 */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Skip if it's just "#" or empty
            if (href === '#' || href === '') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                
                const navbarHeight = document.querySelector('.navbar')?.offsetHeight || 0;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navbarHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Update URL hash without jumping
                history.pushState(null, null, href);
            }
        });
    });
}

/**
 * Add shadow to navbar on scroll
 */
function initNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    
    let lastScroll = 0;
    
    window.addEventListener('scroll', function() {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        lastScroll = currentScroll;
    }, { passive: true });
}

/**
 * Close mobile menu when a link is clicked
 */
function initMobileMenuClose() {
    const navbarCollapse = document.querySelector('.navbar-collapse');
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    
    if (!navbarCollapse) return;
    
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (navbarCollapse.classList.contains('show')) {
                const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
                if (bsCollapse) {
                    bsCollapse.hide();
                }
            }
        });
    });
}

/**
 * Animate elements when they come into view
 */
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.service-card-container, .project-card, .step-item');
    
    if (!animatedElements.length) return;
    
    // Check if IntersectionObserver is supported
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    // Add staggered animation delay
                    entry.target.style.animationDelay = `${index * 0.1}s`;
                    entry.target.classList.add('animate-fade-in');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });
        
        animatedElements.forEach(el => {
            el.style.opacity = '0';
            observer.observe(el);
        });
    }
}

/**
 * Initialize flip card interactions
 */
function initFlipCards() {
    const flipCards = document.querySelectorAll('.service-card-container');

    flipCards.forEach(card => {
        const frontHint = card.querySelector('.flip-hint');
        const backHint = card.querySelector('.flip-back-hint');

        const front = card.querySelector('.service-card-front');
        const back = card.querySelector('.service-card-back');

        // Make the hidden face inert so it is not focusable, tabbable or
        // reachable by screen-reader virtual cursors.
        const syncControls = function() {
            const flipped = card.classList.contains('flipped');
            if (front) front.inert = flipped;
            if (back) back.inert = !flipped;
            if (frontHint) frontHint.setAttribute('aria-pressed', flipped.toString());
        };

        // The flip itself is the inline onclick on the container (clicks on the
        // Learn more link stop propagation). Here we only sync state afterwards.
        card.addEventListener('click', function(e) {
            syncControls();
            // Keep keyboard focus on the visible hint button after a flip
            if (e.target.closest('button')) {
                const target = card.classList.contains('flipped') ? backHint : frontHint;
                if (target) target.focus();
            }
        });

        syncControls();
    });
}

// Initialize flip cards on DOM ready
document.addEventListener('DOMContentLoaded', function() {
    initFlipCards();
});

/**
 * Contact form (#contactForm)
 *
 * Sends the form to POST /contact in the background. The server forwards it
 * to the n8n webhook and always answers JSON {status, message}, including on
 * 422 (validation) and 502 (webhook failure), so the body is read whatever
 * the HTTP status. The form only ever gets hidden, never cleared, so "Try
 * again" brings it back with what the visitor typed.
 */
const CONTACT_GENERIC_ERROR = 'Something went wrong. Please try again.';

function handleContactForm(form) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const buttonLabel = submitBtn ? submitBtn.innerHTML : ''; // server-rendered label + icon
    const formHeading = document.getElementById('formHeading');
    const thankYou = document.getElementById('thankYouMessage');
    const errorPanel = document.getElementById('contactError');
    const errorText = document.getElementById('contactErrorText');
    const retryBtn = document.getElementById('contactRetry');

    function setSending(sending) {
        if (!submitBtn) return;
        submitBtn.disabled = sending;
        if (sending) {
            submitBtn.textContent = 'Sending…';
        } else {
            submitBtn.innerHTML = buttonLabel;
        }
    }

    function showPanel(panel) {
        form.style.display = 'none';
        if (formHeading) formHeading.style.display = 'none';
        [thankYou, errorPanel].forEach(function(p) {
            if (p && p !== panel) p.style.display = 'none';
        });
        if (!panel) return;
        panel.style.opacity = '0';
        panel.style.display = 'block';
        setTimeout(function() {
            panel.style.transition = 'opacity 0.5s ease-in';
            panel.style.opacity = '1';
        }, 10);
    }

    function showError(message) {
        setSending(false);
        if (!errorPanel || !errorText) {
            // Panel missing from the page: fall back to a plain alert.
            window.alert(message);
            return;
        }
        errorText.textContent = message;
        showPanel(errorPanel);
        if (retryBtn) retryBtn.focus();
    }

    if (retryBtn) {
        retryBtn.addEventListener('click', function() {
            errorPanel.style.display = 'none';
            if (formHeading) formHeading.style.display = '';
            form.style.display = '';
            const firstField = form.querySelector('input, textarea');
            if (firstField) firstField.focus();
        });
    }

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        setSending(true);

        fetch(form.action, {
            method: 'POST',
            body: new URLSearchParams(new FormData(form)),
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        })
            .then(function(response) {
                return response.json().catch(function() {
                    return null;
                });
            })
            .then(function(data) {
                if (data && data.status === 'success') {
                    setSending(false);
                    showPanel(thankYou);
                } else {
                    showError((data && data.message) || CONTACT_GENERIC_ERROR);
                }
            })
            .catch(function() {
                showError(CONTACT_GENERIC_ERROR);
            });
    });
}

// Initialize contact form if present
document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        handleContactForm(contactForm);
    }
});

/**
 * Project Modal Touch Swipe Support
 */
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('projectModal');
    if (!modal) return;
    
    let touchStartX = 0;
    let touchEndX = 0;
    const minSwipeDistance = 50;
    
    modal.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    
    modal.addEventListener('touchend', function(e) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });
    
    function handleSwipe() {
        const swipeDistance = touchEndX - touchStartX;
        
        if (Math.abs(swipeDistance) < minSwipeDistance) return;
        
        if (swipeDistance > 0) {
            // Swiped right - go to previous
            if (typeof navigateProject === 'function') {
                navigateProject(-1);
            }
        } else {
            // Swiped left - go to next
            if (typeof navigateProject === 'function') {
                navigateProject(1);
            }
        }
    }
});

/**
 * Full Screen Mobile Menu
 */
function initFullScreenMobileMenu() {
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const menuOverlay = document.getElementById('mobileMenuOverlay');
    const menuClose = document.querySelector('.mobile-menu-close');
    const menuLinks = document.querySelectorAll('.mobile-menu-link');
    
    if (!menuToggle || !menuOverlay) return;
    
    // Toggle menu open/close
    function toggleMenu() {
        const isOpen = menuOverlay.classList.contains('active');
        
        if (isOpen) {
            closeMenu();
        } else {
            openMenu();
        }
    }
    
    // Open menu
    function openMenu() {
        menuOverlay.classList.add('active');
        menuToggle.classList.add('active');
        menuToggle.setAttribute('aria-expanded', 'true');
        document.body.classList.add('mobile-menu-open');
        
        // Focus trap - focus first link
        setTimeout(() => {
            const firstLink = menuOverlay.querySelector('.mobile-menu-link');
            if (firstLink) firstLink.focus();
        }, 400);
    }
    
    // Close menu
    function closeMenu() {
        menuOverlay.classList.remove('active');
        menuToggle.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('mobile-menu-open');
    }
    
    // Toggle button click
    menuToggle.addEventListener('click', toggleMenu);
    
    // Close button click
    if (menuClose) {
        menuClose.addEventListener('click', closeMenu);
    }
    
    // Close on menu link click
    menuLinks.forEach(link => {
        link.addEventListener('click', function() {
            closeMenu();
        });
    });
    
    // Close on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && menuOverlay.classList.contains('active')) {
            closeMenu();
            menuToggle.focus();
        }
    });
    
    // Close on overlay click (outside menu content)
    menuOverlay.addEventListener('click', function(e) {
        if (e.target === menuOverlay) {
            closeMenu();
        }
    });
    
    // Handle resize - close menu if window becomes desktop size
    let resizeTimer;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function() {
            if (window.innerWidth >= 992 && menuOverlay.classList.contains('active')) {
                closeMenu();
            }
        }, 100);
    });
}

