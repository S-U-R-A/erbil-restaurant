// ============ ERBIL RESTAURANT MENU APP ============

let currentLang = null;

// ============ LANGUAGE SELECTION ============
const overlay = document.getElementById('languageOverlay');
const mainContent = document.getElementById('mainContent');
const langButtons = document.querySelectorAll('.lang-btn');
const langSwitch = document.getElementById('langSwitch');

langButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const lang = btn.dataset.lang;
        selectLanguage(lang);
    });
});

langSwitch.addEventListener('click', () => {
    overlay.classList.remove('hidden');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
});

function selectLanguage(lang) {
    currentLang = lang;

    // Hide overlay
    overlay.classList.remove('active');
    overlay.classList.add('hidden');
    document.body.style.overflow = '';

    // Show main content
    setTimeout(() => {
        mainContent.classList.add('visible');
    }, 200);

    // Apply language direction
    document.body.classList.remove('kurdish', 'arabic', 'rtl-lang');
    if (lang === 'ku') {
        document.body.classList.add('kurdish', 'rtl-lang');
        document.documentElement.setAttribute('dir', 'rtl');
        document.documentElement.setAttribute('lang', 'ku');
    } else if (lang === 'ar') {
        document.body.classList.add('arabic', 'rtl-lang');
        document.documentElement.setAttribute('dir', 'rtl');
        document.documentElement.setAttribute('lang', 'ar');
    } else {
        document.documentElement.setAttribute('dir', 'ltr');
        document.documentElement.setAttribute('lang', lang);
    }

    // Render content
    renderUI(lang);
    renderCategories(lang);
    renderMenu(lang);

    // Scroll to top
    window.scrollTo(0, 0);
}

// ============ RENDER UI TRANSLATIONS ============
function renderUI(lang) {
    const ui = MENU_DATA.ui[lang];
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (ui[key]) el.textContent = ui[key];
    });
    document.getElementById('allergensText').textContent = ui.allergens_text;
}

// ============ RENDER CATEGORY NAV ============
function renderCategories(lang) {
    const navInner = document.getElementById('categoryNavInner');
    navInner.innerHTML = '';

    MENU_DATA.categories.forEach((cat, idx) => {
        const btn = document.createElement('button');
        btn.className = 'cat-btn' + (idx === 0 ? ' active' : '');
        btn.textContent = cat.names[lang];
        btn.dataset.target = cat.id;
        btn.addEventListener('click', () => {
            document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const target = document.getElementById(`section-${cat.id}`);
            if (target) {
                const navHeight = 140;
                const targetPos = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
                window.scrollTo({ top: targetPos, behavior: 'smooth' });
            }
        });
        navInner.appendChild(btn);
    });
}

// ============ RENDER MENU SECTIONS ============
function renderMenu(lang) {
    const container = document.getElementById('menuContainer');
    container.innerHTML = '';
    const ui = MENU_DATA.ui[lang];

    MENU_DATA.categories.forEach(cat => {
        const section = document.createElement('section');
        section.className = 'menu-section';
        section.id = `section-${cat.id}`;

        // Section header
        const header = document.createElement('div');
        header.className = 'menu-section-header';

        const banner = document.createElement('div');
        banner.className = 'section-banner';

        const title = document.createElement('h2');
        title.className = 'section-title';
        title.textContent = cat.names[lang];

        // Add pizza size indicator
        if (cat.id === 'pizza') {
            const sizeSpan = document.createElement('span');
            sizeSpan.style.cssText = 'font-size: 1rem; color: rgba(255,255,255,0.85); font-weight: 400; margin-left: 0.8rem; font-family: Inter, sans-serif;';
            sizeSpan.textContent = ui.pizza_size;
            title.appendChild(sizeSpan);
        }

        banner.appendChild(title);
        header.appendChild(banner);

        // Section info text (under banner)
        const sectionInfoMap = {
            grill: 'section_info_grill',
            schnitzel: 'section_info_schnitzel',
            falafel: 'section_info_falafel',
            fingerfood: 'section_info_fingerfood_sauces'
        };

        if (sectionInfoMap[cat.id]) {
            const info = document.createElement('p');
            info.className = 'section-info';
            info.textContent = ui[sectionInfoMap[cat.id]];
            header.appendChild(info);
        }

        section.appendChild(header);

        // Render items
        if (cat.id === 'getranke') {
            // Drinks have a different layout
            const grid = document.createElement('div');
            grid.className = 'drinks-grid';

            MENU_DATA.items.getranke.forEach(drink => {
                const item = document.createElement('div');
                item.className = 'drink-item';

                const nameKey = lang === 'de' ? 'name_de' : (lang === 'en' ? 'name_en' : (lang === 'ar' ? 'name_ar' : 'name_ku'));

                item.innerHTML = `
                    <div class="drink-name">${drink[nameKey]}</div>
                    <div class="drink-meta">
                        <span class="drink-size">${drink.size}</span>
                        <span class="drink-price">${drink.price}</span>
                    </div>
                `;
                grid.appendChild(item);
            });

            section.appendChild(grid);
        } else {
            const items = MENU_DATA.items[cat.id] || [];
            const grid = document.createElement('div');
            grid.className = 'menu-grid';

            items.forEach(item => {
                const card = createMenuItem(item, lang);
                grid.appendChild(card);
            });

            section.appendChild(grid);

            // Pizza extra info
            if (cat.id === 'pizza') {
                const note1 = document.createElement('div');
                note1.className = 'section-note';
                note1.style.marginTop = '2rem';
                note1.innerHTML = `<strong>${ui.section_info_pizza_simple}</strong><br><span style="opacity:0.85; font-weight:300;">${ui.section_info_pizza_simple_list}</span>`;
                section.appendChild(note1);

                const note2 = document.createElement('div');
                note2.className = 'section-note';
                note2.innerHTML = `<strong>${ui.section_info_pizza_special}</strong><br><span style="opacity:0.85; font-weight:300;">${ui.section_info_pizza_special_list}</span>`;
                section.appendChild(note2);
            }
        }

        container.appendChild(section);
    });

    // Setup scroll spy
    setupScrollSpy();
}

// ============ CREATE MENU ITEM CARD ============
function createMenuItem(item, lang) {
    const card = document.createElement('div');
    card.className = 'menu-item';

    const data = item[lang];
    if (!data) return card;

    let html = `
        <div class="menu-item-header">
            <div class="menu-item-title-wrap">
                ${item.num ? `<span class="menu-item-number">№ ${item.num}</span>` : ''}
                <h3 class="menu-item-name">${data.name}</h3>
                ${data.desc ? `<p class="menu-item-description">${data.desc}</p>` : ''}
                ${item.allergens ? `<span class="menu-item-allergens">⚠ ${item.allergens}</span>` : ''}
            </div>
            <div class="menu-item-price">${item.price}</div>
        </div>
    `;

    card.innerHTML = html;
    return card;
}

// ============ SCROLL SPY ============
function setupScrollSpy() {
    const sections = document.querySelectorAll('.menu-section');
    const navButtons = document.querySelectorAll('.cat-btn');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id.replace('section-', '');
                navButtons.forEach(btn => {
                    if (btn.dataset.target === id) {
                        btn.classList.add('active');
                        // Auto-scroll the nav to keep active button visible
                        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                    } else {
                        btn.classList.remove('active');
                    }
                });
            }
        });
    }, {
        rootMargin: '-150px 0px -60% 0px',
        threshold: 0
    });

    sections.forEach(s => observer.observe(s));
}

// ============ VIDEO BACKGROUND CROSSFADE LOOP ============
function setupVideoLoop() {
    const video1 = document.querySelector('.bg-video-1');
    const video2 = document.querySelector('.bg-video-2');

    if (!video1 || !video2) return;

    let activeVideo = video1;
    let inactiveVideo = video2;

    // Start both videos muted (required for autoplay)
    [video1, video2].forEach(v => {
        v.muted = true;
        v.playsInline = true;
        v.play().catch(err => console.log('Video autoplay:', err));
    });

    // Crossfade every N seconds
    const switchInterval = 8000; // 8 seconds

    setInterval(() => {
        // Make sure inactive video is playing from start
        inactiveVideo.currentTime = 0;
        inactiveVideo.play().catch(() => {});

        // Crossfade
        activeVideo.classList.remove('active');
        inactiveVideo.classList.add('active');

        // Swap
        [activeVideo, inactiveVideo] = [inactiveVideo, activeVideo];
    }, switchInterval);
}

// ============ INIT ============
// Per restaurant owner's request: language picker MUST appear every time the user opens the site.
// No language preference is saved - user must choose every visit.
document.addEventListener('DOMContentLoaded', () => {
    document.body.style.overflow = 'hidden';
    setupVideoLoop();
});
