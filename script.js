/* ═══════════════════════════════════════════════════════════
   FOLKS PUB — PREMIUM INTERACTIONS
   GSAP + ScrollTrigger + Lenis + Custom Cursor
   ═══════════════════════════════════════════════════════════ */

(function () {
    'use strict';

    // ── Register GSAP Plugins ──
    gsap.registerPlugin(ScrollTrigger);

    // ════════════════════════════════════════════════════════
    // 1. LENIS SMOOTH SCROLL
    // ════════════════════════════════════════════════════════
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        smoothWheel: true,
        touchMultiplier: 1.5,
    });

    // Sync Lenis with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                lenis.scrollTo(target, { offset: -80, duration: 1.5 });
            }
        });
    });

    // ════════════════════════════════════════════════════════
    // 2. CUSTOM CURSOR
    // ════════════════════════════════════════════════════════
    const cursor = document.getElementById('cursor');
    const follower = document.getElementById('cursorFollower');
    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;
    let followerX = 0, followerY = 0;
    let prevFollowerX = 0, prevFollowerY = 0;
    const isTouchDevice = 'ontouchstart' in window;

    if (!isTouchDevice && cursor && follower) {
        // Hide cursor until first move
        gsap.set([cursor, follower], { opacity: 0 });
        let hasMoved = false;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            if (!hasMoved) {
                hasMoved = true;
                cursorX = mouseX;
                cursorY = mouseY;
                followerX = mouseX;
                followerY = mouseY;
                gsap.to([cursor, follower], { opacity: 1, duration: 0.3 });
            }
        });

        // Smooth cursor tracking with velocity-based follower stretch
        gsap.ticker.add(() => {
            // Dot follows mouse tightly
            cursorX += (mouseX - cursorX) * 0.8;
            cursorY += (mouseY - cursorY) * 0.8;

            // Ring follows with more lag for organic feel
            prevFollowerX = followerX;
            prevFollowerY = followerY;
            followerX += (mouseX - followerX) * 0.12;
            followerY += (mouseY - followerY) * 0.12;

            // Velocity for subtle ring stretch
            const vx = followerX - prevFollowerX;
            const vy = followerY - prevFollowerY;
            const speed = Math.sqrt(vx * vx + vy * vy);
            const stretch = Math.min(speed * 0.015, 0.12);
            const angle = Math.atan2(vy, vx) * (180 / Math.PI);

            // Center the elements on the mouse position
            gsap.set(cursor, { x: cursorX - 4, y: cursorY - 4 });
            gsap.set(follower, {
                x: followerX - 18,
                y: followerY - 18,
                scaleX: 1 + stretch,
                scaleY: 1 - stretch * 0.5,
                rotation: speed > 1 ? angle : 0,
            });
        });

        // Cursor interactions — links, buttons, cards
        const interactiveEls = document.querySelectorAll(
            'a, button, .brew-card, .gallery-item, .menu-item, .visit-card, .social-link'
        );
        interactiveEls.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursor.classList.add('cursor-hover');
                follower.classList.add('follower-hover');
            });
            el.addEventListener('mouseleave', () => {
                cursor.classList.remove('cursor-hover');
                follower.classList.remove('follower-hover');
            });
        });

        // Subtle expand on headings
        document.querySelectorAll('h1, h2, h3, blockquote').forEach(el => {
            el.addEventListener('mouseenter', () => follower.classList.add('follower-text'));
            el.addEventListener('mouseleave', () => follower.classList.remove('follower-text'));
        });

        // Gallery hover — shows 'VIEW' label
        document.querySelectorAll('.gallery-item').forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursor.classList.add('cursor-hover');
                follower.classList.add('follower-gallery');
            });
            el.addEventListener('mouseleave', () => {
                cursor.classList.remove('cursor-hover');
                follower.classList.remove('follower-gallery');
            });
        });
    }

    // ════════════════════════════════════════════════════════
    // 3. PRELOADER + INTRO ANIMATION
    // ════════════════════════════════════════════════════════
    const preloader = document.getElementById('preloader');

    const introTl = gsap.timeline({ paused: true });

    introTl
        .to('#preloader', {
            yPercent: -100,
            duration: 0.8,
            ease: 'power4.inOut',
            onComplete: () => { preloader.style.display = 'none'; }
        })
        .from('.hero-tagline', {
            y: 60, opacity: 0, duration: 0.8, ease: 'power3.out'
        }, '-=0.3')
        .from('.hero-title span', {
            y: 80, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.15
        }, '-=0.5')
        .from('.hero-desc', {
            y: 40, opacity: 0, duration: 0.7, ease: 'power3.out'
        }, '-=0.5')
        .from('.hero-btns', {
            y: 30, opacity: 0, duration: 0.6, ease: 'power3.out'
        }, '-=0.3')
        .from('.hero-scroll', {
            opacity: 0, duration: 0.5, ease: 'power2.out'
        }, '-=0.2')
        .from('#navbar', {
            y: -100, opacity: 0, duration: 0.7, ease: 'power3.out'
        }, '-=0.6');

    window.addEventListener('load', () => {
        setTimeout(() => introTl.play(), 1200);
    });
    // Fallback
    setTimeout(() => { if (introTl.progress() === 0) introTl.play(); }, 4000);

    // ════════════════════════════════════════════════════════
    // 4. NAVBAR
    // ════════════════════════════════════════════════════════
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');

    ScrollTrigger.create({
        trigger: '#hero',
        start: 'top top',
        end: '80px top',
        onLeave: () => navbar.classList.add('scrolled'),
        onEnterBack: () => navbar.classList.remove('scrolled'),
    });

    // Active link highlighting via ScrollTrigger
    sections.forEach(section => {
        ScrollTrigger.create({
            trigger: section,
            start: 'top center',
            end: 'bottom center',
            onEnter: () => setActiveLink(section.id),
            onEnterBack: () => setActiveLink(section.id),
        });
    });

    function setActiveLink(id) {
        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        });
    }

    // Hamburger menu
    const hamburger = document.getElementById('hamburger');
    const navLinksContainer = document.getElementById('navLinks');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinksContainer.classList.toggle('open');
    });

    navLinksContainer.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinksContainer.classList.remove('open');
        });
    });

    // ════════════════════════════════════════════════════════
    // 5. HERO PARALLAX
    // ════════════════════════════════════════════════════════
    const heroImg = document.querySelector('.hero-img');
    if (heroImg) {
        gsap.to(heroImg, {
            yPercent: 25,
            scale: 1.15,
            ease: 'none',
            scrollTrigger: {
                trigger: '#hero',
                start: 'top top',
                end: 'bottom top',
                scrub: 1.5,
            }
        });
    }

    // Hero content fade out on scroll
    gsap.to('.hero-content', {
        opacity: 0,
        y: -80,
        ease: 'none',
        scrollTrigger: {
            trigger: '#hero',
            start: '30% top',
            end: '80% top',
            scrub: 1,
        }
    });

    // ════════════════════════════════════════════════════════
    // 6. ABOUT SECTION ANIMATIONS
    // ════════════════════════════════════════════════════════
    const aboutTl = gsap.timeline({
        scrollTrigger: {
            trigger: '#about',
            start: 'top 75%',
            end: 'center center',
            toggleActions: 'play none none reverse',
        }
    });

    aboutTl
        .from('.about-img-main', {
            x: -100, opacity: 0, duration: 1, ease: 'power3.out'
        })
        .from('.about-img-accent', {
            x: 100, y: 50, opacity: 0, duration: 0.8, ease: 'power3.out'
        }, '-=0.6')
        .from('.about-badge', {
            scale: 0, rotation: -180, opacity: 0, duration: 0.7, ease: 'back.out(1.7)'
        }, '-=0.4')
        .from('.about-text .section-tag', {
            x: -40, opacity: 0, duration: 0.5, ease: 'power2.out'
        }, '-=0.5')
        .from('.about-text .section-title', {
            y: 40, opacity: 0, duration: 0.6, ease: 'power3.out'
        }, '-=0.3')
        .from('.about-desc', {
            y: 30, opacity: 0, duration: 0.5, ease: 'power2.out', stagger: 0.15
        }, '-=0.3')
        .from('.about-stats', {
            y: 30, opacity: 0, duration: 0.5, ease: 'power2.out'
        }, '-=0.2');

    // About images parallax
    gsap.to('.about-img-main img', {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: {
            trigger: '#about',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 2,
        }
    });

    gsap.to('.about-img-accent img', {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: {
            trigger: '#about',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 2,
        }
    });

    // Badge float with ScrollTrigger scrub
    gsap.to('.about-badge', {
        y: -20,
        rotation: 8,
        ease: 'none',
        scrollTrigger: {
            trigger: '#about',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 3,
        }
    });

    // ── Counter animation ──
    const statNumbers = document.querySelectorAll('.stat-number');
    statNumbers.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-count'));
        const obj = { val: 0 };
        ScrollTrigger.create({
            trigger: '.about-stats',
            start: 'top 85%',
            once: true,
            onEnter: () => {
                gsap.to(obj, {
                    val: target,
                    duration: 2,
                    ease: 'power2.out',
                    onUpdate: () => {
                        stat.textContent = Math.floor(obj.val).toLocaleString();
                    }
                });
            }
        });
    });

    // ════════════════════════════════════════════════════════
    // 7. BREWS SECTION ANIMATIONS
    // ════════════════════════════════════════════════════════
    // Section header
    gsap.from('#brews .section-tag', {
        y: 30, opacity: 0, duration: 0.6,
        scrollTrigger: { trigger: '#brews', start: 'top 75%', toggleActions: 'play none none reverse' }
    });
    gsap.from('#brews .section-title', {
        y: 50, opacity: 0, duration: 0.8,
        scrollTrigger: { trigger: '#brews', start: 'top 70%', toggleActions: 'play none none reverse' }
    });
    gsap.from('#brews .section-subtitle', {
        y: 30, opacity: 0, duration: 0.6,
        scrollTrigger: { trigger: '#brews', start: 'top 65%', toggleActions: 'play none none reverse' }
    });

    // Brew cards staggered entrance
    gsap.from('.brew-card', {
        y: 80,
        opacity: 0,
        duration: 0.8,
        stagger: { each: 0.15, from: 'start' },
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '.brews-grid',
            start: 'top 80%',
            toggleActions: 'play none none reverse',
        }
    });

    // Brew cards 3D tilt on hover
    document.querySelectorAll('.brew-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const tiltX = (y - centerY) / centerY * 6;
            const tiltY = (centerX - x) / centerX * 6;

            gsap.to(card, {
                rotateX: tiltX,
                rotateY: tiltY,
                transformPerspective: 800,
                duration: 0.4,
                ease: 'power2.out',
            });

            // Move glow
            const glow = card.querySelector('.brew-card-glow');
            if (glow) {
                gsap.to(glow, {
                    x: (x - centerX) * 0.3,
                    y: (y - centerY) * 0.3,
                    opacity: 0.25,
                    duration: 0.4,
                });
            }
        });

        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                rotateX: 0, rotateY: 0,
                duration: 0.6, ease: 'power3.out'
            });
            const glow = card.querySelector('.brew-card-glow');
            if (glow) {
                gsap.to(glow, { x: 0, y: 0, opacity: 0.08, duration: 0.6 });
            }
        });
    });

    // Brews banner image reveal
    gsap.from('.brews-image', {
        clipPath: 'inset(100% 0% 0% 0%)',
        opacity: 0,
        duration: 1.2,
        ease: 'power4.out',
        scrollTrigger: {
            trigger: '.brews-image',
            start: 'top 80%',
            toggleActions: 'play none none reverse',
        }
    });

    // ════════════════════════════════════════════════════════
    // 8. MENU SECTION ANIMATIONS
    // ════════════════════════════════════════════════════════
    gsap.from('#menu .section-header', {
        y: 40, opacity: 0, duration: 0.7,
        scrollTrigger: { trigger: '#menu', start: 'top 75%', toggleActions: 'play none none reverse' }
    });

    // Menu image cinematic reveal
    gsap.from('.menu-image', {
        x: -120,
        opacity: 0,
        clipPath: 'inset(0% 100% 0% 0%)',
        duration: 1.2,
        ease: 'power4.out',
        scrollTrigger: {
            trigger: '.menu-layout',
            start: 'top 75%',
            toggleActions: 'play none none reverse',
        }
    });

    // Menu categories slide in
    gsap.from('.menu-category', {
        x: 80,
        opacity: 0,
        duration: 0.7,
        stagger: 0.2,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '.menu-categories',
            start: 'top 80%',
            toggleActions: 'play none none reverse',
        }
    });

    // Menu items line-by-line
    gsap.from('.menu-item', {
        x: 30,
        opacity: 0,
        duration: 0.4,
        stagger: 0.06,
        ease: 'power2.out',
        scrollTrigger: {
            trigger: '.menu-categories',
            start: 'top 70%',
            toggleActions: 'play none none reverse',
        }
    });

    // ════════════════════════════════════════════════════════
    // 9. GALLERY SECTION ANIMATIONS
    // ════════════════════════════════════════════════════════
    gsap.from('#gallery .section-header', {
        y: 40, opacity: 0, duration: 0.7,
        scrollTrigger: { trigger: '#gallery', start: 'top 75%', toggleActions: 'play none none reverse' }
    });

    // Gallery items staggered scale-in
    gsap.from('.gallery-item', {
        scale: 0.8,
        opacity: 0,
        duration: 0.8,
        stagger: { each: 0.12, from: 'random' },
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '.gallery-grid',
            start: 'top 80%',
            toggleActions: 'play none none reverse',
        }
    });

    // Gallery images parallax on scroll
    document.querySelectorAll('.gallery-item').forEach(item => {
        const img = item.querySelector('img');
        gsap.to(img, {
            yPercent: -15,
            ease: 'none',
            scrollTrigger: {
                trigger: item,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 2,
            }
        });

        // Hover magnetic distort
        item.addEventListener('mousemove', (e) => {
            const rect = item.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            gsap.to(img, {
                x: x * -20,
                y: y * -20,
                scale: 1.12,
                duration: 0.5,
                ease: 'power2.out',
            });
        });

        item.addEventListener('mouseleave', () => {
            gsap.to(img, {
                x: 0, y: 0, scale: 1,
                duration: 0.7, ease: 'power3.out'
            });
        });
    });

    // ════════════════════════════════════════════════════════
    // 10. QUOTE SECTION
    // ════════════════════════════════════════════════════════
    const quoteTl = gsap.timeline({
        scrollTrigger: {
            trigger: '#quote',
            start: 'top 70%',
            toggleActions: 'play none none reverse',
        }
    });

    quoteTl
        .from('.quote-icon', {
            scale: 0, rotation: -45, duration: 0.6, ease: 'back.out(2)'
        })
        .from('#quote blockquote', {
            y: 60, opacity: 0, duration: 0.9, ease: 'power3.out'
        }, '-=0.3')
        .from('.quote-attribution', {
            y: 20, opacity: 0, duration: 0.5, ease: 'power2.out'
        }, '-=0.3');

    // Parallax on quote background
    gsap.to('.quote-bg', {
        yPercent: -20,
        ease: 'none',
        scrollTrigger: {
            trigger: '#quote',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 2,
        }
    });

    // ════════════════════════════════════════════════════════
    // 11. VISIT SECTION
    // ════════════════════════════════════════════════════════
    gsap.from('#visit .section-header', {
        y: 40, opacity: 0, duration: 0.7,
        scrollTrigger: { trigger: '#visit', start: 'top 75%', toggleActions: 'play none none reverse' }
    });

    gsap.from('.visit-card', {
        x: -60,
        opacity: 0,
        duration: 0.7,
        stagger: 0.2,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '.visit-info',
            start: 'top 80%',
            toggleActions: 'play none none reverse',
        }
    });

    gsap.from('.visit-map', {
        x: 80,
        opacity: 0,
        clipPath: 'inset(0% 0% 0% 100%)',
        duration: 1,
        ease: 'power4.out',
        scrollTrigger: {
            trigger: '.visit-map',
            start: 'top 80%',
            toggleActions: 'play none none reverse',
        }
    });

    // Visit card hover magnetic effect
    document.querySelectorAll('.visit-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            gsap.to(card, {
                x: x * 0.1,
                y: y * 0.1,
                rotateX: -y * 0.05,
                rotateY: x * 0.05,
                transformPerspective: 600,
                duration: 0.4,
                ease: 'power2.out',
            });
        });
        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                x: 0, y: 0, rotateX: 0, rotateY: 0,
                duration: 0.6, ease: 'power3.out'
            });
        });
    });

    // ════════════════════════════════════════════════════════
    // 12. FOOTER
    // ════════════════════════════════════════════════════════
    gsap.from('.footer-top > *', {
        y: 40,
        opacity: 0,
        duration: 0.7,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '#footer',
            start: 'top 90%',
            toggleActions: 'play none none reverse',
        }
    });

    // Social links pop in
    gsap.from('.social-link', {
        scale: 0,
        opacity: 0,
        duration: 0.4,
        stagger: 0.1,
        ease: 'back.out(2)',
        scrollTrigger: {
            trigger: '.social-links',
            start: 'top 90%',
            toggleActions: 'play none none reverse',
        }
    });

    // ════════════════════════════════════════════════════════
    // 13. HORIZONTAL TEXT MARQUEE (Section dividers)
    // ════════════════════════════════════════════════════════
    // Speed-based parallax on section tags
    document.querySelectorAll('.section-tag').forEach(tag => {
        gsap.to(tag, {
            xPercent: -10,
            ease: 'none',
            scrollTrigger: {
                trigger: tag,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 3,
            }
        });
    });

    // ════════════════════════════════════════════════════════
    // 14. MAGNETIC BUTTONS
    // ════════════════════════════════════════════════════════
    document.querySelectorAll('.btn, .nav-cta').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            gsap.to(btn, {
                x: x * 0.3,
                y: y * 0.3,
                duration: 0.3,
                ease: 'power2.out',
            });
        });
        btn.addEventListener('mouseleave', () => {
            gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' });
        });
    });

})();
