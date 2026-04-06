// Main app controller — navigation and initialization
(function() {
    // Section navigation
    const navBtns = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.section');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.section;

            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            sections.forEach(s => {
                s.classList.remove('active');
                if (s.id === target) {
                    s.classList.add('active');
                    // Trigger resize for canvas-based sections
                    if (target === 'iss') {
                        window.dispatchEvent(new Event('resize'));
                    }
                }
            });
        });
    });

    // Initialize all modules
    if (window.SpaceNews) window.SpaceNews.init();
    if (window.LaunchTimeline) window.LaunchTimeline.init();
    if (window.ISSTracker) window.ISSTracker.init();
})();
