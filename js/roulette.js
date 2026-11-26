// ==============================
// CONFIGURAÇÃO INICIAL
// ==============================

const rouletteWheel = document.querySelector(".roulette-wheel");
const spinButton = document.querySelector("#spinButton");
const resetButton = document.querySelector("#resetButton");

const resultContent = document.querySelector(".result-content");
const remainingWeaponsElement = document.querySelector("#remainingWeapons");
const drawnWeaponsElement = document.querySelector("#drawnWeapons");
const historyContent = document.querySelector("#historyContent");

// Lista de armas disponíveis
let remainingWeapons = [...weapons];

// Controle da rotação
let currentRotation = 0;
let isSpinning = false;

// Arma selecionada
let selectedWeapon = null;


// ==============================
// ATUALIZAÇÃO DA ROLETA
// ==============================

function updateWheel() {

    const totalWeapons = remainingWeapons.length;

    // Remove os ícones antigos
    rouletteWheel.querySelectorAll(".weapon-icon").forEach(icon => {
        icon.remove();
    });

    if (totalWeapons === 0) {
        rouletteWheel.style.background = "var(--carvao)";
        return;
    }

    const segmentAngle = 360 / totalWeapons;

    // Alterna as três cores da identidade visual
    const colors = [
        "var(--madeira)",
        "var(--carvao)",
        "var(--dourado)"
    ];

    const gradientParts = [];

    remainingWeapons.forEach((weapon, index) => {

        const start = index * segmentAngle;
        const end = (index + 1) * segmentAngle;

        const color = colors[index % colors.length];

        gradientParts.push(
            `${color} ${start}deg ${end}deg`
        );
    });

    const separator = 1.2;

    rouletteWheel.style.backgroundImage = `
        repeating-conic-gradient(
            var(--creme) 0deg ${separator}deg,
            transparent ${separator}deg ${segmentAngle}deg
        ),
        conic-gradient(${gradientParts.join(", ")})
`;


    // ==============================
    // POSICIONAMENTO DOS ÍCONES
    // ==============================

    const wheelSize = rouletteWheel.clientWidth;
    const center = wheelSize / 2;
    const radius = wheelSize * 0.40;

    remainingWeapons.forEach((weapon, index) => {

        const angle = (index + 0.5) * segmentAngle;
        const radians = angle * (Math.PI / 180);

        const x = center + Math.sin(radians) * radius;
        const y = center - Math.cos(radians) * radius;

        const icon = document.createElement("img");

        icon.src = weapon.icon;
        icon.alt = weapon.name;
        icon.title = weapon.name;

        icon.classList.add("weapon-icon");

        icon.style.left = `${x}px`;
        icon.style.top = `${y}px`;

        // Mantém o ícone na posição vertical
        icon.style.transform =
            `translate(-50%, -50%) rotate(${-currentRotation}deg)`;

        icon.onerror = () => {
            console.warn(`Ícone não encontrado: ${weapon.icon}`);
        };

        rouletteWheel.appendChild(icon);
    });
}


// ==============================
// ATUALIZAÇÃO DOS CONTADORES
// ==============================

function updateCounters() {

    remainingWeaponsElement.textContent =
        `${remainingWeapons.length} / ${weapons.length}`;

    drawnWeaponsElement.textContent =
        weapons.length - remainingWeapons.length;
}


// ==============================
// EXIBIR RESULTADO
// ==============================

function showResult(weapon) {

    resultContent.innerHTML = "";

    const icon = document.createElement("img");

    icon.src = weapon.icon;
    icon.alt = weapon.name;
    icon.classList.add("result-icon");

    const name = document.createElement("p");

    name.textContent = weapon.name;

    resultContent.appendChild(icon);
    resultContent.appendChild(name);
}


// ==============================
// ATUALIZAR HISTÓRICO
// ==============================

function updateHistory(weapon) {

    // Remove a mensagem inicial
    if (historyContent.querySelector("p")) {
        historyContent.innerHTML = "";
    }

    const item = document.createElement("div");

    item.classList.add("history-item");
    item.textContent =
        `${weapons.length - remainingWeapons.length}. ${weapon.name}`;

    historyContent.prepend(item);
}


// ==============================
// FINALIZAR SORTEIO
// ==============================

function finishSpin() {

    if (!isSpinning) return;

    isSpinning = false;

    // Remove a arma sorteada
    remainingWeapons = remainingWeapons.filter(
        weapon => weapon.id !== selectedWeapon.id
    );

    // Exibe o resultado
    showResult(selectedWeapon);

    // Atualiza o histórico e os contadores
    updateHistory(selectedWeapon);
    updateCounters();

    // Atualiza as divisões e os ícones
    updateWheel();

    // Verifica se todas as armas foram sorteadas
    if (remainingWeapons.length === 0) {

        spinButton.disabled = true;
        spinButton.textContent = "TODAS AS ARMAS SORTEADAS";

    } else {

        spinButton.disabled = false;
        spinButton.textContent = "GIRAR ROLETA";
    }

    selectedWeapon = null;
    
    resetButton.disabled = false;
}


// ==============================
// GIRAR ROLETA
// ==============================

function spinRoulette() {

    // Impede vários sorteios simultâneos
    if (isSpinning || remainingWeapons.length === 0) {
        return;
    }

    resetButton.disabled = true;

    isSpinning = true;
    spinButton.disabled = true;
    spinButton.textContent = "GIRANDO...";

    // Escolhe uma arma aleatória
    const randomIndex = Math.floor(
        Math.random() * remainingWeapons.length
    );

    selectedWeapon = remainingWeapons[randomIndex];

    // Calcula o ângulo de cada divisão
    const segmentAngle = 360 / remainingWeapons.length;

    // Centro da divisão sorteada
    const selectedAngle = (randomIndex + 0.5) * segmentAngle;

    // Calcula quanto precisamos girar para chegar ao ponteiro
    const targetAngle = (360 - selectedAngle) % 360;

    const currentAngle = currentRotation % 360;

    const extraRotation =
        (targetAngle - currentAngle + 360) % 360;

    // Adiciona cinco voltas completas
    const fullRotations = 5 * 360;

    currentRotation += fullRotations + extraRotation;

    // Inicia a contrarrotação dos ícones
    rouletteWheel.querySelectorAll(".weapon-icon").forEach(icon => {
     icon.style.transform =
        `translate(-50%, -50%) rotate(${-currentRotation}deg)`;
});

    // Inicia a rotação da roleta
    rouletteWheel.style.transform =
    `rotate(${currentRotation}deg)`;
}



// ==============================
// EVENTOS
// ==============================

// Botão para iniciar o sorteio
spinButton.addEventListener("click", spinRoulette);

// Detecta o fim da animação
rouletteWheel.addEventListener("transitionend", (event) => {

    if (
        event.target === rouletteWheel &&
        event.propertyName === "transform"
    ) {
        finishSpin();
    }

});

// Redimensionamento da tela
window.addEventListener("resize", () => {

    if (!isSpinning) {
        updateWheel();
    }

});

// Botão para reiniciar
resetButton.addEventListener("click", resetRoulette);



// ==============================
// INICIALIZAÇÃO
// ==============================

updateWheel();
updateCounters();

// ==============================
// REINICIAR ROLETA
// ==============================

function resetRoulette() {

    // Impede reinicialização durante o giro
    if (isSpinning) return;

    // Recupera todas as armas
    remainingWeapons = [...weapons];

    // Limpa o resultado
    selectedWeapon = null;

    resultContent.innerHTML =
        "<p>Aguardando sorteio...</p>";

    // Limpa o histórico
    historyContent.innerHTML =
        "<p>Nenhuma arma sorteada ainda.</p>";

    // Zera a rotação
    currentRotation = 0;

    rouletteWheel.style.transition = "none";
    rouletteWheel.style.transform = "rotate(0deg)";

    // Aplica o reset antes de restaurar a animação
    rouletteWheel.offsetWidth;

    rouletteWheel.style.transition = "";

    // Atualiza a roleta e os contadores
    updateWheel();
    updateCounters();

    // Libera os botões
    spinButton.disabled = false;
    spinButton.textContent = "GIRAR ROLETA";

    resetButton.disabled = false;
}

// Evento do botão de reinicialização
resetButton.addEventListener("click", resetRoulette);