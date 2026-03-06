      // Audio Context for sound generation
      let audioContext = null;
      let musicPlaying = false;
      let soundEnabled = true;
      let musicInterval = null;
      let musicGainNode = null;

      // Game State
      let gameMode = "ai"; // 'ai' or '2player'
      let difficulty = "easy"; // Default to easy
      let currentPlayer = 1; // 1 for Player/Human, 2 for AI/Player2
      let player1Score = 0;
      let player2Score = 0;
      let tugPosition = 50; // 0-100, 50 is center
      let timer = 120; // 2 minutes in seconds
      let timerInterval = null;
      let gameActive = false;
      let currentQuestion = null;
      let answerLock = false; // Prevent multiple answers
      let aiTimeout = null; // Store AI timeout to clear if needed

      // Difficulty settings
      const difficultySettings = {
        easy: {
          name: "Easy",
          responseTime: 2000, // 2 seconds
          accuracy: 0.3, // 30% correct
          description: "Easy: AI thinks 2s, 30% accuracy",
        },
        medium: {
          name: "Medium",
          responseTime: 1500, // 1.5 seconds
          accuracy: 0.6, // 60% correct
          description: "Medium: AI thinks 1.5s, 60% accuracy",
        },
        hard: {
          name: "Hard",
          responseTime: 800, // 0.8 seconds
          accuracy: 0.9, // 90% correct
          description: "Hard: AI thinks 0.8s, 90% accuracy",
        },
      };

      // DOM Elements
      const mainMenu = document.getElementById("mainMenu");
      const gameScreen = document.getElementById("gameScreen");
      const winnerPopup = document.getElementById("winnerPopup");
      const winnerText = document.getElementById("winnerText");
      const timerDisplay = document.getElementById("timer");
      const player1ScoreDisplay = document.getElementById("player1Score");
      const player2ScoreDisplay = document.getElementById("player2Score");
      const team1 = document.getElementById("team1");
      const team2 = document.getElementById("team2");
      const settingsPanel = document.getElementById("settingsPanel");
      const difficultyInfo = document.getElementById("difficultyInfo");
      const turnIndicator = document.getElementById("turnIndicator");
      const aiThinking = document.getElementById("aiThinking");
      const tugElement = document.getElementById("tugPosition");
      const questionText = document.getElementById("questionText");
      const options = document.querySelectorAll(".option-btn");
      const musicIcon = document.getElementById("musicIcon");
      const musicText = document.getElementById("musicText");
      const soundIcon = document.getElementById("soundIcon");
      const soundText = document.getElementById("soundText");

      // Initialize Audio Context
      function initAudio() {
        if (!audioContext) {
          audioContext = new (
            window.AudioContext || window.webkitAudioContext
          )();
        }
        if (audioContext.state === "suspended") {
          audioContext.resume();
        }
      }

      // Sound Effects
      function playSound(type) {
        if (!soundEnabled || !audioContext) return;

        initAudio();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        switch (type) {
          case "correct":
            // Elegant correct sound - like a harp
            oscillator.type = "sine";
            oscillator.frequency.setValueAtTime(
              523.25,
              audioContext.currentTime,
            ); // C5
            oscillator.frequency.setValueAtTime(
              659.25,
              audioContext.currentTime + 0.1,
            ); // E5
            oscillator.frequency.setValueAtTime(
              783.99,
              audioContext.currentTime + 0.2,
            ); // G5
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(
              0.01,
              audioContext.currentTime + 0.3,
            );
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.3);
            break;

          case "wrong":
            // Gentle wrong sound
            oscillator.type = "sine";
            oscillator.frequency.setValueAtTime(440, audioContext.currentTime); // A4
            oscillator.frequency.exponentialRampToValueAtTime(
              220,
              audioContext.currentTime + 0.2,
            ); // A3
            gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(
              0.01,
              audioContext.currentTime + 0.25,
            );
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.25);
            break;

          case "win":
            // Triumphant fanfare in Bach style
            oscillator.type = "sine";
            const notes = [
              523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 523.25,
            ];
            notes.forEach((freq, i) => {
              oscillator.frequency.setValueAtTime(
                freq,
                audioContext.currentTime + i * 0.15,
              );
            });
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(
              0.01,
              audioContext.currentTime + 1.0,
            );
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 1.0);
            break;

          case "turn":
            // Soft baroque-style notification
            oscillator.type = "sine";
            oscillator.frequency.setValueAtTime(
              659.25,
              audioContext.currentTime,
            );
            oscillator.frequency.setValueAtTime(
              523.25,
              audioContext.currentTime + 0.05,
            );
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(
              0.01,
              audioContext.currentTime + 0.1,
            );
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.1);
            break;
        }
      }

      // Bach's Minuet in G Major - First few bars
      function startMusic() {
        if (musicPlaying) return;
        musicPlaying = true;
        musicIcon.className = "fas fa-music music-note";
        musicText.textContent = "Music: On";

        if (!audioContext) {
          initAudio();
        }

        // Create a gain node for volume control
        musicGainNode = audioContext.createGain();
        musicGainNode.gain.value = 0.12; // Soft classical volume
        musicGainNode.connect(audioContext.destination);

        // Bach's Minuet in G Major (BWV Anh. 114) - First 8 bars
        // This is one of Bach's most famous and recognizable melodies
        const bachMinuet = [
          // Bar 1 - G major
          { note: 392.0, duration: 0.4 }, // G4
          { note: 440.0, duration: 0.4 }, // A4
          { note: 493.88, duration: 0.4 }, // B4
          { note: 523.25, duration: 0.4 }, // C5

          // Bar 2
          { note: 587.33, duration: 0.6 }, // D5
          { note: 493.88, duration: 0.2 }, // B4
          { note: 523.25, duration: 0.4 }, // C5
          { note: 587.33, duration: 0.4 }, // D5

          // Bar 3
          { note: 659.25, duration: 0.6 }, // E5
          { note: 523.25, duration: 0.2 }, // C5
          { note: 587.33, duration: 0.4 }, // D5
          { note: 659.25, duration: 0.4 }, // E5

          // Bar 4
          { note: 698.46, duration: 0.6 }, // F5
          { note: 587.33, duration: 0.2 }, // D5
          { note: 659.25, duration: 0.4 }, // E5
          { note: 698.46, duration: 0.4 }, // F5

          // Bar 5 - Descending pattern
          { note: 783.99, duration: 0.6 }, // G5
          { note: 698.46, duration: 0.2 }, // F5
          { note: 659.25, duration: 0.4 }, // E5
          { note: 587.33, duration: 0.4 }, // D5

          // Bar 6
          { note: 523.25, duration: 0.6 }, // C5
          { note: 493.88, duration: 0.2 }, // B4
          { note: 523.25, duration: 0.4 }, // C5
          { note: 587.33, duration: 0.4 }, // D5

          // Bar 7
          { note: 659.25, duration: 0.4 }, // E5
          { note: 698.46, duration: 0.4 }, // F5
          { note: 783.99, duration: 0.4 }, // G5
          { note: 880.0, duration: 0.4 }, // A5

          // Bar 8 - Resolution
          { note: 783.99, duration: 1.0 }, // G5
          { note: 0, duration: 0.4 }, // Brief rest
          { note: 392.0, duration: 0.4 }, // G4 (start of next phrase)
        ];

        // Function to play the melody with proper timing
        function playBach() {
          if (!musicPlaying || !audioContext) return;

          let timeOffset = 0;
          bachMinuet.forEach((note) => {
            setTimeout(() => {
              if (musicPlaying && audioContext) {
                if (note.note > 0) {
                  // Use different oscillators for harmony-like effect
                  const oscillator1 = audioContext.createOscillator();
                  const oscillator2 = audioContext.createOscillator();
                  const gainNode1 = audioContext.createGain();
                  const gainNode2 = audioContext.createGain();

                  // Main melody - flute-like sound
                  oscillator1.type = "sine";
                  oscillator1.frequency.value = note.note;

                  // Soft harmony a fifth above - very Baroque
                  oscillator2.type = "sine";
                  oscillator2.frequency.value = note.note * 1.5; // Perfect fifth

                  oscillator1.connect(gainNode1);
                  oscillator2.connect(gainNode2);
                  gainNode1.connect(musicGainNode);
                  gainNode2.connect(musicGainNode);

                  // Gentle volume envelope
                  gainNode1.gain.setValueAtTime(0.08, audioContext.currentTime);
                  gainNode1.gain.exponentialRampToValueAtTime(
                    0.01,
                    audioContext.currentTime + note.duration,
                  );

                  gainNode2.gain.setValueAtTime(0.04, audioContext.currentTime); // Softer harmony
                  gainNode2.gain.exponentialRampToValueAtTime(
                    0.005,
                    audioContext.currentTime + note.duration,
                  );

                  oscillator1.start();
                  oscillator1.stop(audioContext.currentTime + note.duration);
                  oscillator2.start();
                  oscillator2.stop(audioContext.currentTime + note.duration);
                }
              }
            }, timeOffset * 1000);
            timeOffset += note.duration;
          });
        }

        if (musicInterval) clearInterval(musicInterval);

        // Play the Bach minuet
        playBach();

        // Loop the melody every 12 seconds (approx length of the phrase)
        musicInterval = setInterval(() => {
          if (musicPlaying && audioContext) {
            playBach();
          }
        }, 12000); // Loop every 12 seconds
      }

      function stopMusic() {
        musicPlaying = false;
        musicIcon.className = "fas fa-music";
        musicText.textContent = "Music Off";
        if (musicInterval) {
          clearInterval(musicInterval);
          musicInterval = null;
        }
      }

      function toggleMusic() {
        initAudio();
        if (musicPlaying) {
          stopMusic();
        } else {
          startMusic();
        }
      }

      function toggleSound() {
        soundEnabled = !soundEnabled;
        if (soundEnabled) {
          soundIcon.className = "fas fa-volume-up";
          soundText.textContent = "Sound On";
        } else {
          soundIcon.className = "fas fa-volume-mute";
          soundText.textContent = "Sound Off";
        }
      }

      // Update Turn Display
      function updateTurnDisplay() {
        if (gameMode === "ai") {
          if (currentPlayer === 1) {
            turnIndicator.textContent = "✨ Your Turn! Answer quickly! ✨";
            turnIndicator.style.display = "block";
            aiThinking.classList.remove("show");
            team1.classList.add("active");
            team2.classList.remove("active");
          } else {
            turnIndicator.style.display = "none";
            aiThinking.classList.add("show");
            team1.classList.remove("active");
            team2.classList.add("active");
          }
        } else {
          turnIndicator.style.display = "block";
          aiThinking.classList.remove("show");
          if (currentPlayer === 1) {
            turnIndicator.textContent = "🎮 Player 1's Turn! 🎮";
            team1.classList.add("active");
            team2.classList.remove("active");
          } else {
            turnIndicator.textContent = "🎮 Player 2's Turn! 🎮";
            team1.classList.remove("active");
            team2.classList.add("active");
          }
          playSound("turn");
        }
      }

      // Generate Math Question based on difficulty
      function generateQuestion() {
        let num1, num2, operation, answer, options;

        switch (difficulty) {
          case "easy":
            num1 = Math.floor(Math.random() * 10) + 1;
            num2 = Math.floor(Math.random() * 10) + 1;
            operation = Math.random() > 0.5 ? "+" : "-";
            break;
          case "medium":
            num1 = Math.floor(Math.random() * 20) + 1;
            num2 = Math.floor(Math.random() * 20) + 1;
            const ops = ["+", "-", "×"];
            operation = ops[Math.floor(Math.random() * ops.length)];
            break;
          case "hard":
            num1 = Math.floor(Math.random() * 50) + 1;
            num2 = Math.floor(Math.random() * 50) + 1;
            const opsHard = ["+", "-", "×", "÷"];
            operation = opsHard[Math.floor(Math.random() * opsHard.length)];
            break;
        }

        switch (operation) {
          case "+":
            answer = num1 + num2;
            break;
          case "-":
            if (num1 < num2) [num1, num2] = [num2, num1];
            answer = num1 - num2;
            break;
          case "×":
            answer = num1 * num2;
            break;
          case "÷":
            num2 = num2 || 1;
            answer = Math.round(num1 / num2);
            num1 = answer * num2; // Make it exact
            break;
        }

        // Generate wrong options
        let wrongOptions = new Set();
        while (wrongOptions.size < 3) {
          let offset = Math.floor(Math.random() * 3) + 1;
          if (difficulty === "hard") offset = Math.floor(Math.random() * 5) + 2;
          let wrong = answer + (Math.random() > 0.5 ? offset : -offset);
          if (wrong > 0 && wrong !== answer) {
            wrongOptions.add(wrong);
          }
        }

        options = [answer, ...wrongOptions];
        // Shuffle options
        for (let i = options.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [options[i], options[j]] = [options[j], options[i]];
        }

        return {
          text: `${num1} ${operation} ${num2} = ?`,
          answer: answer,
          options: options,
        };
      }

      // Display New Question
      function displayNewQuestion() {
        if (!gameActive) return;

        // Clear any pending AI timeout
        if (aiTimeout) {
          clearTimeout(aiTimeout);
          aiTimeout = null;
        }

        answerLock = false;
        currentQuestion = generateQuestion();
        questionText.textContent = currentQuestion.text;

        options.forEach((btn, index) => {
          btn.textContent = currentQuestion.options[index];
          btn.classList.remove("correct", "wrong");
          btn.disabled = false;
        });

        updateTurnDisplay();

        // If it's AI mode and it's AI's turn
        if (gameMode === "ai" && currentPlayer === 2) {
          // Clear any existing timeout
          if (aiTimeout) clearTimeout(aiTimeout);

          // Set new timeout for AI to answer
          aiTimeout = setTimeout(() => {
            if (gameActive && currentPlayer === 2 && !answerLock) {
              aiMove();
            }
          }, difficultySettings[difficulty].responseTime);
        }
      }

      // Check Answer
      function checkAnswer(selectedIndex) {
        if (!gameActive || answerLock) return;

        // Clear any pending AI timeout
        if (aiTimeout) {
          clearTimeout(aiTimeout);
          aiTimeout = null;
        }

        answerLock = true;
        const selectedBtn = options[selectedIndex];
        const selectedValue = parseInt(selectedBtn.textContent);
        const isCorrect = selectedValue === currentQuestion.answer;

        // Visual feedback
        selectedBtn.classList.add(isCorrect ? "correct" : "wrong");

        // Disable all options
        options.forEach((btn) => (btn.disabled = true));

        // Play sound
        playSound(isCorrect ? "correct" : "wrong");

        // Update tug position based on who answered
        if (gameMode === "ai") {
          // Against AI - Player's turn
          if (currentPlayer === 1) {
            if (isCorrect) {
              tugPosition = Math.max(0, tugPosition - 8);
              player1Score++;
            } else {
              tugPosition = Math.min(100, tugPosition + 5);
            }
            // Switch to AI's turn
            currentPlayer = 2;
          }
        } else {
          // 2 Player mode
          if (currentPlayer === 1) {
            if (isCorrect) {
              tugPosition = Math.max(0, tugPosition - 8);
              player1Score++;
            } else {
              tugPosition = Math.min(100, tugPosition + 5);
            }
            currentPlayer = 2;
          } else {
            if (isCorrect) {
              tugPosition = Math.min(100, tugPosition + 8);
              player2Score++;
            } else {
              tugPosition = Math.max(0, tugPosition - 5);
            }
            currentPlayer = 1;
          }
        }

        // Update displays
        updateScores();
        tugElement.style.left = tugPosition + "%";

        // Check for winner
        if (tugPosition <= 0) {
          endGame("player1");
        } else if (tugPosition >= 100) {
          endGame(gameMode === "ai" ? "ai" : "player2");
        } else {
          // Update turn display
          updateTurnDisplay();

          // Next question after delay
          setTimeout(displayNewQuestion, 1000);
        }
      }

      // AI Move
      function aiMove() {
        if (
          !gameActive ||
          gameMode !== "ai" ||
          currentPlayer !== 2 ||
          answerLock
        )
          return;

        answerLock = true;

        // Get current difficulty settings
        const settings = difficultySettings[difficulty];

        // AI decides based on accuracy setting
        const correct = Math.random() < settings.accuracy;

        // Find the correct answer index
        let correctIndex = -1;
        options.forEach((btn, index) => {
          if (parseInt(btn.textContent) === currentQuestion.answer) {
            correctIndex = index;
          }
        });

        // Visual feedback for AI's choice
        if (correctIndex !== -1) {
          options[correctIndex].classList.add(correct ? "correct" : "wrong");
        }

        // Disable all options
        options.forEach((btn) => (btn.disabled = true));

        // Play sound
        playSound(correct ? "correct" : "wrong");

        if (correct) {
          // AI correct - pull towards AI (right)
          tugPosition = Math.min(100, tugPosition + 8);
          player2Score++;
        } else {
          // AI wrong - pull towards player (left)
          tugPosition = Math.max(0, tugPosition - 5);
        }

        // Update displays
        updateScores();
        tugElement.style.left = tugPosition + "%";

        // Check for winner
        if (tugPosition <= 0) {
          endGame("player1");
        } else if (tugPosition >= 100) {
          endGame("ai");
        } else {
          // Switch back to player's turn
          currentPlayer = 1;

          // Next question after delay
          setTimeout(displayNewQuestion, 1000);
        }
      }

      // Timer Functions
      function startTimer() {
        timer = 120;
        updateTimerDisplay();

        timerInterval = setInterval(() => {
          if (!gameActive) return;

          timer--;
          updateTimerDisplay();

          if (timer <= 0) {
            endGame("timeout");
          }
        }, 1000);
      }

      function updateTimerDisplay() {
        const minutes = Math.floor(timer / 60);
        const seconds = timer % 60;
        timerDisplay.textContent = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
      }

      // Update Scores
      function updateScores() {
        if (gameMode === "ai") {
          player1ScoreDisplay.textContent = `You: ${player1Score}`;
          player2ScoreDisplay.textContent = `AI: ${player2Score}`;
        } else {
          player1ScoreDisplay.textContent = `P1: ${player1Score}`;
          player2ScoreDisplay.textContent = `P2: ${player2Score}`;
        }
      }

      // End Game
      function endGame(winner) {
        gameActive = false;
        clearInterval(timerInterval);

        // Clear any pending AI timeout
        if (aiTimeout) {
          clearTimeout(aiTimeout);
          aiTimeout = null;
        }

        let winnerMessage = "";
        switch (winner) {
          case "player1":
            winnerMessage =
              gameMode === "ai"
                ? "🎉 You Win! Magnificent! 🎉"
                : "🎉 Player 1 Wins! 🎉";
            playSound("win");
            break;
          case "player2":
            winnerMessage =
              gameMode === "ai"
                ? "🤖 AI Wins! Well played! 🤖"
                : "🎉 Player 2 Wins! 🎉";
            playSound("win");
            break;
          case "ai":
            winnerMessage = "🤖 AI Wins! Better luck next time! 🤖";
            playSound("win");
            break;
          case "timeout":
            if (tugPosition < 40) {
              winnerMessage =
                gameMode === "ai"
                  ? "⏰ You Win by Timeout! ⏰"
                  : "⏰ Player 1 Wins by Timeout! ⏰";
            } else if (tugPosition > 60) {
              winnerMessage =
                gameMode === "ai"
                  ? "⏰ AI Wins by Timeout! ⏰"
                  : "⏰ Player 2 Wins by Timeout! ⏰";
            } else {
              winnerMessage = "🤝 It's a Tie! Great game!🤝";
            }
            break;
        }

        winnerText.textContent = winnerMessage;
        winnerPopup.classList.add("show");

        // Hide AI thinking indicator
        aiThinking.classList.remove("show");
      }

      // Set Difficulty
      function setDifficulty(level) {
        difficulty = level;

        // Update active button
        document.querySelectorAll(".difficulty-btn").forEach((btn) => {
          btn.classList.remove("active");
        });
        event.target.classList.add("active");

        // Update difficulty info
        difficultyInfo.textContent = difficultySettings[level].description;

        // If game is active in AI mode, update the display
        if (gameActive && gameMode === "ai") {
          updateTurnDisplay();
        }
      }

      // Start Game
      function startGame(mode) {
        gameMode = mode;
        gameActive = true;
        currentPlayer = 1;
        player1Score = 0;
        player2Score = 0;
        tugPosition = 50;
        answerLock = false;

        // Clear any pending AI timeout
        if (aiTimeout) {
          clearTimeout(aiTimeout);
          aiTimeout = null;
        }

        // Update UI
        mainMenu.style.display = "none";
        gameScreen.style.display = "block";

        if (mode === "ai") {
          // Set default difficulty to easy
          difficulty = "easy";

          team2.innerHTML = '<i class="fas fa-robot"></i> AI';
          settingsPanel.style.display = "block";
          player2ScoreDisplay.textContent = "AI: 0";

          // Make sure easy is active by default
          document.querySelectorAll(".difficulty-btn").forEach((btn) => {
            btn.classList.remove("active");
            if (btn.classList.contains("easy")) {
              btn.classList.add("active");
            }
          });
          difficultyInfo.textContent = difficultySettings.easy.description;

          player1ScoreDisplay.textContent = "You: 0";
        } else {
          team2.innerHTML = '<i class="fas fa-user"></i> Player 2';
          settingsPanel.style.display = "none";
          player2ScoreDisplay.textContent = "P2: 0";
          player1ScoreDisplay.textContent = "P1: 0";
        }

        // Reset displays
        tugElement.style.left = "50%";

        // Start timer
        startTimer();

        // Display first question
        displayNewQuestion();

        // Start music
        initAudio();
        startMusic();
      }

      // Reset Game
      function resetGame() {
        gameActive = false;
        clearInterval(timerInterval);

        // Clear any pending AI timeout
        if (aiTimeout) {
          clearTimeout(aiTimeout);
          aiTimeout = null;
        }

        startGame(gameMode);
      }

      // Return to Menu
      function returnToMenu() {
        gameActive = false;
        clearInterval(timerInterval);

        // Clear any pending AI timeout
        if (aiTimeout) {
          clearTimeout(aiTimeout);
          aiTimeout = null;
        }

        stopMusic();
        mainMenu.style.display = "block";
        gameScreen.style.display = "none";
        winnerPopup.classList.remove("show");
      }

      // Show Instructions
      function showInstructions() {
        alert(
          " 🎮Math Tug of War - Instructions 🎮\n\n" +
            "✨ HOW TO PLAY:\n" +
            "• Answer math questions correctly to pull the rope!\n" +
            "• Correct answer = pull 8% towards your side\n" +
            "• Wrong answer = pull 5% towards opponent\n" +
            "• First to pull the marker completely to their side wins!\n\n" +
            "🤖 VS AI MODE:\n" +
            "• Easy: AI is slow and often wrong\n" +
            "• Medium: Balanced challenge\n" +
            "• Hard: Fast and accurate AI\n\n" +
            "👥 2 PLAYERS MODE:\n" +
            "• Take turns answering questions\n" +
            "• Pass the device between players\n\n" +
            "🎵 BACKGROUND MUSIC:\n" +
            "• J.S. Bach - Minuet in G Major\n" +
            "• One of the most famous classical pieces\n" +
            "• Perfect for focused mathematical thinking\n\n" +
            "⏰ 2-minute time limit per match\n\n" +
            "🎉 Good luck and enjoy the music! 🎉",
        );
      }

      // Initialize
      document.addEventListener(
        "click",
        function () {
          initAudio();
        },
        { once: true },
      );

      // Set default difficulty on load
      window.onload = function () {
        // Ensure easy is active by default
        document.querySelectorAll(".difficulty-btn").forEach((btn) => {
          btn.classList.remove("active");
          if (btn.classList.contains("easy")) {
            btn.classList.add("active");
          }
        });
        difficultyInfo.textContent = difficultySettings.easy.description;
      };
