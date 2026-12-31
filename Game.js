
const startButton = document.getElementById("start-button");
const gameScreen = document.getElementById("game-screen");

let gameStarted = false;

startButton.addEventListener("click", function() {

    if (gameStarted) return;

    gameStarted = true;

    gameScreen.innerHTML = `
        <h2>🏹 A Caçada começou!</h2>

        <p>
            Player: Thiago! Espere! Precisamos conversar!
        </p>

        <p>
            Dev Thiago: Se conseguir me alcançar,
            a atualização será sua!
        </p>

        <p>
            Prepare seu arco e flecha.
            A aventura está prestes a começar!
        </p>

        <h2>⚔️ Em breve: início da corrida!</h2>
    `;

});

