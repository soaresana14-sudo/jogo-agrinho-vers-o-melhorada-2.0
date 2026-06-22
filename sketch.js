let coins = 280;
let flowers = [];
let particles = [];
let upgrades = [];
let totalMultiplier = 1;
let prestige = 0;

const flowerTypes = [
    { name: "Margarida",        cost: 45,   production: 10,  color: "#fff",     size: 26, emoji: "🌼" },
    { name: "Girassol",         cost: 160,  production: 32,  color: "#fcd34d", size: 34, emoji: "🌻" },
    { name: "Rosa Rosa",        cost: 580,  production: 95,  color: "#f472b6", size: 37, emoji: "🌹" },
    { name: "Lírio Roxo",       cost: 2400, production: 320, color: "#c084fc", size: 41, emoji: "🌺" },
    { name: "Orquídea Dourada", cost: 11500,production: 980, color: "#fbbf24", size: 47, emoji: "🌸" },
    { name: "Lotus Mística",    cost: 48000,production: 3400,color: "#67e8f9", size: 50, emoji: "🪷" },
    { name: "Rosa Negra",       cost: 185000,production: 12500,color: "#6b7280", size: 52, emoji: "🌹" }
];

const upgradeList = [
    { id: 0, name: "Regador Mágico",    cost: 1200,  effect: 1.3,  owned: 0, max: 8 },
    { id: 1, name: "Solo Fértil",       cost: 4500,  effect: 1.5,  owned: 0, max: 6 },
    { id: 2, name: "Abe lhas Trabalhadoras", cost: 18000, effect: 2.0, owned: 0, max: 5 },
    { id: 3, name: "Luz Solar Eterna", cost: 65000, effect: 2.8, owned: 0, max: 4 }
];

function setup() {
    createCanvas(950, 620);
    textAlign(CENTER, CENTER);
    textFont("Arial");
    
    // Flores iniciais
    for (let i = 0; i < 5; i++) {
        flowers.push({
            x: random(90, width - 320),
            y: random(170, height - 110),
            type: floor(random(3)),
            age: random(100)
        });
    }
    
    // Carregar save
    loadGame();
}

function draw() {
    background(8, 35, 22);
    
    // Céu
    fill(25, 70, 110);
    rect(0, 0, width, 165);
    
    // Sol com brilho
    fill(255, 215, 80);
    circle(width - 140, 85, 85);
    fill(255, 230, 120, 80);
    circle(width - 140, 85, 110);
    
    // Grama
    fill(20, 95, 45);
    rect(0, 155, width, height - 155);
    
    // Nuvens
    drawCloud(140, 55, 1.1);
    drawCloud(420, 40, 0.85);
    drawCloud(680, 72, 1.25);
    
    // Produção automática
    if (frameCount % 60 === 0) {
        let earned = Math.floor(calculateProduction() * totalMultiplier);
        coins += earned;
    }
    
    // Desenhar flores
    for (let flower of flowers) {
        drawFlower(flower);
    }
    
    // Partículas
    updateParticles();
    
    drawShop();
    drawUpgrades();
    drawHUD();
    
    // Dica inicial
    if (frameCount < 480) {
        fill(255, 255, 200, 200);
        textSize(16);
        text("Clique nas flores para colher pólen • Compre na loja", width/2, height - 25);
    }
}

function drawFlower(f) {
    let type = flowerTypes[f.type];
    let sway = sin(frameCount * 0.07 + f.age) * 6;
    
    // Caule
    stroke(40, 130, 50);
    strokeWeight(8);
    line(f.x + sway/2, f.y + 25, f.x, f.y + 85);
    
    push();
    translate(f.x + sway, f.y);
    
    // Pétalas
    fill(type.color);
    noStroke();
    for (let i = 0; i < 8; i++) {
        let ang = i * PI / 4 + sin(frameCount * 0.1) * 0.08;
        let px = cos(ang) * type.size * 0.78;
        let py = sin(ang) * type.size * 0.78;
        ellipse(px, py, type.size * 0.98, type.size * 1.4);
    }
    
    // Centro
    fill(245, 170, 30);
    circle(0, 0, type.size * 0.72);
    fill(255, 230, 100);
    circle(0, 0, type.size * 0.42);
    
    textSize(type.size * 1.2);
    text(type.emoji, 0, 6);
    pop();
}

function drawCloud(x, y, s) {
    push();
    translate(x, y);
    scale(s);
    fill(255, 255, 255, 65);
    noStroke();
    ellipse(0, 0, 110, 55);
    ellipse(-42, -15, 68, 58);
    ellipse(45, -12, 75, 52);
    pop();
}

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        p.alpha -= 6;
        p.y -= 2.2;
        p.x += sin(frameCount * 0.1 + i) * 0.6;
        if (p.alpha <= 0) particles.splice(i, 1);
        else {
            fill(255, 245, 120, p.alpha);
            circle(p.x, p.y, p.size);
        }
    }
}

// ====================== LOJAS ======================
function drawShop() {
    fill(18, 28, 42, 240);
    rect(width - 245, 8, 235, height - 16, 20);
    
    fill(255);
    textSize(26);
    text("🌸 LOJA DE FLORES", width - 127, 38);
    
    for (let i = 0; i < flowerTypes.length; i++) {
        let type = flowerTypes[i];
        let y = 75 + i * 78;
        let canBuy = coins >= type.cost;
        
        fill(canBuy ? "#4ade80" : "#666");
        rect(width - 225, y, 200, 68, 14);
        
        fill(255);
        textSize(19);
        text(type.emoji + " " + type.name, width - 125, y + 26);
        textSize(14);
        text("💰 " + type.cost.toLocaleString('pt-BR') + "  |  +" + type.production + "/s", width - 125, y + 50);
    }
}

function drawUpgrades() {
    fill(40, 25, 55, 230);
    rect(15, 140, 210, 380, 18);
    
    fill(255);
    textSize(22);
    text("⭐ UPGRADES", 120, 175);
    
    for (let i = 0; i < upgradeList.length; i++) {
        let u = upgradeList[i];
        let y = 210 + i * 68;
        let currentCost = Math.floor(u.cost * Math.pow(1.45, u.owned));
        let canBuy = coins >= currentCost;
        
        fill(canBuy ? "#a78bfa" : "#777");
        rect(30, y, 180, 58, 12);
        
        fill(255);
        textSize(16);
        text(u.name, 120, y + 22);
        textSize(13);
        text("x" + u.effect.toFixed(1) + "   " + u.owned + "/" + u.max, 120, y + 42);
        text("💰 " + currentCost.toLocaleString('pt-BR'), 120, y + 55);
    }
}

function drawHUD() {
    fill(255);
    textSize(22);
    text("💰 " + Math.floor(coins).toLocaleString('pt-BR'), 160, 45);
    text("🌱 " + Math.floor(calculateProduction() * totalMultiplier) + "/s", 160, 78);
    textSize(16);
    text("Multiplicador: x" + totalMultiplier.toFixed(1), 160, 105);
}

// ====================== CÁLCULOS ======================
function calculateProduction() {
    let total = 0;
    for (let f of flowers) {
        total += flowerTypes[f.type].production;
    }
    return total;
}

function createPollen(x, y, count = 16) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x: x + random(-35, 35),
            y: y + random(-25, 25),
            size: random(6, 16),
            alpha: 255
        });
    }
}

// ====================== INTERAÇÃO ======================
function mousePressed() {
    // Comprar flores
    if (mouseX > width - 245) {
        for (let i = 0; i < flowerTypes.length; i++) {
            let y = 75 + i * 78;
            if (mouseY > y && mouseY < y + 68) {
                if (coins >= flowerTypes[i].cost) {
                    coins -= flowerTypes[i].cost;
                    flowers.push({
                        x: random(80, width - 320),
                        y: random(165, height - 120),
                        type: i,
                        age: random(120)
                    });
                    createPollen(mouseX, mouseY, 22);
                    playClickSound();
                }
                return;
            }
        }
    }
    
    // Comprar upgrades
    if (mouseX < 240 && mouseY > 190) {
        for (let i = 0; i < upgradeList.length; i++) {
            let y = 210 + i * 68;
            if (mouseY > y && mouseY < y + 58) {
                let u = upgradeList[i];
                let currentCost = Math.floor(u.cost * Math.pow(1.45, u.owned));
                if (u.owned < u.max && coins >= currentCost) {
                    coins -= currentCost;
                    u.owned++;
                    totalMultiplier = calculateMultiplier();
                    createPollen(mouseX, mouseY, 12);
                    playClickSound();
                }
                return;
            }
        }
    }
    
    // Colher flores
    for (let flower of flowers) {
        if (dist(mouseX, mouseY, flower.x, flower.y) < 58) {
            coins += Math.floor(flowerTypes[flower.type].production * 0.75 * totalMultiplier);
            createPollen(flower.x, flower.y - 30, 18);
            playClickSound();
            return;
        }
    }
}

function calculateMultiplier() {
    let mult = 1;
    for (let u of upgradeList) {
        mult *= Math.pow(u.effect, u.owned);
    }
    return mult;
}

function playClickSound() {
    // Som simples com oscillator (funciona no editor)
    userStartAudio();
    let osc = new p5.Oscillator();
    osc.setType('sine');
    osc.freq(680);
    osc.amp(0.3);
    osc.start();
    setTimeout(() => osc.stop(), 60);
}

// ====================== SALVAR / CARREGAR ======================
function keyPressed() {
    if (key === 's' || key === 'S') {
        saveGame();
    }
    if (key === 'l' || key === 'L') {
        loadGame();
    }
    if (key === 'r' || key === 'R') {
        if (confirm("Resetar o jogo?")) {
            localStorage.removeItem("jardimFlorzinhasSave");
            location.reload();
        }
    }
}

function saveGame() {
    let saveData = {
        coins: coins,
        flowers: flowers,
        upgrades: upgradeList,
        prestige: prestige
    };
    localStorage.setItem("jardimFlorzinhasSave", JSON.stringify(saveData));
    console.log("💾 Jogo salvo com sucesso!");
}

function loadGame() {
    let data = localStorage.getItem("jardimFlorzinhasSave");
    if (data) {
        let save = JSON.parse(data);
        coins = save.coins || 280;
        flowers = save.flowers || [];
        prestige = save.prestige || 0;
        
        // Carregar upgrades
        if (save.upgrades) {
            for (let i = 0; i < upgradeList.length; i++) {
                if (save.upgrades[i]) upgradeList[i].owned = save.upgrades[i].owned || 0;
            }
            totalMultiplier = calculateMultiplier();
        }
        console.log("📂 Progresso carregado!");
    }
}
// ====================== FORMATAÇÃO DE NÚMEROS ======================
function formatNumber(num) {
    if (num === undefined || num === null || isNaN(num)) return "0";
    
    num = Math.floor(Math.max(0, num));
    
    if (num < 1000) {
        return num.toLocaleString('pt-BR');
    }
    
    const suffixes = ["", "M", "MI", "BI", "TRI", "QUAD", "QUI"];
    let i = 0;
    let value = num;
    
    while (value >= 1000 && i < suffixes.length - 1) {
        value /= 1000;
        i++;
    }
    
    if (value < 10) {
        return value.toFixed(1) + suffixes[i];
    } else {
        return Math.floor(value) + suffixes[i];
    }
}
function drawHUD() {
    fill(255);
    textSize(22);
    text("💰 " + formatNumber(coins), 160, 45);
    
    let production = calculateProduction() * totalMultiplier;
    text("🌱 " + formatNumber(production) + "/s", 160, 78);
    
    textSize(16);
    text("Multiplicador: x" + totalMultiplier.toFixed(1), 160, 105);
}