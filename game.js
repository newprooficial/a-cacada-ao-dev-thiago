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

    // Desenha um retângulo colorido
    function rect(color, x, y, width, height) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, width, height);
    }

    function draw() {
        frame++;

        rect("#7ec8e3", 0, 0, 320, 180); // céu
        rect("#4c8c3a", 0, 140, 320, 8); // grama
        rect("#7a5230", 0, 148, 320, 32); // terra

        // Pedrinhas andando para a esquerda
        for (let i = 0; i < 9; i++) {
            const x = i * 40 - (frame * 2 % 40);
            rect("#a67c52", x, 160, 8, 4);
        }

        // Personagem
        rect("#e0ac69", 44, 100, 12, 12); // cabeça
        rect("#2e5e2e", 42, 112, 16, 16); // corpo
        rect("#8b4513", 60, 108, 3, 22);  // arco

        // Pernas se alternando
        const step = Math.floor(frame / 8) % 2;
        rect("#3b2a1a", 42, 128, 6, step ? 12 : 8);
        rect("#3b2a1a", 52, 128, 6, step ? 8 : 12);

        requestAnimationFrame(draw);
    }

    draw();
}
