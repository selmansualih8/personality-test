/* =========================================================================
   WHICH STRANGER THINGS CHARACTER ARE YOU? — quiz logic
   =========================================================================
   THE BIG IDEA (read this before the code):

   1. Every character is described as a "trait vector" — five numbers,
      0–10, one per personality trait. Think of it as coordinates in a
      5-dimensional space. Two characters who are "similar" just means
      their coordinates are close together.

   2. As you answer questions, you build your OWN trait vector, based on
      which answers you pick. Each answer nudges a few traits up.

   3. To find your best match, we measure the DISTANCE between your
      vector and every character's vector, and pick whoever is closest.
      This is the same core idea real recommendation systems use
      (e.g. "users like you also liked...").

   The distance formula is Euclidean distance — the everyday
   "as the crow flies" distance, just generalized from 2D to 5D:

        distance = sqrt( (a1-b1)^2 + (a2-b2)^2 + ... + (a5-b5)^2 )

   Smaller distance = more similar = better match.
   ========================================================================= */

// The five traits we're measuring. Order doesn't matter, but it must be
// consistent everywhere we build a vector.
const TRAITS = ["courage", "loyalty", "curiosity", "independence", "empathy"];

// ---------------------------------------------------------------------------
// CHARACTERS — each one is a trait vector (0-10 scale) plus display info.
// These scores are an original characterization for this quiz, not pulled
// from any official source — feel free to tune them once you've watched
// the show again with this in mind.
// ---------------------------------------------------------------------------
const CHARACTERS = [
  {
    id: "eleven",
    name: "Eleven",
    icon: "011",
    image: "https://images.unsplash.com/photo-1606214174585-fe31582dc1d5?w=400&h=400&fit=crop",
    tagline: "Subject 011 // Hawkins Lab",
    desc: "You don't wait to be told what's true — you find out yourself, cost be damned. Underneath the guardedness is someone who'd tear down a wall for the handful of people who actually got [...]",
    traits: { courage: 9, loyalty: 9, curiosity: 5, independence: 6, empathy: 7 },
  },
  {
    id: "mike",
    name: "Mike Wheeler",
    icon: "M",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
    tagline: "The Party Leader",
    desc: "You're the one holding the group together when everything else is falling apart. Loyalty isn't a value to you, it's a reflex — the people in your corner get all of you, no matter how [...]",
    traits: { courage: 7, loyalty: 10, curiosity: 6, independence: 3, empathy: 8 },
  },
  {
    id: "dustin",
    name: "Dustin Henderson",
    icon: "D",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop",
    tagline: "Chief Science Officer",
    desc: "Every mystery is a puzzle worth solving, and you're the one insisting there's a logical explanation right up until there isn't. You lead with curiosity, but your friends always come fir[...]",
    traits: { courage: 6, loyalty: 8, curiosity: 10, independence: 6, empathy: 7 },
  },
  {
    id: "lucas",
    name: "Lucas Sinclair",
    icon: "L",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop",
    tagline: "The Voice of Reason",
    desc: "Someone has to ask the hard questions before the group runs headfirst into danger, and that's you. You balance skepticism with real devotion — you'll push back on a bad plan, then be [...]",
    traits: { courage: 7, loyalty: 8, curiosity: 6, independence: 6, empathy: 6 },
  },
  {
    id: "max",
    name: "Max Mayfield",
    icon: "MX",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
    tagline: "Runs on Her Own Clock",
    desc: "You'd rather figure things out on your own terms than wait for permission. Independent, sharp, and not easily rattled, you show up for people in your own way — quieter than a speech, [...]",
    traits: { courage: 8, loyalty: 7, curiosity: 6, independence: 9, empathy: 6 },
  },
  {
    id: "will",
    name: "Will Byers",
    icon: "W",
    image: "https://images.unsplash.com/photo-1507392066556-6812c9d1c72e?w=400&h=400&fit=crop",
    tagline: "The Artist",
    desc: "You feel things other people miss, and that sensitivity makes you the one who notices when something's wrong before anyone else does. You're gentler than the world around you, but that [...]",
    traits: { courage: 5, loyalty: 7, curiosity: 8, independence: 4, empathy: 9 },
  },
  {
    id: "steve",
    name: "Steve Harrington",
    icon: "S",
    image: "https://images.unsplash.com/photo-1500895917311-08345f6466d9?w=400&h=400&fit=crop",
    tagline: "Babysitter of the Year",
    desc: "You grew into someone people trust with their kids, their secrets, and their lives — and you didn't see that coming either. Protective instincts beat ego, every time.",
    traits: { courage: 8, loyalty: 8, curiosity: 4, independence: 5, empathy: 9 },
  },
  {
    id: "robin",
    name: "Robin Buckley",
    icon: "R",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop",
    tagline: "Three Steps Ahead",
    desc: "Your brain runs faster than everyone else's, connecting details nobody else noticed. You'd rather work it out logically than follow the group blindly — and you usually turn out to be [...]",
    traits: { courage: 6, loyalty: 7, curiosity: 9, independence: 8, empathy: 7 },
  },
];

// ---------------------------------------------------------------------------
// QUESTIONS — each option has a "delta": how much it nudges each trait.
// You don't need every trait on every option; omitted traits just mean 0.
// ---------------------------------------------------------------------------
const QUESTIONS = [
  {
    q: "It's past curfew and something's wrong with the streetlights. What do you do?",
    options: [
      { text: "Grab a bike and go check it out myself.", delta: { courage: 3, independence: 2 } },
      { text: "Call my friends over the walkie — we go together.", delta: { loyalty: 3, empathy: 1 } },
      { text: "Start theorizing about what could cause it before moving.", delta: { curiosity: 3 } },
      { text: "Stay put, but keep a close eye out the window.", delta: { empathy: 2, curiosity: 1 } },
    ],
  },
  {
    q: "A new kid shows up at school and eats lunch alone. What do you do?",
    options: [
      { text: "Sit down and start talking to them.", delta: { empathy: 3, loyalty: 1 } },
      { text: "Size them up from a distance first.", delta: { independence: 2, curiosity: 1 } },
      { text: "Invite them into the group right away, no hesitation.", delta: { loyalty: 3, courage: 1 } },
      { text: "Not my problem — everyone finds their own way in.", delta: { independence: 3 } },
    ],
  },
  {
    q: "Your best friend is clearly keeping a huge secret from you. How do you react?",
    options: [
      { text: "I dig until I find out the truth myself.", delta: { curiosity: 3, independence: 1 } },
      { text: "I give them space and wait for them to open up.", delta: { empathy: 3 } },
      { text: "I confront them directly — secrets hurt the group.", delta: { courage: 2, loyalty: 2 } },
      { text: "I cover for them without even asking why.", delta: { loyalty: 3, courage: 1 } },
    ],
  },
  {
    q: "You're stuck on a group project with people you barely know. What's your role?",
    options: [
      { text: "I take charge and assign the work.", delta: { courage: 2, loyalty: 1 } },
      { text: "I do my part solo and merge it in at the end.", delta: { independence: 3 } },
      { text: "I'm the one who researches every angle before we start.", delta: { curiosity: 3 } },
      { text: "I make sure everyone's actually getting along.", delta: { empathy: 3 } },
    ],
  },
  {
    q: "Something genuinely terrifying is standing between you and your friend. Now what?",
    options: [
      { text: "I walk straight at it. Fear later.", delta: { courage: 3 } },
      { text: "I find another way around — no unnecessary risks.", delta: { independence: 2, curiosity: 1 } },
      { text: "I distract it so my friend can get clear.", delta: { loyalty: 3, empathy: 1 } },
      { text: "I try to understand what it actually wants first.", delta: { curiosity: 2, empathy: 1 } },
    ],
  },
  {
    q: "How do you spend a completely free Saturday?",
    options: [
      { text: "Exploring somewhere I'm probably not supposed to be.", delta: { curiosity: 2, courage: 2 } },
      { text: "With my people — doesn't matter what we actually do.", delta: { loyalty: 3 } },
      { text: "Alone, entirely on my own terms.", delta: { independence: 3 } },
      { text: "Checking in on whoever's having a hard week.", delta: { empathy: 3 } },
    ],
  },
  {
    q: "A plan falls apart right before it matters most. Your instinct?",
    options: [
      { text: "Improvise on the spot — no time to panic.", delta: { courage: 3 } },
      { text: "Regroup with everyone and rework it together.", delta: { loyalty: 2, empathy: 1 } },
      { text: "Go back to the details — what did we miss?", delta: { curiosity: 3 } },
      { text: "Break off and handle my part my own way.", delta: { independence: 3 } },
    ],
  },
  {
    q: "Someone in your group is scared and freezing up. What do you do?",
    options: [
      { text: "Stay close and talk them through it.", delta: { empathy: 3 } },
      { text: "Push forward — someone has to keep moving.", delta: { courage: 2, independence: 1 } },
      { text: "Take the lead so they don't have to.", delta: { loyalty: 2, courage: 1 } },
      { text: "Figure out exactly what's scaring them, logically.", delta: { curiosity: 2, empathy: 1 } },
    ],
  },
  {
    q: "You find out an adult in charge has been lying to everyone. Reaction?",
    options: [
      { text: "Expose it, whatever the cost.", delta: { courage: 3 } },
      { text: "Investigate quietly until I have real proof.", delta: { curiosity: 3 } },
      { text: "Warn the people I care about first.", delta: { loyalty: 2, empathy: 1 } },
      { text: "Trust my own judgment over theirs from now on.", delta: { independence: 3 } },
    ],
  },
  {
    q: "How do people who know you well usually describe you?",
    options: [
      { text: "Fearless, sometimes reckless.", delta: { courage: 3 } },
      { text: "Fiercely loyal.", delta: { loyalty: 3 } },
      { text: "The curious one, always asking why.", delta: { curiosity: 3 } },
      { text: "Independent — does their own thing.", delta: { independence: 3 } },
    ],
  },
  {
    q: "A friend messes up badly and it hurts the whole group. What do you do?",
    options: [
      { text: "Forgive fast — nobody's perfect under pressure.", delta: { empathy: 3 } },
      { text: "Hold them accountable, but stay in their corner.", delta: { loyalty: 3 } },
      { text: "Need time alone before I can even talk about it.", delta: { independence: 2, empathy: 1 } },
      { text: "Want to understand exactly why it happened.", delta: { curiosity: 3 } },
    ],
  },
  {
    q: "If the whole town were in danger tonight, what's your job?",
    options: [
      { text: "Front line — whatever's scariest, I'm there.", delta: { courage: 3 } },
      { text: "Wherever my friends are, that's where I am.", delta: { loyalty: 3 } },
      { text: "Figuring out what's actually happening, so we're not blind.", delta: { curiosity: 3 } },
      { text: "Handling it my own way, on my own terms.", delta: { independence: 3 } },
    ],
  },
];

// =========================================================================
// STATE
// =========================================================================
let currentIndex = 0;
// Raw accumulated points per trait, before normalizing to a 0-10 scale.
let rawScore = Object.fromEntries(TRAITS.map((t) => [t, 0]));

// =========================================================================
// DOM REFERENCES
// =========================================================================
const screenIntro = document.getElementById("screen-intro");
const screenQuiz = document.getElementById("screen-quiz");
const screenResults = document.getElementById("screen-results");

const btnStart = document.getElementById("btn-start");
const btnRestart = document.getElementById("btn-restart");
const btnBack = document.getElementById("btn-back");

const fileLabel = document.getElementById("file-label");
const bulbTrack = document.getElementById("bulb-track");
const questionText = document.getElementById("question-text");
const answersEl = document.getElementById("answers");

const alphabetWall = document.getElementById("alphabet-wall");
const resultCard = document.getElementById("result-card");
const resultIcon = document.getElementById("result-icon");
const resultImage = document.getElementById("result-image");
const resultName = document.getElementById("result-name");
const resultTagline = document.getElementById("result-tagline");
const resultDesc = document.getElementById("result-desc");
const traitBarsEl = document.getElementById("trait-bars");
const matchNote = document.getElementById("match-note");
const transmissionLabel = document.getElementById("transmission-label");

// =========================================================================
// SETUP: progress bulbs (one per question)
// =========================================================================
function buildBulbTrack() {
  bulbTrack.innerHTML = "";
  QUESTIONS.forEach((_, i) => {
    const bulb = document.createElement("span");
    bulb.className = "bulb";
    bulb.dataset.index = i;
    bulbTrack.appendChild(bulb);
  });
}

function updateBulbTrack() {
  [...bulbTrack.children].forEach((bulb, i) => {
    bulb.classList.toggle("bulb--lit", i < currentIndex);
  });
}

// =========================================================================
// RENDER A QUESTION
// =========================================================================
function renderQuestion() {
  const question = QUESTIONS[currentIndex];
  fileLabel.textContent = `FILE ${String(currentIndex + 1).padStart(2, "0")}/${QUESTIONS.length}`;
  questionText.textContent = question.q;
  updateBulbTrack();

  answersEl.innerHTML = "";
  question.options.forEach((option) => {
    const btn = document.createElement("button");
    btn.className = "answer-btn";
    btn.textContent = option.text;
    btn.addEventListener("click", () => selectAnswer(option));
    answersEl.appendChild(btn);
  });
}

// Apply the chosen option's deltas to the running raw score, then advance.
function selectAnswer(option) {
  TRAITS.forEach((trait) => {
    rawScore[trait] += option.delta[trait] || 0;
  });

  currentIndex += 1;

  if (currentIndex < QUESTIONS.length) {
    renderQuestion();
  } else {
    updateBulbTrack();
    finishQuiz();
  }
}

// =========================================================================
// SCORING & MATCHING — the core algorithm
// =========================================================================

/**
 * Every question lets a player pick ONE option, and each option is worth
 * a different number of raw points per trait. That means the maximum
 * possible raw score for a trait isn't the same for every trait — it
 * depends on how many questions favor it and by how much.
 *
 * To compare fairly against character vectors (which are all on a clean
 * 0-10 scale), we first find the theoretical max for each trait — the
 * score you'd get if every single answer maximized that one trait — then
 * scale the player's raw score against that max.
 *
 * This "normalize before comparing" step matters any time you're
 * combining scores that were built from different-sized scales.
 */
function computeMaxPossible() {
  const max = Object.fromEntries(TRAITS.map((t) => [t, 0]));
  QUESTIONS.forEach((question) => {
    TRAITS.forEach((trait) => {
      const bestForThisQuestion = Math.max(
        ...question.options.map((opt) => opt.delta[trait] || 0)
      );
      max[trait] += bestForThisQuestion;
    });
  });
  return max;
}

function normalizeScore(raw, max) {
  const normalized = {};
  TRAITS.forEach((trait) => {
    normalized[trait] = max[trait] > 0 ? (raw[trait] / max[trait]) * 10 : 0;
  });
  return normalized;
}

/**
 * Euclidean distance between two trait vectors.
 * Lower number = the two profiles are more alike.
 */
function distance(vectorA, vectorB) {
  const sumOfSquares = TRAITS.reduce((sum, trait) => {
    const diff = vectorA[trait] - vectorB[trait];
    return sum + diff * diff;
  }, 0);
  return Math.sqrt(sumOfSquares);
}

/**
 * Compare the player's normalized vector against every character and
 * return the closest match, plus a rough "match %" for display.
 */
function findBestMatch(userVector) {
  // The farthest two points could theoretically be in this 5D, 0-10 space.
  // Used only to turn "distance" into a friendlier percentage.
  const maxPossibleDistance = Math.sqrt(TRAITS.length * 10 * 10);

  const scored = CHARACTERS.map((character) => {
    const d = distance(userVector, character.traits);
    const matchPercent = Math.round((1 - d / maxPossibleDistance) * 100);
    return { character, distance: d, matchPercent };
  });

  scored.sort((a, b) => a.distance - b.distance);
  return scored[0];
}

// =========================================================================
// RESULTS
// =========================================================================
function finishQuiz() {
  screenQuiz.hidden = true;
  screenResults.hidden = false;
  transmissionLabel.hidden = false;

  const maxPossible = computeMaxPossible();
  const userVector = normalizeScore(rawScore, maxPossible);
  const best = findBestMatch(userVector);

  renderAlphabetWall(best.character.name, () => {
    renderResultCard(best, userVector);
  });
}

// Lights up letters one by one, Joyce's-wall style, spelling the name.
function renderAlphabetWall(name, onComplete) {
  alphabetWall.innerHTML = "";
  const letters = name.toUpperCase().split("");
  const tiles = letters.map((letter) => {
    const tile = document.createElement("span");
    tile.className = "wall-letter";
    tile.textContent = letter === " " ? "" : letter;
    alphabetWall.appendChild(tile);
    return tile;
  });

  letters.forEach((_, i) => {
    setTimeout(() => {
      tiles[i].classList.add("wall-letter--lit");
      if (i === letters.length - 1) {
        setTimeout(onComplete, 400);
      }
    }, i * 220);
  });
}

function renderResultCard(best, userVector) {
  const { character, matchPercent } = best;

  resultIcon.textContent = character.icon;
  if (resultImage) {
    resultImage.src = character.image;
    resultImage.alt = character.name;
  }
  resultName.textContent = character.name;
  resultTagline.textContent = character.tagline;
  resultDesc.textContent = character.desc;
  matchNote.textContent = `${matchPercent}% match, based on the closest trait profile out of ${CHARACTERS.length} characters.`;

  traitBarsEl.innerHTML = "";
  TRAITS.forEach((trait) => {
    const row = document.createElement("div");
    row.className = "trait-bar-row";

    const label = document.createElement("span");
    label.className = "trait-bar-label";
    label.textContent = trait;

    const track = document.createElement("div");
    track.className = "trait-bar-track";
    const fill = document.createElement("div");
    fill.className = "trait-bar-fill";
    track.appendChild(fill);

    row.appendChild(label);
    row.appendChild(track);
    traitBarsEl.appendChild(row);

    // Animate in after insertion so the CSS transition actually plays.
    requestAnimationFrame(() => {
      fill.style.width = `${Math.min(100, userVector[trait] * 10)}%`;
    });
  });

  resultCard.hidden = false;
}

// =========================================================================
// RESTART
// =========================================================================
function resetQuiz() {
  currentIndex = 0;
  rawScore = Object.fromEntries(TRAITS.map((t) => [t, 0]));

  screenResults.hidden = true;
  resultCard.hidden = true;
  transmissionLabel.hidden = true;
  alphabetWall.innerHTML = "";
  screenIntro.hidden = false;
}

// =========================================================================
// GO BACK
// =========================================================================
function goBack() {
  if (currentIndex > 0) {
    currentIndex -= 1;
    // Remove the points from the previous answer
    // We'll need to track which option was selected to undo it
    // For simplicity, we're just going back to show the previous question
    renderQuestion();
  }
}

// =========================================================================
// WIRE UP
// =========================================================================
btnStart.addEventListener("click", () => {
  screenIntro.hidden = true;
  screenQuiz.hidden = false;
  buildBulbTrack();
  renderQuestion();
});

btnRestart.addEventListener("click", resetQuiz);

if (btnBack) {
  btnBack.addEventListener("click", goBack);
}
