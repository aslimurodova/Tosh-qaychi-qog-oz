document.addEventListener("DOMContentLoaded", function () {

    // ===== STATE =====
    let playerScore = 0;
    let botScore = 0;
    let isPlaying = false;

    // ===== ELEMENTS =====
    const playerImg    = document.getElementById("playerImg");
    const botImg       = document.getElementById("botImg");
    const resultArea   = document.querySelector(".result-area");
    const resultMsg    = document.getElementById("resultMessage");
    const resultEmoji  = document.getElementById("resultEmoji");
    const playerScoreEl = document.getElementById("playerScore");
    const botScoreEl    = document.getElementById("botScore");
    const playerCard   = document.getElementById("playerCard");
    const botCard      = document.getElementById("botCard");
    const particles    = document.getElementById("particles");
    const resetBtn     = document.getElementById("resetBtn");

    // ===== MAPPINGS =====
    const choices = ["rock.png", "scissors.png", "paper.png"];

    // rock=1, scissors=2, paper=3  (1 > 2, 2 > 3, 3 > 1)
    const choiceIndex = { "rock.png": 1, "scissors.png": 2, "paper.png": 3 };

    const choiceName = {
        "rock.png":     "Tosh",
        "scissors.png": "Qaychi",
        "paper.png":    "Qog'oz"
    };

    const resultMap = {
        win:  { text: "Siz yutdingiz! 🎉", emoji: "🏆", cls: "win" },
        lose: { text: "Bot yutdi! 😤",    emoji: "💀", cls: "lose" },
        draw: { text: "Durrang! 🤝",       emoji: "🤝", cls: "draw" }
    };

    // ===== LOGIC =====
    function getOutcome(player, bot) {
        const p = choiceIndex[player];
        const b = choiceIndex[bot];
        if (p === b) return "draw";
        if ((p === 1 && b === 2) || (p === 2 && b === 3) || (p === 3 && b === 1)) return "win";
        return "lose";
    }

    // ===== PLAY =====
    function play(playerChoice) {
        if (isPlaying) return;
        isPlaying = true;

        // Reset card states
        playerCard.classList.remove("winner", "loser");
        botCard.classList.remove("winner", "loser");

        // Show player choice immediately
        playerImg.src = playerChoice;
        playerImg.classList.remove("bounce-in");
        void playerImg.offsetWidth;
        playerImg.classList.add("bounce-in");

        // Bot "thinking" effect
        resultArea.className = "result-area";
        resultEmoji.textContent = "⏳";
        resultMsg.textContent = "Bot o'ylayapti...";
        resultMsg.classList.add("thinking");
        botImg.classList.add("thinking");

        let count = 0;
        const thinkInterval = setInterval(() => {
            botImg.src = choices[count % 3];
            count++;
        }, 150);

        // Reveal after delay
        setTimeout(() => {
            clearInterval(thinkInterval);
            resultMsg.classList.remove("thinking");
            botImg.classList.remove("thinking");

            const botChoice = choices[Math.floor(Math.random() * 3)];
            botImg.src = botChoice;
            botImg.classList.remove("bounce-in");
            void botImg.offsetWidth;
            botImg.classList.add("bounce-in");

            const outcome = getOutcome(playerChoice, botChoice);
            const res = resultMap[outcome];

            // Update result
            resultArea.className = "result-area " + res.cls;
            resultEmoji.textContent = res.emoji;
            resultMsg.textContent = res.text;

            // Card highlights
            if (outcome === "win") {
                playerCard.classList.add("winner");
                botCard.classList.add("loser");
                playerScore++;
                updateScore(playerScoreEl, playerScore);
                spawnParticles("win");
            } else if (outcome === "lose") {
                botCard.classList.add("winner");
                playerCard.classList.add("loser");
                botScore++;
                updateScore(botScoreEl, botScore);
                spawnParticles("lose");
                playerCard.classList.add("shake");
                setTimeout(() => playerCard.classList.remove("shake"), 600);
            } else {
                spawnParticles("draw");
            }

            isPlaying = false;
        }, 1000);
    }

    // ===== SCORE UPDATE =====
    function updateScore(el, val) {
        el.textContent = val;
        el.classList.remove("score-bump");
        void el.offsetWidth;
        el.classList.add("score-bump");
    }

    // ===== PARTICLES =====
    function spawnParticles(type) {
        const colors = {
            win:  ["#00ff88", "#00f0ff", "#ffffff", "#ffd700"],
            lose: ["#ff3e6c", "#ff6b35", "#ffffff"],
            draw: ["#ffd700", "#ffffff", "#4fc3f7"]
        }[type];

        const rect = document.querySelector(".container").getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        for (let i = 0; i < 28; i++) {
            const p = document.createElement("div");
            p.className = "particle";
            const angle = (Math.random() * 360);
            const dist  = 80 + Math.random() * 160;
            const tx = Math.cos(angle * Math.PI / 180) * dist;
            const ty = Math.sin(angle * Math.PI / 180) * dist - 40;
            const color = colors[Math.floor(Math.random() * colors.length)];
            const size  = 3 + Math.random() * 5;
            p.style.cssText = `
                left: ${cx - size/2}px;
                top:  ${cy - size/2}px;
                width: ${size}px; height: ${size}px;
                background: ${color};
                box-shadow: 0 0 6px ${color};
                --tx: ${tx}px; --ty: ${ty}px;
                --dur: ${0.6 + Math.random() * 0.6}s;
            `;
            particles.appendChild(p);
            setTimeout(() => p.remove(), 1200);
        }
    }

    // ===== RESET =====
    resetBtn.addEventListener("click", () => {
        playerScore = 0;
        botScore = 0;
        playerScoreEl.textContent = "0";
        botScoreEl.textContent = "0";
        playerCard.classList.remove("winner", "loser", "shake");
        botCard.classList.remove("winner", "loser");
        playerImg.src = "rock.png";
        botImg.src = "rock.png";
        resultArea.className = "result-area";
        resultEmoji.textContent = "⚔️";
        resultMsg.textContent = "Tanlov qiling!";
    });

    // ===== BUTTON CLICKS =====
    document.querySelectorAll(".btn-choice").forEach(btn => {
        btn.addEventListener("click", () => {
            if (!isPlaying) {
                play(btn.dataset.choice);
            }
        });
    });

    // ===== KEYBOARD SHORTCUTS =====
    document.addEventListener("keydown", (e) => {
        if (isPlaying) return;
        if (e.key === "1") play("rock.png");
        if (e.key === "2") play("scissors.png");
        if (e.key === "3") play("paper.png");
        if (e.key === "r" || e.key === "R") resetBtn.click();
    });
});
