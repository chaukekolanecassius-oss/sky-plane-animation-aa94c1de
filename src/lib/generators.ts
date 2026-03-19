import type { Topic, EducationLevel } from "./education-levels";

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

// ── Addition ──
function generateAddition(level: number): MathQuestion {
  let a: number, b: number, text: string, answer: number;
  switch (level) {
    case 1: a = randInt(1, 10); b = randInt(1, 10); break;
    case 2: a = randInt(10, 50); b = randInt(10, 50); break;
    case 3: a = randInt(50, 200); b = randInt(50, 200); break;
    case 4: a = randInt(100, 500); b = randInt(100, 500); break;
    default: a = randInt(200, 1000); b = randInt(200, 1000);
  }
  text = `${a} + ${b}`;
  answer = a + b;
  return { text, answer, topic: "addition", level };
}

// ── Subtraction ──
function generateSubtraction(level: number): MathQuestion {
  let a: number, b: number;
  switch (level) {
    case 1: a = randInt(5, 20); b = randInt(1, a); break;
    case 2: a = randInt(20, 100); b = randInt(10, a); break;
    case 3: a = randInt(100, 500); b = randInt(50, a); break;
    case 4: a = randInt(200, 1000); b = randInt(100, a); break;
    default: a = randInt(500, 2000); b = randInt(200, a);
  }
  return { text: `${a} − ${b}`, answer: a - b, topic: "subtraction", level };
}

// ── Multiplication ──
function generateMultiplication(level: number): MathQuestion {
  let a: number, b: number;
  switch (level) {
    case 1: a = randInt(2, 5); b = randInt(2, 5); break;
    case 2: a = randInt(3, 10); b = randInt(3, 10); break;
    case 3: a = randInt(5, 12); b = randInt(5, 12); break;
    case 4: a = randInt(10, 20); b = randInt(5, 15); break;
    default: a = randInt(12, 25); b = randInt(10, 20);
  }
  return { text: `${a} × ${b}`, answer: a * b, topic: "multiplication", level };
}

// ── Division ──
function generateDivision(level: number): MathQuestion {
  let divisor: number, answer: number;
  switch (level) {
    case 1: divisor = randInt(2, 5); answer = randInt(2, 5); break;
    case 2: divisor = randInt(2, 10); answer = randInt(2, 10); break;
    case 3: divisor = randInt(3, 12); answer = randInt(3, 15); break;
    case 4: divisor = randInt(5, 15); answer = randInt(5, 20); break;
    default: divisor = randInt(7, 20); answer = randInt(10, 30);
  }
  const dividend = divisor * answer;
  return { text: `${dividend} ÷ ${divisor}`, answer, topic: "division", level };
}

// ── Fractions ──
function generateFractions(level: number): MathQuestion {
  let text: string, answer: number;
  switch (level) {
    case 1: {
      const n1 = randInt(1, 5), d = randInt(2, 6), n2 = randInt(1, 5);
      answer = round3((n1 + n2) / d);
      text = `${n1}/${d} + ${n2}/${d}`;
      break;
    }
    case 2: {
      const n1 = randInt(3, 9), d = randInt(2, 6), n2 = randInt(1, n1 - 1);
      answer = round3((n1 - n2) / d);
      text = `${n1}/${d} − ${n2}/${d}`;
      break;
    }
    case 3: {
      const n1 = randInt(1, 5), d1 = randInt(2, 5), n2 = randInt(1, 5), d2 = d1 * randInt(1, 3);
      answer = round3(n1 / d1 + n2 / d2);
      text = `${n1}/${d1} + ${n2}/${d2}`;
      break;
    }
    case 4: {
      const n1 = randInt(1, 6), d1 = randInt(2, 5), n2 = randInt(1, 6), d2 = randInt(2, 5);
      answer = round3((n1 * n2) / (d1 * d2));
      text = `${n1}/${d1} × ${n2}/${d2}`;
      break;
    }
    default: {
      const w = randInt(1, 5), n = randInt(1, 4), d = randInt(2, 5), n2 = randInt(1, 4), d2 = randInt(2, 5);
      answer = round3(w + n / d - n2 / d2);
      text = `${w} + ${n}/${d} − ${n2}/${d2}`;
    }
  }
  return { text: text!, answer: answer!, topic: "fractions", level };
}

// ── Algebra ──
function generateAlgebra(level: number): MathQuestion {
  let text: string, answer: number;
  switch (level) {
    case 1: {
      answer = randInt(1, 15);
      const b = randInt(1, 10);
      text = `x + ${b} = ${answer + b}`;
      break;
    }
    case 2: {
      answer = randInt(1, 10);
      const c = randInt(2, 5), d = randInt(1, 10);
      text = `${c}x + ${d} = ${c * answer + d}`;
      break;
    }
    case 3: {
      answer = randInt(2, 12);
      const c = randInt(2, 5), b = randInt(1, 8);
      text = `${c}x − ${b} = ${c * answer - b}`;
      break;
    }
    case 4: {
      answer = randInt(1, 10);
      const c = randInt(2, 4), inner = randInt(1, 8);
      text = `${c}(x + ${inner}) = ${c * (answer + inner)}`;
      break;
    }
    default: {
      answer = randInt(2, 15);
      const a = randInt(3, 6), b = randInt(1, 10), c = randInt(1, 3);
      text = `${a}x + ${b} = ${c}x + ${(a - c) * answer + b}`;
    }
  }
  return { text: text!, answer: answer!, topic: "algebra", level };
}

// ── Functions ──
function generateFunctions(level: number): MathQuestion {
  let text: string, answer: number;
  switch (level) {
    case 1: {
      const a = randInt(1, 5), b = randInt(1, 10), x = randInt(1, 5);
      answer = a * x + b;
      text = `f(x) = ${a}x + ${b}, f(${x})`;
      break;
    }
    case 2: {
      const a = randInt(1, 3), b = randInt(1, 5), x = randInt(1, 4);
      answer = a * x * x + b;
      text = `f(x) = ${a}x² + ${b}, f(${x})`;
      break;
    }
    case 3: {
      const a = randInt(1, 3), b = randInt(1, 5), c = randInt(1, 8), x = randInt(1, 4);
      answer = a * x * x + b * x + c;
      text = `f(x) = ${a}x² + ${b}x + ${c}, f(${x})`;
      break;
    }
    case 4: {
      const a = randInt(2, 4), b = randInt(1, 6), x = randInt(1, 3);
      answer = a * x * x * x + b;
      text = `f(x) = ${a}x³ + ${b}, f(${x})`;
      break;
    }
    default: {
      const a = randInt(1, 3), b = randInt(1, 4), c = randInt(1, 5), x = randInt(1, 3);
      answer = a * x * x * x + b * x * x + c * x;
      text = `f(x) = ${a}x³ + ${b}x² + ${c}x, f(${x})`;
    }
  }
  return { text: text!, answer: answer!, topic: "functions", level };
}

// ── Trigonometry ──
const TRIG_TABLE: { angle: number; sin: number; cos: number; tan: number }[] = [
  { angle: 0, sin: 0, cos: 1, tan: 0 },
  { angle: 30, sin: 0.5, cos: 0.87, tan: 0.58 },
  { angle: 45, sin: 0.71, cos: 0.71, tan: 1 },
  { angle: 60, sin: 0.87, cos: 0.5, tan: 1.73 },
  { angle: 90, sin: 1, cos: 0, tan: Infinity },
];

function generateTrigonometry(level: number): MathQuestion {
  const validEntries = TRIG_TABLE.filter(e => e.angle !== 90);
  let text: string, answer: number;
  switch (level) {
    case 1: {
      const e = validEntries[randInt(0, validEntries.length - 1)];
      text = `sin(${e.angle}°)`;
      answer = e.sin;
      break;
    }
    case 2: {
      const e = validEntries[randInt(0, validEntries.length - 1)];
      text = `cos(${e.angle}°)`;
      answer = e.cos;
      break;
    }
    case 3: {
      const e = validEntries.filter(x => x.tan !== Infinity)[randInt(0, 3)];
      text = `tan(${e.angle}°)`;
      answer = e.tan;
      break;
    }
    case 4: {
      const e = validEntries[randInt(0, validEntries.length - 1)];
      const m = randInt(2, 4);
      answer = round2(m * e.sin);
      text = `${m} × sin(${e.angle}°)`;
      break;
    }
    default: {
      const e1 = validEntries[randInt(0, validEntries.length - 1)];
      const e2 = validEntries[randInt(0, validEntries.length - 1)];
      answer = round2(e1.sin + e2.cos);
      text = `sin(${e1.angle}°) + cos(${e2.angle}°)`;
    }
  }
  return { text: text!, answer: answer!, topic: "trigonometry", level };
}

// ── Linear Equations ──
function generateLinearEquations(level: number): MathQuestion {
  let text: string, answer: number;
  switch (level) {
    case 1: {
      answer = randInt(1, 10);
      const b = randInt(1, 10);
      text = `x + ${b} = ${answer + b}`;
      break;
    }
    case 2: {
      answer = randInt(1, 10);
      const a = randInt(2, 5);
      text = `${a}x = ${a * answer}`;
      break;
    }
    case 3: {
      answer = randInt(1, 8);
      const a = randInt(2, 5), b = randInt(1, 10);
      text = `${a}x + ${b} = ${a * answer + b}`;
      break;
    }
    case 4: {
      answer = randInt(1, 10);
      const a = randInt(2, 5), b = randInt(1, 8), c = randInt(1, 3);
      text = `${a}x − ${b} = ${c}x + ${(a - c) * answer - b}`;
      break;
    }
    default: {
      answer = randInt(1, 8);
      const a = randInt(2, 6), b = randInt(1, 10), c = randInt(2, 5), d = randInt(1, 8);
      const rhs = a * answer + b - d;
      text = `${a}x + ${b} − ${d} = ${c}x + ${rhs - c * answer}`;
    }
  }
  return { text: text!, answer: answer!, topic: "linear-equations", level };
}

// ── Probability ──
function generateProbability(level: number): MathQuestion {
  let text: string, answer: number;
  switch (level) {
    case 1: {
      const fav = randInt(1, 5), total = fav + randInt(1, 10);
      answer = round2(fav / total);
      text = `P(event) if ${fav} favorable out of ${total}`;
      break;
    }
    case 2: {
      const die = randInt(1, 6);
      answer = round2(1 / 6);
      text = `P(rolling a ${die} on a die)`;
      break;
    }
    case 3: {
      const red = randInt(2, 6), blue = randInt(2, 6), total = red + blue;
      answer = round2(red / total);
      text = `${red} red, ${blue} blue marbles. P(red)`;
      break;
    }
    case 4: {
      const p1 = round2(randInt(1, 5) / 10), p2 = round2(randInt(1, 5) / 10);
      answer = round2(p1 * p2);
      text = `P(A) = ${p1}, P(B) = ${p2}, P(A and B) if independent`;
      break;
    }
    default: {
      const p1 = round2(randInt(2, 6) / 10), p2 = round2(randInt(2, 6) / 10);
      answer = round2(p1 + p2 - p1 * p2);
      text = `P(A) = ${p1}, P(B) = ${p2}, P(A or B) if independent`;
    }
  }
  return { text: text!, answer: answer!, topic: "probability", level };
}

// ── Statistics ──
function generateStatistics(level: number): MathQuestion {
  let text: string, answer: number;
  switch (level) {
    case 1: {
      const nums = Array.from({ length: 4 }, () => randInt(2, 15));
      answer = round2(nums.reduce((s, n) => s + n, 0) / nums.length);
      text = `Mean of [${nums.join(", ")}]`;
      break;
    }
    case 2: {
      const nums = Array.from({ length: 5 }, () => randInt(1, 20)).sort((a, b) => a - b);
      answer = nums[2];
      text = `Median of [${nums.join(", ")}]`;
      break;
    }
    case 3: {
      const nums = Array.from({ length: 5 }, () => randInt(3, 20));
      const sorted = [...nums].sort((a, b) => a - b);
      answer = sorted[sorted.length - 1] - sorted[0];
      text = `Range of [${nums.join(", ")}]`;
      break;
    }
    case 4: {
      const nums = Array.from({ length: 4 }, () => randInt(2, 15));
      const mean = nums.reduce((s, n) => s + n, 0) / nums.length;
      const variance = nums.reduce((s, n) => s + (n - mean) ** 2, 0) / nums.length;
      answer = round2(variance);
      text = `Variance of [${nums.join(", ")}]`;
      break;
    }
    default: {
      const nums = Array.from({ length: 4 }, () => randInt(2, 12));
      const mean = nums.reduce((s, n) => s + n, 0) / nums.length;
      const variance = nums.reduce((s, n) => s + (n - mean) ** 2, 0) / nums.length;
      answer = round2(Math.sqrt(variance));
      text = `Std dev of [${nums.join(", ")}]`;
    }
  }
  return { text: text!, answer: answer!, topic: "statistics", level };
}

// ── Calculus ──
function generateCalculus(level: number): MathQuestion {
  let text: string, answer: number;
  switch (level) {
    case 1: {
      // derivative of ax^n at point
      const a = randInt(1, 5), n = 2, x = randInt(1, 4);
      answer = a * n * Math.pow(x, n - 1);
      text = `f(x) = ${a}x², f'(${x})`;
      break;
    }
    case 2: {
      const a = randInt(1, 4), b = randInt(1, 8), x = randInt(1, 5);
      answer = a * 2 * x + b;
      text = `f(x) = ${a}x² + ${b}x, f'(${x})`;
      break;
    }
    case 3: {
      // definite integral of ax from 0 to b
      const a = randInt(1, 5), b = randInt(1, 5);
      answer = round2((a * b * b) / 2);
      text = `∫(0 to ${b}) ${a}x dx`;
      break;
    }
    case 4: {
      const a = randInt(1, 3), b = randInt(1, 4);
      answer = round2((a * b * b * b) / 3);
      text = `∫(0 to ${b}) ${a}x² dx`;
      break;
    }
    default: {
      const a = randInt(1, 3), c = randInt(1, 5), x = randInt(1, 3);
      answer = a * 3 * x * x + c;
      text = `f(x) = ${a}x³ + ${c}x, f'(${x})`;
    }
  }
  return { text: text!, answer: answer!, topic: "calculus", level };
}

// ── Advanced Calculus ──
function generateAdvancedCalculus(level: number): MathQuestion {
  let text: string, answer: number;
  switch (level) {
    case 1: {
      const a = randInt(1, 4), x = randInt(1, 3);
      answer = a * 6 * x;
      text = `f(x) = ${a}x³, f''(${x})`;
      break;
    }
    case 2: {
      const a = randInt(1, 3), b = randInt(1, 5), upper = randInt(1, 3);
      answer = round2((a * Math.pow(upper, 4)) / 4 + (b * Math.pow(upper, 2)) / 2);
      text = `∫(0 to ${upper}) (${a}x³ + ${b}x) dx`;
      break;
    }
    case 3: {
      const a = randInt(1, 3), b = randInt(1, 4), x = randInt(1, 3);
      // f(x) = a*x^4 + b*x^2, f'(x) = 4ax^3 + 2bx
      answer = 4 * a * x * x * x + 2 * b * x;
      text = `f(x) = ${a}x⁴ + ${b}x², f'(${x})`;
      break;
    }
    case 4: {
      const a = randInt(1, 3), b = randInt(1, 4), x = randInt(1, 3);
      // f''(x) of ax^4 + bx^2 = 12ax^2 + 2b
      answer = 12 * a * x * x + 2 * b;
      text = `f(x) = ${a}x⁴ + ${b}x², f''(${x})`;
      break;
    }
    default: {
      const a = randInt(1, 2), b = randInt(1, 3), u = randInt(1, 2);
      answer = round2((a * Math.pow(u, 5)) / 5 + (b * Math.pow(u, 3)) / 3);
      text = `∫(0 to ${u}) (${a}x⁴ + ${b}x²) dx`;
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
  // Fallback
  if (topic === "mixed") {
    const pick = singleTopics[Math.floor(Math.random() * singleTopics.length)];
    return GENERATORS[pick](level);
  }
  return GENERATORS[topic as SingleTopic](level);
}
