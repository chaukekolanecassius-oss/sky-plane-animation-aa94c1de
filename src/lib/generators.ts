import type { Topic } from "./education-levels";

export interface MathQuestion {
  text: string;
  answer: number;
  topic: Topic;
  level: number;
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ── Addition (simple across all levels) ──
function generateAddition(level: number): MathQuestion {
  let a: number, b: number;
  switch (level) {
    case 1: a = randInt(1, 5); b = randInt(1, 5); break;
    case 2: a = randInt(2, 10); b = randInt(2, 10); break;
    case 3: a = randInt(5, 15); b = randInt(5, 15); break;
    case 4: a = randInt(10, 25); b = randInt(5, 20); break;
    default: a = randInt(10, 30); b = randInt(10, 30);
  }
  return { text: `${a} + ${b}`, answer: a + b, topic: "addition", level };
}

// ── Subtraction (simple, no negatives) ──
function generateSubtraction(level: number): MathQuestion {
  let a: number, b: number;
  switch (level) {
    case 1: a = randInt(5, 10); b = randInt(1, 4); break;
    case 2: a = randInt(10, 20); b = randInt(1, 9); break;
    case 3: a = randInt(15, 30); b = randInt(5, 14); break;
    case 4: a = randInt(20, 40); b = randInt(5, 19); break;
    default: a = randInt(25, 50); b = randInt(10, 24);
  }
  return { text: `${a} − ${b}`, answer: a - b, topic: "subtraction", level };
}

// ── Multiplication (small numbers) ──
function generateMultiplication(level: number): MathQuestion {
  let a: number, b: number;
  switch (level) {
    case 1: a = randInt(2, 3); b = randInt(2, 3); break;
    case 2: a = randInt(2, 5); b = randInt(2, 5); break;
    case 3: a = randInt(2, 6); b = randInt(2, 6); break;
    case 4: a = randInt(3, 7); b = randInt(2, 5); break;
    default: a = randInt(3, 8); b = randInt(2, 6);
  }
  return { text: `${a} × ${b}`, answer: a * b, topic: "multiplication", level };
}

// ── Division (always clean, small) ──
function generateDivision(level: number): MathQuestion {
  let divisor: number, answer: number;
  switch (level) {
    case 1: divisor = randInt(2, 3); answer = randInt(1, 4); break;
    case 2: divisor = randInt(2, 5); answer = randInt(1, 5); break;
    case 3: divisor = randInt(2, 5); answer = randInt(2, 6); break;
    case 4: divisor = randInt(2, 6); answer = randInt(2, 7); break;
    default: divisor = randInt(2, 7); answer = randInt(2, 8);
  }
  const dividend = divisor * answer;
  return { text: `${dividend} ÷ ${divisor}`, answer, topic: "division", level };
}

// ── Fractions (same denominator, simple) ──
function generateFractions(level: number): MathQuestion {
  let text: string, answer: number;
  switch (level) {
    case 1: {
      const n1 = randInt(1, 3), d = randInt(2, 4), n2 = randInt(1, 3);
      answer = round3((n1 + n2) / d);
      text = `${n1}/${d} + ${n2}/${d}`;
      break;
    }
    case 2: {
      const n1 = randInt(3, 6), d = randInt(2, 4), n2 = randInt(1, n1 - 1);
      answer = round3((n1 - n2) / d);
      text = `${n1}/${d} − ${n2}/${d}`;
      break;
    }
    case 3: {
      const n1 = randInt(1, 3), d = randInt(2, 4), n2 = randInt(1, 3);
      answer = round3((n1 + n2) / d);
      text = `${n1}/${d} + ${n2}/${d}`;
      break;
    }
    case 4: {
      const n1 = randInt(1, 3), d1 = randInt(2, 3), n2 = randInt(1, 3), d2 = randInt(2, 3);
      answer = round3((n1 * n2) / (d1 * d2));
      text = `${n1}/${d1} × ${n2}/${d2}`;
      break;
    }
    default: {
      const n1 = randInt(1, 4), d = randInt(2, 4), n2 = randInt(1, 3);
      answer = round3((n1 + n2) / d);
      text = `${n1}/${d} + ${n2}/${d}`;
    }
  }
  return { text: text!, answer: answer!, topic: "fractions", level };
}

// ── Algebra (very simple equations) ──
function generateAlgebra(level: number): MathQuestion {
  let text: string, answer: number;
  switch (level) {
    case 1: {
      answer = randInt(1, 8);
      const b = randInt(1, 5);
      text = `x + ${b} = ${answer + b}`;
      break;
    }
    case 2: {
      answer = randInt(1, 6);
      const c = randInt(2, 3);
      text = `${c}x = ${c * answer}`;
      break;
    }
    case 3: {
      answer = randInt(1, 6);
      const c = randInt(2, 3), d = randInt(1, 5);
      text = `${c}x + ${d} = ${c * answer + d}`;
      break;
    }
    case 4: {
      answer = randInt(1, 5);
      const c = randInt(2, 3), b = randInt(1, 4);
      text = `${c}x − ${b} = ${c * answer - b}`;
      break;
    }
    default: {
      answer = randInt(1, 8);
      const a = randInt(2, 4), b = randInt(1, 5);
      text = `${a}x + ${b} = ${a * answer + b}`;
    }
  }
  return { text: text!, answer: answer!, topic: "algebra", level };
}

// ── Functions (simple evaluation) ──
function generateFunctions(level: number): MathQuestion {
  let text: string, answer: number;
  switch (level) {
    case 1: {
      const a = randInt(1, 3), b = randInt(1, 5), x = randInt(1, 3);
      answer = a * x + b;
      text = `f(x) = ${a}x + ${b}, f(${x})`;
      break;
    }
    case 2: {
      const a = 1, b = randInt(1, 5), x = randInt(1, 3);
      answer = a * x * x + b;
      text = `f(x) = x² + ${b}, f(${x})`;
      break;
    }
    case 3: {
      const a = randInt(1, 2), b = randInt(1, 3), x = randInt(1, 3);
      answer = a * x * x + b * x;
      text = `f(x) = ${a}x² + ${b}x, f(${x})`;
      break;
    }
    case 4: {
      const a = randInt(2, 4), b = randInt(1, 5), x = randInt(1, 2);
      answer = a * x + b;
      text = `f(x) = ${a}x + ${b}, f(${x})`;
      break;
    }
    default: {
      const a = 1, b = randInt(1, 3), x = randInt(1, 3);
      answer = a * x * x + b;
      text = `f(x) = x² + ${b}, f(${x})`;
    }
  }
  return { text: text!, answer: answer!, topic: "functions", level };
}

// ── Trigonometry (only common angles, simple) ──
const TRIG_TABLE: { angle: number; sin: number; cos: number; tan: number }[] = [
  { angle: 0, sin: 0, cos: 1, tan: 0 },
  { angle: 30, sin: 0.5, cos: 0.87, tan: 0.58 },
  { angle: 45, sin: 0.71, cos: 0.71, tan: 1 },
  { angle: 60, sin: 0.87, cos: 0.5, tan: 1.73 },
];

function generateTrigonometry(level: number): MathQuestion {
  let text: string, answer: number;
  const e = TRIG_TABLE[randInt(0, TRIG_TABLE.length - 1)];
  switch (level) {
    case 1: { text = `sin(${e.angle}°)`; answer = e.sin; break; }
    case 2: { text = `cos(${e.angle}°)`; answer = e.cos; break; }
    case 3: { text = `tan(${e.angle}°)`; answer = e.tan; break; }
    case 4: {
      const m = randInt(2, 3);
      answer = round3(m * e.sin);
      text = `${m} × sin(${e.angle}°)`;
      break;
    }
    default: {
      const e2 = TRIG_TABLE[randInt(0, TRIG_TABLE.length - 1)];
      answer = round3(e.sin + e2.cos);
      text = `sin(${e.angle}°) + cos(${e2.angle}°)`;
    }
  }
  return { text: text!, answer: answer!, topic: "trigonometry", level };
}

// ── Linear Equations (simple) ──
function generateLinearEquations(level: number): MathQuestion {
  let text: string, answer: number;
  switch (level) {
    case 1: {
      answer = randInt(1, 8);
      const b = randInt(1, 5);
      text = `x + ${b} = ${answer + b}`;
      break;
    }
    case 2: {
      answer = randInt(1, 6);
      const a = randInt(2, 4);
      text = `${a}x = ${a * answer}`;
      break;
    }
    case 3: {
      answer = randInt(1, 6);
      const a = randInt(2, 3), b = randInt(1, 5);
      text = `${a}x + ${b} = ${a * answer + b}`;
      break;
    }
    case 4: {
      answer = randInt(1, 5);
      const a = randInt(2, 4), b = randInt(1, 5);
      text = `${a}x − ${b} = ${a * answer - b}`;
      break;
    }
    default: {
      answer = randInt(1, 6);
      const a = randInt(2, 4), b = randInt(1, 5);
      text = `${a}x + ${b} = ${a * answer + b}`;
    }
  }
  return { text: text!, answer: answer!, topic: "linear-equations", level };
}

// ── Probability (simple, friendly numbers) ──
function generateProbability(level: number): MathQuestion {
  let text: string, answer: number;
  switch (level) {
    case 1: {
      const fav = randInt(1, 3), total = randInt(4, 8);
      answer = round3(fav / total);
      text = `${fav} out of ${total}. What is the probability?`;
      break;
    }
    case 2: {
      const die = randInt(1, 6);
      answer = round3(1 / 6);
      text = `P(rolling a ${die} on a die)`;
      break;
    }
    case 3: {
      const red = randInt(2, 4), blue = randInt(2, 4), total = red + blue;
      answer = round3(red / total);
      text = `${red} red, ${blue} blue balls. P(red)?`;
      break;
    }
    case 4: {
      const fav = randInt(1, 4), total = randInt(5, 10);
      answer = round3(fav / total);
      text = `${fav} favorable out of ${total}. P(event)?`;
      break;
    }
    default: {
      const fav = randInt(2, 5), total = 10;
      answer = round3(fav / total);
      text = `${fav} out of ${total}. What is the probability?`;
    }
  }
  return { text: text!, answer: answer!, topic: "probability", level };
}

// ── Statistics (small data sets, simple operations) ──
function generateStatistics(level: number): MathQuestion {
  let text: string, answer: number;
  switch (level) {
    case 1: {
      const nums = Array.from({ length: 3 }, () => randInt(2, 8));
      answer = round3(nums.reduce((s, n) => s + n, 0) / nums.length);
      text = `Mean of [${nums.join(", ")}]`;
      break;
    }
    case 2: {
      const nums = Array.from({ length: 3 }, () => randInt(1, 10)).sort((a, b) => a - b);
      answer = nums[1];
      text = `Median of [${nums.join(", ")}]`;
      break;
    }
    case 3: {
      const nums = Array.from({ length: 4 }, () => randInt(2, 10));
      const sorted = [...nums].sort((a, b) => a - b);
      answer = sorted[sorted.length - 1] - sorted[0];
      text = `Range of [${nums.join(", ")}]`;
      break;
    }
    case 4: {
      const nums = Array.from({ length: 3 }, () => randInt(2, 8));
      answer = round3(nums.reduce((s, n) => s + n, 0) / nums.length);
      text = `Mean of [${nums.join(", ")}]`;
      break;
    }
    default: {
      const nums = Array.from({ length: 5 }, () => randInt(1, 10)).sort((a, b) => a - b);
      answer = nums[2];
      text = `Median of [${nums.join(", ")}]`;
    }
  }
  return { text: text!, answer: answer!, topic: "statistics", level };
}

// ── Calculus (simplified, small numbers) ──
function generateCalculus(level: number): MathQuestion {
  let text: string, answer: number;
  switch (level) {
    case 1: {
      const a = randInt(1, 3), x = randInt(1, 3);
      answer = a * 2 * x;
      text = `f(x) = ${a}x², f'(${x})`;
      break;
    }
    case 2: {
      const a = randInt(1, 3), b = randInt(1, 4), x = randInt(1, 3);
      answer = a * 2 * x + b;
      text = `f(x) = ${a}x² + ${b}x, f'(${x})`;
      break;
    }
    case 3: {
      const a = randInt(1, 3), b = randInt(1, 3);
      answer = round3((a * b * b) / 2);
      text = `∫(0 to ${b}) ${a}x dx`;
      break;
    }
    case 4: {
      const a = randInt(1, 2), x = randInt(1, 2);
      answer = a * 3 * x * x;
      text = `f(x) = ${a}x³, f'(${x})`;
      break;
    }
    default: {
      const a = randInt(1, 3), x = randInt(1, 2);
      answer = a * 2 * x;
      text = `f(x) = ${a}x², f'(${x})`;
    }
  }
  return { text: text!, answer: answer!, topic: "calculus", level };
}

// ── Advanced Calculus (kept simple) ──
function generateAdvancedCalculus(level: number): MathQuestion {
  let text: string, answer: number;
  switch (level) {
    case 1: {
      const a = randInt(1, 3), x = randInt(1, 2);
      answer = a * 6 * x;
      text = `f(x) = ${a}x³, f''(${x})`;
      break;
    }
    case 2: {
      const a = randInt(1, 2), b = randInt(1, 3);
      answer = round3((a * b * b) / 2);
      text = `∫(0 to ${b}) ${a}x dx`;
      break;
    }
    case 3: {
      const a = randInt(1, 2), x = randInt(1, 2);
      answer = a * 2 * x;
      text = `f(x) = ${a}x², f'(${x})`;
      break;
    }
    case 4: {
      const a = randInt(1, 2), x = randInt(1, 2);
      answer = a * 6 * x;
      text = `f(x) = ${a}x³, f''(${x})`;
      break;
    }
    default: {
      const a = randInt(1, 2), b = randInt(1, 2);
      answer = round3((a * b * b) / 2);
      text = `∫(0 to ${b}) ${a}x dx`;
    }
  }
  return { text: text!, answer: answer!, topic: "advanced-calculus", level };
}

// ── Registry ──
type SingleTopic = Exclude<Topic, "mixed">;

const GENERATORS: Record<SingleTopic, (level: number) => MathQuestion> = {
  addition: generateAddition,
  subtraction: generateSubtraction,
  multiplication: generateMultiplication,
  division: generateDivision,
  fractions: generateFractions,
  algebra: generateAlgebra,
  functions: generateFunctions,
  trigonometry: generateTrigonometry,
  "linear-equations": generateLinearEquations,
  probability: generateProbability,
  statistics: generateStatistics,
  calculus: generateCalculus,
  "advanced-calculus": generateAdvancedCalculus,
};

export function generateQuestion(
  topic: Topic,
  level: number,
  usedKeys: Set<string>,
  availableTopics: Topic[]
): MathQuestion {
  const singleTopics = availableTopics.filter((t): t is SingleTopic => t !== "mixed");

  let attempts = 0;
  while (attempts < 50) {
    let q: MathQuestion;
    if (topic === "mixed") {
      const pick = singleTopics[Math.floor(Math.random() * singleTopics.length)];
      q = GENERATORS[pick](level);
      q.topic = "mixed";
    } else {
      q = GENERATORS[topic as SingleTopic](level);
    }
    const key = `${q.text}|${q.answer}`;
    if (!usedKeys.has(key)) {
      usedKeys.add(key);
      return q;
    }
    attempts++;
  }
  if (topic === "mixed") {
    const pick = singleTopics[Math.floor(Math.random() * singleTopics.length)];
    return GENERATORS[pick](level);
  }
  return GENERATORS[topic as SingleTopic](level);
}
