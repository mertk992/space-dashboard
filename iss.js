// ISS Live Tracker Module — Real-time position on a canvas world map
window.ISSTracker = (function() {
    const ISS_API = 'https://api.wheretheiss.at/v1/satellites/25544';
    const PEOPLE_API = 'https://corquaid.github.io/international-space-station-APIs/JSON/people-in-space.json';

    let canvas, ctx;
    let issLat = 0, issLon = 0;
    let trail = [];
    const MAX_TRAIL = 120;
    let updateInterval = null;
    let animFrame = null;
    let coastlines = null;

    // Simplified world coastline data (lon, lat pairs for major landmasses)
    // This is a simplified set for rendering — gives recognizable continents
    function getCoastlineData() {
        return [
            // North America
            [[-130,50],[-125,50],[-124,48],[-124,42],[-118,34],[-117,32],[-110,30],[-105,28],[-100,26],[-97,26],[-97,28],[-94,30],[-90,29],[-85,30],[-82,25],[-80,25],[-81,31],[-77,35],[-75,38],[-74,40],[-70,42],[-67,45],[-66,44],[-64,47],[-60,47],[-55,50],[-57,52],[-60,54],[-65,58],[-70,60],[-75,62],[-80,60],[-85,62],[-90,68],[-95,70],[-100,72],[-110,72],[-120,70],[-130,65],[-140,60],[-145,62],[-150,60],[-160,58],[-165,62],[-168,65],[-165,68],[-160,70],[-145,72],[-140,70],[-130,65],[-130,55],[-130,50]],
            // South America
            [[-80,10],[-77,8],[-72,12],[-68,12],[-62,11],[-60,8],[-52,4],[-50,0],[-50,-2],[-44,-3],[-38,-4],[-35,-6],[-35,-10],[-37,-14],[-39,-16],[-40,-22],[-43,-23],[-47,-25],[-48,-28],[-52,-33],[-55,-34],[-58,-38],[-65,-42],[-67,-46],[-68,-50],[-68,-54],[-70,-52],[-72,-48],[-74,-42],[-73,-38],[-72,-34],[-70,-30],[-70,-20],[-75,-15],[-76,-12],[-80,-5],[-80,0],[-78,2],[-77,5],[-80,10]],
            // Europe
            [[-10,36],[-8,38],[-9,40],[-8,44],[-2,44],[0,44],[3,43],[5,44],[8,44],[12,44],[14,42],[16,40],[20,40],[22,38],[26,40],[28,42],[30,40],[28,38],[26,36],[22,36],[20,36],[16,38],[12,38],[10,36],[5,36],[0,36],[-5,36],[-10,36]],
            // Africa
            [[-18,15],[-16,12],[-15,10],[-10,8],[-8,5],[-5,5],[0,5],[5,5],[10,4],[10,2],[9,0],[9,-4],[12,-6],[14,-8],[16,-12],[18,-18],[20,-22],[25,-28],[28,-30],[30,-34],[32,-28],[34,-26],[36,-20],[40,-15],[42,-12],[44,-10],[50,-12],[44,-8],[42,-2],[42,2],[44,8],[44,12],[40,14],[38,15],[35,18],[32,32],[30,34],[28,32],[25,30],[20,32],[15,34],[10,36],[5,36],[0,35],[-5,35],[-8,32],[-12,28],[-15,24],[-17,20],[-18,15]],
            // Asia (simplified)
            [[28,42],[32,42],[35,38],[38,40],[42,42],[45,40],[50,38],[52,40],[55,42],[58,40],[62,38],[65,40],[68,38],[70,40],[72,38],[74,35],[72,30],[68,24],[66,22],[62,25],[58,24],[55,22],[52,18],[48,15],[44,14],[42,16],[40,18],[36,20],[35,30],[32,32],[28,35],[26,36],[28,40],[28,42]],
            // East Asia
            [[75,35],[80,38],[82,42],[85,48],[90,50],[95,52],[100,55],[108,58],[115,55],[120,52],[125,48],[128,42],[130,38],[128,35],[125,32],[122,30],[118,25],[115,22],[110,18],[108,16],[106,12],[105,10],[100,5],[98,8],[96,10],[98,15],[100,20],[105,22],[108,22],[110,25],[115,30],[118,32],[120,35],[118,38],[115,38],[110,35],[105,35],[100,30],[95,28],[90,28],[85,28],[80,30],[75,35]],
            // Australia
            [[115,-35],[118,-35],[120,-34],[125,-32],[128,-30],[130,-28],[132,-25],[135,-22],[138,-18],[140,-15],[142,-12],[145,-15],[148,-18],[150,-22],[152,-25],[154,-28],[152,-32],[150,-35],[148,-38],[145,-40],[140,-38],[135,-36],[130,-35],[125,-35],[120,-35],[115,-35]],
            // Japan (simplified)
            [[130,31],[131,33],[132,34],[134,34],[136,35],[138,36],[140,38],[142,40],[144,42],[145,44],[144,45],[142,44],[140,42],[138,40],[136,38],[134,36],[132,34],[130,31]],
            // UK
            [[-5,50],[-3,51],[0,51],[1,52],[0,54],[-2,56],[-4,58],[-6,58],[-5,56],[-4,54],[-5,52],[-5,50]],
            // Greenland (simplified)
            [[-50,60],[-45,60],[-40,62],[-35,65],[-25,68],[-20,72],[-18,76],[-20,78],[-30,80],[-40,82],[-50,80],[-52,78],[-55,75],[-55,70],[-50,65],[-50,60]],
            // India
            [[68,24],[70,22],[72,20],[73,18],[74,15],[76,10],[78,8],[80,10],[82,12],[84,15],[86,18],[88,22],[90,22],[92,20],[88,18],[86,15],[82,10],[80,8],[78,10],[76,12],[74,15],[72,18],[70,20],[68,24]],
            // Indonesia (simplified)
            [[95,-6],[98,-4],[102,-4],[105,-6],[108,-7],[110,-8],[114,-8],[118,-8],[120,-9],[122,-8],[126,-6],[128,-4],[130,-2],[128,-4],[125,-7],[120,-10],[116,-8],[112,-8],[108,-7],[105,-6],[102,-6],[98,-5],[95,-6]]
        ];
    }

    function latLonToCanvas(lat, lon, w, h) {
        const x = (lon + 180) / 360 * w;
        const y = (90 - lat) / 180 * h;
        return [x, y];
    }

    function drawMap() {
        if (!canvas || !ctx) return;
        const w = canvas.width;
        const h = canvas.height;

        // Background
        ctx.fillStyle = '#0a0a14';
        ctx.fillRect(0, 0, w, h);

        // Grid lines
        ctx.strokeStyle = 'rgba(79, 195, 247, 0.06)';
        ctx.lineWidth = 0.5;
        for (let lat = -60; lat <= 80; lat += 20) {
            const [, y] = latLonToCanvas(lat, 0, w, h);
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
        }
        for (let lon = -180; lon <= 180; lon += 30) {
            const [x] = latLonToCanvas(0, lon, w, h);
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
        }

        // Equator
        ctx.strokeStyle = 'rgba(79, 195, 247, 0.12)';
        ctx.lineWidth = 1;
        const [, eqY] = latLonToCanvas(0, 0, w, h);
        ctx.beginPath();
        ctx.moveTo(0, eqY);
        ctx.lineTo(w, eqY);
        ctx.stroke();

        // Coastlines
        if (!coastlines) coastlines = getCoastlineData();
        ctx.strokeStyle = 'rgba(79, 195, 247, 0.25)';
        ctx.fillStyle = 'rgba(79, 195, 247, 0.04)';
        ctx.lineWidth = 1;

        for (const landmass of coastlines) {
            ctx.beginPath();
            for (let i = 0; i < landmass.length; i++) {
                const [x, y] = latLonToCanvas(landmass[i][1], landmass[i][0], w, h);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        // ISS trail
        if (trail.length > 1) {
            for (let i = 1; i < trail.length; i++) {
                const [x1, y1] = latLonToCanvas(trail[i-1][0], trail[i-1][1], w, h);
                const [x2, y2] = latLonToCanvas(trail[i][0], trail[i][1], w, h);

                // Don't draw trail across the date line
                if (Math.abs(x2 - x1) > w / 2) continue;

                const alpha = (i / trail.length) * 0.6;
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.strokeStyle = `rgba(255, 107, 53, ${alpha})`;
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        }

        // ISS position
        const [ix, iy] = latLonToCanvas(issLat, issLon, w, h);

        // Glow rings
        for (let r = 20; r > 0; r -= 4) {
            ctx.beginPath();
            ctx.arc(ix, iy, r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(79, 195, 247, ${0.03})`;
            ctx.fill();
        }

        // Pulsing ring
        const pulseR = 12 + Math.sin(Date.now() / 400) * 4;
        ctx.beginPath();
        ctx.arc(ix, iy, pulseR, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(79, 195, 247, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // ISS icon (simplified solar panel shape)
        ctx.save();
        ctx.translate(ix, iy);

        // Solar panels
        ctx.fillStyle = 'rgba(79, 195, 247, 0.7)';
        ctx.fillRect(-14, -2, 10, 4);
        ctx.fillRect(4, -2, 10, 4);

        // Module body
        ctx.fillStyle = '#fff';
        ctx.fillRect(-3, -3, 6, 6);

        // Center dot
        ctx.beginPath();
        ctx.arc(0, 0, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#ff6b35';
        ctx.fill();

        ctx.restore();

        // Label
        ctx.fillStyle = '#4fc3f7';
        ctx.font = '11px "Space Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('ISS', ix + 18, iy - 8);
        ctx.fillStyle = 'rgba(79, 195, 247, 0.5)';
        ctx.font = '9px "Space Mono", monospace';
        ctx.fillText(`${issLat.toFixed(2)}°, ${issLon.toFixed(2)}°`, ix + 18, iy + 4);
    }

    function resizeCanvas() {
        if (!canvas) return;
        const wrapper = canvas.parentElement;
        const rect = wrapper.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
        drawMap();
    }

    async function fetchISSPosition() {
        try {
            const res = await fetch(ISS_API);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();

            issLat = data.latitude;
            issLon = data.longitude;

            // Update trail
            trail.push([issLat, issLon]);
            if (trail.length > MAX_TRAIL) trail.shift();

            // Update UI
            document.getElementById('iss-lat').textContent = issLat.toFixed(4) + '°';
            document.getElementById('iss-lon').textContent = issLon.toFixed(4) + '°';
            document.getElementById('iss-alt').textContent = (data.altitude || 408).toFixed(1) + ' km';
            document.getElementById('iss-vel').textContent = (data.velocity || 27600).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' km/h';

            const speedEl = document.getElementById('iss-speed');
            if (speedEl) speedEl.textContent = (data.velocity || 27600).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' km/h';

            drawMap();
        } catch (err) {
            console.error('ISS fetch error:', err);
        }
    }

    async function fetchCrew() {
        try {
            const res = await fetch(PEOPLE_API);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();

            const issCrew = (data.people || []).filter(p =>
                p.iss === true || (p.location || '').toLowerCase().includes('iss') ||
                (p.location || '').toLowerCase().includes('international space station')
            );

            const crewEl = document.getElementById('iss-crew');
            if (issCrew.length === 0) {
                crewEl.innerHTML = '<p style="color: var(--text-muted); font-size: 0.85rem;">Crew data temporarily unavailable</p>';
                return;
            }

            crewEl.innerHTML = issCrew.map(person => {
                const initials = (person.name || 'A').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
                const agency = person.agency || person.country || '';
                return `
                    <div class="crew-member">
                        <div class="crew-avatar">${initials}</div>
                        <div>
                            <div class="crew-name">${person.name}</div>
                            ${agency ? `<div class="crew-role">${agency}</div>` : ''}
                        </div>
                    </div>
                `;
            }).join('');
        } catch (err) {
            console.error('Crew fetch error:', err);
            document.getElementById('iss-crew').innerHTML = '<p style="color: var(--text-muted); font-size: 0.85rem;">Crew data temporarily unavailable</p>';
        }
    }

    function calculateDaysInOrbit() {
        // ISS first module launched Nov 20, 1998
        const launchDate = new Date('1998-11-20');
        const now = new Date();
        const days = Math.floor((now - launchDate) / (1000 * 60 * 60 * 24));
        const el = document.getElementById('iss-days');
        if (el) el.textContent = days.toLocaleString();
    }

    function animate() {
        drawMap();
        animFrame = requestAnimationFrame(animate);
    }

    function init() {
        canvas = document.getElementById('iss-map');
        ctx = canvas.getContext('2d');

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        fetchISSPosition();
        fetchCrew();
        calculateDaysInOrbit();

        // Update ISS position every 5 seconds
        updateInterval = setInterval(fetchISSPosition, 5000);

        // Start animation loop
        animate();
    }

    return { init };
})();
