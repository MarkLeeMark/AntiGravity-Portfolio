import './style.css'

// Cursor Follower
const cursor = document.getElementById('cursor-follower');
let mouseX = 0;
let mouseY = 0;
let cursorX = 0;
let cursorY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    // Hero Image Interaction Logic
    // Image covers right 65% of the screen in the Hero section
    const heroSection = document.querySelector('.hero');
    if (heroSection) {
        const heroRect = heroSection.getBoundingClientRect();
        // Check if mouse is vertically within hero and horizontally in the right 65%
        const isOverHero = mouseY >= heroRect.top && mouseY <= heroRect.bottom;
        const isOverImage = mouseX > window.innerWidth * 0.35; // 100% - 65% = 35% start point

        if (isOverHero && isOverImage) {
            cursor.classList.add('cursor-white');
        } else {
            cursor.classList.remove('cursor-white');
        }
    }
});

// Parallax Effect
window.addEventListener('scroll', () => {
    const hero = document.querySelector('.hero');
    if (hero) {
        const scrolled = window.pageYOffset;
        const rate = scrolled * 0.3; // Speed factor
        hero.style.setProperty('--hero-scroll', `${rate}px`);
    }
});

function animateCursor() {
    const dx = mouseX - cursorX;
    const dy = mouseY - cursorY;

    cursorX += dx * 0.2;
    cursorY += dy * 0.2;

    if (cursor) {
        cursor.style.transform = `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%)`;
    }

    requestAnimationFrame(animateCursor);
}

animateCursor();

// Hover interactions for cursor
const hoverElements = document.querySelectorAll('a, button, .work-item');

hoverElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
        cursor.style.transform = `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%) scale(1.5)`;
    });

    el.addEventListener('mouseleave', () => {
        cursor.style.transform = `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%) scale(1)`;
    });
});

// Smooth Scroll for Anchors
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

console.log('Portfolio initialized.');

// Secret Admin Access (Triple Click on Logo)
const logo = document.querySelector('.logo');
if (logo) {
    let clickCount = 0;
    let clickTimer;

    logo.addEventListener('click', (e) => {
        e.preventDefault(); // Prevent default internal navigation logic if necessary
        clickCount++;

        if (clickCount === 1) {
            // Start timer on first click
            clickTimer = setTimeout(() => {
                // If timer runs out, navigate home like a normal logo
                clickCount = 0;
                window.location.href = '/';
            }, 800); // 800ms window to click 3 times
        } else if (clickCount === 3) {
            clearTimeout(clickTimer);
            clickCount = 0;
            window.location.href = '/src/admin.html';
        }
    });
}

/* ----------------------------------------------------
   Admin & Data Logic (User Added Projects)
   ---------------------------------------------------- */
const USER_PROJECTS_KEY = 'user_added_projects';

// Admin Page Logic
if (window.location.pathname.includes('admin.html')) {
    const listEl = document.getElementById('project-list');
    const formEl = document.getElementById('add-project-form');

    function renderProjects() {
        const projects = JSON.parse(localStorage.getItem(USER_PROJECTS_KEY) || '[]');
        listEl.innerHTML = '';

        if (projects.length === 0) {
            listEl.innerHTML = '<li style="border:none; color:#666;">No new projects added yet.</li>';
        }

        projects.forEach((p, index) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span><strong>${p.title}</strong> (${p.category})</span>
                <span class="delete-btn" data-index="${index}">Delete</span>
            `;
            listEl.appendChild(li);
        });

        // Add Delete Listeners
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = e.target.dataset.index;
                projects.splice(idx, 1);
                localStorage.setItem(USER_PROJECTS_KEY, JSON.stringify(projects));
                renderProjects();
            });
        });
    }

    renderProjects();

    formEl.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('p-title').value;
        const category = document.getElementById('p-category').value;
        const year = document.getElementById('p-year').value;
        const image = document.getElementById('p-image').value;

        const projects = JSON.parse(localStorage.getItem(USER_PROJECTS_KEY) || '[]');
        projects.push({ title, category, year, image });
        localStorage.setItem(USER_PROJECTS_KEY, JSON.stringify(projects));

        formEl.reset();
        renderProjects();
        alert('Project Added!');
    });
}

// Index Page Logic (Dynamic Appending)
const workGrid = document.querySelector('.work-grid');
if (workGrid && !window.location.pathname.includes('project.html')) {
    // We DO NOT clear HTML. We only append user projects.
    const projects = JSON.parse(localStorage.getItem(USER_PROJECTS_KEY) || '[]');

    projects.forEach(p => {
        const article = document.createElement('article');
        article.className = 'work-item';
        article.innerHTML = `
            <a href="/src/project.html?title=${encodeURIComponent(p.title)}" style="display:block">
                <div class="work-thumb">
                    <img src="${p.image}" alt="${p.title}" class="work-img">
                    <div class="work-overlay">
                        <h3>${p.title}</h3>
                        <p>${p.category}</p>
                    </div>
                </div>
                <div class="work-info">
                    <h2>${p.title}</h2>
                    <span class="year">${p.year}</span>
                </div>
            </a>
        `;
        workGrid.appendChild(article);
    });
}

// Project Details Page Logic (Dynamic Content & Navigation)
if (window.location.pathname.includes('project.html')) {
    const params = new URLSearchParams(window.location.search);
    const title = params.get('title');

    // Combine all projects to establish order found in index
    const staticProjects = [
        { title: 'Fintech Rebrand', category: 'App Design', year: '2024', image: '/src/assets/fintech.png' },
        { title: 'Eco Awareness', category: 'Web Platform', year: '2023', image: '/src/assets/eco.png' },
        { title: 'Archive 01', category: 'Brand Identity', year: '2023', image: '/src/assets/arch.png' }
    ];
    // Need to check USER_PROJECTS_KEY is defined, normally it is global but let's be safe or reuse global
    const userProjects = JSON.parse(localStorage.getItem(USER_PROJECTS_KEY) || '[]');
    const allProjects = [...staticProjects, ...userProjects];

    const currentIndex = allProjects.findIndex(p => p.title === title);
    const project = allProjects[currentIndex];

    if (project) {
        document.querySelector('.project-title').textContent = project.title;
        document.querySelector('.project-cats').textContent = `${project.category} / ${project.year}`;
        const heroImg = document.querySelector('.project-hero-img img');
        if (heroImg) heroImg.src = project.image;
        document.title = `${project.title} | Portfolio`;

        // Render Navigation
        const navContainer = document.querySelector('.nav-container');
        if (navContainer) {
            navContainer.innerHTML = '';

            // Previous Project
            if (currentIndex > 0) {
                const prev = allProjects[currentIndex - 1];
                const prevLink = document.createElement('a');
                prevLink.className = 'nav-item prev';
                prevLink.href = `/src/project.html?title=${encodeURIComponent(prev.title)}`;
                prevLink.innerHTML = `
                    <span class="nav-label">Previous Project</span>
                    <span class="nav-title">&larr; ${prev.title}</span>
                `;
                navContainer.appendChild(prevLink);
            }

            // Next Project
            if (currentIndex < allProjects.length - 1) {
                const next = allProjects[currentIndex + 1];
                const nextLink = document.createElement('a');
                nextLink.className = 'nav-item next';
                nextLink.href = `/src/project.html?title=${encodeURIComponent(next.title)}`;
                nextLink.innerHTML = `
                    <span class="nav-label">Next Project</span>
                    <span class="nav-title">${next.title} &rarr;</span>
                `;
                navContainer.appendChild(nextLink);
            }
        }

        // Keyboard Navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
                if (currentIndex > 0) {
                    const prev = allProjects[currentIndex - 1];
                    window.location.href = `/src/project.html?title=${encodeURIComponent(prev.title)}`;
                }
            } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
                if (currentIndex < allProjects.length - 1) {
                    const next = allProjects[currentIndex + 1];
                    window.location.href = `/src/project.html?title=${encodeURIComponent(next.title)}`;
                }
            }
        });
    }
}
