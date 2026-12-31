const startButton = document.getElementById("start-button");
const gameScreen = document.getElementById("game-screen");

let gameStarted = false;

startButton.addEventListener("click", function() {
    if (gameStarted) return;
    gameStarted = true;

    gameScreen.innerHTML = `
        <h2>🏹 A Caçada começou!</h2>
        <p>Player: Thiago! Espere! Precisamos conversar!</p>
        <p>Dev Thiago: Se conseguir me alcançar, a atualização será sua!</p>
        <button id="run-button">CORRER!</button>
    `;

    document.getElementById("run-button").addEventListener("click", startRun);
});

function startRun() {
    gameScreen.style.padding = "8px";
    gameScreen.innerHTML = `
        <canvas id="game" width="480" height="270" style="width:100%;image-rendering:pixelated"></canvas>
        <div>
            <button id="jump">PULAR</button>
            <button id="duck">AGACHAR</button>
            <button id="shoot">ATIRAR</button>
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
        orc:      { w: 58, h: 64, y: 142, hp: 2 }
    };

    let y, vy, duck, monsters, arrows, distance, next, wait, over;

    function reset() {
        y = 0; vy = 0; duck = false; monsters = []; arrows = [];
        distance = 0; next = 200; wait = 0; over = false;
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
        const speed = 4 + Math.min(distance / 2000, 3);
        distance += speed / 4;
        wait--;

        y = Math.max(0, y + vy);
        vy = y > 0 ? vy - 0.6 : 0;

        next -= speed;
        if (next <= 0) {
            const meters = distance / 10;
            const list = ["ratazana"];
            if (meters > 50) list.push("aranha");
            if (meters > 120) list.push("morcego");
            if (meters > 220) list.push("orc");
            const name = list[Math.floor(Math.random() * list.length)];
            monsters.push({ name: name, x: 480, hp: kinds[name].hp });
            next = 270 + Math.random() * 180;
        }

        monsters.forEach(function(m) { m.x -= speed; });
        arrows.forEach(function(a) { a.x += 10; });

        arrows = arrows.filter(function(a) {
            const hit = monsters.find(function(m) {
                return m.hp > 0 && a.x + 20 > m.x && a.x < m.x + kinds[m.name].w;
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

        const bounce = Math.floor(distance / 20) % 2 * 2;
        const height = duck && y === 0 ? 48 : 78;
        picture("arqueiro", 40, 208 - height - y - (y === 0 ? bounce : 0), 84, height);
        picture("thiago", 390, 132 - bounce, 64, 76);

        monsters.forEach(function(m) {
            const k = kinds[m.name];
            picture(m.name, m.x, k.y, k.w, k.h);
        });
        arrows.forEach(function(a) {
            ctx.fillStyle = "#d9b070";
            ctx.fillRect(a.x, a.y, 20, 3);
            ctx.fillStyle = "#fff";
            ctx.fillRect(a.x + 20, a.y - 2, 5, 7);
        });

        text(Math.floor(distance / 10) + " m", 50, 26, 18);
        if (over) {
            text("VOCÊ FOI PEGO!", 240, 110, 28);
            text("Toque em PULAR para tentar de novo", 240, 140, 16);
        }
    }

    // Botões (celular) e teclado (computador)
    function press(id, down, up) {
        const button = document.getElementById(id);
        button.style.touchAction = "none";
        button.style.userSelect = "none";
        button.style.margin = "8px 4px 0";
        button.addEventListener("pointerdown", down);
        ["pointerup", "pointerleave", "pointercancel"].forEach(function(e) {
            if (up) button.addEventListener(e, up);
        });
    }
    press("jump", jump);
    press("duck", function() { duck = true; }, function() { duck = false; });
    press("shoot", shoot);

    document.addEventListener("keydown", function(e) {
        if (["Space", "ArrowUp", "ArrowDown"].includes(e.code)) e.preventDefault();
        if (e.code === "Space" || e.code === "ArrowUp") jump();
        if (e.code === "ArrowDown") duck = true;
        if (e.code === "KeyF") shoot();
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
