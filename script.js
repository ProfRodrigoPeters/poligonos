// Configurações Globais
const MAX_SIDES = 20;
const CENTER = { x: 200, y: 200 };
const RADIUS = 185;

// Estado da Aplicação
let state = {
    sides: 3,
    isRegular: true,
    showAngles: true,
    isPlaying: false
};

let intervalId = null;

// Nomes dos Polígonos
const polyNames = {
    3: "Triângulo", 4: "Quadrilátero", 5: "Pentágono", 6: "Hexágono",
    7: "Heptágono", 8: "Octógono", 9: "Eneágono", 10: "Decágono",
    11: "Undecágono", 12: "Dodecágono", 13: "Tridecágono", 14: "Tetradecágono",
    15: "Pentadecágono", 16: "Hexadecágono", 17: "Heptadecágono", 18: "Octadecágono",
    19: "Eneadecágono", 20: "Icoságono"
};

// Referências aos Elementos do DOM
const els = {
    sidesInput: document.getElementById('sidesInput'),
    sidesDisplay: document.getElementById('sidesDisplay'),
    polyName: document.getElementById('polyName'),
    floatTitle: document.getElementById('floatTitle'),
    floatSubtitle: document.getElementById('floatSubtitle'),
    calcDisplay: document.getElementById('calcDisplay'),
    angleSumDisplay: document.getElementById('angleSumDisplay'),
    singleAngleDisplay: document.getElementById('singleAngleDisplay'),
    singleAngleCalc: document.getElementById('singleAngleCalc'),
    singleAngleBox: document.getElementById('singleAngleBox'),
    btnRegular: document.getElementById('btnRegular'),
    btnAngles: document.getElementById('btnAngles'),
    btnPlay: document.getElementById('btnPlay'),
    playText: document.getElementById('playText'),
    playIcon: document.getElementById('playIcon'),
    
    // SVG Elements
    svg: document.getElementById('polySvg'),
    polygon: document.getElementById('mainPolygon'),
    guideLinesGroup: document.getElementById('guideLinesGroup'),
    verticesGroup: document.getElementById('verticesGroup'),
    centerPoint: document.getElementById('centerPoint')
};

// --- Inicialização: Criar pool de elementos SVG ---
// Criamos 20 elementos de cada tipo (linha, circulo, texto) e apenas mostramos/escondemos
function initSvgPool() {
    for (let i = 0; i < MAX_SIDES; i++) {
        // Linhas
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("stroke", "#6366f1");
        line.setAttribute("stroke-width", "1");
        line.setAttribute("stroke-dasharray", "4 4");
        line.setAttribute("opacity", "0"); // Começa invisível
        line.setAttribute("x1", CENTER.x);
        line.setAttribute("y1", CENTER.y);
        els.guideLinesGroup.appendChild(line);

        // Grupo para Vértice (Circulo + Texto)
        const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
        g.setAttribute("opacity", "0");
        
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("r", "5");
        circle.setAttribute("fill", "#0f172a");
        circle.setAttribute("stroke", "#f8fafc");
        circle.setAttribute("stroke-width", "2");
        
        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("alignment-baseline", "middle");
        text.setAttribute("fill", "#fbbf24");
        text.setAttribute("font-size", "12");
        text.setAttribute("dy", "0"); // ajuste fino

        g.appendChild(circle);
        g.appendChild(text);
        els.verticesGroup.appendChild(g);
    }
}

// --- Lógica Matemática e Geométrica ---
function getIrregularOffset(i, regular) {
    if (regular) return 1;
    // Pseudo-aleatório determinístico baseado no índice
    const seed = (i * 9301 + 49297) % 233280;
    const float = seed / 233280;
    return 0.7 + (float * 0.6); 
}

function calculateVertices() {
    const points = [];
    for (let i = 0; i < MAX_SIDES; i++) {
        // Se o índice for maior que o número atual de lados, "colapsa" para o último vértice válido
        // Isso cria o efeito de morphing suave
        const indexToUse = i < state.sides ? i : state.sides - 1;
        
        const angle = (indexToUse * 2 * Math.PI / state.sides) - (Math.PI / 2);
        const currentRadius = RADIUS * getIrregularOffset(indexToUse, state.isRegular);
        
        points.push({
            x: CENTER.x + currentRadius * Math.cos(angle),
            y: CENTER.y + currentRadius * Math.sin(angle),
            active: i < state.sides
        });
    }
    return points;
}

// --- Renderização ---
function render() {
    // 1. Atualizar Textos e Inputs
    els.sidesInput.value = state.sides;
    els.sidesDisplay.textContent = state.sides;
    els.polyName.textContent = polyNames[state.sides];
    els.floatTitle.textContent = polyNames[state.sides];
    els.floatSubtitle.textContent = `${state.sides} Lados • ${state.sides} Vértices • ${state.sides} Ângulos`;

    // 2. Atualizar Matemática
    const angleSum = (state.sides - 2) * 180;
    els.calcDisplay.textContent = `(${state.sides} - 2) × 180°`;
    els.angleSumDisplay.textContent = `${angleSum}°`;

    if (state.isRegular) {
        const oneAngle = (angleSum / state.sides).toFixed(1);
        els.singleAngleBox.style.display = 'flex';
        els.singleAngleDisplay.textContent = `${oneAngle}°`;
        els.singleAngleCalc.textContent = `${angleSum} ÷ ${state.sides}`;
    } else {
        els.singleAngleBox.style.display = 'none'; // Esconde se for irregular
    }

    // 3. Atualizar Botões (Classes CSS)
    els.btnRegular.className = state.isRegular ? "btn-toggle active-teal" : "btn-toggle";
    els.btnRegular.textContent = state.isRegular ? "Regular" : "Irregular";
    
    els.btnAngles.className = state.showAngles ? "btn-toggle active" : "btn-toggle";
    
    els.btnPlay.className = state.isPlaying ? "btn-play paused" : "btn-play";
    els.playText.textContent = state.isPlaying ? "Pausar Animação" : "Iniciar Animação em Loop";
    els.playIcon.textContent = state.isPlaying ? "❚❚" : "▶";

    // 4. Atualizar SVG
    const vertices = calculateVertices();
    
    // Atualizar polígono principal
    const pointsStr = vertices.map(p => `${p.x},${p.y}`).join(' ');
    els.polygon.setAttribute("points", pointsStr);

    // Atualizar linhas e vértices (Circles/Texts)
    const lines = els.guideLinesGroup.children;
    const vertexGroups = els.verticesGroup.children;

    for (let i = 0; i < MAX_SIDES; i++) {
        const p = vertices[i];
        
        // Linhas Guia
        const line = lines[i];
        line.setAttribute("x2", p.x);
        line.setAttribute("y2", p.y);
        // Lógica de opacidade: visível apenas se ShowAngles = true E o vértice está ativo
        line.setAttribute("opacity", (state.showAngles && p.active) ? "0.3" : "0");

        // Grupo do Vértice
        const g = vertexGroups[i];
        g.setAttribute("opacity", p.active ? "1" : "0");
        
        // Move os elementos dentro do grupo ou move o grupo? Melhor mover os filhos.
        const circle = g.children[0];
        const text = g.children[1];

        circle.setAttribute("cx", p.x);
        circle.setAttribute("cy", p.y);
        circle.setAttribute("r", state.isRegular ? "4" : "5");

        // Posição do texto (ligeiramente recuado para o centro)
        const textX = CENTER.x + (p.x - CENTER.x) * 0.85;
        const textY = CENTER.y + (p.y - CENTER.y) * 0.85;
        
        text.setAttribute("x", textX);
        text.setAttribute("y", textY);
        
        // Valor do ângulo
        if (state.showAngles && p.active && state.isRegular) {
            const val = ((state.sides - 2) * 180 / state.sides).toFixed(0);
            text.textContent = val + "°";
            text.setAttribute("opacity", "1");
        } else {
            text.setAttribute("opacity", "0");
        }
    }
    
    els.centerPoint.setAttribute("opacity", state.showAngles ? "0.8" : "0");
}

// --- Event Listeners ---
els.sidesInput.addEventListener('input', (e) => {
    state.sides = parseInt(e.target.value);
    state.isPlaying = false;
    clearInterval(intervalId);
    render();
});

els.btnRegular.addEventListener('click', () => {
    state.isRegular = !state.isRegular;
    render();
});

els.btnAngles.addEventListener('click', () => {
    state.showAngles = !state.showAngles;
    render();
});

els.btnPlay.addEventListener('click', () => {
    state.isPlaying = !state.isPlaying;
    
    if (state.isPlaying) {
        intervalId = setInterval(() => {
            if (state.sides >= MAX_SIDES) {
                state.sides = 3; // Loop
            } else {
                state.sides++;
            }
            render();
        }, 1500); // Velocidade
    } else {
        clearInterval(intervalId);
    }
    render();
});

// --- Start ---
// Garante que o DOM está carregado antes de iniciar, caso o script esteja no head
document.addEventListener('DOMContentLoaded', () => {
    initSvgPool();
    render();
});
