// Game state and configuration
const gameState = {
  currentPlayer: 1,
  scores: { player1: 0, player2: 0 },
  revealedBoxes: 0,
  totalBoxes: 25,
  gameActive: true,
  players: { player1: "Player 1", player2: "Player 2" },
  difficulty: "medium",
  firstGame: true,
};

// Updated difficulty configurations for 5x5 grid (25 boxes)
const difficultyConfigs = {
  easy: {
    totalBoxes: 25,
    contents: [
      { type: "diamond", points: 10, icon: "💎", count: 12 },
      { type: "star", points: 0, icon: "⭐", count: 11 },
      { type: "bomb", points: -1, icon: "💣", count: 2 },
    ],
  },
  medium: {
    totalBoxes: 25,
    contents: [
      { type: "diamond", points: 10, icon: "💎", count: 12 },
      { type: "star", points: 0, icon: "⭐", count: 8 },
      { type: "bomb", points: -1, icon: "💣", count: 5 },
    ],
  },
  hard: {
    totalBoxes: 25,
    contents: [
      { type: "diamond", points: 10, icon: "💎", count: 12 },
      { type: "star", points: 0, icon: "⭐", count: 5 },
      { type: "bomb", points: -1, icon: "💣", count: 8 },
    ],
  },
};

// Cache DOM elements
const elements = {
  gameBoard: document.getElementById("gameBoard"),
  difficultyIndicator: document.getElementById("difficultyIndicator"),
  turnIndicator: document.getElementById("turnIndicator"),
  player1Info: document.getElementById("player1Info"),
  player2Info: document.getElementById("player2Info"),
  player1NameDisplay: document.getElementById("player1NameDisplay"),
  player2NameDisplay: document.getElementById("player2NameDisplay"),
  player1Score: document.getElementById("player1Score"),
  player2Score: document.getElementById("player2Score"),
  player1Name: document.getElementById("player1Name"),
  player2Name: document.getElementById("player2Name"),
  highScoresList: document.getElementById("highScoresList"),
  gameOverModal: document.getElementById("gameOverModal"),
  winnerText: document.getElementById("winnerText"),
  finalScores: document.getElementById("finalScores"),
  highScoreNotification: document.getElementById("highScoreNotification"),
  highScoreMessage: document.getElementById("highScoreMessage"),
};

// Initialize game when page loads
window.onload = () => {
  const highScores = getHighScores();
  gameState.firstGame = highScores.length === 0;
  displayHighScores();
  showDifficultyModal();

  // Add event delegation to game board
  elements.gameBoard.addEventListener("click", handleBoxClick);
};

// Event delegation for box clicks
function handleBoxClick(event) {
  const box = event.target.closest(".box");
  if (!box || !gameState.gameActive || box.classList.contains("revealed")) {
    return;
  }

  const index = parseInt(box.dataset.index);
  const content = gameState.boxContents[index];
  revealBox(box, content);
}

// Show difficulty modal
function showDifficultyModal() {
  showModal("difficultyModal");
}

// Select difficulty and start game
function selectDifficulty(difficulty) {
  gameState.difficulty = difficulty;
  gameState.totalBoxes = difficultyConfigs[difficulty].totalBoxes;

  // Update difficulty indicator
  elements.difficultyIndicator.textContent = `Difficulty: ${
    difficulty.charAt(0).toUpperCase() + difficulty.slice(1)
  }`;

  // Set difficulty-specific background color
  if (difficulty === "easy") {
    elements.difficultyIndicator.className =
      "text-xs font-semibold px-3 py-1 rounded-full bg-green-200 flex-1 text-center";
  } else if (difficulty === "medium") {
    elements.difficultyIndicator.className =
      "text-xs font-semibold px-3 py-1 rounded-full bg-yellow-200 flex-1 text-center";
  } else {
    elements.difficultyIndicator.className =
      "text-xs font-semibold px-3 py-1 rounded-full bg-red-200 flex-1 text-center";
  }

  // Hide modal and start game
  hideModal("difficultyModal");
  initializeGame();
}

// Toggle modal visibility
function toggleModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal.style.display === "flex") {
    modal.style.display = "none";
  } else {
    modal.style.display = "flex";
  }
}

// Show modal
function showModal(modalId) {
  document.getElementById(modalId).style.display = "flex";
}

// Hide modal
function hideModal(modalId) {
  document.getElementById(modalId).style.display = "none";
}

// Show name setup modal
function showNameSetup() {
  elements.player1Name.value = gameState.players.player1;
  elements.player2Name.value = gameState.players.player2;
  showModal("nameSetupModal");
}

// Save player names
function savePlayerNames() {
  const name1 = elements.player1Name.value.trim();
  const name2 = elements.player2Name.value.trim();

  if (name1) gameState.players.player1 = name1;
  if (name2) gameState.players.player2 = name2;

  updatePlayerNames();
  hideModal("nameSetupModal");
}

// Update player name displays
function updatePlayerNames() {
  elements.player1NameDisplay.textContent = gameState.players.player1;
  elements.player2NameDisplay.textContent = gameState.players.player2;
  updatePlayerIndicator();
}

// Shuffle array using Fisher-Yates algorithm
function shuffleArray(array) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

// Generate box contents based on difficulty
function generateBoxContents() {
  const config = difficultyConfigs[gameState.difficulty];
  const contents = [];

  // Create box contents based on counts
  config.contents.forEach((item) => {
    for (let i = 0; i < item.count; i++) {
      contents.push({
        type: item.type,
        points: item.points,
        icon: item.icon,
      });
    }
  });

  return shuffleArray(contents);
}

// Initialize game board with square boxes
function initializeGame() {
  elements.gameBoard.innerHTML = "";

  // Generate and store box contents
  gameState.boxContents = generateBoxContents();

  // Create box elements - now with square aspect ratio
  gameState.boxContents.forEach((content, index) => {
    const box = document.createElement("button");
    box.className = "box";
    box.dataset.index = index;
    elements.gameBoard.appendChild(box);
  });

  updatePlayerIndicator();

  // // DEBUG: Auto-reveal all items on load WITHOUT triggering game logic
  // setTimeout(() => {
  //   document.querySelectorAll(".box").forEach((box, index) => {
  //     const content = gameState.boxContents[index];
  //     debugReveal(box, content);
  //   });
  // }, 300);
}

// //Helper Function to Reveal Treasures
// function debugReveal(box, content) {
//   box.classList.add("revealed");

//   const contentDiv = document.createElement("div");
//   contentDiv.className =
//     "content text-xl text-center flex items-center justify-center w-full h-full animate-reveal";

//   contentDiv.innerHTML = content.icon;
//   box.appendChild(contentDiv);
// }

// Reveal box content
function revealBox(box, content) {
  // Mark box as revealed and add content with animation
  box.classList.add("revealed");

  const contentDiv = document.createElement("div");
  contentDiv.className =
    "content text-xl text-center flex items-center justify-center w-full h-full animate-reveal";

  // Check if it's a bomb
  if (content.type === "bomb") {
    contentDiv.innerHTML = `<span class="bomb">${content.icon}</span>`;
    box.appendChild(contentDiv);

    // Determine other player
    const otherPlayer = gameState.currentPlayer === 1 ? 2 : 1;

    // Check if other player has 0 points
    if (gameState.scores[`player${otherPlayer}`] === 0) {
      endGameByBombDraw();
    } else {
      endGameByBomb(otherPlayer);
    }
    return;
  }

  contentDiv.innerHTML = content.icon;
  box.appendChild(contentDiv);

  // If it's a diamond, show the +10 points popup
  if (content.type === "diamond") {
    showPointsPopup(box, content.points);
  }

  // Update current player's score
  const currentPlayerKey = `player${gameState.currentPlayer}`;
  gameState.scores[currentPlayerKey] += content.points;
  elements[`${currentPlayerKey}Score`].textContent =
    gameState.scores[currentPlayerKey];

  // Increment revealed boxes counter
  gameState.revealedBoxes++;

  // Check if game is over
  if (gameState.revealedBoxes === gameState.totalBoxes) {
    endGame();
  } else {
    // Switch to other player
    gameState.currentPlayer = gameState.currentPlayer === 1 ? 2 : 1;
    updatePlayerIndicator();
  }
}

// Show points popup animation
function showPointsPopup(box, points) {
  const pointsPopup = document.createElement("div");
  pointsPopup.className = "points-popup animate-fadeUp";
  pointsPopup.textContent = `+${points}`;
  box.appendChild(pointsPopup);

  // Remove the points popup after animation completes
  setTimeout(() => {
    pointsPopup.remove();
  }, 1200);
}

// Update turn indicator
function updatePlayerIndicator() {
  const currentPlayerKey = `player${gameState.currentPlayer}`;
  const currentName = gameState.players[currentPlayerKey];
  elements.turnIndicator.textContent = `${currentName}'s Turn`;

  // Toggle active class to highlight current player
  if (gameState.currentPlayer === 1) {
    elements.player1Info.classList.add("active");
    elements.player2Info.classList.remove("active");
  } else {
    elements.player2Info.classList.add("active");
    elements.player1Info.classList.remove("active");
  }
}

// End game by bomb
function endGameByBomb(winner) {
  gameState.gameActive = false;

  const winnerName = gameState.players[`player${winner}`];
  const loserName = gameState.players[`player${winner === 1 ? 2 : 1}`];

  elements.winnerText.textContent = `💣 ${winnerName} Wins! ${loserName} hit a bomb! 💣`;

  // Display final scores
  elements.finalScores.innerHTML = `
                <p>${gameState.players.player1}: ${
    gameState.scores.player1
  } points</p>
                <p>${gameState.players.player2}: ${
    gameState.scores.player2
  } points</p>
                <p class="mt-2 font-bold">Difficulty: ${
                  gameState.difficulty.charAt(0).toUpperCase() +
                  gameState.difficulty.slice(1)
                }</p>
            `;

  showModal("gameOverModal");
  updateHighScores(winnerName, gameState.scores[`player${winner}`]);
}

// End game by bomb draw
function endGameByBombDraw() {
  gameState.gameActive = false;

  const currentPlayerName =
    gameState.players[`player${gameState.currentPlayer}`];
  const otherPlayerName =
    gameState.players[`player${gameState.currentPlayer === 1 ? 2 : 1}`];

  elements.winnerText.textContent = `🤝 It's a Draw! ${currentPlayerName} hit a bomb while ${otherPlayerName} has 0 points! 🤝`;

  // Display final scores
  elements.finalScores.innerHTML = `
                <p>${gameState.players.player1}: ${
    gameState.scores.player1
  } points</p>
                <p>${gameState.players.player2}: ${
    gameState.scores.player2
  } points</p>
                <p class="mt-2 font-bold">Difficulty: ${
                  gameState.difficulty.charAt(0).toUpperCase() +
                  gameState.difficulty.slice(1)
                }</p>
            `;

  showModal("gameOverModal");
  updateHighScores(gameState.players.player1, gameState.scores.player1);
  updateHighScores(gameState.players.player2, gameState.scores.player2);
}

// End game normally
function endGame() {
  gameState.gameActive = false;

  let winner = "";
  let winnerScore = 0;

  // Determine winner based on scores
  if (gameState.scores.player1 > gameState.scores.player2) {
    elements.winnerText.textContent = `🏆 ${gameState.players.player1} Wins! 🏆`;
    winner = gameState.players.player1;
    winnerScore = gameState.scores.player1;
  } else if (gameState.scores.player2 > gameState.scores.player1) {
    elements.winnerText.textContent = `🏆 ${gameState.players.player2} Wins! 🏆`;
    winner = gameState.players.player2;
    winnerScore = gameState.scores.player2;
  } else {
    elements.winnerText.textContent = "🤝 It's a Tie! 🤝";
    updateHighScores(gameState.players.player1, gameState.scores.player1);
    updateHighScores(gameState.players.player2, gameState.scores.player2);
  }

  // Display final scores
  elements.finalScores.innerHTML = `
                <p>${gameState.players.player1}: ${
    gameState.scores.player1
  } points</p>
                <p>${gameState.players.player2}: ${
    gameState.scores.player2
  } points</p>
                <p class="mt-2 font-bold">Difficulty: ${
                  gameState.difficulty.charAt(0).toUpperCase() +
                  gameState.difficulty.slice(1)
                }</p>
            `;

  showModal("gameOverModal");

  // Update high scores for winner (if there is one)
  if (winner) {
    updateHighScores(winner, winnerScore);
  }
}

// Reset game
function resetGame() {
  // Reset all game state variables
  gameState.currentPlayer = 1;
  gameState.scores.player1 = 0;
  gameState.scores.player2 = 0;
  gameState.revealedBoxes = 0;
  gameState.gameActive = true;
  gameState.firstGame = false;

  // Reset UI elements
  elements.player1Score.textContent = "0";
  elements.player2Score.textContent = "0";
  hideModal("gameOverModal");

  // Reinitialize the game board
  initializeGame();
}

// Get high scores from localStorage
function getHighScores() {
  const scores = localStorage.getItem("diamondHuntHighScores");
  return scores ? JSON.parse(scores) : [];
}

// Save high scores to localStorage
function saveHighScores(scores) {
  localStorage.setItem("diamondHuntHighScores", JSON.stringify(scores));
}

// Display high scores - now showing only the highest score
function displayHighScores() {
  const highScores = getHighScores();

  if (highScores.length === 0) {
    elements.highScoresList.innerHTML = "🏆 No high score";
    return;
  }

  // Find the highest score
  const highestScore = highScores.reduce(
    (max, score) => (score.score > max.score ? score : max),
    highScores[0]
  );

  // Clear existing content
  elements.highScoresList.innerHTML = "";

  // Create single high score display in one line
  const scoreDisplay = document.createElement("div");
  scoreDisplay.className = "single-line-high-score";
  scoreDisplay.innerHTML = `
                🏆 <span class="score-value">${highestScore.score} pts</span> <span class="player-name">${highestScore.name}</span>
            `;

  elements.highScoresList.appendChild(scoreDisplay);
}

// Update high scores
function updateHighScores(playerName, score) {
  const highScores = getHighScores();
  const newScore = {
    name: playerName,
    score: score,
    date: new Date().toISOString(),
  };

  // Add new score to the array
  highScores.push(newScore);

  // Save updated scores
  saveHighScores(highScores);
  displayHighScores();

  // // Check if this score made it to the top 1
  // const isNewHighScore =
  //   highScores[0].name === playerName && highScores[0].score === score;

  // Show notification for new high score only if it's not the first game
  if (isNewHighScore && !gameState.firstGame) {
    showHighScoreNotification(playerName, score);
  }
}

// Show high score notification
function showHighScoreNotification(playerName, score) {
  elements.highScoreMessage.textContent = `${playerName} achieved ${score} points!`;
  elements.highScoreNotification.classList.remove("hidden");
  elements.highScoreNotification.classList.remove("translate-x-full");

  // Add pulse animation to high scores bar
  document.getElementById("highScores").classList.add("animate-pulse-custom");

  // Hide notification after 5 seconds
  setTimeout(() => {
    elements.highScoreNotification.classList.add("translate-x-full");
    document
      .getElementById("highScores")
      .classList.remove("animate-pulse-custom");
  }, 5000);
}
