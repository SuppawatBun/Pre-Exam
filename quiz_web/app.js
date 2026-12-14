// ข้อสอบวิทยาศาสตร์ ป.2 หน่วยที่ 4: แสงในชีวิตประจำวัน และ ชีวิตพืช

let currentSubject = '';
let currentQuestions = [];
let currentQuestionIndex = 0;
let userAnswers = [];
let startTime = null;
let timerInterval = null;

const subjectConfig = {
    light: {
        name: 'แสงในชีวิตประจำวัน',
        questions: typeof lightQuestions !== 'undefined' ? lightQuestions : [],
        class: 'light'
    },
    plant: {
        name: 'ชีวิตพืช',
        questions: typeof plantQuestions !== 'undefined' ? plantQuestions : [],
        class: 'plant'
    }
};

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

function startExam(subject) {
    currentSubject = subject;
    currentQuestions = [...subjectConfig[subject].questions];
    currentQuestionIndex = 0;
    userAnswers = new Array(currentQuestions.length).fill(null);

    const subjectTitle = document.getElementById('subject-title');
    subjectTitle.textContent = subjectConfig[subject].name;
    subjectTitle.className = 'subject-badge ' + subjectConfig[subject].class;

    document.querySelector('.score-total').textContent = `/${currentQuestions.length}`;

    startTime = new Date();
    startTimer();
    createQuestionDots();
    showScreen('exam-screen');
    loadQuestion(0);
}

function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        const elapsed = Math.floor((new Date() - startTime) / 1000);
        const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
        const seconds = (elapsed % 60).toString().padStart(2, '0');
        document.getElementById('timer').textContent = `⏱️ ${minutes}:${seconds}`;
    }, 1000);
}

function stopTimer() {
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
}

function createQuestionDots() {
    const dotsContainer = document.getElementById('question-dots');
    dotsContainer.innerHTML = '';
    currentQuestions.forEach((_, i) => {
        const dot = document.createElement('div');
        dot.className = 'dot';
        dot.textContent = i + 1;
        dot.onclick = () => loadQuestion(i);
        dotsContainer.appendChild(dot);
    });
    updateDots();
}

function updateDots() {
    document.querySelectorAll('.dot').forEach((dot, index) => {
        dot.classList.remove('current', 'answered');
        if (index === currentQuestionIndex) dot.classList.add('current');
        if (userAnswers[index] !== null) dot.classList.add('answered');
    });
}

function loadQuestion(index) {
    currentQuestionIndex = index;
    const question = currentQuestions[index];

    document.getElementById('progress-text').textContent = `ข้อ ${index + 1}/${currentQuestions.length}`;
    document.getElementById('progress-fill').style.width = `${((index + 1) / currentQuestions.length) * 100}%`;
    document.getElementById('prev-btn').disabled = index === 0;
    document.getElementById('next-btn').disabled = index === currentQuestions.length - 1;

    const container = document.getElementById('question-container');
    container.innerHTML = `
        <div class="question-number">ข้อที่ ${index + 1}</div>
        <div class="question-text">${question.question}</div>
        <div class="choices">
            ${question.choices.map((choice, i) => `
                <div class="choice ${userAnswers[index] === i ? 'selected' : ''}" onclick="selectAnswer(${i})">
                    <span class="choice-letter">${String.fromCharCode(65 + i)}</span>
                    <span class="choice-text">${choice}</span>
                </div>
            `).join('')}
        </div>
    `;

    updateDots();
}

function selectAnswer(choiceIndex) {
    userAnswers[currentQuestionIndex] = choiceIndex;
    loadQuestion(currentQuestionIndex);
}

function prevQuestion() {
    if (currentQuestionIndex > 0) loadQuestion(currentQuestionIndex - 1);
}

function nextQuestion() {
    if (currentQuestionIndex < currentQuestions.length - 1) loadQuestion(currentQuestionIndex + 1);
}

function submitExam() {
    const unanswered = userAnswers.filter(a => a === null).length;
    if (unanswered > 0) {
        const ok = window.confirm(`ยังมีคำถามที่ยังไม่ได้ตอบ ${unanswered} ข้อ\nต้องการส่งคำตอบหรือไม่?`);
        if (!ok) return;
    }

    stopTimer();

    let correctCount = 0;
    currentQuestions.forEach((q, i) => {
        if (userAnswers[i] === q.answer) correctCount++;
    });

    const timeSpent = Math.floor((new Date() - startTime) / 1000);
    const minutes = Math.floor(timeSpent / 60);
    const seconds = timeSpent % 60;

    showResult(correctCount, minutes, seconds);
}

function showResult(score, minutes, seconds) {
    const percent = Math.round((score / currentQuestions.length) * 100);

    document.getElementById('score-number').textContent = score;
    document.getElementById('score-percent').textContent = `${percent}%`;
    document.getElementById('time-spent').textContent = `⏱️ เวลาที่ใช้: ${minutes} นาที ${seconds} วินาที`;

    let message = '', title = '';
    if (percent >= 80) { title = '🎉 ยอดเยี่ยมมาก!'; message = 'เก่งมากเลย! เข้าใจเนื้อหาดีมาก'; }
    else if (percent >= 60) { title = '👍 ดีมาก!'; message = 'ทำได้ดี พยายามต่อไปนะ'; }
    else if (percent >= 40) { title = '💪 พอใช้'; message = 'ต้องฝึกฝนเพิ่มเติมอีกนิด ลองอ่านคำอธิบายในเฉลยนะ'; }
    else { title = '📚 ต้องพยายามเพิ่ม'; message = 'ลองทบทวนบทเรียนแล้วทำใหม่นะ'; }

    document.getElementById('result-title').textContent = title;
    document.getElementById('score-message').textContent = message;

    const scoreCircle = document.getElementById('score-circle');
    if (percent >= 80) scoreCircle.style.background = 'linear-gradient(135deg, #4CAF50, #8BC34A)';
    else if (percent >= 60) scoreCircle.style.background = 'linear-gradient(135deg, #2196F3, #03A9F4)';
    else if (percent >= 40) scoreCircle.style.background = 'linear-gradient(135deg, #FF9800, #FFC107)';
    else scoreCircle.style.background = 'linear-gradient(135deg, #f44336, #E91E63)';

    showScreen('result-screen');
}

function reviewAnswers() {
    const container = document.getElementById('review-container');
    container.innerHTML = '';

    currentQuestions.forEach((q, i) => {
        const userAnswer = userAnswers[i];
        const isCorrect = userAnswer === q.answer;

        const item = document.createElement('div');
        item.className = `review-item ${isCorrect ? 'correct' : 'incorrect'}`;

        let choicesHtml = '';
        q.choices.forEach((choice, ci) => {
            let choiceClass = '', icon = '';
            if (ci === q.answer) { choiceClass = 'correct-answer'; icon = '✅'; }
            else if (ci === userAnswer && !isCorrect) { choiceClass = 'user-wrong'; icon = '❌'; }
            choicesHtml += `<div class="review-choice ${choiceClass}"><span class="icon">${icon}</span><span>${String.fromCharCode(65 + ci)}. ${choice}</span></div>`;
        });

        item.innerHTML = `
            <div class="review-question">
                <strong>ข้อ ${i + 1}:</strong> ${q.question}
                ${isCorrect ? '<span style="color: #4CAF50; margin-left: 10px;">✓ ถูกต้อง</span>' : '<span style="color: #f44336; margin-left: 10px;">✗ ผิด</span>'}
            </div>
            <div class="review-choices">${choicesHtml}</div>
            <div class="review-explanation"><strong>💡 คำอธิบาย:</strong> ${q.explanation}</div>
        `;

        container.appendChild(item);
    });

    showScreen('review-screen');
}

function backToResult() { showScreen('result-screen'); }
function retryExam() { startExam(currentSubject); }
function goHome() { stopTimer(); showScreen('home-screen'); }

document.addEventListener('DOMContentLoaded', () => {
    showScreen('home-screen');
});
