const startButton = document.getElementById("start-button");
const gameScreen = document.getElementById("game-screen");

let gameStarted = false;

startButton.addEventListener("click", function() {
    if (gameStarted) return;
    gameStarted = true;

    showComic();
});

function showComic() {
    const panels = [
        { lines: ["Thiago! Espere!", "Precisamos conversar!"], who: ["arqueiro"] },
        { lines: ["Se conseguir me alcançar,", "a atualização será sua!"], who: ["thiago"] },
        { lines: ["Volte aqui com essa atualização!"], who: ["arqueiro", "thiago"] }
    ];
    let current = 0;

    gameScreen.style.padding = "8px";
    gameScreen.innerHTML = `
        <canvas id="comic" width="480" height="270" style="width:100%;image-rendering:pixelated"></canvas>
        <button id="next-button">PRÓXIMO</button>
    `;
    const ctx = document.getElementById("comic").getContext("2d");
    const button = document.getElementById("next-button");
    const img = {};

    function draw() {
        const panel = panels[current];
        ctx.imageSmoothingEnabled = false;
        if (img.cenario.naturalWidth) ctx.drawImage(img.cenario, 0, 0, 480, 270);
        if (panel.who.includes("arqueiro") && img.arqueiro.naturalWidth) ctx.drawImage(img.arqueiro, 50, 108, 108, 100);
        if (panel.who.includes("thiago") && img.thiago.naturalWidth) ctx.drawImage(img.thiago, 330, 111, 80, 96);

        // Balão de fala
        ctx.fillStyle = "#fff";
        ctx.fillRect(30, 12, 420, 68);
        const tip = panel.who[0] === "thiago" ? 360 : 110;
        ctx.beginPath();
        ctx.moveTo(tip - 12, 80);
        ctx.lineTo(tip, 104);
        ctx.lineTo(tip + 12, 80);
        ctx.fill();
        ctx.fillStyle = "#000";
        ctx.font = "bold 19px Arial";
        ctx.textAlign = "center";
        panel.lines.forEach(function(line, i) {
            ctx.fillText(line, 240, (panel.lines.length === 1 ? 52 : 40) + i * 26);
        });
    }

    ["cenario", "arqueiro", "thiago"].forEach(function(name) {
        img[name] = new Image();
        img[name].onload = draw;
        img[name].src = name + ".png";
    });

    button.addEventListener("click", function() {
        current++;
        if (current === panels.length) return startRun();
        if (current === panels.length - 1) button.textContent = "CORRER!";
        draw();
    });
}

function startRun() {
    gameScreen.style.padding = "8px";
    gameScreen.innerHTML = `
        <canvas id="game" width="480" height="270" style="width:100%;image-rendering:pixelated"></canvas>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px">
            <div style="display:flex;flex-direction:column;gap:12px">
                <button id="jump" aria-label="Pular">▲</button>
                <button id="duck" aria-label="Agachar">▼</button>
            </div>
            <button id="restart" style="display:none">RECOMEÇAR</button>
            <button id="shoot" aria-label="Atacar">ATACAR</button>
        </div>
    `;
    const ctx = document.getElementById("game").getContext("2d");
    ctx.imageSmoothingEnabled = false;

    // Carrega as imagens
    const img = {};
    ["cenario", "arqueiro", "thiago", "ratazana", "aranha", "morcego", "orc"].forEach(function(name) {
        img[name] = new Image();
        img[name].src = name + ".png";
    });

    // Criaturas: tamanho, altura na tela e vida
    const kinds = {
        ratazana: { w: 54, h: 26, y: 180, hp: 1 },
        aranha:   { w: 58, h: 32, y: 174, hp: 1 },
        morcego:  { w: 56, h: 28, y: 134, hp: 1 },
        orc:      { w: 58, h: 64, y: 142, hp: 2 },
        pedra:    { w: 34, h: 26, y: 182, hp: 1, obstacle: true }, // pular
        galho:    { w: 46, h: 160, y: 0, hp: 1, obstacle: true }   // agachar
    };

    let y, vy, duck, monsters, arrows, distance, next, wait, over;
    const restart = document.getElementById("restart");

    // Recorde salvo neste aparelho
    let record = 0;
    try { record = Number(localStorage.getItem("recorde")) || 0; } catch (e) {}

    // O cenário muda a cada tantos metros (mude o número se quiser)
    const metersPerMap = 100;
    const maps = [
        { name: "Floresta", color: null },
        { name: "Noite", color: "rgba(10, 15, 70, 0.55)" },
        { name: "Terras de Fogo", color: "rgba(150, 30, 0, 0.45)" }
    ];

    function reset() {
        y = 0; vy = 0; duck = false; monsters = []; arrows = [];
        distance = 0; next = 200; wait = 0; over = false;
        restart.style.display = "none";
    }

    function jump() {
        if (over) reset();
        else if (y === 0) vy = 11;
    }

    function shoot() {
        if (over || wait > 0) return;
        arrows.push({ x: 110, y: 176 - y });
        wait = 20; // pausa entre flechas
    }

    function update() {
        const speed = 4 + Math.min(distance / 1500, 5); // acelera aos poucos
        distance += speed / 4;
        wait--;

        y = Math.max(0, y + vy);
        vy = y > 0 ? vy - 0.6 : 0;

        next -= speed;
        if (next <= 0) {
            const meters = distance / 10;
            const list = ["ratazana", "pedra", "galho"];
            if (meters > 50) list.push("aranha");
            if (meters > 120) list.push("morcego");
            if (meters > 220) list.push("orc");
            const name = list[Math.floor(Math.random() * list.length)];
            monsters.push({ name: name, x: 480, hp: kinds[name].hp });
            next = speed * 55 + Math.random() * 180;
        }

        monsters.forEach(function(m) { m.x -= speed; });
        arrows.forEach(function(a) { a.x += 10; });

        arrows = arrows.filter(function(a) {
            const hit = monsters.find(function(m) {
                return !kinds[m.name].obstacle && m.hp > 0 && a.x + 20 > m.x && a.x < m.x + kinds[m.name].w;
            });
            if (hit) hit.hp--;
            return !hit && a.x < 480;
        });
        monsters = monsters.filter(function(m) { return m.hp > 0 && m.x > -80; });

        // Colisão com o arqueiro
        const bottom = 206 - y;
        const top = bottom - (duck && y === 0 ? 40 : 66);
        monsters.forEach(function(m) {
            const k = kinds[m.name];
            if (m.x + 8 < 96 && m.x + k.w - 8 > 58 && k.y + 4 < bottom && k.y + k.h - 4 > top) over = true;
        });

        if (over) {
            restart.style.display = "";
            record = Math.max(record, Math.floor(distance / 10));
            try { localStorage.setItem("recorde", record); } catch (e) {}
        }
    }

    function picture(name, x, top, w, h) {
        if (img[name].naturalWidth) ctx.drawImage(img[name], x, top, w, h);
    }

    function text(message, x, top, size) {
        ctx.font = "bold " + size + "px Arial";
        ctx.textAlign = "center";
        ctx.fillStyle = "#000";
        ctx.fillText(message, x + 2, top + 2);
        ctx.fillStyle = "#fff";
        ctx.fillText(message, x, top);
    }

    function draw() {
        // Cenário repetido e espelhado, sem emendas
        const offset = distance % 960;
        picture("cenario", -offset, 0, 480, 270);
        ctx.save();
        ctx.translate(960 - offset, 0);
        ctx.scale(-1, 1);
        picture("cenario", 0, 0, 480, 270);
        ctx.restore();
        picture("cenario", 960 - offset, 0, 480, 270);

        const map = maps[Math.floor(distance / 10 / metersPerMap) % maps.length];
        if (map.color) {
            ctx.fillStyle = map.color;
            ctx.fillRect(0, 0, 480, 270);
        }

        const bounce = Math.floor(distance / 20) % 2 * 2;
        const height = duck && y === 0 ? 48 : 78;
        picture("arqueiro", 40, 208 - height - y - (y === 0 ? bounce : 0), 84, height);
        picture("thiago", 390, 132 - bounce, 64, 76);

        monsters.forEach(function(m) {
            const k = kinds[m.name];
            if (m.name === "pedra") {
                ctx.fillStyle = "#222";
                ctx.fillRect(m.x, 184, 34, 24);
                ctx.fillRect(m.x + 6, 178, 22, 6);
                ctx.fillStyle = "#9aa0a8";
                ctx.fillRect(m.x + 3, 186, 28, 20);
                ctx.fillRect(m.x + 8, 181, 18, 5);
            } else if (m.name === "galho") {
                ctx.fillStyle = "#4a2f1b";
                ctx.fillRect(m.x + 18, 0, 10, 136);
                ctx.fillRect(m.x, 136, 46, 24);
                ctx.fillStyle = "#2f7337";
                ctx.fillRect(m.x + 4, 130, 14, 10);
                ctx.fillRect(m.x + 28, 130, 14, 10);
            } else {
                picture(m.name, m.x, k.y, k.w, k.h);
            }
        });
        arrows.forEach(function(a) {
            ctx.fillStyle = "#d9b070";
            ctx.fillRect(a.x, a.y, 20, 3);
            ctx.fillStyle = "#fff";
            ctx.fillRect(a.x + 20, a.y - 2, 5, 7);
        });

        text(Math.floor(distance / 10) + " m", 50, 26, 18);
        text("Recorde: " + record + " m", 405, 26, 16);
        text(map.name, 240, 26, 14);
        if (over) {
            text("VOCÊ FOI PEGO!", 240, 110, 28);
            text("Toque em RECOMEÇAR", 240, 140, 16);
        }
    }

    // Botões (celular) e teclado (computador)
    function press(id, down, up) {
        const button = document.getElementById(id);
        button.style.touchAction = "none";
        button.style.userSelect = "none";
        const size = id === "shoot" ? 92 : 72;
        Object.assign(button.style, {
            width: size + "px", height: size + "px", borderRadius: "50%",
            margin: "0", padding: "0", fontSize: id === "shoot" ? "14px" : "28px"
        });
        button.addEventListener("contextmenu", function(e) { e.preventDefault(); });
        button.addEventListener("pointerdown", down);
        ["pointerup", "pointerleave", "pointercancel"].forEach(function(e) {
            if (up) button.addEventListener(e, up);
        });
    }
    press("jump", jump);
    press("duck", function() { duck = true; }, function() { duck = false; });
    press("shoot", shoot);
    restart.style.margin = "0";
    restart.addEventListener("click", reset);

    document.addEventListener("keydown", function(e) {
        if (["Space", "ArrowUp", "ArrowDown"].includes(e.code)) e.preventDefault();
        if (e.code === "ArrowUp") jump();
        if (e.code === "ArrowDown") duck = true;
        if (e.code === "Space") shoot();
    });
    document.addEventListener("keyup", function(e) {
        if (e.code === "ArrowDown") duck = false;
    });

    // Mesma velocidade em qualquer celular ou computador
    let last = performance.now();
    let pending = 0;
    function loop(now) {
        pending += Math.min(now - last, 100);
        last = now;
        while (pending >= 1000 / 60) {
            if (!over) update();
            pending -= 1000 / 60;
        }
        draw();
        requestAnimationFrame(loop);
    }

    reset();
    requestAnimationFrame(loop);
}

// Mude o número a cada atualização
document.querySelector("footer p").textContent = "Desenvolvido para a comunidade. Versão 1.2";

// Fundo: o primeiro mapa passando, desfocado
const background = document.createElement("div");
Object.assign(background.style, {
    position: "fixed", inset: "-20px", zIndex: "-1",
    background: "url(cenario.png) repeat-x 0 bottom / auto 100%",
    filter: "blur(5px) brightness(0.7)"
});
document.body.appendChild(background);

// A largura da imagem na tela é a altura x (480 / 270)
const width = (window.innerHeight + 40) * 480 / 270;
background.animate(
    [{ backgroundPositionX: "0px" }, { backgroundPositionX: -width + "px" }],
    { duration: width * 10, iterations: Infinity }
);
= false; });
    press("shoot", shoot);
    restart.style.margin = "0";
    restart.addEventListener("click", reset);

    document.addEventListener("keydown", function(e) {
        if (["Space", "ArrowUp", "ArrowDown"].includes(e.code)) e.preventDefault();
        if (e.code === "ArrowUp") jump();
        if (e.code === "ArrowDown") duck = true;
        if (e.code === "Space") shoot();
    });
    document.addEventListener("keyup", function(e) {
        if (e.code === "ArrowDown") duck = false;
    });

    // Mesma velocidade em qualquer celular ou computador
    let last = performance.now();
    let pending = 0;
    function loop(now) {
        pending += Math.min(now - last, 100);
        last = now;
        while (pending >= 1000 / 60) {
            if (!over) update();
            pending -= 1000 / 60;
        }
        draw();
        requestAnimationFrame(loop);
    }

    reset();
    requestAnimationFrame(loop);
}

// Mude o número a cada atualização
document.querySelector("footer p").textContent = "Desenvolvido para a comunidade. Versão 1.1";
= false; });
    press("shoot", shoot);
    restart.style.margin = "0";
    restart.addEventListener("click", reset);

    document.addEventListener("keydown", function(e) {
        if (["Space", "ArrowUp", "ArrowDown"].includes(e.code)) e.preventDefault();
        if (e.code === "ArrowUp") jump();
        if (e.code === "ArrowDown") duck = true;
        if (e.code === "Space") shoot();
    });
    document.addEventListener("keyup", function(e) {
        if (e.code === "ArrowDown") duck = false;
    });

    // Mesma velocidade em qualquer celular ou computador
    let last = performance.now();
    let pending = 0;
    function loop(now) {
        pending += Math.min(now - last, 100);
        last = now;
        while (pending >= 1000 / 60) {
            if (!over) update();
            pending -= 1000 / 60;
        }
        draw();
        requestAnimationFrame(loop);
    }

    reset();
    requestAnimationFrame(loop);
}
