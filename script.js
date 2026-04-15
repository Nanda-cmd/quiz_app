import { fetchQuizQuestions } from "./ai.js";

const startBtn = document.getElementById("startBtn");
const topicInput = document.getElementById("topicInput");
const numInput = document.getElementById("numInput");
const timeInput = document.getElementById("timeInput");

const setupScreen = document.getElementById("setupScreen");
const quizScreen = document.getElementById("quizScreen");
const resultScreen = document.getElementById("resultScreen");
const loader = document.getElementById("loader");

const questionText = document.getElementById("questionText");
const optionsEl = document.getElementById("options");
const timerEl = document.getElementById("timer");
const scoreText = document.getElementById("scoreText");

const historyList = document.getElementById("historyList");

let questions = [];
let index = 0;
let score = 0;
let timer;
let timeLeft;


loadHistory();

startBtn.onclick = async () => {
  const topic = topicInput.value;
  const num = numInput.value;
  timeLeft = timeInput.value;

  if (!topic || !num || !timeLeft) {
    alert("Fill all fields");
    return;
  }

  setupScreen.style.display = "none";
  loader.style.display = "block";

  questions = await fetchQuizQuestions(topic, num);

  loader.style.display = "none";

  if (!questions.length) {
    alert("API failed");
    location.reload();
    return;
  }

  quizScreen.style.display = "block";

  index = 0;
  score = 0;

  showQuestion();
};


function showQuestion() {
  clearInterval(timer);

  const q = questions[index];

  questionText.innerText = q.question;
  optionsEl.innerHTML = "";

  q.options.forEach(opt => {
    const btn = document.createElement("button");
    btn.innerText = opt;
    btn.onclick = () => selectAnswer(opt, q.answer);
    optionsEl.appendChild(btn);
  });

  startTimer();
}


function startTimer() {
  let t = timeLeft;

  timerEl.innerText = "Time: " + t;

  timer = setInterval(() => {
    t--;
    timerEl.innerText = "Time: " + t;

    if (t === 0) {
      clearInterval(timer);
      nextQuestion();
    }
  }, 1000);
}

function selectAnswer(selected, correct) {
  if (selected === correct) score++;
  nextQuestion();
}


function nextQuestion() {
  index++;

  if (index >= questions.length) {
    endQuiz();
  } else {
    showQuestion();
  }
}


function endQuiz() {
  quizScreen.style.display = "none";
  resultScreen.style.display = "block";

  scoreText.innerText = `Score: ${score}/${questions.length}`;

  const history = JSON.parse(localStorage.getItem("quizHistory")) || [];

  history.push({
    topic: topicInput.value,
    score: `${score}/${questions.length}`,
    date: new Date().toLocaleString()
  });

  localStorage.setItem("quizHistory", JSON.stringify(history));

  loadHistory();
}


function loadHistory() {
  const history = JSON.parse(localStorage.getItem("quizHistory")) || [];

  historyList.innerHTML = "";

  history.forEach(item => {
    const li = document.createElement("li");
    li.innerText = `${item.topic} - ${item.score} (${item.date})`;
    historyList.appendChild(li);
  });
}