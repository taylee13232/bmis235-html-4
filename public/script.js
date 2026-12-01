const STORAGE_KEY = "study-buddy-material";
const fileInput = document.querySelector("#guide-file");
const materialStatus = document.querySelector("#material-status");
const materialName = document.querySelector("#material-name");
const clearMaterialButton = document.querySelector("#clear-material");
const notesDialog = document.querySelector("#notes-dialog");
const notesInput = document.querySelector("#notes-input");
const notesMessage = document.querySelector("#notes-message");
const examSection = document.querySelector("#practice-exams");
const examSetup = document.querySelector("#exam-setup");
const questionPanel = document.querySelector("#exam-question-panel");
const resultsPanel = document.querySelector("#exam-results");
const examError = document.querySelector("#exam-error");
const answerError = document.querySelector("#answer-error");
const nextQuestionButton = document.querySelector("#next-question");
const timerElement = document.querySelector("#exam-timer");
let savedMaterial = null;
let currentExam = null;
let timerInterval = null;

function showMaterial(name, text = "", kind = "file") {
  const material = { name, text, kind };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(material));
  } catch (error) {
    notesMessage.textContent = "This browser couldn't save the material. Try a smaller set of notes.";
    return false;
  }
  renderMaterial(material);
  return true;
}

function renderMaterial(material) {
  savedMaterial = material;
  materialName.textContent = material.text
    ? `${material.name} · ready to use`
    : `${material.name} · text extraction is not available for this file type`;
  materialStatus.classList.add("has-material");
  clearMaterialButton.hidden = false;
  updateExamSourceNote();
  updateGameSourceLabel();
}

function updateExamSourceNote() {
  const hasText = Boolean(savedMaterial?.text?.trim());
  document.querySelector("#start-notes-exam").disabled = !hasText;
  document.querySelector("#exam-source-note").textContent = hasText
    ? "Note-based questions check exact wording from your pasted notes or .txt/.html file. This is a simple in-browser text check, not AI, and does not test understanding. For concept questions, try the sample HTML exam."
    : "Add pasted notes or a .txt/.html file to make a local wording-check exam. PDF/Word text extraction and AI question generation are not connected in this version. You can try the sample HTML exam now.";
}

function updateGameSourceLabel() {
  const hasPersonalMaterial = Boolean(savedMaterial?.text?.trim());
  document.querySelector("#games-source-title").textContent = hasPersonalMaterial
    ? "Sample HTML practice"
    : "Sample HTML practice · built from the sample study guide";
  document.querySelector("#games-source-description").textContent = hasPersonalMaterial
    ? "These games use the sample HTML study guide, not your saved notes. Your material is not processed or sent to AI."
    : "No study material has been added yet, so these activities use examples from the sample HTML study guide.";
}

function loadSavedMaterial() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) renderMaterial(JSON.parse(saved));
  } catch (error) {
    materialName.textContent = "Saved study material couldn't be read. Add it again to continue.";
  }
  updateExamSourceNote();
  updateGameSourceLabel();
}

document.querySelector("#open-notes").addEventListener("click", () => {
  notesMessage.textContent = "";
  notesInput.value = "";
  notesDialog.showModal();
  notesInput.focus();
});

document.querySelector("#cancel-notes").addEventListener("click", () => notesDialog.close());

document.querySelector("#save-notes").addEventListener("click", () => {
  const text = notesInput.value.trim();
  if (!text) {
    notesMessage.textContent = "Add some notes before saving.";
    notesInput.focus();
    return;
  }
  if (showMaterial("Pasted class notes", text, "notes")) notesDialog.close();
});

fileInput.addEventListener("change", async () => {
  const file = fileInput.files?.[0];
  if (!file) return;
  const readableTextFile = /\.(txt|html?)$/i.test(file.name);
  let text = "";
  if (readableTextFile) {
    try {
      text = await file.text();
    } catch (error) {
      materialName.textContent = `Couldn't read ${file.name}. Try pasting the notes instead.`;
      fileInput.value = "";
      return;
    }
  }
  showMaterial(file.name, text, "file");
});

clearMaterialButton.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  savedMaterial = null;
  materialName.textContent = "No study material added yet";
  materialStatus.classList.remove("has-material");
  clearMaterialButton.hidden = true;
  fileInput.value = "";
  updateExamSourceNote();
  updateGameSourceLabel();
});

const sampleQuestions = [
  {
    type: "Multiple choice",
    prompt: "What does HTML primarily describe?",
    options: ["The meaning and structure of web content", "The visual styling of a page", "The behavior of a web server", "The file format for images"],
    correctIndex: 0,
    explanation: "HTML uses elements to describe the meaning and structure of content. CSS controls presentation, and JavaScript adds behavior."
  },
  {
    type: "True or false",
    prompt: "The <head> element contains document information, while the <body> contains visible page content.",
    options: ["True", "False"],
    correctIndex: 0,
    explanation: "The head contains information such as the page title and metadata. The body contains the page's visible content."
  },
  {
    type: "Multiple choice",
    prompt: "Which element creates a link to another page?",
    options: ["<a>", "<img>", "<li>", "<section>"],
    correctIndex: 0,
    explanation: "The <a> (anchor) element creates a link. Its href attribute specifies the destination."
  },
  {
    type: "True or false",
    prompt: "An informative image should have useful alt text describing its purpose.",
    options: ["True", "False"],
    correctIndex: 0,
    explanation: "Useful alt text communicates an informative image's purpose to people who cannot see it."
  },
  {
    type: "Multiple choice",
    prompt: "Which list element is used for each item in an ordered or unordered list?",
    options: ["<li>", "<ol>", "<ul>", "<table>"],
    correctIndex: 0,
    explanation: "Each list item belongs in an <li> element. <ol> and <ul> are the containers for ordered and unordered lists."
  },
  {
    type: "True or false",
    prompt: "Tables are the recommended way to arrange the visual layout of a web page.",
    options: ["True", "False"],
    correctIndex: 1,
    explanation: "Tables are for tabular data, not page layout. CSS is used to arrange page content."
  },
  {
    type: "Multiple choice",
    prompt: "How do you explicitly connect a <label> to a form control?",
    options: ["Give the label's for and the control's id the same value", "Put the label after the form", "Use href on both elements", "Add a title to the page"],
    correctIndex: 0,
    explanation: "A label's for value should match the form control's id, so the label identifies that control."
  },
  {
    type: "True or false",
    prompt: "A <th> element is used for a table header cell.",
    options: ["True", "False"],
    correctIndex: 0,
    explanation: "<th> marks a table header cell, while <td> marks a data cell."
  },
  {
    type: "Multiple choice",
    prompt: "Which statement about a basic HTML document is correct?",
    options: ["The body contains the page content", "The head must contain every heading", "The doctype is a CSS rule", "An img element must wrap text"],
    correctIndex: 0,
    explanation: "The body contains the page content. The doctype tells the browser to use modern HTML."
  },
  {
    type: "True or false",
    prompt: "The <!doctype html> declaration tells a browser to use modern HTML.",
    options: ["True", "False"],
    correctIndex: 0,
    explanation: "The doctype declaration tells the browser to use modern HTML rather than an older rendering mode."
  }
];

const matchingPairs = [
  { term: "HTML", definition: "A language that describes the meaning and structure of web content." },
  { term: "href", definition: "An attribute that specifies where a link should go." },
  { term: "Alt text", definition: "A text description that communicates the purpose of an informative image." },
  { term: "Ordered list", definition: "A list whose items follow a meaningful sequence." },
  { term: "Table", definition: "A structure for displaying data in rows and columns, not for page layout." },
  { term: "Form label", definition: "Text associated with a control using a matching for and id value." }
];

const triviaQuestions = [
  {
    question: "What is the main purpose of HTML?",
    options: ["To describe the structure and meaning of web content", "To style the page's colors", "To store images", "To connect to Wi-Fi"],
    answer: 0,
    explanation: "HTML describes the structure and meaning of page content. CSS handles visual styling."
  },
  {
    question: "Which attribute tells a link where to go?",
    options: ["alt", "href", "src", "class"],
    answer: 1,
    explanation: "The href attribute on an anchor (<a>) specifies the link's destination."
  },
  {
    question: "What should useful image alt text do?",
    options: ["Describe the image's purpose", "Set the image's width", "Open the image in a new tab", "Add a caption below every image"],
    answer: 0,
    explanation: "Alt text communicates the purpose of informative images to people who cannot see them."
  },
  {
    question: "Which element contains an individual list item?",
    options: ["<li>", "<ol>", "<ul>", "<main>"],
    answer: 0,
    explanation: "Each item in an ordered or unordered list is marked up with an <li> element."
  },
  {
    question: "When is a table the right choice?",
    options: ["To display tabular data", "To arrange every page layout", "To make a navigation link", "To collect a password"],
    answer: 0,
    explanation: "Tables are for data organized into rows and columns, not for visual page layout."
  },
  {
    question: "How is a label explicitly connected to a form control?",
    options: ["The label's for matches the control's id", "The label's href matches the control's name", "They must be inside a table", "The label must come after the button"],
    answer: 0,
    explanation: "Matching the label's for attribute to the control's id associates the label with that input."
  },
  {
    question: "Which element represents the main content area of a page?",
    options: ["<main>", "<footer>", "<aside>", "<title>"],
    answer: 0,
    explanation: "The <main> element identifies the page's primary content area."
  },
  {
    question: "Which statement about <th> and <td> is correct?",
    options: ["<th> is a header cell and <td> is a data cell", "<th> is an image and <td> is a link", "They both make headings", "They are form controls"],
    answer: 0,
    explanation: "<th> marks a table header cell; <td> marks a data cell."
  }
];

const blankQuestions = [
  {
    before: "HTML describes the meaning and ",
    after: " of content on a web page.",
    answers: ["structure"],
    explanation: "HTML describes the meaning and structure of content. CSS controls how that content looks."
  },
  {
    before: "The ",
    after: " attribute specifies the destination of a link.",
    answers: ["href"],
    explanation: "The href attribute contains the destination URL for an anchor link."
  },
  {
    before: "An informative image should have useful ",
    after: " text.",
    answers: ["alt", "alternative", "alternative text", "alt text"],
    explanation: "Alt text describes an informative image's purpose for people who cannot see it."
  },
  {
    before: "Each item in an ordered or unordered list uses the ",
    after: " element.",
    answers: ["li", "<li>"],
    explanation: "The <li> element represents an individual list item."
  },
  {
    before: "Use tables for ",
    after: " data, not for page layout.",
    answers: ["tabular"],
    explanation: "Tables are intended to organize tabular data into rows and columns."
  },
  {
    before: "A label's for attribute should match the form control's ",
    after: ".",
    answers: ["id"],
    explanation: "Matching for and id explicitly connects a label with its form control."
  },
  {
    before: "The ",
    after: " element contains the visible content of a web page.",
    answers: ["body", "<body>"],
    explanation: "The document body contains the page's visible content; the head holds metadata."
  },
  {
    before: "Use the ",
    after: " element to identify the primary content area of a page.",
    answers: ["main", "<main>"],
    explanation: "The semantic <main> element marks the primary content area."
  }
];

function getStudySentences(material) {
  let text = material.text;
  if (material.kind === "file" && /\.html?$/i.test(material.name)) {
    const documentText = new DOMParser().parseFromString(text, "text/html");
    documentText.querySelectorAll("script, style, noscript").forEach((element) => element.remove());
    documentText.body.querySelectorAll("p, li, div, h1, h2, h3, br, section, article").forEach((element) => element.append("\n"));
    text = documentText.body.textContent || "";
  }
  return [...new Set(text
    .split(/\n+|(?<=[.!?])\s+/)
    .map((sentence) => sentence.replace(/^\s*[-*•\d.)]+\s*/, "").trim())
    .filter((sentence) => sentence.length >= 25 && sentence.length <= 320)
    .map((sentence) => sentence.replace(/\s+/g, " "))
  )];
}

function makeNotesQuestions(material, requestedCount) {
  const sentences = getStudySentences(material);
  if (sentences.length < 4) return [];
  const count = Math.min(requestedCount, sentences.length, 10);
  return Array.from({ length: count }, (_, index) => {
    const target = sentences[index];
    if (index % 2 === 0) {
      const distractors = [];
      for (let offset = 1; distractors.length < 3 && offset < sentences.length; offset += 1) {
        const sentence = sentences[(index + offset) % sentences.length];
        if (sentence !== target) distractors.push(`${sentence} (changed wording)`);
      }
      const options = [target, ...distractors];
      for (let optionIndex = options.length - 1; optionIndex > 0; optionIndex -= 1) {
        const swapIndex = Math.floor(Math.random() * (optionIndex + 1));
        [options[optionIndex], options[swapIndex]] = [options[swapIndex], options[optionIndex]];
      }
      return {
        type: "Multiple choice · notes check",
        prompt: "Which sentence appears exactly in your study material?",
        options,
        correctIndex: options.indexOf(target),
        explanation: "The correct choice matches a complete sentence in your study material word for word. These local checks help you review the wording, but do not evaluate the ideas or explain the topic."
      };
    }
    const isExact = Math.floor(index / 2) % 2 === 0;
    return {
      type: "True or false · notes check",
      prompt: `This complete sentence appears exactly in your study material: ${isExact ? target : `${target} (changed wording)`}`,
      options: ["True", "False"],
      correctIndex: isExact ? 0 : 1,
      explanation: isExact
        ? "This sentence is present in your study material with the same wording."
        : "The added words change the sentence, so this complete wording does not appear exactly in your study material."
    };
  });
}

function stopTimer() {
  if (timerInterval) window.clearInterval(timerInterval);
  timerInterval = null;
}

function showExamPanel(panel) {
  examSetup.hidden = panel !== examSetup;
  questionPanel.hidden = panel !== questionPanel;
  resultsPanel.hidden = panel !== resultsPanel;
}

function startExam(source) {
  examError.textContent = "";
  const requestedCount = Number(document.querySelector('input[name="question-count"]:checked').value);
  const questions = source === "sample"
    ? sampleQuestions.slice(0, requestedCount)
    : makeNotesQuestions(savedMaterial, requestedCount);
  if (!questions.length) {
    examError.textContent = "Add at least four complete sentences (25 or more characters each) to make a notes exam, or try the sample HTML exam.";
    return;
  }
  stopTimer();
  currentExam = {
    source,
    questions,
    answers: Array(questions.length).fill(null),
    index: 0,
    secondsRemaining: questions.length * 120,
    timed: document.querySelector('input[name="exam-timing"]:checked').value === "timed"
  };
  showExamPanel(questionPanel);
  renderQuestion();
  if (currentExam.timed) {
    timerElement.hidden = false;
    updateTimer();
    timerInterval = window.setInterval(() => {
      currentExam.secondsRemaining -= 1;
      updateTimer();
      if (currentExam.secondsRemaining <= 0) finishExam();
    }, 1000);
  } else {
    timerElement.hidden = true;
  }
}

function updateTimer() {
  const minutes = Math.floor(currentExam.secondsRemaining / 60);
  const seconds = currentExam.secondsRemaining % 60;
  timerElement.textContent = `Time left: ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  timerElement.classList.toggle("is-low", currentExam.secondsRemaining <= 30);
}

function renderQuestion() {
  const question = currentExam.questions[currentExam.index];
  const content = document.querySelector("#question-content");
  const questionType = document.createElement("p");
  questionType.className = "question-type";
  questionType.textContent = question.type;
  const prompt = document.createElement("h3");
  prompt.textContent = question.prompt;
  content.replaceChildren(questionType, prompt);

  const options = document.querySelector("#answer-options");
  options.replaceChildren(options.querySelector("legend"));
  question.options.forEach((option, index) => {
    const label = document.createElement("label");
    label.className = "answer-option";
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "exam-answer";
    radio.value = String(index);
    radio.checked = currentExam.answers[currentExam.index] === index;
    radio.addEventListener("change", () => {
      currentExam.answers[currentExam.index] = index;
      nextQuestionButton.disabled = false;
      answerError.textContent = "";
    });
    const text = document.createElement("span");
    text.textContent = option;
    label.append(radio, text);
    options.append(label);
  });

  document.querySelector("#question-count-label").textContent =
    `Question ${currentExam.index + 1} of ${currentExam.questions.length}`;
  document.querySelector("#exam-progress-fill").style.width =
    `${((currentExam.index + 1) / currentExam.questions.length) * 100}%`;
  nextQuestionButton.disabled = currentExam.answers[currentExam.index] === null;
  nextQuestionButton.innerHTML = currentExam.index === currentExam.questions.length - 1
    ? 'Finish exam <span aria-hidden="true">→</span>'
    : 'Next question <span aria-hidden="true">→</span>';
  answerError.textContent = "";
}

nextQuestionButton.addEventListener("click", () => {
  if (currentExam.answers[currentExam.index] === null) {
    answerError.textContent = "Choose an answer before moving on.";
    return;
  }
  if (currentExam.index === currentExam.questions.length - 1) {
    finishExam();
    return;
  }
  currentExam.index += 1;
  renderQuestion();
});

function finishExam() {
  if (!currentExam) return;
  stopTimer();
  timerElement.hidden = true;
  const correctCount = currentExam.questions.reduce(
    (total, question, index) => total + Number(currentExam.answers[index] === question.correctIndex),
    0
  );
  const percentage = Math.round((correctCount / currentExam.questions.length) * 100);
  document.querySelector("#results-score").textContent =
    `${correctCount} / ${currentExam.questions.length} correct · ${percentage}%`;
  document.querySelector("#results-title").textContent =
    percentage === 100 ? "Perfect score. You did it!" : "Nice work showing up.";
  document.querySelector("#results-message").textContent =
    percentage >= 80 ? "You’re building a strong understanding. Review any missed answers below." : "Every question is a chance to learn. Take a look at the explanations and try again when you’re ready.";
  const review = document.querySelector("#answer-review");
  review.replaceChildren();
  currentExam.questions.forEach((question, index) => {
    const chosenIndex = currentExam.answers[index];
    const correct = chosenIndex === question.correctIndex;
    const item = document.createElement("article");
    item.className = `review-item ${correct ? "is-correct" : "is-incorrect"}`;
    const title = document.createElement("h4");
    title.textContent = `${correct ? "Correct" : "Review"} · ${index + 1}. ${question.prompt}`;
    const yourAnswer = document.createElement("p");
    yourAnswer.textContent = `Your answer: ${chosenIndex === null ? "Not answered" : question.options[chosenIndex]}`;
    const rightAnswer = document.createElement("p");
    rightAnswer.textContent = `Correct answer: ${question.options[question.correctIndex]}`;
    const explanation = document.createElement("p");
    explanation.textContent = `Why: ${question.explanation}`;
    item.append(title, yourAnswer, rightAnswer, explanation);
    review.append(item);
  });
  showExamPanel(resultsPanel);
}

function openExamBuilder() {
  examSection.hidden = false;
  showExamPanel(examSetup);
  examSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

document.querySelector("#close-exam").addEventListener("click", () => {
  stopTimer();
  currentExam = null;
  examSection.hidden = true;
});
document.querySelector("#start-notes-exam").addEventListener("click", () => startExam("notes"));
document.querySelector("#start-sample-exam").addEventListener("click", () => startExam("sample"));
document.querySelector("#retake-exam").addEventListener("click", () => startExam(currentExam.source));
document.querySelector("#new-exam").addEventListener("click", () => {
  stopTimer();
  currentExam = null;
  showExamPanel(examSetup);
  examSection.scrollIntoView({ behavior: "smooth", block: "start" });
});

const gamesSection = document.querySelector("#learning-games");
const matchingTerms = document.querySelector("#matching-terms");
const matchingDefinitions = document.querySelector("#matching-definitions");
let matchingState = null;
let triviaIndex = 0;
let triviaPoints = 0;
let triviaInitialized = false;
let blanksIndex = 0;
let blanksPoints = 0;
let blanksInitialized = false;

function shuffled(items) {
  const shuffledItems = [...items];
  for (let index = shuffledItems.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffledItems[index], shuffledItems[swapIndex]] = [shuffledItems[swapIndex], shuffledItems[index]];
  }
  return shuffledItems;
}

function startMatching() {
  matchingState = {
    terms: shuffled(matchingPairs.map((_, index) => index)),
    definitions: shuffled(matchingPairs.map((_, index) => index)),
    selectedTerm: null,
    selectedDefinition: null,
    matched: new Set(),
    attempts: 0
  };
  document.querySelector("#matching-feedback").textContent = "";
  document.querySelector("#matching-feedback").className = "game-feedback";
  document.querySelector("#matching-instructions").textContent = "Choose a term, then choose its matching definition.";
  renderMatching();
}

function renderMatching() {
  matchingTerms.replaceChildren();
  matchingDefinitions.replaceChildren();
  matchingState.terms.forEach((pairIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "matching-option";
    button.textContent = matchingPairs[pairIndex].term;
    button.setAttribute("aria-pressed", String(matchingState.selectedTerm === pairIndex));
    button.disabled = matchingState.matched.has(pairIndex);
    if (matchingState.selectedTerm === pairIndex) button.classList.add("is-selected");
    if (matchingState.matched.has(pairIndex)) button.classList.add("is-matched");
    button.addEventListener("click", () => {
      matchingState.selectedTerm = matchingState.selectedTerm === pairIndex ? null : pairIndex;
      checkMatchingPair();
      renderMatching();
    });
    matchingTerms.append(button);
  });
  matchingState.definitions.forEach((pairIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "matching-option";
    button.textContent = matchingPairs[pairIndex].definition;
    button.setAttribute("aria-pressed", String(matchingState.selectedDefinition === pairIndex));
    button.disabled = matchingState.matched.has(pairIndex);
    if (matchingState.selectedDefinition === pairIndex) button.classList.add("is-selected");
    if (matchingState.matched.has(pairIndex)) button.classList.add("is-matched");
    button.addEventListener("click", () => {
      matchingState.selectedDefinition = matchingState.selectedDefinition === pairIndex ? null : pairIndex;
      checkMatchingPair();
      renderMatching();
    });
    matchingDefinitions.append(button);
  });
  document.querySelector("#matching-score").textContent =
    `Score: ${matchingState.matched.size} / ${matchingPairs.length} matched · ${matchingState.attempts} ${matchingState.attempts === 1 ? "try" : "tries"}`;
  if (matchingState.matched.size === matchingPairs.length) {
    document.querySelector("#matching-instructions").textContent = "You matched every term. Play again for another round.";
  }
}

function checkMatchingPair() {
  if (matchingState.selectedTerm === null || matchingState.selectedDefinition === null) return;
  matchingState.attempts += 1;
  const feedback = document.querySelector("#matching-feedback");
  if (matchingState.selectedTerm === matchingState.selectedDefinition) {
    matchingState.matched.add(matchingState.selectedTerm);
    feedback.textContent = `That's a match: ${matchingPairs[matchingState.selectedTerm].term}.`;
    feedback.className = "game-feedback is-correct";
  } else {
    feedback.textContent = "Not quite. Try another definition for that term.";
    feedback.className = "game-feedback is-incorrect";
  }
  matchingState.selectedTerm = null;
  matchingState.selectedDefinition = null;
  if (matchingState.matched.size === matchingPairs.length) {
    feedback.textContent = `Every pair matched! You got all ${matchingPairs.length} terms in ${matchingState.attempts} ${matchingState.attempts === 1 ? "try" : "tries"}.`;
  }
}

function startTrivia() {
  triviaInitialized = true;
  triviaIndex = 0;
  triviaPoints = 0;
  document.querySelector("#trivia-finish").hidden = true;
  document.querySelector("#trivia-restart").hidden = true;
  document.querySelector("#trivia-progress-fill").parentElement.hidden = false;
  document.querySelector("#trivia-question").hidden = false;
  document.querySelector("#trivia-options").hidden = false;
  renderTriviaQuestion();
}

function renderTriviaQuestion() {
  const question = triviaQuestions[triviaIndex];
  const options = document.querySelector("#trivia-options");
  options.replaceChildren();
  document.querySelector("#trivia-count").textContent = `Question ${triviaIndex + 1} of ${triviaQuestions.length}`;
  document.querySelector("#trivia-progress-fill").style.width = `${((triviaIndex + 1) / triviaQuestions.length) * 100}%`;
  document.querySelector("#trivia-score").textContent = `Points: ${triviaPoints}`;
  document.querySelector("#trivia-question").textContent = question.question;
  const explanation = document.querySelector("#trivia-explanation");
  explanation.hidden = true;
  explanation.className = "game-explanation";
  question.options.forEach((answer, answerIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "trivia-option";
    button.textContent = answer;
    button.addEventListener("click", () => answerTrivia(answerIndex));
    options.append(button);
  });
  document.querySelector("#trivia-next").hidden = true;
}

function answerTrivia(answerIndex) {
  const question = triviaQuestions[triviaIndex];
  const isCorrect = answerIndex === question.answer;
  if (isCorrect) triviaPoints += 10;
  document.querySelectorAll(".trivia-option").forEach((button, index) => {
    button.disabled = true;
    if (index === question.answer) button.classList.add("is-correct");
    else if (index === answerIndex) button.classList.add("is-incorrect");
  });
  const explanation = document.querySelector("#trivia-explanation");
  explanation.textContent = `${isCorrect ? "Correct! " : "Not quite. "}${question.explanation}`;
  explanation.classList.toggle("is-incorrect", !isCorrect);
  explanation.hidden = false;
  document.querySelector("#trivia-score").textContent = `Points: ${triviaPoints}`;
  const nextButton = document.querySelector("#trivia-next");
  nextButton.textContent = triviaIndex === triviaQuestions.length - 1 ? "See your score →" : "Next question →";
  nextButton.hidden = false;
}

function finishTrivia() {
  document.querySelector("#trivia-count").textContent = "Round complete";
  document.querySelector("#trivia-progress-fill").parentElement.hidden = true;
  document.querySelector("#trivia-question").hidden = true;
  document.querySelector("#trivia-options").hidden = true;
  document.querySelector("#trivia-explanation").hidden = true;
  const finish = document.querySelector("#trivia-finish");
  finish.replaceChildren();
  const title = document.createElement("h4");
  title.textContent = "Trivia complete!";
  const result = document.createElement("p");
  result.textContent = `You earned ${triviaPoints} of ${triviaQuestions.length * 10} points. Play again to practice these HTML concepts once more.`;
  finish.append(title, result);
  finish.hidden = false;
  document.querySelector("#trivia-score").textContent = `Final score: ${triviaPoints} / ${triviaQuestions.length * 10}`;
  document.querySelector("#trivia-next").hidden = true;
  document.querySelector("#trivia-restart").hidden = false;
}

function renderBlankQuestion() {
  const question = blankQuestions[blanksIndex];
  const sentence = document.querySelector("#blank-sentence");
  sentence.replaceChildren(document.createTextNode(question.before));
  const blank = document.createElement("span");
  blank.className = "blank-slot";
  blank.textContent = "________";
  sentence.append(blank, document.createTextNode(question.after));
  document.querySelector("#blanks-count").textContent = `Question ${blanksIndex + 1} of ${blankQuestions.length}`;
  document.querySelector("#blanks-progress-fill").style.width = `${((blanksIndex + 1) / blankQuestions.length) * 100}%`;
  document.querySelector("#blanks-score").textContent = `Points: ${blanksPoints}`;
  const input = document.querySelector("#blank-answer");
  input.value = "";
  input.disabled = false;
  document.querySelector("#check-blank").hidden = false;
  document.querySelector("#blanks-explanation").hidden = true;
  document.querySelector("#blanks-next").hidden = true;
  document.querySelector("#blanks-finish").hidden = true;
  input.focus();
}

function startBlanks() {
  blanksInitialized = true;
  blanksIndex = 0;
  blanksPoints = 0;
  document.querySelector("#blanks-count").hidden = false;
  document.querySelector("#blanks-progress-fill").parentElement.hidden = false;
  document.querySelector("#blank-sentence").hidden = false;
  document.querySelector("#blank-form").hidden = false;
  document.querySelector("#blanks-restart").hidden = true;
  renderBlankQuestion();
}

document.querySelector("#blank-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#blank-answer");
  const givenAnswer = input.value.trim().toLowerCase().replace(/\s+/g, " ");
  if (!givenAnswer) {
    input.focus();
    return;
  }
  const question = blankQuestions[blanksIndex];
  const isCorrect = question.answers.some((answer) => answer.toLowerCase() === givenAnswer);
  if (isCorrect) blanksPoints += 10;
  input.disabled = true;
  document.querySelector("#check-blank").hidden = true;
  const explanation = document.querySelector("#blanks-explanation");
  explanation.textContent = `${isCorrect ? "Correct! " : `The answer is ${question.answers[0]}. `}${question.explanation}`;
  explanation.classList.toggle("is-incorrect", !isCorrect);
  explanation.hidden = false;
  document.querySelector("#blanks-score").textContent = `Points: ${blanksPoints}`;
  const nextButton = document.querySelector("#blanks-next");
  nextButton.textContent = blanksIndex === blankQuestions.length - 1 ? "See your score →" : "Next question →";
  nextButton.hidden = false;
});

function finishBlanks() {
  document.querySelector("#blanks-count").textContent = "Round complete";
  document.querySelector("#blanks-progress-fill").parentElement.hidden = true;
  document.querySelector("#blank-sentence").hidden = true;
  document.querySelector("#blank-form").hidden = true;
  document.querySelector("#blanks-explanation").hidden = true;
  const finish = document.querySelector("#blanks-finish");
  finish.replaceChildren();
  const title = document.createElement("h4");
  title.textContent = "You filled in every blank!";
  const result = document.createElement("p");
  result.textContent = `You earned ${blanksPoints} of ${blankQuestions.length * 10} points. Play again to practice these HTML terms once more.`;
  finish.append(title, result);
  finish.hidden = false;
  document.querySelector("#blanks-score").textContent = `Final score: ${blanksPoints} / ${blankQuestions.length * 10}`;
  document.querySelector("#blanks-next").hidden = true;
  document.querySelector("#blanks-restart").hidden = false;
}

function showGame(gameName) {
  document.querySelectorAll("[data-game-tab]").forEach((tab) => {
    const isActive = tab.dataset.gameTab === gameName;
    tab.classList.toggle("active", isActive);
    tab.setAttribute("aria-pressed", String(isActive));
  });
  document.querySelectorAll(".game-panel").forEach((panel) => {
    panel.hidden = panel.id !== `${gameName}-game`;
  });
  if (gameName === "trivia" && !triviaInitialized) startTrivia();
  if (gameName === "blanks" && !blanksInitialized) startBlanks();
}

function openGames() {
  gamesSection.hidden = false;
  showGame("matching");
  if (!matchingState) startMatching();
  gamesSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

document.querySelectorAll("[data-game-tab]").forEach((tab) => {
  tab.addEventListener("click", () => showGame(tab.dataset.gameTab));
});
document.querySelector("#restart-matching").addEventListener("click", startMatching);
document.querySelector("#trivia-next").addEventListener("click", () => {
  if (triviaIndex === triviaQuestions.length - 1) finishTrivia();
  else {
    triviaIndex += 1;
    renderTriviaQuestion();
  }
});
document.querySelector("#trivia-restart").addEventListener("click", startTrivia);
document.querySelector("#blanks-next").addEventListener("click", () => {
  if (blanksIndex === blankQuestions.length - 1) finishBlanks();
  else {
    blanksIndex += 1;
    renderBlankQuestion();
  }
});
document.querySelector("#blanks-restart").addEventListener("click", startBlanks);
document.querySelector("#close-games").addEventListener("click", () => {
  gamesSection.hidden = true;
});

const featureDetails = {
  tutor: {
    title: "AI tutoring",
    description: "The next phase will let you ask follow-up questions about your notes, get simpler explanations and examples, and understand why an answer needs another look."
  }
};

const featureDialog = document.querySelector("#feature-dialog");
document.querySelectorAll("[data-feature]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.feature === "exams") {
      openExamBuilder();
      return;
    }
    if (button.dataset.feature === "games") {
      openGames();
      return;
    }
    const feature = featureDetails[button.dataset.feature];
    document.querySelector("#feature-dialog-title").textContent = feature.title;
    document.querySelector("#feature-dialog-description").textContent = feature.description;
    featureDialog.showModal();
  });
});
document.querySelector("#close-feature").addEventListener("click", () => featureDialog.close());

loadSavedMaterial();
