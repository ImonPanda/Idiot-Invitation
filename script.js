// ============================================
// AUDIO SYSTEM
// ============================================
const audioManager = {
    bgMusic: null,
    soundWhoosh: null,
    soundTransition: null,
    soundClick: null,
    isMuted: true, // Start muted for better UX
    isInitialized: false,

    init() {
        this.bgMusic = document.getElementById('bg-music');
        this.soundWhoosh = document.getElementById('sound-whoosh');
        this.soundTransition = document.getElementById('sound-transition');
        this.soundClick = document.getElementById('sound-click');

        // Set initial volumes
        if (this.bgMusic) this.bgMusic.volume = 0.3;
        if (this.soundWhoosh) this.soundWhoosh.volume = 0.4;
        if (this.soundTransition) this.soundTransition.volume = 0.5;
        if (this.soundClick) this.soundClick.volume = 0.6;

        this.isInitialized = true;

        // Load mute preference from localStorage
        const savedMuteState = localStorage.getItem('audioMuted');
        if (savedMuteState === 'false') {
            this.unmute();
        } else {
            body.classList.add('audio-muted');
        }
    },

    playSound(sound) {
        if (this.isMuted || !sound) return;
        sound.currentTime = 0;
        sound.play().catch(e => console.log('Audio play prevented:', e));
    },

    startBackgroundMusic() {
        if (this.isMuted || !this.bgMusic) return;
        this.bgMusic.play().catch(e => console.log('BG music play prevented:', e));
    },

    stopBackgroundMusic() {
        if (!this.bgMusic) return;
        this.bgMusic.pause();
    },

    mute() {
        this.isMuted = true;
        body.classList.add('audio-muted');
        this.stopBackgroundMusic();
        localStorage.setItem('audioMuted', 'true');
    },

    unmute() {
        this.isMuted = false;
        body.classList.remove('audio-muted');
        this.startBackgroundMusic();
        localStorage.setItem('audioMuted', 'false');

        // Add pulsing effect to audio button when playing
        const audioToggle = document.getElementById('audio-toggle');
        if (audioToggle) {
            audioToggle.classList.add('pulsing');
        }
    },

    toggle() {
        if (this.isMuted) {
            this.unmute();
            this.playSound(this.soundClick);
        } else {
            this.mute();
            const audioToggle = document.getElementById('audio-toggle');
            if (audioToggle) {
                audioToggle.classList.remove('pulsing');
            }
        }
    }
};

// Initialize audio system when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    audioManager.init();
});

// Audio Toggle Button
const audioToggle = document.getElementById('audio-toggle');
if (audioToggle) {
    audioToggle.addEventListener('click', () => {
        audioManager.toggle();
    });
}

// ============================================
// AUTOSCROLL SYSTEM
// ============================================
const autoscrollManager = {
    isActive: true,
    isPaused: false,
    scrollSpeed: 1, // pixels per frame
    animationId: null,
    hasCompletedCycle: false, // Track if first cycle is complete

    init() {
        // Start autoscroll after a brief delay
        setTimeout(() => {
            this.start();
        }, 2000);

        // Pause on user interaction
        this.setupInteractionListeners();
    },

    start() {
        if (!this.isActive || this.isPaused) return;
        this.scroll();
    },

    scroll() {
        if (!this.isActive || this.isPaused) return;

        // Smooth scroll
        window.scrollBy({
            top: this.scrollSpeed,
            behavior: 'auto'
        });

        // Continue scrolling
        this.animationId = requestAnimationFrame(() => this.scroll());

        // Check if we've reached the bottom
        if ((window.innerHeight + window.pageYOffset) >= document.documentElement.scrollHeight - 10) {
            // Reached bottom, pause and restart from top
            this.pause();

            // Check if this is first cycle completion
            if (!this.hasCompletedCycle) {
                this.hasCompletedCycle = true;
                // Stop autoscroll for invitation sequence
                this.stop();
                // Start invitation sequence
                setTimeout(() => {
                    invitationSequence.start();
                }, 3000);
            } else {
                // Continue normal loop
                setTimeout(() => {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    setTimeout(() => this.resume(), 2000);
                }, 3000);
            }
        }
    },

    pause() {
        this.isPaused = true;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    },

    resume() {
        this.isPaused = false;
        this.start();
    },

    stop() {
        this.isActive = false;
        this.isPaused = true;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    },

    setupInteractionListeners() {
        // Pause on wheel scroll
        let scrollTimeout;
        window.addEventListener('wheel', (e) => {
            this.pause();
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => this.resume(), 5000);
        }, { passive: true });

        // Pause on touch
        window.addEventListener('touchstart', () => {
            this.pause();
            setTimeout(() => this.resume(), 5000);
        }, { passive: true });

        // Pause when clicking on elements (except controls)
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#theme-toggle') && !e.target.closest('#audio-toggle')) {
                this.pause();
                setTimeout(() => this.resume(), 3000);
            }
        });
    }
};

// Initialize autoscroll when page loads
window.addEventListener('load', () => {
    autoscrollManager.init();
});

// ============================================
// INVITATION SEQUENCE
// ============================================
const invitationSequence = {
    hasStarted: false,

    start() {
        if (this.hasStarted) return;
        this.hasStarted = true;

        console.log('🎉 Starting invitation sequence...');

        // Scroll to top smoothly
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Wait for scroll to complete
        setTimeout(() => {
            this.startMouthGlow();
        }, 2000);
    },

    startMouthGlow() {
        console.log('✨ Mouth glowing...');

        // Get hero smiley mouth elements
        const happyMouth = document.querySelector('.smiley.happy .mouth');
        const sadMouth = document.querySelector('.smiley.sad .mouth');

        if (happyMouth) {
            // Add glowing class
            happyMouth.classList.add('glowing');

            // Play whoosh sound for effect
            audioManager.playSound(audioManager.soundWhoosh);

            // After glow, start zoom
            setTimeout(() => {
                this.startZoom();
            }, 2000);
        }
    },

    startZoom() {
        console.log('🔍 Zooming in...');

        const smileyContainer = document.querySelector('.smiley-container');
        const heroSection = document.getElementById('hero');

        if (smileyContainer) {
            // Play transition sound
            audioManager.playSound(audioManager.soundTransition);

            // Add zooming class
            smileyContainer.classList.add('zooming');

            // Hide other content
            if (heroSection) {
                heroSection.style.overflow = 'hidden';
            }

            // After zoom, show invitation
            setTimeout(() => {
                this.showInvitation();
            }, 2000);
        }
    },

    showInvitation() {
        console.log('💌 Showing invitation...');

        const overlay = document.getElementById('invitation-overlay');

        if (overlay) {
            // Add class to body for hiding controls
            document.body.classList.add('showing-invitation');

            // Show overlay
            overlay.classList.add('active');

            // Reset invitation content animation
            const content = overlay.querySelector('.invitation-content');
            if (content) {
                content.style.animation = 'none';
                setTimeout(() => {
                    content.style.animation = '';
                }, 10);
            }

            // Play click sound for invitation appear
            setTimeout(() => {
                audioManager.playSound(audioManager.soundClick);
            }, 500);
        }
    }
};

// Make invitation sequence globally accessible for testing
window.invitationSequence = invitationSequence;

// ============================================
// THEME TOGGLE FUNCTIONALITY
// ============================================
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

// Check for saved theme preference or default to light mode
const currentTheme = localStorage.getItem('theme') || 'light';
if (currentTheme === 'dark') {
    body.classList.add('dark-mode');
}

themeToggle.addEventListener('click', () => {
    body.classList.toggle('dark-mode');

    // Play transition sound
    audioManager.playSound(audioManager.soundTransition);

    // Save preference to localStorage
    const theme = body.classList.contains('dark-mode') ? 'dark' : 'light';
    localStorage.setItem('theme', theme);
});

// ============================================
// SCROLL-BASED TEXT REVEAL ANIMATION
// ============================================
const revealElements = document.querySelectorAll('.reveal-text');
const floatingSmileys = document.querySelectorAll('.floating-smiley');

const revealOnScroll = () => {
    const triggerBottom = window.innerHeight * 0.8;

    revealElements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;

        if (elementTop < triggerBottom && !element.classList.contains('visible')) {
            element.classList.add('visible');
            // Play whoosh sound for text reveal
            audioManager.playSound(audioManager.soundWhoosh);
        }
    });

    floatingSmileys.forEach(smiley => {
        const smileyTop = smiley.getBoundingClientRect().top;

        if (smileyTop < triggerBottom) {
            smiley.classList.add('visible');
        }
    });
};

// Initial check
revealOnScroll();

// Listen for scroll events with throttling for performance
let isScrolling = false;
window.addEventListener('scroll', () => {
    if (!isScrolling) {
        window.requestAnimationFrame(() => {
            revealOnScroll();
            isScrolling = false;
        });
        isScrolling = true;
    }
});

// ============================================
// HERO SMILEY FACE SWITCHING
// ============================================
const happySmiley = document.querySelector('.smiley.happy');
const sadSmiley = document.querySelector('.smiley.sad');

let isSwitching = false;
let switchInterval;

const startSwitching = () => {
    if (isSwitching) return;
    isSwitching = true;

    // Play whoosh sound when hover starts
    audioManager.playSound(audioManager.soundWhoosh);

    switchInterval = setInterval(() => {
        // Toggle between happy and sad
        if (happySmiley.style.opacity === '0') {
            happySmiley.style.opacity = '1';
            sadSmiley.style.opacity = '0';
        } else {
            happySmiley.style.opacity = '0';
            sadSmiley.style.opacity = '1';
        }
    }, 2000);
};

const stopSwitching = () => {
    if (!isSwitching) return;
    isSwitching = false;
    clearInterval(switchInterval);

    // Reset to happy
    happySmiley.style.opacity = '1';
    sadSmiley.style.opacity = '0';
};

const smileyContainer = document.querySelector('.smiley-container');
smileyContainer.addEventListener('mouseenter', startSwitching);
smileyContainer.addEventListener('mouseleave', stopSwitching);

// ============================================
// RANDOM SMILEY MOVEMENTS
// ============================================
const addRandomMovement = () => {
    floatingSmileys.forEach((smiley, index) => {
        // Add random delay to animation
        const delay = Math.random() * 2;
        smiley.style.animationDelay = `${delay}s`;

        // Occasionally add a quick spin on scroll
        if (Math.random() > 0.7) {
            smiley.addEventListener('mouseenter', () => {
                smiley.style.transform = `scale(1.5) rotate(${Math.random() * 360}deg)`;
                smiley.style.transition = 'transform 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
            });

            smiley.addEventListener('mouseleave', () => {
                smiley.style.transform = 'scale(1) rotate(0deg)';
            });
        }
    });
};

addRandomMovement();

// ============================================
// SMOOTH SCROLLING FOR ENHANCED EXPERIENCE
// ============================================
document.querySelector('.scroll-indicator')?.addEventListener('click', () => {
    const firstSection = document.querySelector('.content-section');
    firstSection?.scrollIntoView({ behavior: 'smooth' });
});

// ============================================
// PARALLAX EFFECT ON FLOATING SMILEYS
// ============================================
const parallaxSmileys = () => {
    const scrolled = window.pageYOffset;

    floatingSmileys.forEach((smiley, index) => {
        const speed = 0.1 + (index * 0.05);
        const yPos = -(scrolled * speed);
        smiley.style.transform = `translateY(${yPos}px)`;
    });
};

window.addEventListener('scroll', () => {
    window.requestAnimationFrame(parallaxSmileys);
});

// ============================================
// STAGGERED TEXT REVEAL ANIMATION
// ============================================
const staggerReveal = () => {
    revealElements.forEach((element, index) => {
        element.style.transitionDelay = `${index * 0.1}s`;
    });
};

staggerReveal();

// ============================================
// EASTER EGG: CLICK ON FLOATING SMILEYS
// ============================================
floatingSmileys.forEach(smiley => {
    smiley.addEventListener('click', () => {
        // Play click sound
        audioManager.playSound(audioManager.soundClick);

        // Create a burst effect
        smiley.style.animation = 'none';
        setTimeout(() => {
            smiley.style.animation = '';
        }, 10);

        // Add a random rotation
        const currentRotation = parseInt(smiley.style.transform.match(/rotate\((\d+)deg\)/)?.[1] || 0);
        const newRotation = currentRotation + 360;
        smiley.style.transform = `rotate(${newRotation}deg) scale(1.5)`;

        setTimeout(() => {
            smiley.style.transform = 'rotate(0deg) scale(1)';
        }, 500);
    });
});

// ============================================
// PERFORMANCE OPTIMIZATION: INTERSECTION OBSERVER
// ============================================
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// Observe all reveal elements
revealElements.forEach(element => {
    observer.observe(element);
});

floatingSmileys.forEach(smiley => {
    observer.observe(smiley);
});

// ============================================
// DYNAMIC BACKGROUND GRADIENT (SUBTLE)
// ============================================
const updateBackgroundGradient = () => {
    const scrollPercentage = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;

    // Very subtle gradient shift based on scroll
    if (body.classList.contains('dark-mode')) {
        body.style.background = `linear-gradient(180deg, 
            hsl(0, 0%, ${4 + scrollPercentage * 0.05}%) 0%, 
            hsl(0, 0%, ${2 + scrollPercentage * 0.03}%) 100%)`;
    } else {
        body.style.background = `linear-gradient(180deg, 
            hsl(0, 0%, ${100 - scrollPercentage * 0.05}%) 0%, 
            hsl(240, 20%, ${98 - scrollPercentage * 0.03}%) 100%)`;
    }
};

window.addEventListener('scroll', () => {
    window.requestAnimationFrame(updateBackgroundGradient);
});

// ============================================
// LOADING ANIMATION
// ============================================
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease-in';
        document.body.style.opacity = '1';
    }, 100);
});

console.log('🎭 Welcome to The Idiot\'s Journey! Hover over smileys for surprises.');
