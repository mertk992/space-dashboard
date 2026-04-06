// Space News Module — Curated stories from Spaceflight News API
window.SpaceNews = (function() {
    const API_URL = 'https://api.spaceflightnewsapi.net/v4/articles/?limit=40&ordering=-published_at';

    // Keywords that indicate a noteworthy story
    const HIGH_INTEREST_KEYWORDS = [
        'starship', 'artemis', 'moon', 'mars', 'crew', 'astronaut', 'cosmonaut',
        'launch', 'land', 'dock', 'spacewalk', 'eva', 'james webb', 'jwst',
        'europa', 'titan', 'asteroid', 'falcon heavy', 'sls', 'new glenn',
        'vulcan', 'starlink', 'space station', 'iss', 'dragon', 'starliner',
        'spacex', 'nasa', 'esa', 'jaxa', 'isro', 'discovery', 'milestone',
        'record', 'first', 'historic', 'breakthrough', 'exoplanet', 'black hole',
        'hubble', 'rocket lab', 'electron', 'neutron', 'blue origin', 'virgin',
        'axiom', 'commercial', 'deep space', 'interstellar', 'satellite',
        'telescope', 'probe', 'rover', 'helicopter', 'ingenuity', 'perseverance',
        'curiosity', 'chandra', 'tiangong', 'shenzhou', 'dream chaser', 'abort',
        'anomaly', 'explosion', 'success', 'failure', 'delay', 'scrub'
    ];

    function scoreArticle(article) {
        const text = (article.title + ' ' + article.summary).toLowerCase();
        let score = 0;

        for (const keyword of HIGH_INTEREST_KEYWORDS) {
            if (text.includes(keyword)) score += 1;
        }

        // Boost for specific high-impact terms
        if (text.includes('first') || text.includes('historic')) score += 2;
        if (text.includes('crew') || text.includes('astronaut')) score += 1;
        if (text.includes('starship') || text.includes('artemis')) score += 2;
        if (text.includes('james webb') || text.includes('jwst')) score += 2;
        if (text.includes('mars')) score += 1;

        // Boost articles with images
        if (article.image_url) score += 0.5;

        return score;
    }

    function classifyTag(article) {
        const text = (article.title + ' ' + article.summary).toLowerCase();
        if (text.includes('launch') || text.includes('rocket') || text.includes('liftoff')) {
            return { text: 'Launch', class: 'tag-launch' };
        }
        if (text.includes('discover') || text.includes('telescope') || text.includes('webb') ||
            text.includes('exoplanet') || text.includes('black hole') || text.includes('study')) {
            return { text: 'Science', class: 'tag-science' };
        }
        return { text: 'Featured', class: 'tag-featured' };
    }

    function timeAgo(dateStr) {
        const now = new Date();
        const then = new Date(dateStr);
        const diff = Math.floor((now - then) / 1000);

        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
        if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
        return then.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    function renderNews(articles) {
        const grid = document.getElementById('news-grid');

        // Score and sort, take top 12
        const scored = articles
            .map(a => ({ ...a, score: scoreArticle(a) }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 12);

        grid.innerHTML = scored.map(article => {
            const tag = classifyTag(article);
            const imgHtml = article.image_url
                ? `<img class="news-card-image" src="${article.image_url}" alt="" loading="lazy" onerror="this.style.display='none'">`
                : '';

            return `
                <a href="${article.url}" target="_blank" rel="noopener" class="news-card">
                    ${imgHtml}
                    <div class="news-card-body">
                        <div>
                            <span class="news-tag ${tag.class}">${tag.text}</span>
                        </div>
                        <div class="news-card-source">${article.news_site || 'Space News'}</div>
                        <h3 class="news-card-title">${article.title}</h3>
                        <p class="news-card-summary">${article.summary}</p>
                        <div class="news-card-date">${timeAgo(article.published_at)}</div>
                    </div>
                </a>
            `;
        }).join('');
    }

    function showError() {
        const grid = document.getElementById('news-grid');
        grid.innerHTML = `
            <div class="error-state">
                <p>Unable to fetch space news</p>
                <button class="retry-btn" onclick="SpaceNews.init()">Retry</button>
            </div>
        `;
    }

    async function init() {
        try {
            const res = await fetch(API_URL);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            renderNews(data.results || []);
        } catch (err) {
            console.error('News fetch error:', err);
            showError();
        }
    }

    return { init };
})();
