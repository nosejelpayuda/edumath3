// script.js
// Lógica unificada para Buscador (Search), Copiar Fórmula y Minijuego (Quiz)

const DATA_URL = 'data/temas.json'; // RUTA SIMPLE porque data/ está al lado

let TEMAS = []; // Temas cargados desde el JSON

// --- 1. Lógica del Buscador (search.html) y Función Copiar ---

if (document.getElementById('q')) {
  // Solo se ejecuta en la página search.html
  const input = document.getElementById('q');
  const btnClear = document.getElementById('btnClear');
  const info = document.getElementById('info');
  const count = document.getElementById('count');
  const results = document.getElementById('results');

  // Función para "normalizar" texto: minúsculas, sin tildes, sin caracteres raros
  function normalizar(texto) {
    return (texto || '')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\u00f1\s:-]+/g, ' ');
  }

  // Buscar en los campos tema, descripcion y palabras_clave
  function buscarTemas(consulta) {
    const tokens = normalizar(consulta).split(/\s+/).filter(Boolean);
    if (!tokens.length) return []; // Si no hay tokens, no hay búsqueda

    return TEMAS.map((t) => {
      const textoBuscable = normalizar(
        [t.tema, t.descripcion, (t.palabras_clave || []).join(' ')].join(' ')
      );

      let puntaje = 0;
      for (const token of tokens) {
        if (textoBuscable.includes(token)) {
          puntaje++;
        }
      }

      return { tema: t, puntaje };
    })
    .filter(item => item.puntaje > 0) // Solo incluir si el puntaje es mayor que 0
    .sort((a, b) => b.puntaje - a.puntaje)
    .map(item => item.tema);
  }

  // Función creativa: Copiar fórmula al portapapeles
  function copiarFormula(formula, btn) {
    navigator.clipboard.writeText(formula)
      .then(() => {
        btn.textContent = '¡Copiado!';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = 'Copiar';
          btn.classList.remove('copied');
        }, 1500);
      })
      .catch(err => {
        console.error('Error al copiar: ', err);
        alert('Error al copiar la fórmula. Intenta manualmente.');
      });
  }

  // Mostrar resultados en la página (incluye botón de Copiar)
  function mostrarResultados(lista) {
    results.innerHTML = '';

    if (!lista.length) {
      count.textContent = '0 resultados';
      results.innerHTML = '<p class="muted small">No se encontraron temas para esa búsqueda.</p>';
      return;
    }

    count.textContent = `${lista.length} resultado(s)`;

    const html = lista.map((t) => {
      const formulas = (t.formulas || []).map(f => {
        // Agrega un botón de copiar a cada fórmula
        return `
          <li>
            <code>${f}</code> 
            <button class="btn-copy" data-formula="${f}">Copiar</button>
          </li>
        `;
      }).join('');

      return `
        <article class="result-card">
          <div class="result-img">
            ${
              t.imagen
                ? `<img src="${t.imagen}" alt="Imagen de ${t.tema}">`
                : '<span>Sin imagen</span>'
            }
          </div>
          <div class="result-body">
            <h2>${t.tema}</h2>
            <div class="tema-cat">${t.categoria || 'Matemáticas'}</div>
            <p>${t.descripcion || ''}</p>
            ${
              formulas
                ? `<ul>${formulas}</ul>`
                : ''
            }
          </div>
        </article>
      `;
    }).join('');

    results.innerHTML = html;

    // Asignar eventos a los nuevos botones de copiar
    results.querySelectorAll('.btn-copy').forEach(btn => {
      btn.addEventListener('click', () => {
        copiarFormula(btn.dataset.formula, btn);
      });
    });
  }

  // Actualizar búsqueda cuando el usuario escribe
  let timer = null;
  function manejarCambio() {
    const valor = input.value.trim();

    // MODIFICACIÓN CLAVE: Si el valor está vacío, limpia los resultados
    if (!valor) {
      results.innerHTML = ''; // Limpiar la lista de resultados
      count.textContent = 'Escribe para buscar…';
      info.textContent = 'No se muestran resultados hasta que escribas algo.';
      return; // Detener la función aquí si no hay valor de búsqueda
    }

    info.textContent = '';
    const encontrados = buscarTemas(valor);
    mostrarResultados(encontrados);
  }

  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(manejarCambio, 150);
  });

  btnClear.addEventListener('click', () => {
    input.value = '';
    manejarCambio();
    input.focus();
  });
}

// --- 2. Minijuego Interactivo (Quiz - quiz.html) ---

const QUIZ_QUESTIONS = [
  // Temas Básicos
  {
    question: "¿Cuál es la suma de los ángulos interiores de **cualquier** triángulo?",
    options: ["90°", "180°", "270°", "360°"],
    answer: "180°",
    tema: "Triángulos"
  },
  {
    question: "¿Cómo se llama el punto de intersección de las **medianas** de un triángulo?",
    options: ["Circuncentro", "Ortocentro", "Baricentro", "Incentro"],
    answer: "Baricentro",
    tema: "Rectas Notables"
  },
  // Temas Intermedios
  {
    question: "Según el Teorema de Pitágoras, ¿qué se le opone al ángulo recto en un triángulo rectángulo?",
    options: ["Cateto adyacente", "Cateto opuesto", "Hipotenusa", "Radio"],
    answer: "Hipotenusa",
    tema: "Teorema de Pitágoras"
  },
  {
    question: "¿Qué representa la variable **m** en la ecuación de la recta **y = mx + b**?",
    options: ["Intercepto en y", "Longitud", "Pendiente", "Radio"],
    answer: "Pendiente",
    tema: "Ecuación de la Recta"
  },
  // Temas Avanzados
  {
    question: "En Cálculo, un **Límite de una función** describe el valor al que se acerca la función cuando su variable de entrada se acerca a:",
    options: ["Cero", "La derivada", "Un valor específico", "Infinito"],
    answer: "Un valor específico",
    tema: "Límites de Funciones"
  },
  {
    question: "¿Cuál es la longitud de la hipotenusa de un triángulo rectángulo cuyos catetos miden 3 y 4?",
    options: ["7", "9", "5", "12"],
    answer: "5",
    tema: "Teorema de Pitágoras"
  },
  {
    question: "El punto de intersección de las **mediatrices** de un triángulo se llama:",
    options: ["Baricentro", "Ortocentro", "Incentro", "Circuncentro"],
    answer: "Circuncentro",
    tema: "Rectas Notables"
  }
];

if (document.getElementById('quiz-container')) {
  let currentQuestionIndex = 0;
  let score = 0;
  let questionsToAsk = [];

  const quizContainer = document.getElementById('quiz-container');
  const startButton = document.getElementById('start-quiz-btn');

  function startQuiz() {
    // Mezclar y tomar un número limitado de preguntas (e.g., las primeras 5 o 7)
    // Usamos .slice(0, 7) para tomar 7 preguntas de la lista de 7 disponibles (o más si crecen)
    questionsToAsk = QUIZ_QUESTIONS.sort(() => Math.random() - 0.5).slice(0, 7); 
    currentQuestionIndex = 0;
    score = 0;
    loadQuestion();
  }

  function loadQuestion() {
    if (currentQuestionIndex >= questionsToAsk.length) {
      showResults();
      return;
    }

    const q = questionsToAsk[currentQuestionIndex];
    const optionsHtml = q.options.map((option) => `
      <button class="quiz-option" data-answer="${option}">${option}</button>
    `).join('');

    quizContainer.innerHTML = `
      <div class="card quiz-question">
        <p class="small muted">Pregunta ${currentQuestionIndex + 1} de ${questionsToAsk.length} | Tema: ${q.tema}</p>
        <h2>${q.question}</h2>
        <div class="quiz-options">${optionsHtml}</div>
        <div id="feedback" class="quiz-feedback"></div>
        <button id="next-question-btn" class="btn-primary" style="display:none;">Siguiente Pregunta</button>
      </div>
    `;

    document.querySelectorAll('.quiz-option').forEach(button => {
      button.addEventListener('click', handleAnswer);
    });

    document.getElementById('next-question-btn').addEventListener('click', () => {
      currentQuestionIndex++;
      loadQuestion();
    });
  }

  function handleAnswer(event) {
    const selectedButton = event.target;
    const userAnswer = selectedButton.dataset.answer;
    const correctAnswer = questionsToAsk[currentQuestionIndex].answer;
    const feedback = document.getElementById('feedback');
    const nextButton = document.getElementById('next-question-btn');

    // Deshabilitar todas las opciones
    document.querySelectorAll('.quiz-option').forEach(btn => {
      btn.disabled = true;
      if (btn.dataset.answer === correctAnswer) {
        btn.classList.add('correct');
      }
    });

    if (userAnswer === correctAnswer) {
      score++;
      feedback.textContent = "¡Correcto! ✅ Muy bien, sigue así.";
    } else {
      selectedButton.classList.add('incorrect');
      feedback.textContent = `Incorrecto. ❌ La respuesta correcta era: ${correctAnswer}.`;
    }
    
    // Mostrar botón de siguiente
    nextButton.style.display = 'block';
  }

  function showResults() {
    let resultMessage = '';
    const percentage = (score / questionsToAsk.length) * 100;
    
    if (percentage >= 80) {
      resultMessage = `¡Excelente! 🌟 Has demostrado un **dominio total** de la geometría y álgebra. Sigue practicando.`;
    } else if (percentage >= 50) {
      resultMessage = `¡Muy bien! 👍 Has acertado ${score} de ${questionsToAsk.length}. Revisa los temas que te costaron.`;
    } else {
      resultMessage = `Puedes mejorar. Necesitas repasar los temas. ¡Vuelve al buscador y **aprende las fórmulas**!`;
    }

    quizContainer.innerHTML = `
      <div class="card quiz-question">
        <h2>Resultados del Quiz</h2>
        <p class="lead">Obtuviste **${score} respuestas correctas** de ${questionsToAsk.length}.</p>
        <p>${resultMessage}</p>
        <button id="restart-quiz-btn" class="btn-primary">Intentar de Nuevo</button>
        <a href="search.html" class="btn-primary" style="margin-left: 10px;">Volver a los Temas</a>
      </div>
    `;
    
    document.getElementById('restart-quiz-btn').addEventListener('click', startQuiz);
  }

  // Inicializar al hacer clic en el botón de inicio
  if (startButton) {
    startButton.addEventListener('click', startQuiz);
  }
}

// --- 3. Carga del JSON (Común) ---

fetch(DATA_URL)
  .then(resp => {
    if (!resp.ok) {
      throw new Error('No se pudo cargar el archivo JSON');
    }
    return resp.json();
  })
  .then(data => {
    TEMAS = data;
    console.log('Temas cargados y Quiz listo.');
    // MODIFICACIÓN ADICIONAL: NO llamar a manejarCambio aquí, ya que no queremos que se muestre todo al cargar la página
    // Solo si el usuario recarga la página con un término ya escrito en la URL, lo cual no aplica aquí
    
    // Dejo el código anterior comentado solo para referencia:
    /*
    if (document.getElementById('q') && document.getElementById('q').value) {
      manejarCambio();
    }
    */
  })
  .catch(err => {
    console.error('Error cargando temas.json:', err);
  });