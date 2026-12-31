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
    // Cria a "tela de desenho" do jogo
    gameScreen.innerHTML = `<canvas id="game" width="320" height="180"></canvas>`;

    const canvas = document.getElementById("game");
    canvas.style.width = "100%";
    canvas.style.imageRendering = "pixelated";
    const ctx = canvas.getContext("2d");

    let frame = 0;

    // Cada letra é uma cor. Ponto = transparente.
    const colors = {
        k: "#1b1410", s: "#f0bd87", g: "#3f8f46", d: "#27602f",
        b: "#8b5a2b", y: "#e5b45c", h: "#4a2c1a", u: "#3566b8",
        n: "#24447c", w: "#ffffff"
    };

    // Arqueiro com capuz, aljava e arco
    const player = [
        "....kkkk....b...",
        "...kggggk...kb..",
        "..kggggggk..k.b.",
        "..kgssssgk..k..b",
        "..kgsksskk..k..b",
        "wb.kssssk...k..b",
        ".bbkggggkk..k..b",
        ".bbgggggggssbyyb",
        "..bkgggggkk.k..b",
        "...kyyyyk...k..b",
        "...kddddk...k.b.",
        "...kddddk...kb..",
        "............b..."
    ];

    // Dev Thiago de moletom azul e óculos
    const thiago = [
        "...hhhhhh...",
        "..hhhhhhhh..",
        "..hhsssssk..",
        "..hskkskkk..",
        "...sssssk...",
        "...khhhhk...",
        "..kuuuuuuk..",
        ".sknuuwuuks.",
        ".s.nuuuuuk.s",
        "...kuuuuuk..",
        "...kkkkkkk..",
        "...knnnnnk.."
    ];

    // Dois desenhos de pernas para animar a corrida
    const legs = [
        ["..kbk.kbk...", ".kbk...kbk..", "kkk.....kkk."],
        ["....kbbk....", "....kbkbk...", "...kkk.kkk.."]
    ];

    function rect(color, x, y, width, height) {
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x), Math.round(y), width, height);
    }

    function sprite(rows, x, y) {
        rows.forEach(function(row, r) {
            for (let c = 0; c < row.length; c++) {
                if (row[c] !== ".") rect(colors[row[c]], x + c * 2, y + r * 2, 2, 2);
            }
        });
    }

    // Repete um desenho do cenário, andando para a esquerda
    function scroll(speed, gap, drawItem) {
        const offset = (frame * speed) % gap;
        for (let x = -offset; x < 320 + gap; x += gap) drawItem(x);
    }

    function draw() {
        frame++;

        // Céu em faixas e sol
        rect("#4a78c2", 0, 0, 320, 45);
        rect("#6a9bd8", 0, 45, 320, 40);
        rect("#9cc9ea", 0, 85, 320, 55);
        rect("#ffe9a3", 270, 18, 18, 18);

        scroll(0.2, 130, function(x) { // nuvens
            rect("#ffffff", x + 20, 26, 34, 8);
            rect("#ffffff", x + 28, 20, 16, 6);
        });

        scroll(0.5, 110, function(x) { // montanhas
            for (let i = 0; i < 12; i++) rect("#5c6f8f", x + 55 - i * 5, 80 + i * 5, i * 10 + 4, 5);
            rect("#e8eef5", x + 50, 80, 14, 7);
        });

        scroll(1, 64, function(x) { // pinheiros
            rect("#5a3a20", x + 14, 126, 5, 14);
            rect("#1f4d2b", x + 10, 100, 13, 9);
            rect("#27602f", x + 6, 109, 21, 9);
            rect("#2f7337", x + 2, 118, 29, 9);
        });

        rect("#5fae45", 0, 140, 320, 5);
        rect("#3c7a2e", 0, 145, 320, 4);
        rect("#7a5230", 0, 149, 320, 31);

        scroll(2, 40, function(x) { // detalhes do chão
            rect("#3c7a2e", x + 6, 137, 2, 3);
            rect("#a67c52", x + 10, 156, 9, 4);
            rect("#5b3b22", x + 28, 168, 7, 4);
        });

        const step = Math.floor(frame / 8) % 2;

        sprite(player, 40, 108 - step);
        sprite(legs[step], 40, 134);

        sprite(thiago, 240, 110 - step);
        sprite(legs[1 - step], 240, 134);

        requestAnimationFrame(draw);
    }

    draw();
}
