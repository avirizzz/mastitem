/* --- Slide Deck Management --- */
class SlideDeck {
    constructor() {
        this.slides = Array.from(document.querySelectorAll('.slide'));
        this.currentIndex = 0;
        this.isOverview = false;

        this.init();
    }

    init() {
        this.updateSlides();

        // Keyboard Nav
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight' || e.key === ' ') this.next();
            if (e.key === 'ArrowLeft') this.prev();
            if (e.key === 'Escape') this.toggleOverview();
            if (e.key === 'F') this.toggleFullscreen(); // Shift+F for Fullscreen now
        });

        // Click on slide in overview mode
        this.slides.forEach((slide, index) => {
            slide.addEventListener('click', () => {
                if (this.isOverview) {
                    this.currentIndex = index;
                    this.toggleOverview();
                }
            });
        });

        // Buttons
        document.getElementById('btn-next')?.addEventListener('click', () => this.next());
        document.getElementById('btn-prev')?.addEventListener('click', () => this.prev());
    }

    next() {
        if (this.currentIndex < this.slides.length - 1) {
            this.currentIndex++;
            this.updateSlides();
        }
    }

    prev() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.updateSlides();
        }
    }

    updateSlides() {
        this.slides.forEach((slide, index) => {
            slide.classList.remove('active', 'prev');
            if (index === this.currentIndex) {
                slide.classList.add('active');

                // Trigger animations if present
                const viz = slide.querySelector('.tree-viz-container');
                if (viz && viz.dataset.type === 'build-anim') startBuildAnimation();
            } else if (index < this.currentIndex) {
                slide.classList.add('prev');
            }
        });

        // Update slide counter
        const counter = document.getElementById('slide-counter');
        if (counter) counter.innerText = `${this.currentIndex + 1} / ${this.slides.length}`;
    }

    toggleOverview() {
        this.isOverview = !this.isOverview;
        document.body.classList.toggle('overview-mode', this.isOverview);
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }
}

/* --- Particle Background System --- */
class ParticleSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.resize();

        window.addEventListener('resize', () => this.resize());
        this.initParticles();
        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    initParticles() {
        const count = 60;
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 2 + 1
            });
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw connections first (tree-like structure)
        this.ctx.strokeStyle = 'rgba(0, 243, 255, 0.1)';
        this.ctx.lineWidth = 1;

        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];

            // Move
            p.x += p.vx;
            p.y += p.vy;

            // Bounce
            if (p.x < 0 || p.x > this.canvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > this.canvas.height) p.vy *= -1;

            // Draw particle
            this.ctx.fillStyle = '#00f3ff';
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();

            // Connect nearby
            for (let j = i + 1; j < this.particles.length; j++) {
                const p2 = this.particles[j];
                const dx = p.x - p2.x;
                const dy = p.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 150) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(p.x, p.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.stroke();
                }
            }
        }

        requestAnimationFrame(() => this.animate());
    }
}

/* --- Tree Visualization Logic --- */
// Simple SVG Tree Tenderer
const drawTree = (svgId, type) => {
    const svg = document.getElementById(svgId);
    if (!svg) return;

    // Clear
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    // Simple Binary Tree Data
    const nodes = [
        { id: 1, x: 50, y: 10, val: 'Root' },
        { id: 2, x: 25, y: 30, val: 'L', parent: 1 },
        { id: 3, x: 75, y: 30, val: 'R', parent: 1 },
        { id: 4, x: 12, y: 50, val: 'LL', parent: 2 },
        { id: 5, x: 38, y: 50, val: 'LR', parent: 2 },
        { id: 6, x: 62, y: 50, val: 'RL', parent: 3 },
        { id: 7, x: 88, y: 50, val: 'RR', parent: 3 }
    ];

    // Helper to create SVG element
    const createSVG = (tag, attrs) => {
        const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
        for (let k in attrs) el.setAttribute(k, attrs[k]);
        return el;
    };

    // Draw Links
    nodes.forEach(n => {
        if (n.parent) {
            const p = nodes.find(x => x.id === n.parent);
            const line = createSVG('line', {
                x1: `${p.x}%`, y1: `${p.y}%`,
                x2: `${n.x}%`, y2: `${n.y}%`,
                class: 'link-line',
                id: `link-${n.id}`
            });
            svg.appendChild(line);
        }
    });

    // Draw Nodes
    nodes.forEach(n => {
        const uniqueId = `${svgId}-node-${n.val}`;
        const g = createSVG('g', { class: 'node-group', id: uniqueId });

        const circle = createSVG('circle', {
            cx: `${n.x}%`, cy: `${n.y}%`, r: '15',
            class: 'node-circle'
        });

        const text = createSVG('text', {
            x: `${n.x}%`, y: `${n.y}%`, dy: '1', /* slight adjust */
            class: 'node-text'
        });
        text.textContent = n.val;

        g.appendChild(circle);
        g.appendChild(text);

        // Hover Effect
        g.addEventListener('mouseenter', () => {
            circle.style.fill = '#bc13fe';
            highlightSubtree(n.id, nodes);
        });
        g.addEventListener('mouseleave', () => {
            circle.style.fill = '';
            resetProfile();
        });

        svg.appendChild(g);
    });
};

function highlightSubtree(rootId, allNodes) {
    // DFS to highlight
    const stack = [rootId];
    while (stack.length > 0) {
        const currId = stack.pop();
        // Highlight node
        const node = allNodes.find(n => n.id === currId);
        const el = document.getElementById(`node-${node.val}`);
        if (el) el.classList.add('highlighted');

        // Highlight link
        if (currId !== rootId) {
            const link = document.getElementById(`link-${currId}`);
            if (link) link.style.stroke = '#fff';
        }

        // Find children
        allNodes.filter(n => n.parent === currId).forEach(child => stack.push(child.id));
    }
}

function resetProfile() {
    document.querySelectorAll('.highlighted').forEach(el => el.classList.remove('highlighted'));
    document.querySelectorAll('.link-line').forEach(el => el.style.stroke = '');
}

/* --- Traversal Animation --- */
async function runTraversal(type) {
    const order = {
        'in': ['LL', 'L', 'LR', 'Root', 'RL', 'R', 'RR'],
        'pre': ['Root', 'L', 'LL', 'LR', 'R', 'RL', 'RR'],
        'post': ['LL', 'LR', 'L', 'RL', 'RR', 'R', 'Root']
    };

    const sequence = order[type];
    if (!sequence) return;

    // Reset
    document.querySelectorAll('.node-circle').forEach(c => c.style.fill = '');

    for (let val of sequence) {
        const el = document.getElementById(`node-${val}`);
        if (el) {
            const circle = el.querySelector('circle');
            circle.style.fill = '#00ff99'; // Highlight color
            circle.style.transform = 'scale(1.2)';

            await new Promise(r => setTimeout(r, 600));

            circle.style.fill = '#0066ff'; // Visited Color
            circle.style.transform = 'scale(1.0)';
        }
    }
}

/* --- Construction Animation --- */
function startBuildAnimation() {
    const container = document.getElementById('construction-zone');
    if (!container) return;

    // Reset
    container.innerHTML = '';
    const steps = [
        { val: 10, desc: 'Root Node (10) Created' },
        { val: 5, desc: 'Insert(5): 5 < 10, go Left' },
        { val: 15, desc: 'Insert(15): 15 > 10, go Right' },
        { val: 3, desc: 'Insert(3): 3 < 10 -> 3 < 5, go Left' }
    ];

    let i = 0;

    // Clear previous interval if any
    if (window.buildInterval) clearInterval(window.buildInterval);

    window.buildInterval = setInterval(() => {
        if (i >= steps.length) {
            clearInterval(window.buildInterval);
            return;
        }

        const step = steps[i];

        // Visual Node
        const node = document.createElement('div');
        node.className = 'node-circle';
        node.style.width = '50px';
        node.style.height = '50px';
        node.style.borderRadius = '50%';
        node.style.border = '2px solid var(--neon-cyan)';
        node.style.display = 'grid';
        node.style.placeItems = 'center';
        node.style.color = '#fff';
        node.style.fontWeight = 'bold';
        node.style.boxShadow = '0 0 15px var(--neon-cyan)';
        node.style.opacity = '0';
        node.style.transition = 'opacity 0.5s, transform 0.5s';
        node.textContent = step.val;

        // Arrow (if not first)
        if (i > 0) {
            const arrow = document.createElement('span');
            arrow.innerHTML = '&rarr;';
            arrow.style.color = 'var(--text-dim)';
            arrow.style.fontSize = '2rem';
            arrow.style.margin = '0 10px';
            arrow.style.opacity = '0';
            arrow.style.transition = 'opacity 0.5s';
            container.appendChild(arrow);

            // Fade in arrow
            requestAnimationFrame(() => arrow.style.opacity = '1');
        }

        container.appendChild(node);

        // Fade in node
        requestAnimationFrame(() => {
            node.style.opacity = '1';
            node.style.transform = 'scale(1.1)';
            setTimeout(() => node.style.transform = 'scale(1)', 200);
        });

        // Update Description text if a desc element exists (adding it dynamically usually is safer)
        // For now, we just rely on visual adding

        i++;
    }, 1500); // New node every 1.5s
}


/* --- Initialization --- */
window.onload = () => {
    new ParticleSystem('bg-canvas');
    window.deck = new SlideDeck(); // Expose globally for Info Drawer

    // Draw static trees
    drawTree('tree-svg-def', 'simple');
    drawTree('tree-svg-trav', 'trav');

    initInfoDrawer();

    // Init Tree Modals
    initTreeModals();
};

/* --- Tree Modal System --- */
const TREE_MODAL_DATA = {
    binary: {
        title: "Binary Tree",
        desc: `<strong>Concept:</strong> The fundamental hierarchical structure. Each node has at most 2 children (Left, Right).<br><br>
               <strong>Key Properties:</strong><br>
               • Max Nodes at Depth D: 2^D<br>
               • Max Nodes for Height H: 2^(H+1) - 1<br><br>
               <strong>Weakness:</strong> Without rules, it can be skewed (O(N) height). It provides structure but no search efficiency.`,
        viz: `<svg viewBox="0 0 200 150"><circle cx="100" cy="30" r="15" fill="#fff"/><line x1="100" y1="30" x2="70" y2="80" stroke="#fff"/><circle cx="70" cy="80" r="15" fill="#fff"/><line x1="100" y1="30" x2="130" y2="80" stroke="#fff"/><circle cx="130" cy="80" r="15" fill="#fff"/></svg>`
    },
    bst: {
        title: "Binary Search Tree (BST)",
        desc: `<strong>Concept:</strong> A Binary Tree with the <em>Order Property</em>: Left < Root < Right.<br><br>
               <strong>Operations:</strong><br>
               • Search/Insert/Delete: O(log N) average, O(N) worst case.<br><br>
               <strong>The Trap:</strong> If you insert sorted data [1, 2, 3, 4], it becomes a Linked List (Height = N). This led to the invention of AVL trees.`,
        viz: `<svg viewBox="0 0 200 150"><text x="100" y="35" fill="lime" text-anchor="middle">10</text><circle cx="100" cy="30" r="15" stroke="lime" fill="none"/><line x1="100" y1="45" x2="60" y2="90" stroke="lime"/><text x="60" y="95" fill="lime" text-anchor="middle">5</text><circle cx="60" cy="90" r="15" stroke="lime" fill="none"/><line x1="100" y1="45" x2="140" y2="90" stroke="lime"/><text x="140" y="95" fill="lime" text-anchor="middle">15</text><circle cx="140" cy="90" r="15" stroke="lime" fill="none"/></svg>`
    },
    avl: {
        title: "AVL / Red-Black Tree",
        desc: `<strong>Concept:</strong> Self-Balancing BSTs. They enforce height balance during mutations (Insert/Delete).<br><br>
               <strong>Mechanism:</strong> Uses <em>Rotations</em> (O(1)) to fix imbalances.<br>
               • AVL: Strictly balanced (height diff ≤ 1). Better for read-heavy workloads.<br>
               • Red-Black: Loosely balanced (path length ≤ 2x shortest). Better for write-heavy workloads (Java TreeMap, C++ std::map).`,
        viz: `<svg viewBox="0 0 200 150"><path d="M100,20 L60,80 L140,80 Z" fill="none" stroke="#ff3366" stroke-width="2"/><text x="100" y="60" fill="#ff3366" text-anchor="middle" font-size="10">Balanced</text><circle cx="100" cy="20" r="5" fill="#ff3366"/><circle cx="60" cy="80" r="5" fill="#ff3366"/><circle cx="140" cy="80" r="5" fill="#ff3366"/></svg>`
    },
    btree: {
        title: "B-Tree",
        desc: `<strong>Concept:</strong> A multi-way search tree optimized for systems that read/write large blocks of data (Disks/SSDs).<br><br>
               <strong>Why it works:</strong> Disk seeks are slow (~5ms). RAM is fast (~50ns). B-Trees maximize the keys read per disk seek by having fat nodes (Order M > 100).<br>
               <strong>Use Case:</strong> SQL Databases (PostgreSQL, MySQL), File Systems (NTFS, ext4).`,
        viz: `<svg viewBox="0 0 300 100"><rect x="100" y="10" width="100" height="30" fill="#bc13fe"/><text x="150" y="30" fill="white" text-anchor="middle" font-size="12">[ 10 | 20 | 30 ]</text><line x1="110" y1="40" x2="50" y2="70" stroke="#bc13fe"/><line x1="190" y1="40" x2="250" y2="70" stroke="#bc13fe"/><rect x="20" y="70" width="60" height="20" fill="none" stroke="#bc13fe"/><rect x="220" y="70" width="60" height="20" fill="none" stroke="#bc13fe"/></svg>`
    },
    heap: {
        title: "Heap (Binary Heap)",
        desc: `<strong>Concept:</strong> A Complete Binary Tree that satisfies the Heap Property.<br>
               • Max-Heap: Parent ≥ Children.<br>
               • Min-Heap: Parent ≤ Children.<br><br>
               <strong>Efficiency:</strong><br>
               • Get Max: O(1)<br>
               • Insert/Extract: O(log N)<br>
               <strong>Use Case:</strong> Priority Queues, Dijkstra's Shortest Path, OS Task Schedulers.`,
        viz: `<svg viewBox="0 0 200 150"><circle cx="100" cy="30" r="15" fill="#ffd700"/><text x="100" y="35" text-anchor="middle">99</text><line x1="100" y1="45" x2="60" y2="90" stroke="#ffd700"/><circle cx="60" cy="90" r="12" fill="none" stroke="#ffd700"/><text x="60" y="95" text-anchor="middle" fill="#ffd700">40</text><line x1="100" y1="45" x2="140" y2="90" stroke="#ffd700"/><circle cx="140" cy="90" r="12" fill="none" stroke="#ffd700"/><text x="140" y="95" text-anchor="middle" fill="#ffd700">85</text></svg>`
    },
    trie: {
        title: "Trie (Prefix Tree)",
        desc: `<strong>Concept:</strong> A tree where the position of the node defines the key. Commonly used for strings.<br><br>
               <strong>Magic:</strong> Search complexity is O(L) where L is the key length. It is <em>independent</em> of the number of items N in the tree!<br>
               <strong>Use Case:</strong> Autocomplete, Spell Checkers, IP Routing (Longest Prefix Match).`,
        viz: `<svg viewBox="0 0 200 150"><circle cx="100" cy="20" r="10" stroke="cyan" fill="none"/><line x1="100" y1="30" x2="70" y2="70" stroke="cyan"/><circle cx="70" cy="70" r="10" fill="cyan"/><text x="70" y="75" text-anchor="middle">C</text><line x1="70" y1="80" x2="40" y2="120" stroke="cyan"/><circle cx="40" cy="120" r="10" fill="cyan"/><text x="40" y="125" text-anchor="middle">A</text></svg>`
    },
    // --- New Binary Tree Typology ---
    "full-bt": {
        title: "Full Binary Tree",
        desc: `<strong>Definition:</strong> A Binary Tree where every node has either <strong>0</strong> or <strong>2</strong> children. No node has just 1 child.<br><br>
               <strong>Also Known As:</strong> Proper or Plane Binary Tree.<br>
               <strong>Property:</strong> Number of Leaf nodes = Number of Internal nodes + 1.<br>
               <strong>Use Case:</strong> Huffman Coding Trees (Compression) are always Full Binary Trees.`,
        viz: `<svg viewBox="0 0 200 150">
                <g stroke="white" stroke-width="2" fill="none">
                    <line x1="100" y1="20" x2="60" y2="70"/>
                    <line x1="100" y1="20" x2="140" y2="70"/>
                    <line x1="60" y1="70" x2="30" y2="120"/>
                    <line x1="60" y1="70" x2="90" y2="120"/>
                </g>
                <g fill="#00f3ff">
                    <circle cx="100" cy="20" r="10"/>
                    <circle cx="60" cy="70" r="10"/>
                    <circle cx="140" cy="70" r="10"/>
                    <circle cx="30" cy="120" r="10"/>
                    <circle cx="90" cy="120" r="10"/>
                </g>
                <text x="100" y="145" fill="#aaa" font-size="10" text-anchor="middle">Every node has 0 or 2 kids</text>
              </svg>`
    },
    "complete-bt": {
        title: "Complete Binary Tree",
        desc: `<strong>Definition:</strong> All levels are completely filled except possibly the last level, which is filled strictly from <strong>Left to Right</strong>.<br><br>
               <strong>Significance:</strong> It can be efficiently stored in an <strong>Array</strong> [Root, Left, Right, ...]. Check index <em>i</em>: Left child is at <em>2i+1</em>.<br>
               <strong>Use Case:</strong> Binary Heaps (Priority Queues).`,
        viz: `<svg viewBox="0 0 200 150">
                <g stroke="white" stroke-width="2" fill="none">
                    <line x1="100" y1="20" x2="60" y2="70"/> <!-- L1 -->
                    <line x1="100" y1="20" x2="140" y2="70"/>
                    <line x1="60" y1="70" x2="30" y2="120"/> <!-- L2 Left -->
                    <line x1="60" y1="70" x2="90" y2="120"/> <!-- L2 Right -->
                    <line x1="140" y1="70" x2="110" y2="120"/> <!-- L2 Left (of Right) -->
                    <!-- Missing Right Child of Right Node (Allowed) -->
                </g>
                <g fill="#ff00ff">
                    <circle cx="100" cy="20" r="10"/>
                    <circle cx="60" cy="70" r="10"/>
                    <circle cx="140" cy="70" r="10"/>
                    <circle cx="30" cy="120" r="10"/>
                    <circle cx="90" cy="120" r="10"/>
                    <circle cx="110" cy="120" r="10"/>
                </g>
                 <text x="100" y="145" fill="#aaa" font-size="10" text-anchor="middle">Filled Left->Right (No gaps)</text>
              </svg>`
    },
    "perfect-bt": {
        title: "Perfect Binary Tree",
        desc: `<strong>Definition:</strong> All internal nodes have 2 children, and all leaf nodes are at the <strong>same level</strong>.<br><br>
               <strong>Math:</strong> A perfect tree of height <em>h</em> has exactly <strong>2^(h+1) - 1</strong> nodes.<br>
               <strong>Rarity:</strong> Hard to maintain in dynamic systems. Inserting 1 node breaks perfection requires doubling the tree size (filling a new level) to restore it.`,
        viz: `<svg viewBox="0 0 200 150">
                <g stroke="white" stroke-width="2" fill="none">
                    <line x1="100" y1="20" x2="60" y2="70"/>
                    <line x1="100" y1="20" x2="140" y2="70"/>
                    <line x1="60" y1="70" x2="30" y2="120"/>
                    <line x1="60" y1="70" x2="90" y2="120"/>
                    <line x1="140" y1="70" x2="120" y2="120"/>
                    <line x1="140" y1="70" x2="160" y2="120"/>
                </g>
                <g fill="#00ff99">
                    <circle cx="100" cy="20" r="8"/>
                    <circle cx="60" cy="70" r="8"/>
                    <circle cx="140" cy="70" r="8"/>
                    <circle cx="30" cy="120" r="8"/>
                    <circle cx="90" cy="120" r="8"/>
                    <circle cx="120" cy="120" r="8"/>
                    <circle cx="160" cy="120" r="8"/>
                </g>
                <text x="100" y="145" fill="#aaa" font-size="10" text-anchor="middle">Perfect Triangle</text>
              </svg>`
    },
    "skewed-bt": {
        title: "Skewed Binary Tree",
        desc: `<strong>Definition:</strong> Every node has only 1 child (either all left or all right).<br><br>
               <strong>Consequence:</strong> It is effectively a <strong>Linked List</strong>.<br>
               <strong>Complexity:</strong> Height = N. Search/Insert/Delete becomes <strong>O(N)</strong> (very bad) instead of O(log N). This is the "worst case" for a BST.`,
        viz: `<svg viewBox="0 0 200 150">
                <g stroke="#ff3366" stroke-width="2" fill="none">
                    <line x1="100" y1="20" x2="130" y2="50"/>
                    <line x1="130" y1="50" x2="160" y2="80"/>
                    <line x1="160" y1="80" x2="190" y2="110"/>
                </g>
                <g fill="#ff3366">
                    <circle cx="100" cy="20" r="10"/>
                    <circle cx="130" cy="50" r="10"/>
                    <circle cx="160" cy="80" r="10"/>
                    <circle cx="190" cy="110" r="10"/>
                </g>
                <text x="50" y="80" fill="#aaa" font-size="12">Height = N</text>
                 <text x="100" y="145" fill="#aaa" font-size="10" text-anchor="middle">Right Skewed</text>
              </svg>`
    }
};

function initTreeModals() {
    const modal = document.getElementById('tree-modal');
    const closeBtn = modal.querySelector('.close-modal');
    const title = document.getElementById('modal-title');
    const desc = document.getElementById('modal-desc');
    const viz = document.getElementById('modal-viz');

    // Close Modal
    const closeModal = () => {
        modal.classList.remove('open');
        setTimeout(() => { modal.style.display = 'none'; }, 300);
    };

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // Open Modal logic
    document.querySelectorAll('.card[data-type]').forEach(card => {
        card.addEventListener('click', () => {
            const type = card.dataset.type;
            const data = TREE_MODAL_DATA[type];
            if (data) {
                title.innerText = data.title;
                desc.innerHTML = data.desc;
                viz.innerHTML = data.viz; // Load SVG

                modal.style.display = 'flex';
                // Small delay to allow display:flex to apply before adding opacity class
                setTimeout(() => modal.classList.add('open'), 10);
            }
        });
    });
}

function initInfoDrawer() {
    const infoBtn = document.getElementById('info-btn');
    const infoDrawer = document.getElementById('info-drawer');
    const closeDrawerBtn = document.getElementById('close-drawer');
    const drawerContent = document.querySelector('.drawer-content');

    // Helper to load content
    function loadSlideDetails() {
        if (!window.deck) return;

        const activeSlide = window.deck.slides[window.deck.currentIndex];
        const detailsDiv = activeSlide.querySelector('.slide-details');

        if (detailsDiv) {
            drawerContent.innerHTML = detailsDiv.innerHTML;
        } else {
            drawerContent.innerHTML = "<p>No extra details for this slide.</p>";
        }
    }

    infoBtn.addEventListener('click', () => {
        loadSlideDetails();
        infoDrawer.classList.add('open');
    });

    closeDrawerBtn.addEventListener('click', () => {
        infoDrawer.classList.remove('open');
    });

    // Update details if user navigates while drawer is open
    function updateDrawerIfOpen() {
        if (infoDrawer.classList.contains('open')) {
            loadSlideDetails();
        }
    }

    // Hook into navigation buttons (external to deck class)
    document.getElementById('btn-next').addEventListener('click', () => {
        setTimeout(updateDrawerIfOpen, 50);
    });

    document.getElementById('btn-prev').addEventListener('click', () => {
        setTimeout(updateDrawerIfOpen, 50);
    });

    // Also hook arrow keys
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            setTimeout(updateDrawerIfOpen, 50);
        }
        // Hotkeys
        if (e.key === 'd') {
            loadSlideDetails();
            infoDrawer.classList.add('open');
        }
        if (e.key === 'f') {
            infoDrawer.classList.remove('open');
        }
    });
}

/* --- Custom Tree Visualizer (Slide 12) --- */
function initCustomBuilder() {
    const btn = document.getElementById('btn-build-tree');
    if (btn) {
        btn.addEventListener('click', buildCustomTree);
    }
}

function buildCustomTree() {
    const countInput = document.getElementById('node-count');
    const valuesInput = document.getElementById('node-values');
    const typeSelect = document.getElementById('tree-type-select');
    const svg = document.getElementById('svg-custom-tree');

    if (!countInput || !typeSelect || !svg) return;

    let count = parseInt(countInput.value) || 15;
    const type = typeSelect.value;
    const customText = valuesInput ? valuesInput.value.trim() : '';

    // Clear SVG
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    // Generate Data
    let values = [];
    if (customText) {
        // Parse custom input
        values = customText.split(',')
            .map(s => parseInt(s.trim()))
            .filter(n => !isNaN(n));
    } else {
        // Generate random distinct values
        while (values.length < count) {
            const r = Math.floor(Math.random() * 100) + 1;
            if (!values.includes(r)) values.push(r);
        }
    }

    let root = null;

    switch (type) {
        case 'bst':
            root = generateBST(values);
            break;
        case 'avl':
            root = generateAVL(values);
            break;
        case 'min-heap':
            root = generateHeap(values, 'min');
            break;
        case 'max-heap':
            root = generateHeap(values, 'max');
            break;
        case 'skewed':
            root = generateSkewed(values);
            break;
        case 'random':
        default:
            root = generateRandomBinaryTree(values);
            break;
    }

    // Render Layout
    const nodes = [];
    const links = [];

    // Recursive layout
    function traverse(node, x, y, spread, level) {
        if (!node) return;

        // Unique ID including val to avoid collisions if dupes exist (dup support limited)
        const nodeId = `n-${node.val}-${x}-${y}`;
        nodes.push({ id: nodeId, x: x, y: y, val: node.val });

        if (node.left) {
            links.push({ from: nodeId, to: `n-${node.left.val}-${x - spread}-${y + 15}` });
            traverse(node.left, x - spread, y + 15, spread * 0.5, level + 1);
        }
        if (node.right) {
            links.push({ from: nodeId, to: `n-${node.right.val}-${x + spread}-${y + 15}` });
            traverse(node.right, x + spread, y + 15, spread * 0.5, level + 1);
        }
    }

    // Start traversal at (50%, 8%) with initial spread 25%
    // Reduced Y start to fit taller trees
    traverse(root, 50, 8, 20, 1);

    drawCustomSVG(svg, nodes, links);
}

// --- Data Structures ---

class CNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
        this.height = 1; // For AVL
    }
}

// 1. BST (Standard)
function generateBST(values) {
    if (values.length === 0) return null;
    const root = new CNode(values[0]);
    for (let i = 1; i < values.length; i++) insertBST(root, values[i]);
    return root;
}

function insertBST(node, val) {
    if (val < node.val) {
        if (!node.left) node.left = new CNode(val);
        else insertBST(node.left, val);
    } else {
        if (!node.right) node.right = new CNode(val);
        else insertBST(node.right, val);
    }
}

// 2. Random Binary Tree (Chaos)
function generateRandomBinaryTree(values) {
    if (values.length === 0) return null;
    const root = new CNode(values[0]);
    for (let i = 1; i < values.length; i++) {
        let curr = root;
        while (true) {
            if (Math.random() < 0.5) {
                if (!curr.left) { curr.left = new CNode(values[i]); break; }
                curr = curr.left;
            } else {
                if (!curr.right) { curr.right = new CNode(values[i]); break; }
                curr = curr.right;
            }
        }
    }
    return root;
}

// 3. AVL Tree (Balanced)
function generateAVL(values) {
    let root = null;
    for (let v of values) {
        root = insertAVL(root, v);
    }
    return root;
}

function insertAVL(node, key) {
    if (!node) return new CNode(key);

    if (key < node.val) node.left = insertAVL(node.left, key);
    else if (key > node.val) node.right = insertAVL(node.right, key);
    else return node; // No duplicates in standard AVL for sim

    // Update height
    node.height = 1 + Math.max(getHeight(node.left), getHeight(node.right));

    // Balance
    const balance = getBalance(node);

    // Left Left
    if (balance > 1 && key < node.left.val) return rightRotate(node);

    // Right Right
    if (balance < -1 && key > node.right.val) return leftRotate(node);

    // Left Right
    if (balance > 1 && key > node.left.val) {
        node.left = leftRotate(node.left);
        return rightRotate(node);
    }

    // Right Left
    if (balance < -1 && key < node.right.val) {
        node.right = rightRotate(node.right);
        return leftRotate(node);
    }

    return node;
}

function getHeight(N) {
    if (!N) return 0;
    return N.height;
}

function getBalance(N) {
    if (!N) return 0;
    return getHeight(N.left) - getHeight(N.right);
}

function rightRotate(y) {
    const x = y.left;
    const T2 = x.right;
    x.right = y;
    y.left = T2;
    y.height = Math.max(getHeight(y.left), getHeight(y.right)) + 1;
    x.height = Math.max(getHeight(x.left), getHeight(x.right)) + 1;
    return x;
}

function leftRotate(x) {
    const y = x.right;
    const T2 = y.left;
    y.left = x;
    x.right = T2;
    x.height = Math.max(getHeight(x.left), getHeight(x.right)) + 1;
    y.height = Math.max(getHeight(y.left), getHeight(y.right)) + 1;
    return y;
}

// 4. Heaps (Min/Max)
function generateHeap(values, type) {
    // Array-based construction first
    const arr = [...values];
    // Sort logic not needed if we standard insert, but for 'simulation' let's just heapify the array
    // Or actually, jsut use standard heapify algo
    for (let i = Math.floor(arr.length / 2) - 1; i >= 0; i--) {
        heapify(arr, arr.length, i, type);
    }

    // Convert Array to Tree Links
    if (arr.length === 0) return null;
    const nodes = arr.map(v => new CNode(v));

    for (let i = 0; i < nodes.length; i++) {
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        if (left < nodes.length) nodes[i].left = nodes[left];
        if (right < nodes.length) nodes[i].right = nodes[right];
    }
    return nodes[0];
}

function heapify(arr, n, i, type) {
    let extreme = i;
    let l = 2 * i + 1;
    let r = 2 * i + 2;

    if (type === 'max') {
        if (l < n && arr[l] > arr[extreme]) extreme = l;
        if (r < n && arr[r] > arr[extreme]) extreme = r;
    } else {
        if (l < n && arr[l] < arr[extreme]) extreme = l;
        if (r < n && arr[r] < arr[extreme]) extreme = r;
    }

    if (extreme !== i) {
        [arr[i], arr[extreme]] = [arr[extreme], arr[i]];
        heapify(arr, n, extreme, type);
    }
}

// 5. Skewed Tree
function generateSkewed(values) {
    // Linked List structure
    // Sort first for visual clarity? Yes, normally skewed = sorted insertion
    values.sort((a, b) => a - b);
    if (values.length === 0) return null;

    const root = new CNode(values[0]);
    let curr = root;
    for (let i = 1; i < values.length; i++) {
        curr.right = new CNode(values[i]);
        curr = curr.right;
    }
    return root;
}

function drawCustomSVG(svg, nodes, links) {
    const createSVG = (tag, attrs) => {
        const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
        for (let k in attrs) el.setAttribute(k, attrs[k]);
        return el;
    };

    // Draw Links
    links.forEach(l => {
        const n1 = nodes.find(n => n.id === l.from);
        const n2 = nodes.find(n => n.id === l.to);
        if (n1 && n2) {
            const line = createSVG('line', {
                x1: `${n1.x}%`, y1: `${n1.y}%`,
                x2: `${n2.x}%`, y2: `${n2.y}%`,
                stroke: 'var(--text-dim)',
                'stroke-width': '2'
            });
            svg.appendChild(line);
        }
    });

    // Draw Nodes
    nodes.forEach(n => {
        const g = createSVG('g', {});

        const circle = createSVG('circle', {
            cx: `${n.x}%`, cy: `${n.y}%`, r: '12',
            fill: '#050a14',
            stroke: 'var(--neon-cyan)',
            'stroke-width': '2'
        });

        const text = createSVG('text', {
            x: `${n.x}%`, y: `${n.y}%`, dy: '4',
            'text-anchor': 'middle',
            fill: '#fff',
            'font-size': '10',
            'font-weight': 'bold'
        });
        text.textContent = n.val;

        g.appendChild(circle);
        g.appendChild(text);

        // Hover
        g.addEventListener('mouseenter', () => {
            circle.setAttribute('fill', '#bc13fe');
            circle.setAttribute('r', '15');
        });
        g.addEventListener('mouseleave', () => {
            circle.setAttribute('fill', '#050a14');
            circle.setAttribute('r', '12');
        });

        svg.appendChild(g);
    });
}

/* --- Zephyr Intro Logic --- */
function initZephyrIntro() {
    const overlay = document.getElementById('zephyr-overlay');
    const input = document.getElementById('zephyr-pass');
    const msg = document.getElementById('access-msg');
    const glitchTitle = overlay.querySelector('.glitch');

    if (!overlay || !input) return;

    input.focus();

    input.addEventListener('input', (e) => {
        const val = e.target.value.toUpperCase();

        if (val === 'ZEPHYR') {
            // Unlock
            input.disabled = true;
            input.style.borderColor = 'transparent';
            input.style.display = 'none'; // Hide input

            // Show Success
            msg.style.display = 'block';
            glitchTitle.innerText = "SYSTEM UNLOCKED";
            glitchTitle.setAttribute('data-text', "SYSTEM UNLOCKED");
            glitchTitle.style.color = "#0f0";

            // Sequence
            setTimeout(() => {
                overlay.style.transition = 'opacity 1s ease';
                overlay.style.opacity = '0';

                setTimeout(() => {
                    overlay.style.display = 'none';
                }, 1000);
            }, 1500); // Wait 1.5s to read "Access Granted"
        }
    });

    // Keep focus
    document.addEventListener('click', () => {
        if (overlay.style.display !== 'none') input.focus();
    });

    // Hacker Clock & Status Logic
    const timeEl = document.getElementById('hack-time');
    const integEl = document.getElementById('hack-integ');

    if (timeEl) {
        setInterval(() => {
            const now = new Date();
            const time = now.toLocaleTimeString('en-US', { hour12: false });
            const ms = String(now.getMilliseconds()).padStart(3, '0').slice(0, 2);
            timeEl.innerText = `${time}:${ms}`;

            // Random integrity fluctuation
            if (Math.random() > 0.9) {
                const integ = 95 + Math.floor(Math.random() * 5);
                integEl.innerText = `INTEGRITY: ${integ}%`;
            }
        }, 50);
    }
}

/* --- Sign Out / Termination Logic --- */
function initSignOut() {
    const overlay = document.getElementById('termination-overlay');
    const fill = document.querySelector('.progress-fill');
    const msg = document.getElementById('term-msg');

    if (!overlay) return;

    overlay.style.display = 'flex';

    // Progress Animation
    setTimeout(() => fill.style.width = '30%', 500);
    setTimeout(() => {
        fill.style.width = '70%';
        msg.innerText = "WIPING RAM...";
    }, 1500);
    setTimeout(() => {
        fill.style.width = '100%';
        msg.innerText = "CONNECTION SEVERED";
    }, 3000);

    // Fade Red and Close
    setTimeout(() => {
        document.body.style.transition = "opacity 0.5s";
        document.body.style.opacity = '0';

        // Attempt close
        setTimeout(() => {
            window.close();
            // Fallback if blocked
            document.body.innerHTML = "<div style='color:red; display:grid; place-items:center; height:100vh; font-family:monospace; background:black; font-size:2rem;'>SESSION TERMINATED</div>";
            document.body.style.opacity = '1';
        }, 500);
    }, 3500);
}

// Hook into Init - Update to call intro
document.addEventListener('DOMContentLoaded', () => {
    initZephyrIntro();
    initCustomBuilder();
});

/* --- Specialized Trees Interaction --- */
function showSpecializedInfo(type) {
    const drawer = document.getElementById('info-drawer');
    const contentBox = drawer.querySelector('.drawer-content');
    const detailsContainer = document.getElementById('specialized-details');

    if (!detailsContainer) return;

    if (type === 'btree') {
        contentBox.innerHTML = detailsContainer.querySelector('.btree-info').innerHTML;
    } else if (type === 'trie') {
        contentBox.innerHTML = detailsContainer.querySelector('.trie-info').innerHTML;
    }

    // Open drawer
    drawer.classList.add('open');
}

/* --- Live Traversal Animation --- */
const TRAVERSAL_SEQUENCES = {
    'pre': ['Root', 'L', 'LL', 'LR', 'R', 'RL', 'RR'],
    'in': ['LL', 'L', 'LR', 'Root', 'RL', 'R', 'RR'],
    'post': ['LL', 'LR', 'L', 'RL', 'RR', 'R', 'Root']
};

window.currentTraversalInterval = null;

function runTraversal(type) {
    const sequence = TRAVERSAL_SEQUENCES[type];
    if (!sequence) return;

    const svgId = 'tree-svg-trav';
    const svg = document.getElementById(svgId);
    if (!svg) return;

    // Reset all nodes in THIS tree only
    svg.querySelectorAll('.node-circle').forEach(c => {
        c.style.fill = '#050a14'; // Default bg
        c.style.stroke = 'var(--neon-cyan)';
        c.style.filter = '';
    });
    // Also reset any "visited" text or effects if we had them

    // Clear previous
    if (window.currentTraversalInterval) {
        clearInterval(window.currentTraversalInterval);
    }

    let i = 0;

    // Immediate start
    const step = () => {
        if (i >= sequence.length) {
            clearInterval(window.currentTraversalInterval);
            return;
        }

        const val = sequence[i];
        const uniqueId = `${svgId}-node-${val}`;
        const group = document.getElementById(uniqueId);

        if (group) {
            const circle = group.querySelector('circle');

            // Highlight current (Active)
            circle.style.fill = 'var(--neon-green)';
            circle.style.stroke = '#fff';
            circle.style.filter = 'drop-shadow(0 0 10px var(--neon-green))';

            // Change previous to 'Visited'
            if (i > 0) {
                const prevVal = sequence[i - 1];
                const prevId = `${svgId}-node-${prevVal}`;
                const prevGroup = document.getElementById(prevId);
                if (prevGroup) {
                    const prevCircle = prevGroup.querySelector('circle');
                    prevCircle.style.fill = 'var(--neon-purple)';
                    prevCircle.style.filter = 'none';
                }
            }
        }
        i++;
    };

    step(); // Run first immediately
    window.currentTraversalInterval = setInterval(step, 800);
}
