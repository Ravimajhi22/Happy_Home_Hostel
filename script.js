/**
 * Happy Homes Hostel Script
 * Advanced 3D Interactions, Micro-animations & Custom Scrolling
 * Author: Antigravity AI
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- 0. PAGE LOADER ---
    const loader = document.getElementById('loader');
    if (loader) {
        setTimeout(() => {
            loader.classList.add('fade-out');
            document.body.style.overflow = 'auto';
        }, 1500);
    }

    // --- CUSTOM CURSOR ---
    const cursorDot = document.getElementById('cursor-dot');
    const cursorOutline = document.getElementById('cursor-outline');

    window.addEventListener('mousemove', (e) => {
        const posX = e.clientX;
        const posY = e.clientY;

        if (cursorDot) {
            cursorDot.style.left = `${posX}px`;
            cursorDot.style.top = `${posY}px`;
        }
        
        if (cursorOutline) {
            cursorOutline.animate({
                left: `${posX}px`,
                top: `${posY}px`
            }, { duration: 500, fill: "forwards" });
        }
    });


    // --- 1. 3D BACKGROUND (Canvas Particles) ---
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    let width, height;

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.size = Math.random() * 2 + 1;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.color = 'rgba(20, 184, 166, 0.4)';
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x > width) this.x = 0;
            if (this.x < 0) this.x = width;
            if (this.y > height) this.y = 0;
            if (this.y < 0) this.y = height;
        }
        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < 80; i++) particles.push(new Particle());
    }

    function animateParticles() {
        ctx.clearRect(0, 0, width, height);
        particles.forEach(p => { p.update(); p.draw(); });
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    ctx.strokeStyle = `rgba(20, 184, 166, ${0.1 * (1 - dist / 150)})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animateParticles);
    }

    resize();
    initParticles();
    animateParticles();
    window.addEventListener('resize', resize);


    // --- 2. CUSTOM SCROLL & DOT NAV ---
    const sections = document.querySelectorAll('section, header');
    const dotNav = document.getElementById('dot-nav');
    const progressBar = document.getElementById('scroll-progress');
    const navbar = document.getElementById('navbar');
    const scrollToTopBtn = document.getElementById('scrollToTop');

    sections.forEach((section, index) => {
        const dot = document.createElement('div');
        dot.classList.add('dot');
        if (index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => {
            section.scrollIntoView({ behavior: 'smooth' });
        });
        dotNav.appendChild(dot);
    });

    const dots = document.querySelectorAll('.dot');

    window.addEventListener('scroll', () => {
        const scrollPos = window.scrollY;
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = (scrollPos / totalHeight) * 100;
        if (progressBar) progressBar.style.width = progress + '%';

        if (scrollPos > 50) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');

        if (scrollPos > 500) scrollToTopBtn.classList.add('visible');
        else scrollToTopBtn.classList.remove('visible');

        sections.forEach((section, i) => {
            const top = section.offsetTop - 150;
            const bottom = top + section.offsetHeight;
            const id = section.getAttribute('id');
            if (scrollPos >= top && scrollPos < bottom) {
                dots.forEach(d => d.classList.remove('active'));
                dots[i].classList.add('active');
                document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
                document.querySelector(`.nav-links a[href="#${id}"]`)?.classList.add('active');
            }
        });
    });


    // --- 3. 3D CARD TILT EFFECT ---
    const cards = document.querySelectorAll('.room-card, .facility-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const deltaX = (x - centerX) / centerX;
            const deltaY = (y - centerY) / centerY;
            
            // Subtle 3D tilting
            card.style.transform = `perspective(1000px) rotateY(${deltaX * 8}deg) rotateX(${-deltaY * 8}deg) translateY(-10px)`;
            card.style.boxShadow = `${-deltaX * 15}px ${-deltaY * 15}px 30px rgba(0,0,0,0.3)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateY(0) rotateX(0) translateY(0)';
            card.style.boxShadow = '';
        });
    });


    // --- 4. MAGNETIC BUTTONS ---
    const magneticBtns = document.querySelectorAll('.btn-primary, .btn-secondary');
    magneticBtns.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        });

        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translate(0, 0)';
        });
    });


    // --- 5. MOBILE MENU ---
    const mobileToggle = document.getElementById('mobile-toggle');
    const navLinksList = document.querySelector('.nav-links');
    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            navLinksList.classList.toggle('active');
            mobileToggle.classList.toggle('active');
        });
    }
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinksList.classList.remove('active');
            mobileToggle?.classList.remove('active');
        });
    });


    // --- 6. SCROLL REVEAL ---
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Stagger children if it's a grid
                const children = entry.target.querySelectorAll('.room-card, .facility-card, .gallery-item');
                children.forEach((child, index) => {
                    child.style.transitionDelay = `${index * 0.1}s`;
                    child.classList.add('active');
                });
            }
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.scroll-reveal, .room-grid, .facility-grid, .gallery-grid').forEach(el => revealObserver.observe(el));


    // --- 7. FAQ ---
    document.querySelectorAll('.faq-item').forEach(item => {
        item.querySelector('.faq-question').addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));
            if (!isActive) item.classList.add('active');
        });
    });


    // --- 8. BOOKING ACTION ---
    document.querySelectorAll('.btn-sm').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.textContent = 'Selected';
            btn.style.backgroundColor = 'var(--primary-light)';
            setTimeout(() => {
                btn.textContent = 'Book UI';
                btn.style.backgroundColor = '';
            }, 2000);
            document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
        });
    });

    // --- 9. FORM HANDLER ---
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const status = document.getElementById('formStatus');
            status.textContent = 'Sending...';
            status.style.display = 'block';
            status.style.color = 'var(--primary)';
            setTimeout(() => {
                status.textContent = 'Message sent! We will contact you soon.';
                contactForm.reset();
                setTimeout(() => status.style.display = 'none', 3000);
            }, 1000);
        });
    }

    scrollToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

});
