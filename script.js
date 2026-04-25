document.addEventListener("DOMContentLoaded", async () => {

    // ============================
    // LOAD JSON
    // ============================
    let questions = [];

    try {
        const res = await fetch('./data.json');
        questions = await res.json();
        console.log("Loaded questions:", questions.length);
    } catch (err) {
        alert("Failed to load data.json");
        console.error(err);
        return;
    }

    // ============================
    // STATE
    // ============================
    let filteredQuestions = [];
    let currentIndex = 0;
    let score = 0;
    let selectedOption = null;
    let selectedModule = null;
    let currentMode = null;

    const moduleSelect = document.getElementById('module-select');
    const actionBtn = document.getElementById('action-btn');

    // ============================
    // AUDIO
    // ============================
    const correctSound = new Audio('./sounds/correct.mp3');
    const wrongSound = new Audio('./sounds/wrong.mp3');

    document.body.addEventListener('click', () => {
        correctSound.load();
        wrongSound.load();
    }, { once: true });

    // ============================
    // NAVIGATION
    // ============================
    function showScreen(id) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(id).classList.add('active');
    }

    window.returnToMenu = function () {
        showScreen('menu-screen');
        moduleSelect.style.display = 'none';
    }

    // ============================
    // START QUIZ
    // ============================
    window.startQuiz = function (mode) {
        currentMode = mode;

        if (mode === 'module') {
            moduleSelect.style.display = 'block';
            return;
        }

        loadQuiz();
    }

    // ============================
    // MODULE SELECT
    // ============================
    moduleSelect.addEventListener('change', function () {
        selectedModule = this.value;
        if (!selectedModule) return;
        loadQuiz();
    });

    // ============================
    // LOAD QUIZ
    // ============================
    function loadQuiz() {
        if (currentMode === 'module') {
            filteredQuestions = questions.filter(q =>
                String(q.module) === String(selectedModule)
            );
        } else {
            filteredQuestions = [...questions];
        }

        if (filteredQuestions.length === 0) {
            alert("No questions found for this module");
            return;
        }

        currentIndex = 0;
        score = 0;

        showScreen('quiz-screen');
        loadQuestion();
    }

    // ============================
    // LOAD QUESTION
    // ============================
    function loadQuestion() {
        selectedOption = null;

        const q = filteredQuestions[currentIndex];

        document.getElementById('question-text').textContent = q.question;

        const grid = document.getElementById('options-grid');
        grid.innerHTML = '';

        q.options.forEach((opt, index) => {
            const div = document.createElement('div');
            div.className = 'option-card';
            div.textContent = opt.text; // ✅ FIXED

            div.onclick = () => selectOption(div, index);

            grid.appendChild(div);
        });

        updateProgress();

        actionBtn.classList.add('disabled');
        actionBtn.disabled = true;
        actionBtn.textContent = 'Check';
    }

    // ============================
    // SELECT OPTION
    // ============================
    function selectOption(element, index) {
        document.querySelectorAll('.option-card').forEach(el => el.classList.remove('selected'));

        element.classList.add('selected');
        selectedOption = index;

        actionBtn.classList.remove('disabled');
        actionBtn.disabled = false;
    }

    // ============================
    // ACTION BUTTON
    // ============================
    actionBtn.onclick = () => {
        if (actionBtn.textContent === 'Check') {
            checkAnswer();
            actionBtn.textContent = 'Next';
        } else {
            nextQuestion();
        }
    };

    // ============================
    // CHECK ANSWER (UPDATED)
    // ============================
    function checkAnswer() {
        const q = filteredQuestions[currentIndex];
        const options = document.querySelectorAll('.option-card');

        options.forEach((optEl, i) => {
            const optData = q.options[i];

            if (optData.isCorrect) {
                optEl.classList.add('correct');
            }

            if (i === selectedOption && !optData.isCorrect) {
                optEl.classList.add('wrong');
            }
        });

        if (q.options[selectedOption].isCorrect) {
            score++;
            playSound(correctSound);
            triggerConfetti();
            vibrate(100);
        } else {
            playSound(wrongSound);
            vibrate([200, 100, 200]);
        }
    }

    // ============================
    // NEXT QUESTION
    // ============================
    function nextQuestion() {
        currentIndex++;

        if (currentIndex >= filteredQuestions.length) {
            showScreen('results-screen');
            document.getElementById('score-text').textContent =
                `${score} / ${filteredQuestions.length}`;
        } else {
            loadQuestion();
        }
    }

    // ============================
    // PROGRESS
    // ============================
    function updateProgress() {
        const progress = (currentIndex / filteredQuestions.length) * 100;
        document.getElementById('progress-bar').style.width = progress + '%';
    }

    // ============================
    // CONFETTI
    // ============================
    function triggerConfetti() {
        for (let i = 0; i < 25; i++) {
            const conf = document.createElement('div');
            conf.className = 'confetti';

            conf.style.left = Math.random() * 100 + 'vw';
            conf.style.background = `hsl(${Math.random()*360},100%,50%)`;

            document.body.appendChild(conf);
            setTimeout(() => conf.remove(), 1000);
        }
    }

    // ============================
    // SOUND
    // ============================
    function playSound(audio) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
    }

    // ============================
    // VIBRATION
    // ============================
    function vibrate(pattern) {
        if (navigator.vibrate) navigator.vibrate(pattern);
    }

    // ============================
    // COPY
    // ============================
    window.copyToLLM = function () {
        const q = filteredQuestions[currentIndex];
        const text = `${q.question}\n${q.options.map(o => o.text).join('\n')}`;
        navigator.clipboard.writeText(text);
    };

});