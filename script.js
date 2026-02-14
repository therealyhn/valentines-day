document.addEventListener('DOMContentLoaded', () => {
    const btnDa = document.getElementById('btn-da');
    const btnNe = document.getElementById('btn-ne');
    const modal = document.getElementById('modal');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const heartContainer = document.getElementById('floating-hearts-container');
    
    let daScale = 1;
    let isNeMoving = false;

    // --- Background Hearts ---
    function createFloatingHearts() {
        const heartCount = 15;
        const hearts = ['❤️', '💖', '💕', '💗', '💓'];
        
        for (let i = 0; i < heartCount; i++) {
            const heart = document.createElement('div');
            heart.classList.add('floating-heart');
            heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
            
            // Random positioning and sizing
            heart.style.left = `${Math.random() * 100}%`;
            heart.style.fontSize = `${Math.random() * 20 + 10}px`;
            heart.style.animationDuration = `${Math.random() * 10 + 10}s`;
            heart.style.animationDelay = `${Math.random() * 5}s`;
            
            heartContainer.appendChild(heart);
        }
    }

    createFloatingHearts();

    // --- "NE" Button Logic ---
    function moveNeButton() {
        if (isNeMoving) return;
        isNeMoving = true;

        // Viewport dimensions
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        
        // Button dimensions
        const btnRect = btnNe.getBoundingClientRect();
        const btnWidth = btnRect.width;
        const btnHeight = btnRect.height;

        // DA button rect for collision avoidance
        const daRect = btnDa.getBoundingClientRect();
        
        // Padding from edges
        const padding = 20;

        let newLeft, newTop;
        let collision = true;
        let attempts = 0;
        const maxAttempts = 50;

        // Try to find a safe spot
        while (collision && attempts < maxAttempts) {
            attempts++;
            
            // Random position within viewport - padding
            newLeft = Math.random() * (viewportWidth - btnWidth - 2 * padding) + padding;
            newTop = Math.random() * (viewportHeight - btnHeight - 2 * padding) + padding;

            // Check collision with DA button (with some buffer)
            const buffer = 20;
            const safeDaRect = {
                left: daRect.left - buffer,
                right: daRect.right + buffer,
                top: daRect.top - buffer,
                bottom: daRect.bottom + buffer
            };

            // Simple AABB collision check
            const overlapsDa = !(
                newLeft + btnWidth < safeDaRect.left ||
                newLeft > safeDaRect.right ||
                newTop + btnHeight < safeDaRect.top ||
                newTop > safeDaRect.bottom
            );

            if (!overlapsDa) {
                collision = false;
            }
        }

        // Apply new position
        // Switch to fixed positioning if not already
        btnNe.style.position = 'fixed';
        btnNe.style.left = `${newLeft}px`;
        btnNe.style.top = `${newTop}px`;
        
        // Add wiggle animation class
        btnNe.classList.add('wiggle');
        setTimeout(() => {
            btnNe.classList.remove('wiggle');
            isNeMoving = false;
        }, 400);

        // Grow "DA" button
        growDaButton();
    }

    function growDaButton() {
        if (daScale < 2.5) { // Cap scale
            daScale += 0.15;
            btnDa.style.transform = `scale(${daScale})`;
            
            // Increase glow
            const glowIntensity = (daScale - 1) * 20;
            btnDa.style.boxShadow = `0 ${6 + glowIntensity}px ${20 + glowIntensity}px rgba(255, 64, 129, ${0.4 + (daScale-1)*0.2})`;
        }
    }

    // Event Listeners for "NE"
    btnNe.addEventListener('mouseenter', moveNeButton);
    // Also trigger on touchstart for mobile (simulating "hover" attempt)
    btnNe.addEventListener('touchstart', (e) => {
        e.preventDefault(); // Prevent click
        moveNeButton();
    });
    // Just in case they manage to click it
    btnNe.addEventListener('click', (e) => {
        e.preventDefault();
        moveNeButton();
    });

    // --- "DA" Button & Modal Logic ---
    btnDa.addEventListener('click', () => {
        openModal();
    });

    btnCloseModal.addEventListener('click', () => {
        closeModal();
    });

    function openModal() {
        modal.classList.remove('hidden');
        modal.style.display = 'flex'; // Ensure flex for centering
        triggerConfetti(2500); // 2.5 seconds of confetti
    }

    function closeModal() {
        modal.classList.add('hidden');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300); // Match CSS transition
    }

    // Close on ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
            closeModal();
        }
    });

    // --- Confetti & Flowers Animation ---
    function triggerConfetti(duration) {
        const colors = ['#ff4081', '#f50057', '#ff80ab', '#ffffff'];
        const shapes = ['❤️', '🌸', '🌷', '✨', '💖'];
        const particleCount = 60;
        
        const end = Date.now() + duration;

        (function frame() {
            // Launch confetti from random positions at the top
            for(let i=0; i<3; i++) {
                createConfettiParticle(colors, shapes);
            }
            
            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        }());
    }

    function createConfettiParticle(colors, shapes) {
        const particle = document.createElement('div');
        const isShape = Math.random() > 0.5;
        
        if (isShape) {
            particle.textContent = shapes[Math.floor(Math.random() * shapes.length)];
            particle.style.fontSize = `${Math.random() * 20 + 10}px`;
        } else {
            particle.style.width = `${Math.random() * 8 + 4}px`;
            particle.style.height = `${Math.random() * 8 + 4}px`;
            particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            particle.style.borderRadius = '50%';
        }
        
        particle.style.position = 'fixed';
        particle.style.top = '-20px';
        particle.style.left = `${Math.random() * 100}vw`;
        particle.style.zIndex = 2000;
        particle.style.pointerEvents = 'none';
        
        document.body.appendChild(particle);

        // Animate
        const duration = Math.random() * 2000 + 1500;
        const xMovement = (Math.random() - 0.5) * 200; // Drift left/right
        
        const animation = particle.animate([
            { transform: `translate3d(0, 0, 0) rotate(0deg)`, opacity: 1 },
            { transform: `translate3d(${xMovement}px, 100vh, 0) rotate(${Math.random() * 720}deg)`, opacity: 0 }
        ], {
            duration: duration,
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        });

        animation.onfinish = () => particle.remove();
    }
});
