/* js/script.js
   Lógica do Quiz Corporativo — LG
   - Carregar perguntas
   - Controla o temporizador por questão
   - Avança automaticamente quando o tempo expira
   - Registra respostas, mostra resultado e lista de erros
   - Funciona localmente (offline)
*/

/* ===================== CONFIGURAÇÃO ===================== */
/* Tempo padrão por questão exibido em segundos.
 o valor real é lido do input #timePerQuestion antes de iniciar.
*/
const DEFAULT_TIME_PER_QUESTION = 25;

/* salvar as respostas no localStorage para teste local.
*/
const ENABLE_LOCAL_SAVE = true;

/* ===================== DADOS DO QUIZ ===================== */
/* Lista de questões (10), com 5 alternativas cada (A–E).
   Cada objeto: { question (texto da pergunta), options (lista de alternativas): [A,B,C,D,E], answer (respostas): 'A'|'B'|'C'|'D'|'E' }
*/
const QUESTIONS = [
  {
    question: "A LG foi originalmente fundada com outro nome. Qual era o nome original da empresa?",
    options: [
      "Lucky Star",
      "GoldStar",
      "GoldWave",
      "LuckySun",
      "RedStar"
    ],
    answer: "B"
  },
  {
    question: "O slogan global da LG, frequentemente associado à marca, é:",
    options: [
      "Smart Life, Smart World",
      "We Connect the Future",
      "Life’s Good",
      "Technology for All",
      "Make Things Happen"
    ],
    answer: "C"
  },
  {
    question: "A tecnologia OLED, muito utilizada em TVs LG, é conhecida principalmente por:",
    options: [
      "Utilizar lâmpadas fluorescentes internas",
      "Ter baixa durabilidade em telas pequenas",
      "Permitir pixels que se iluminam individualmente",
      "Ser mais pesada que LCD",
      "Não oferecer preto profundo"
    ],
    answer: "C"
  },
  {
    question: "A LG possui uma plataforma de inteligência artificial integrada a seus aparelhos. O nome dessa plataforma é:",
    options: [
      "SmartAI",
      "InnoVision",
      "LG ThinkHome",
      "LG ThinQ",
      "HomeIA"
    ],
    answer: "D"
  },
  {
    question: "Em qual país a LG foi fundada?",
    options: [
      "Japão",
      "Coreia do Sul",
      "China",
      "Taiwan",
      "Singapura"
    ],
    answer: "B"
  },
  {
    question: "A LG atua em vários setores. Qual destes NÃO é uma área de atuação reconhecida da marca?",
    options: [
      "Eletrodomésticos",
      "Eletrônicos de consumo",
      "Petroquímica",
      "Telecomunicações",
      "Fabricação de automóveis de luxo"
    ],
    answer: "E"
  },
  {
    question: "A fusão que originou a LG envolveu duas empresas coreanas. Quais eram elas?",
    options: [
      "GoldStar e Lucky Chemical",
      "Lucky Electronics e StarTech",
      "LG Mobile e GoldStar",
      "LuckyTech e StarVision",
      "LuckyStar e TechPlus"
    ],
    answer: "A"
  },
  {
    question: "Qual é um exemplo de produto da LG que utiliza inteligência artificial para otimizar o uso do aparelho?",
    options: [
      "Micro-ondas com ajuste mecânico",
      "TV que apenas troca canais manualmente",
      "Geladeira ThinQ que sugere organização interna",
      "Aspirador comum sem sensores",
      "Fogão a gás básico"
    ],
    answer: "C"
  },
  {
    question: "Sobre a cultura organizacional da LG, um de seus focos estratégicos é:",
    options: [
      "Reduzir completamente o uso de tecnologia digital",
      "Priorizar apenas o mercado asiático",
      "Investir em inovação e experiência do usuário",
      "Abandonar pesquisas de IA",
      "Atuar apenas com produtos de baixo custo"
    ],
    answer: "C"
  },
  {
    question: "Em monitores e TVs, a LG é mundialmente reconhecida por liderar qual segmento tecnológico?",
    options: [
      "LCD com lâmpada halógena",
      "QLED exclusivo",
      "OLED e painéis de alto contraste",
      "Tubos CRT avançados",
      "Monitores apenas de 60Hz"
    ],
    answer: "C"
  }
];

/* ===================== ELEMENTOS DO DOM ===================== */
const introScreen = document.getElementById('intro');
const quizScreen = document.getElementById('quiz');
const resultScreen = document.getElementById('result');

const startBtn = document.getElementById('startBtn');
const timeInput = document.getElementById('timePerQuestion');

const timerDisplay = document.getElementById('timerDisplay');
const currentIndexEl = document.getElementById('currentIndex');
const questionCard = document.getElementById('questionCard');
const questionText = document.getElementById('questionText');
const answersForm = document.getElementById('answersForm');

const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const submitBtn = document.getElementById('submitBtn');

const scoreText = document.getElementById('scoreText');
const wrongList = document.getElementById('wrongList');
const restartBtn = document.getElementById('restartBtn');
const downloadBtn = document.getElementById('downloadBtn');

/* ===================== ESTADO DO QUIZ ===================== */
let currentIndex = 0; // 0-based
let userAnswers = new Array(QUESTIONS.length).fill(null); // 'A'..'E' or null
let timer = null;
let timeLeft = DEFAULT_TIME_PER_QUESTION;

/* ===================== FUNÇÕES AUXILIARES ===================== */

/**
 * formata segundos em mm:ss
 * @param {number} seconds
 * @returns {string}
 */
function formatTime(seconds){
  const mm = String(Math.floor(seconds/60)).padStart(2,'0');
  const ss = String(seconds%60).padStart(2,'0');
  return `${mm}:${ss}`;
}

/**
 * troca a tela atual do quiz e esconde todas as outras, mostrando apenas a tela escolhida
 * @param {HTMLElement} el
 */
function showScreen(el){
  [introScreen, quizScreen, resultScreen].forEach(s => s.classList.remove('active'));
  el.classList.add('active');
}

/* ===================== LÓGICA DE EXIBIÇÃO ===================== */

 /* renderiza a pergunta atual na tela */
function renderQuestion(){
  const qObj = QUESTIONS[currentIndex];
  // atualiza o número e o texto da pergunta
  currentIndexEl.textContent = (currentIndex+1) + '';
  questionText.textContent = qObj.question;

  // atualiza a classe de background (q-bg-1 - q-bg-10)
  questionCard.className = 'question-card q-bg-' + (currentIndex+1);

  // limpa alternativas e constrói as novas alternativas (A - E)
  answersForm.innerHTML = '';

  const optionLabels = ['A','B','C','D','E'];
  qObj.options.forEach((optText, i) => {
    const label = document.createElement('label');
    label.className = 'answer';
    label.setAttribute('data-option', optionLabels[i]);

    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'answer';
    radio.value = optionLabels[i];
    radio.id = 'opt_' + optionLabels[i];

    // se o usuário já respondeu, marcar
    if(userAnswers[currentIndex] === optionLabels[i]){
      radio.checked = true;
    }

    const spanLetter = document.createElement('span');
    spanLetter.style.fontWeight = '700';
    spanLetter.style.width = '22px';
    spanLetter.textContent = optionLabels[i] + ')';

    const spanText = document.createElement('span');
    spanText.textContent = optText;

    label.appendChild(radio);
    label.appendChild(spanLetter);
    label.appendChild(spanText);

    // clique no label também seleciona o radio (clique mais fácil)
    label.addEventListener('click', () => {
      // marcar o radio 
      radio.checked = true;

      const correct = qObj.answer; // resposta correta 
      const user = label.getAttribute('data-option'); // alternativa escolhida pelo usuário

      saveAnswer(user);

      // pega todas as alternativas
      const allLabels = answersForm.querySelectorAll('.answer');

      // desativa todas as alternativas
      allLabels.forEach(lb => {
        lb.style.pointerEvents = "none";
        // resetar cores anteriores
        lb.classList.remove('correct', 'wrong');
      });

      // marca visualmente a correta de verde
      allLabels.forEach(lb => {
        const opt = lb.getAttribute('data-option');
        if (opt === correct) {
          lb.classList.add('correct');
        }
      });

      // se o usuario errou marcar a escolhida como vermelho
      if (user !== correct) {
        label.classList.add('wrong');
      }
    });

    answersForm.appendChild(label);
  });

  // atualiza estado dos botões prev/next
  prevBtn.disabled = (currentIndex === 0);
  nextBtn.disabled = (currentIndex === QUESTIONS.length - 1);

  // resetar o timer para a pergunta atual
  resetTimer();
}

/**
 * aalva a resposta do usuário localmente no array
 * @param {string} letter - 'A'..'E'
 */
function saveAnswer(letter){
  userAnswers[currentIndex] = letter;
  if (ENABLE_LOCAL_SAVE){
    localStorage.setItem('lg_quiz_answers', JSON.stringify(userAnswers));
  }
}

/* ===================== TEMPORIZADOR ===================== */

/**
 * inicializa o temporizador com n segundos
 * @param {number} seconds
 */
function startTimer(seconds){
  stopTimer();
  timeLeft = seconds;
  timerDisplay.textContent = formatTime(timeLeft);
  timer = setInterval(() => {
    timeLeft--;
    timerDisplay.textContent = formatTime(timeLeft);
    if (timeLeft <= 0){
      // quando o tempo esgotar avançar automaticamente
      stopTimer();
      handleTimeExpired();
    }
  }, 1000);
}

/**
 * para o temporizador atual
 */
function stopTimer(){
  if (timer !== null){
    clearInterval(timer);
    timer = null;
  }
}

/**
 * reinicia o temporizador usando o tempo do usuário ou o padrão.
 */
function resetTimer(){
  const configured = parseInt(document.getElementById('timePerQuestion').value, 10);
  const timePerQuestion = Number.isInteger(configured) && configured >=5 ? configured : DEFAULT_TIME_PER_QUESTION;
  startTimer(timePerQuestion);
}

/**
 * quando o tempo expirar em uma pergunta:
 * - avança para a próxima pergunta (se ainda tiver)
 * - ou finaliza o quiz automaticamente se for a última
 */
function handleTimeExpired(){
  // marcar como nulo se não responder
  // se não for a última pergunta avança para a próxima, se for a última finaliza o quiz
  if (currentIndex < QUESTIONS.length - 1){
    currentIndex++;
    renderQuestion();
  } else {
    // se o timer zerar vai para a próxima pergunta 
    finalizeQuiz();
  }
}

/* ===================== NAVEGAÇÃO ===================== */

prevBtn.addEventListener('click', () => {
  // para o temporizador enquanto acontece a troca de questão
  stopTimer();
  if (currentIndex > 0){
    currentIndex--;
    renderQuestion();
  }
});

nextBtn.addEventListener('click', () => {
  // salva a resposta selecionada 
  const selected = answersForm.answer ? answersForm.answer.value : null;
  if (selected) saveAnswer(selected);

  stopTimer();
  if (currentIndex < QUESTIONS.length - 1){
    currentIndex++;
    renderQuestion();
  }
});

submitBtn.addEventListener('click', () => {
  // funciona para que a resposta marcada seja salva antes de calcular o resultado final 
  const selected = answersForm.answer ? answersForm.answer.value : null;
  if (selected) saveAnswer(selected);

  // confirmação simples para a finalização do quiz 
  if (confirm('Deseja finalizar e enviar o quiz agora?')) {
    finalizeQuiz();
  }
});

/* ===================== FINALIZAÇÃO E RESULTADO ===================== */

/**
 * Calcula a pontuação e apresenta a tela de resultado e lista de erros
 */
function finalizeQuiz(){
  stopTimer();

  // Calcula os acertos totais
  let correctCount = 0;
  const wrongs = [];

  QUESTIONS.forEach((q, idx) => {
    const userA = userAnswers[idx];
    if (userA && userA.toUpperCase() === q.answer.toUpperCase()){
      correctCount++;
    } else {
      wrongs.push({
        index: idx + 1,
        question: q.question,
        correct: q.answer,
        user: userA || '(sem resposta)',
        correctText: q.options['ABCDE'.indexOf(q.answer)]
      });
    }
  });

  // Exibe o resultado
  scoreText.textContent = `Você marcou ${correctCount} / ${QUESTIONS.length}`;
  wrongList.innerHTML = '';
  if (wrongs.length === 0){
    const li = document.createElement('li');
    li.textContent = 'Parabéns — todas as respostas corretas!';
    wrongList.appendChild(li);
  } else {
    wrongs.forEach(w => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>Q${w.index}:</strong> sua resposta: <em>${w.user}</em> — correta: <em>${w.correct} (${w.correctText})</em>`;
      wrongList.appendChild(li);
    });
  }

  // salva o resultado no localStorage
  if (ENABLE_LOCAL_SAVE){
    const resultObj = {
      date: new Date().toISOString(),
      score: correctCount,
      total: QUESTIONS.length,
      answers: userAnswers
    };
    localStorage.setItem('lg_quiz_result', JSON.stringify(resultObj));
  }

  showScreen(resultScreen);
}

/* ===================== BOTÕES DA TELA DE RESULTADO ===================== */

restartBtn.addEventListener('click', () => {
  // resetar estado
  userAnswers = new Array(QUESTIONS.length).fill(null);
  currentIndex = 0;
  if (ENABLE_LOCAL_SAVE){
    localStorage.removeItem('lg_quiz_answers');
    localStorage.removeItem('lg_quiz_result');
  }
  showScreen(introScreen);
});

downloadBtn.addEventListener('click', () => {
  // faz o download das respostas em JSON 
  const payload = {
    date: new Date().toISOString(),
    questionsCount: QUESTIONS.length,
    answers: userAnswers
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'respostas_quiz_lg.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

/* ===================== INÍCIO DO QUIZ ===================== */

startBtn.addEventListener('click', () => {
  // ler o tempo por questão
  const configured = parseInt(timeInput.value, 10);
  const timePerQuestion = Number.isInteger(configured) && configured >=5 ? configured : DEFAULT_TIME_PER_QUESTION;
  // salva o valor do temporizados no input
  timeInput.value = timePerQuestion;

  // reseta os dados
  userAnswers = new Array(QUESTIONS.length).fill(null);
  currentIndex = 0;

  // esconde a intro e mostra o quiz
  showScreen(quizScreen);

  // renderizar a primeira pergunta e iniciar contador
  renderQuestion();

  // pré-carregar as imagens
  preloadImages();
});

/* ===================== PRELOAD DE IMAGENS ===================== */

/**
 * pré-carrega as imagens e melhora a troca de fundo entre as questões.
 */
function preloadImages(){
  for (let i = 1; i <= QUESTIONS.length; i++){
    const img = new Image();
    img.src = `imagens/q${i}.jpg`;
  }
}

/* ===================== RESTAURAR PROGRESSO (OPCIONAL) ===================== */

// window.addEventListener('load', () => {
//   const saved = localStorage.getItem('lg_quiz_answers');
//   if (saved){
//     try {
//       const arr = JSON.parse(saved);
//       if (Array.isArray(arr) && arr.length === QUESTIONS.length){
//         userAnswers = arr;
//       }
//     } catch(e){ /* ignore */ }
//   }
// });

/* ===================== ACESSIBILIDADE E TECLAS ===================== */
/* tecla Enter para avançar para próxima (opcional) */
document.addEventListener('keydown', (e) => {
  if (!quizScreen.classList.contains('active')) return;
  if (e.key === 'Enter'){
    e.preventDefault();
    nextBtn.click();
  }
});