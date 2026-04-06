// Launch Timeline Module — Visual rocket launch timeline
window.LaunchTimeline = (function() {
    const API_URL = 'https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=15&mode=list';
    const FALLBACK_URL = 'https://fdo.rocketlaunch.live/json/launches/next/15';

    // SVG rocket templates for different rocket families
    const ROCKET_SVGS = {
        falcon9: `<svg viewBox="0 0 60 180" class="rocket-svg">
            <defs>
                <linearGradient id="f9body" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#d0d0d0"/>
                    <stop offset="50%" stop-color="#ffffff"/>
                    <stop offset="100%" stop-color="#b0b0b0"/>
                </linearGradient>
            </defs>
            <!-- Nose cone -->
            <path d="M30 8 L36 45 L24 45 Z" fill="url(#f9body)" stroke="#999" stroke-width="0.5"/>
            <!-- Body -->
            <rect x="24" y="45" width="12" height="80" fill="url(#f9body)" stroke="#999" stroke-width="0.5"/>
            <!-- Interstage -->
            <rect x="23" y="100" width="14" height="8" fill="#333" stroke="#555" stroke-width="0.5"/>
            <!-- Second stage -->
            <rect x="22" y="108" width="16" height="35" fill="url(#f9body)" stroke="#999" stroke-width="0.5"/>
            <!-- Legs -->
            <path d="M22 138 L16 155 L22 148 Z" fill="#555"/>
            <path d="M38 138 L44 155 L38 148 Z" fill="#555"/>
            <!-- Grid fins -->
            <rect x="16" y="110" width="6" height="3" fill="#666" rx="1"/>
            <rect x="38" y="110" width="6" height="3" fill="#666" rx="1"/>
            <!-- Engine glow -->
            <ellipse cx="30" cy="155" rx="8" ry="4" fill="#ff6b35" opacity="0.3"/>
            <!-- Flame -->
            <path d="M25 148 L30 175 L35 148" fill="#ff9800" opacity="0.6"/>
            <path d="M27 148 L30 168 L33 148" fill="#ffeb3b" opacity="0.4"/>
            <!-- SpaceX logo area -->
            <text x="30" y="80" text-anchor="middle" fill="#4fc3f7" font-size="4" font-family="sans-serif" opacity="0.6">SpX</text>
        </svg>`,

        falconheavy: `<svg viewBox="0 0 80 180" class="rocket-svg">
            <defs>
                <linearGradient id="fhbody" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#d0d0d0"/>
                    <stop offset="50%" stop-color="#ffffff"/>
                    <stop offset="100%" stop-color="#b0b0b0"/>
                </linearGradient>
            </defs>
            <!-- Center core -->
            <path d="M40 8 L45 40 L35 40 Z" fill="url(#fhbody)" stroke="#999" stroke-width="0.5"/>
            <rect x="35" y="40" width="10" height="95" fill="url(#fhbody)" stroke="#999" stroke-width="0.5"/>
            <!-- Left booster -->
            <path d="M22 25 L26 45 L18 45 Z" fill="url(#fhbody)" stroke="#999" stroke-width="0.5"/>
            <rect x="18" y="45" width="8" height="85" fill="url(#fhbody)" stroke="#999" stroke-width="0.5"/>
            <!-- Right booster -->
            <path d="M58 25 L62 45 L54 45 Z" fill="url(#fhbody)" stroke="#999" stroke-width="0.5"/>
            <rect x="54" y="45" width="8" height="85" fill="url(#fhbody)" stroke="#999" stroke-width="0.5"/>
            <!-- Flames -->
            <path d="M20 130 L22 158 L24 130" fill="#ff9800" opacity="0.5"/>
            <path d="M36 135 L40 170 L44 135" fill="#ff9800" opacity="0.6"/>
            <path d="M56 130 L58 158 L60 130" fill="#ff9800" opacity="0.5"/>
            <path d="M38 135 L40 160 L42 135" fill="#ffeb3b" opacity="0.4"/>
        </svg>`,

        starship: `<svg viewBox="0 0 70 180" class="rocket-svg">
            <defs>
                <linearGradient id="ssbody" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#c8c8c8"/>
                    <stop offset="30%" stop-color="#e8e8e8"/>
                    <stop offset="100%" stop-color="#a0a0a0"/>
                </linearGradient>
            </defs>
            <!-- Starship nose -->
            <path d="M35 5 L42 50 L28 50 Z" fill="url(#ssbody)" stroke="#888" stroke-width="0.5"/>
            <!-- Starship body -->
            <rect x="28" y="50" width="14" height="40" fill="url(#ssbody)" stroke="#888" stroke-width="0.5"/>
            <!-- Forward flaps -->
            <path d="M28 55 L20 62 L28 65 Z" fill="#888"/>
            <path d="M42 55 L50 62 L42 65 Z" fill="#888"/>
            <!-- Hot staging ring -->
            <rect x="26" y="88" width="18" height="4" fill="#444" stroke="#666" stroke-width="0.5"/>
            <!-- Super Heavy booster -->
            <rect x="26" y="92" width="18" height="55" fill="url(#ssbody)" stroke="#888" stroke-width="0.5"/>
            <!-- Aft flaps -->
            <path d="M28 82 L18 90 L28 90 Z" fill="#888"/>
            <path d="M42 82 L52 90 L42 90 Z" fill="#888"/>
            <!-- Grid fins -->
            <rect x="18" y="95" width="8" height="3" fill="#666" rx="1"/>
            <rect x="44" y="95" width="8" height="3" fill="#666" rx="1"/>
            <!-- Engines -->
            <ellipse cx="35" cy="150" rx="10" ry="3" fill="#555"/>
            <!-- Flame -->
            <path d="M28 148 L35 180 L42 148" fill="#ff6b35" opacity="0.6"/>
            <path d="M31 148 L35 172 L39 148" fill="#ffeb3b" opacity="0.4"/>
            <!-- Label -->
            <text x="35" y="70" text-anchor="middle" fill="#4fc3f7" font-size="4" font-family="sans-serif" opacity="0.5">SS</text>
        </svg>`,

        atlas: `<svg viewBox="0 0 60 180" class="rocket-svg">
            <defs>
                <linearGradient id="atbody" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#d48a3c"/>
                    <stop offset="50%" stop-color="#e8a050"/>
                    <stop offset="100%" stop-color="#c07830"/>
                </linearGradient>
            </defs>
            <!-- Payload fairing -->
            <path d="M30 10 L38 50 L22 50 Z" fill="#ddd" stroke="#999" stroke-width="0.5"/>
            <!-- Centaur upper stage -->
            <rect x="25" y="50" width="10" height="25" fill="#e8e8e8" stroke="#999" stroke-width="0.5"/>
            <!-- Interstage -->
            <rect x="24" y="73" width="12" height="5" fill="#333"/>
            <!-- Atlas booster (orange) -->
            <rect x="23" y="78" width="14" height="55" fill="url(#atbody)" stroke="#b06820" stroke-width="0.5"/>
            <!-- SRBs -->
            <rect x="14" y="85" width="5" height="45" fill="#ddd" stroke="#999" stroke-width="0.5"/>
            <rect x="41" y="85" width="5" height="45" fill="#ddd" stroke="#999" stroke-width="0.5"/>
            <!-- Flame -->
            <path d="M26 133 L30 162 L34 133" fill="#ff9800" opacity="0.5"/>
            <path d="M15 130 L16 148 L18 130" fill="#ff6b35" opacity="0.4"/>
            <path d="M42 130 L44 148 L46 130" fill="#ff6b35" opacity="0.4"/>
        </svg>`,

        vulcan: `<svg viewBox="0 0 60 180" class="rocket-svg">
            <defs>
                <linearGradient id="vlbody" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#2a4a7a"/>
                    <stop offset="50%" stop-color="#3a6aaa"/>
                    <stop offset="100%" stop-color="#1a3a6a"/>
                </linearGradient>
            </defs>
            <path d="M30 10 L37 45 L23 45 Z" fill="#e8e8e8" stroke="#999" stroke-width="0.5"/>
            <rect x="25" y="45" width="10" height="20" fill="#ddd" stroke="#999" stroke-width="0.5"/>
            <rect x="24" y="63" width="12" height="5" fill="#222"/>
            <rect x="23" y="68" width="14" height="60" fill="url(#vlbody)" stroke="#1a3a6a" stroke-width="0.5"/>
            <!-- SRBs -->
            <rect x="14" y="75" width="5" height="48" fill="#ddd" stroke="#999" stroke-width="0.5"/>
            <rect x="41" y="75" width="5" height="48" fill="#ddd" stroke="#999" stroke-width="0.5"/>
            <path d="M27 128 L30 158 L33 128" fill="#4fc3f7" opacity="0.5"/>
            <path d="M15 123 L16 142 L18 123" fill="#ff6b35" opacity="0.4"/>
            <path d="M42 123 L44 142 L46 123" fill="#ff6b35" opacity="0.4"/>
            <text x="30" y="100" text-anchor="middle" fill="#fff" font-size="3.5" font-family="sans-serif" opacity="0.5">ULA</text>
        </svg>`,

        soyuz: `<svg viewBox="0 0 70 180" class="rocket-svg">
            <defs>
                <linearGradient id="szbody" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#5a8a4a"/>
                    <stop offset="50%" stop-color="#7aaa6a"/>
                    <stop offset="100%" stop-color="#4a7a3a"/>
                </linearGradient>
            </defs>
            <!-- Escape tower -->
            <line x1="35" y1="2" x2="35" y2="18" stroke="#888" stroke-width="1.5"/>
            <!-- Fairing -->
            <path d="M35 18 L40 48 L30 48 Z" fill="#ddd" stroke="#999" stroke-width="0.5"/>
            <!-- Upper stage -->
            <rect x="31" y="48" width="8" height="30" fill="url(#szbody)" stroke="#4a7a3a" stroke-width="0.5"/>
            <!-- Core -->
            <rect x="29" y="76" width="12" height="45" fill="url(#szbody)" stroke="#4a7a3a" stroke-width="0.5"/>
            <!-- Boosters (4 strap-ons) -->
            <path d="M18 60 L22 58 L24 120 L16 125 Z" fill="url(#szbody)" stroke="#4a7a3a" stroke-width="0.5"/>
            <path d="M52 60 L48 58 L46 120 L54 125 Z" fill="url(#szbody)" stroke="#4a7a3a" stroke-width="0.5"/>
            <!-- Flames -->
            <path d="M32 121 L35 155 L38 121" fill="#ff9800" opacity="0.5"/>
            <path d="M18 125 L19 145 L22 125" fill="#ff6b35" opacity="0.4"/>
            <path d="M48 125 L51 145 L52 125" fill="#ff6b35" opacity="0.4"/>
        </svg>`,

        electron: `<svg viewBox="0 0 40 180" class="rocket-svg">
            <defs>
                <linearGradient id="elbody" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#1a1a1a"/>
                    <stop offset="50%" stop-color="#333"/>
                    <stop offset="100%" stop-color="#111"/>
                </linearGradient>
            </defs>
            <!-- Nose -->
            <path d="M20 15 L24 50 L16 50 Z" fill="url(#elbody)" stroke="#444" stroke-width="0.5"/>
            <!-- Body (slim) -->
            <rect x="16" y="50" width="8" height="85" fill="url(#elbody)" stroke="#444" stroke-width="0.5"/>
            <!-- Battery section marker -->
            <rect x="16" y="80" width="8" height="0.5" fill="#4fc3f7" opacity="0.4"/>
            <!-- Engine section -->
            <rect x="15" y="132" width="10" height="10" fill="#222" stroke="#444" stroke-width="0.5"/>
            <!-- Flame -->
            <path d="M17 142 L20 165 L23 142" fill="#4fc3f7" opacity="0.5"/>
            <path d="M18 142 L20 158 L22 142" fill="#fff" opacity="0.3"/>
            <text x="20" y="100" text-anchor="middle" fill="#4fc3f7" font-size="3" font-family="sans-serif" opacity="0.5">RL</text>
        </svg>`,

        newglenn: `<svg viewBox="0 0 65 180" class="rocket-svg">
            <defs>
                <linearGradient id="ngbody" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#1a3a6a"/>
                    <stop offset="50%" stop-color="#2a5a9a"/>
                    <stop offset="100%" stop-color="#0a2a5a"/>
                </linearGradient>
            </defs>
            <!-- Large fairing -->
            <path d="M32 5 L42 55 L22 55 Z" fill="#ddd" stroke="#999" stroke-width="0.5"/>
            <!-- Upper stage -->
            <rect x="26" y="55" width="12" height="25" fill="#ccc" stroke="#999" stroke-width="0.5"/>
            <!-- Interstage -->
            <rect x="24" y="78" width="16" height="5" fill="#333"/>
            <!-- Booster (big!) -->
            <rect x="22" y="83" width="20" height="58" fill="url(#ngbody)" stroke="#0a2a5a" stroke-width="0.5"/>
            <!-- Fins -->
            <path d="M22 130 L14 148 L22 142 Z" fill="#1a3a6a"/>
            <path d="M42 130 L50 148 L42 142 Z" fill="#1a3a6a"/>
            <!-- Engine cluster -->
            <ellipse cx="32" cy="143" rx="10" ry="3" fill="#444"/>
            <!-- Flame -->
            <path d="M25 143 L32 178 L39 143" fill="#ff6b35" opacity="0.6"/>
            <path d="M28 143 L32 168 L36 143" fill="#ffeb3b" opacity="0.4"/>
            <!-- Feather logo -->
            <text x="32" y="115" text-anchor="middle" fill="#87ceeb" font-size="4" font-family="sans-serif" opacity="0.5">BO</text>
        </svg>`,

        ariane: `<svg viewBox="0 0 65 180" class="rocket-svg">
            <defs>
                <linearGradient id="arbody" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#d0d0d0"/>
                    <stop offset="50%" stop-color="#f0f0f0"/>
                    <stop offset="100%" stop-color="#b0b0b0"/>
                </linearGradient>
            </defs>
            <path d="M32 8 L40 48 L24 48 Z" fill="url(#arbody)" stroke="#999" stroke-width="0.5"/>
            <rect x="27" y="48" width="10" height="70" fill="url(#arbody)" stroke="#999" stroke-width="0.5"/>
            <!-- SRBs -->
            <rect x="14" y="60" width="8" height="52" fill="#ddd" stroke="#999" stroke-width="0.5"/>
            <rect x="42" y="60" width="8" height="52" fill="#ddd" stroke="#999" stroke-width="0.5"/>
            <!-- ESA blue stripe -->
            <rect x="27" y="55" width="10" height="12" fill="#2a5a9a" stroke="#1a4a8a" stroke-width="0.5"/>
            <!-- Vulcain engine -->
            <path d="M29 118 L32 148 L35 118" fill="#ff9800" opacity="0.5"/>
            <path d="M16 112 L18 132 L20 112" fill="#ff6b35" opacity="0.4"/>
            <path d="M44 112 L46 132 L48 112" fill="#ff6b35" opacity="0.4"/>
            <text x="32" y="95" text-anchor="middle" fill="#2a5a9a" font-size="3.5" font-family="sans-serif" opacity="0.6">ESA</text>
        </svg>`,

        generic: `<svg viewBox="0 0 50 180" class="rocket-svg">
            <defs>
                <linearGradient id="gnbody" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#bbb"/>
                    <stop offset="50%" stop-color="#ddd"/>
                    <stop offset="100%" stop-color="#999"/>
                </linearGradient>
            </defs>
            <path d="M25 12 L31 50 L19 50 Z" fill="url(#gnbody)" stroke="#888" stroke-width="0.5"/>
            <rect x="19" y="50" width="12" height="80" fill="url(#gnbody)" stroke="#888" stroke-width="0.5"/>
            <path d="M19 120 L13 140 L19 133 Z" fill="#777"/>
            <path d="M31 120 L37 140 L31 133 Z" fill="#777"/>
            <path d="M22 130 L25 160 L28 130" fill="#ff9800" opacity="0.5"/>
            <path d="M23 130 L25 152 L27 130" fill="#ffeb3b" opacity="0.35"/>
        </svg>`
    };

    function identifyRocket(name) {
        const n = (name || '').toLowerCase();
        if (n.includes('starship') || n.includes('super heavy')) return 'starship';
        if (n.includes('falcon heavy')) return 'falconheavy';
        if (n.includes('falcon')) return 'falcon9';
        if (n.includes('atlas')) return 'atlas';
        if (n.includes('vulcan')) return 'vulcan';
        if (n.includes('soyuz') || n.includes('союз')) return 'soyuz';
        if (n.includes('electron')) return 'electron';
        if (n.includes('new glenn')) return 'newglenn';
        if (n.includes('ariane')) return 'ariane';
        return 'generic';
    }

    function formatDate(dateStr) {
        if (!dateStr) return 'TBD';
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return 'TBD';
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    function formatTime(dateStr) {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return '';
        return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' });
    }

    function daysUntil(dateStr) {
        if (!dateStr) return null;
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return null;
        const now = new Date();
        const diff = Math.ceil((d - now) / (1000 * 60 * 60 * 24));
        return diff;
    }

    function updateCountdown(launches) {
        const el = document.getElementById('launch-countdown');
        if (!launches.length) return;

        const next = launches[0];
        const days = daysUntil(next.net || next.window_start);
        if (days !== null) {
            if (days <= 0) el.textContent = 'TODAY';
            else if (days === 1) el.textContent = '1 DAY';
            else el.textContent = `${days} DAYS`;
        }
    }

    function renderTimeline(launches) {
        const container = document.getElementById('launch-timeline');

        const items = launches.map(launch => {
            const name = launch.name || 'Unknown';
            const rocketName = launch.rocket?.configuration?.name || name.split('|')[0]?.trim() || name;
            const missionName = name.includes('|') ? name.split('|')[1]?.trim() : (launch.mission?.name || '');
            const provider = launch.launch_service_provider?.name || '';
            const pad = launch.pad?.name || launch.pad?.location?.name || '';
            const date = launch.net || launch.window_start;
            const rocketType = identifyRocket(rocketName);
            const days = daysUntil(date);
            const isImminent = days !== null && days <= 3;

            const tooltipHTML = [
                `<h4>${rocketName}</h4>`,
                missionName ? `<p>${missionName}</p>` : '',
                `<div class="detail-row"><span class="detail-label">Date</span><span class="detail-value">${formatDate(date)} ${formatTime(date)}</span></div>`,
                provider ? `<div class="detail-row"><span class="detail-label">Provider</span><span class="detail-value">${provider}</span></div>` : '',
                pad ? `<div class="detail-row"><span class="detail-label">Pad</span><span class="detail-value">${pad}</span></div>` : '',
                days !== null ? `<div class="detail-row"><span class="detail-label">In</span><span class="detail-value">${days <= 0 ? 'Today!' : days + ' days'}</span></div>` : '',
            ].join('');

            return `
                <div class="timeline-item" data-tooltip="${encodeURIComponent(tooltipHTML)}">
                    ${ROCKET_SVGS[rocketType]}
                    <div class="timeline-dot ${isImminent ? 'imminent' : ''}"></div>
                    <span class="timeline-date">${formatDate(date)}</span>
                    <span class="timeline-name">${rocketName}</span>
                    <span class="timeline-provider">${provider}</span>
                </div>
            `;
        }).join('');

        container.innerHTML = `
            <div class="timeline-track">
                <div class="timeline-line"></div>
                ${items}
            </div>
        `;

        updateCountdown(launches);
        attachTooltipHandlers();
    }

    function attachTooltipHandlers() {
        const PADDING = 12;

        // Single shared tooltip appended to <body> — escapes all CSS containment
        let sharedTip = document.getElementById('launch-tooltip');
        if (!sharedTip) {
            sharedTip = document.createElement('div');
            sharedTip.id = 'launch-tooltip';
            sharedTip.className = 'timeline-details';
            document.body.appendChild(sharedTip);
        }

        document.querySelectorAll('.timeline-item').forEach(item => {
            item.addEventListener('mouseenter', () => {
                const html = decodeURIComponent(item.dataset.tooltip || '');
                if (!html) return;

                sharedTip.innerHTML = html;
                sharedTip.style.opacity = '0'; // render off-screen first to measure height
                sharedTip.style.left = '-9999px';
                sharedTip.style.top = '-9999px';
                sharedTip.style.display = 'block';

                // Measure after paint
                requestAnimationFrame(() => {
                    const rect = item.getBoundingClientRect();
                    const tipW = sharedTip.offsetWidth || 250;
                    const tipH = sharedTip.offsetHeight || 140;
                    const vw = window.innerWidth;

                    let left = rect.left + rect.width / 2 - tipW / 2;
                    left = Math.max(PADDING, Math.min(left, vw - tipW - PADDING));

                    let top = rect.top - tipH - 12;
                    if (top < PADDING) top = rect.bottom + 12;

                    sharedTip.style.left = left + 'px';
                    sharedTip.style.top = top + 'px';
                    sharedTip.style.opacity = '1';
                });
            });

            item.addEventListener('mouseleave', () => {
                sharedTip.style.opacity = '0';
            });
        });
    }

    function showError() {
        const container = document.getElementById('launch-timeline');
        container.innerHTML = `
            <div class="error-state">
                <p>Unable to fetch launch data</p>
                <button class="retry-btn" onclick="LaunchTimeline.init()">Retry</button>
            </div>
        `;
    }

    async function init() {
        try {
            const res = await fetch(API_URL);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            renderTimeline(data.results || []);
        } catch (err) {
            console.error('Launch fetch error:', err);
            // Try fallback — if it also fails, show static demo data
            try {
                const res2 = await fetch(FALLBACK_URL);
                if (!res2.ok) throw new Error('Fallback failed');
                const data2 = await res2.json();
                renderTimeline(data2.result || []);
            } catch {
                // Show demo data so the UI isn't empty
                renderTimeline(getDemoLaunches());
            }
        }
    }

    function getDemoLaunches() {
        const now = Date.now();
        const day = 86400000;
        return [
            { name: 'Falcon 9 | Starlink Group', net: new Date(now + 2 * day).toISOString(), rocket: { configuration: { name: 'Falcon 9' }}, launch_service_provider: { name: 'SpaceX' }, pad: { name: 'SLC-40, Cape Canaveral' }},
            { name: 'Electron | Kinéis', net: new Date(now + 5 * day).toISOString(), rocket: { configuration: { name: 'Electron' }}, launch_service_provider: { name: 'Rocket Lab' }, pad: { name: 'LC-1A, Mahia' }},
            { name: 'Falcon 9 | CRS-32', net: new Date(now + 8 * day).toISOString(), rocket: { configuration: { name: 'Falcon 9' }}, launch_service_provider: { name: 'SpaceX' }, pad: { name: 'LC-39A, Kennedy' }},
            { name: 'Starship | Flight Test', net: new Date(now + 14 * day).toISOString(), rocket: { configuration: { name: 'Starship' }}, launch_service_provider: { name: 'SpaceX' }, pad: { name: 'Starbase, TX' }},
            { name: 'Ariane 6 | Mission', net: new Date(now + 18 * day).toISOString(), rocket: { configuration: { name: 'Ariane 6' }}, launch_service_provider: { name: 'Arianespace' }, pad: { name: 'ELA-4, Kourou' }},
            { name: 'Atlas V | USSF Mission', net: new Date(now + 22 * day).toISOString(), rocket: { configuration: { name: 'Atlas V' }}, launch_service_provider: { name: 'ULA' }, pad: { name: 'SLC-41, Cape Canaveral' }},
            { name: 'New Glenn | Test Flight', net: new Date(now + 30 * day).toISOString(), rocket: { configuration: { name: 'New Glenn' }}, launch_service_provider: { name: 'Blue Origin' }, pad: { name: 'LC-36, Cape Canaveral' }},
            { name: 'Falcon Heavy | GOES-U', net: new Date(now + 35 * day).toISOString(), rocket: { configuration: { name: 'Falcon Heavy' }}, launch_service_provider: { name: 'SpaceX' }, pad: { name: 'LC-39A, Kennedy' }},
            { name: 'Soyuz | Progress MS', net: new Date(now + 40 * day).toISOString(), rocket: { configuration: { name: 'Soyuz 2.1a' }}, launch_service_provider: { name: 'Roscosmos' }, pad: { name: 'Baikonur' }},
            { name: 'Vulcan | Cert-3', net: new Date(now + 50 * day).toISOString(), rocket: { configuration: { name: 'Vulcan Centaur' }}, launch_service_provider: { name: 'ULA' }, pad: { name: 'SLC-41, Cape Canaveral' }},
        ];
    }

    return { init };
})();
