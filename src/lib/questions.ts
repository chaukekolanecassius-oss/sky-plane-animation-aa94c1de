export type Topic = "addition" | "multiplication" | "algebra" | "fractions" | "mixed";

export interface MathQuestion {
  text: string;
  answer: number;
  topic: Topic;
  level: number;
}

export const TOPIC_LABELS: Record<Topic, string> = {
  addition: "Addition & Subtraction",
  multiplication: "Multiplication & Division",
  algebra: "Algebra",
  fractions: "Fractions",
  mixed: "Mixed",
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateAddition(level: number): MathQuestion {
  let a: number, b: number, text: string, answer: number;

  switch (level) {
    case 1:
      a = randInt(1, 20);
      b = randInt(1, 20);
      text = `${a} + ${b}`;
      answer = a + b;
      break;
    case 2:
      a = randInt(10, 50);
      b = randInt(10, 50);
      if (Math.random() > 0.5) {
        text = `${a} + ${b}`;
        answer = a + b;
      } else {
        if (a < b) [a, b] = [b, a];
        text = `${a} − ${b}`;
        answer = a - b;
      }
      break;
    case 3:
      a = randInt(20, 100);
      b = randInt(10, 50);
      const c3 = randInt(5, 30);
      text = `${a} + ${b} − ${c3}`;
      answer = a + b - c3;
      break;
    case 4:
      a = randInt(50, 200);
      b = randInt(30, 150);
      const c4 = randInt(10, 80);
      text = `${a} − ${b} + ${c4}`;
      answer = a - b + c4;
      break;
    default:
      a = randInt(100, 500);
      b = randInt(50, 300);
      const c5 = randInt(20, 100);
      const d5 = randInt(10, 50);
      text = `${a} + ${b} − ${c5} + ${d5}`;
      answer = a + b - c5 + d5;
  }
  return { text, answer, topic: "addition", level };
}

function generateMultiplication(level: number): MathQuestion {
  let text: string, answer: number;

  switch (level) {
    case 1: {
      const a = randInt(2, 10);
      const b = randInt(2, 10);
      text = `${a} × ${b}`;
      answer = a * b;
      break;
    }
    case 2: {
      const a = randInt(3, 12);
      const b = randInt(3, 12);
      text = `${a} × ${b}`;
      answer = a * b;
      break;
    }
    case 3: {
      const b = randInt(2, 12);
      answer = randInt(2, 12);
      const a = b * answer;
      text = `${a} ÷ ${b}`;
      break;
    }
    case 4: {
      const a = randInt(5, 15);
      const b = randInt(3, 10);
      const c = randInt(2, 20);
      text = `${a} × ${b} + ${c}`;
      answer = a * b + c;
      break;
    }
    default: {
      const a = randInt(5, 15);
      const b = randInt(3, 10);
      const c = randInt(2, 8);
      const d = randInt(2, 5);
      answer = (a * b) - (c * d);
      text = `${a} × ${b} − ${c} × ${d}`;
    }
  }
  return { text: text!, answer: answer!, topic: "multiplication", level };
}

function generateAlgebra(level: number): MathQuestion {
  let text: string, answer: number;

  switch (level) {
    case 1: {
      answer = randInt(1, 15);
      const b = randInt(1, 10);
      const sum = answer + b;
      text = `x + ${b} = ${sum}`;
      break;
    }
    case 2: {
      answer = randInt(1, 10);
      const coeff = randInt(2, 5);
      const c = randInt(1, 10);
      const rhs = coeff * answer + c;
      text = `${coeff}x + ${c} = ${rhs}`;
      break;
    }
    case 3: {
      answer = randInt(2, 15);
      const a = randInt(2, 5);
      const b = randInt(1, 5);
      const c = a - 1;
      const rhs = c * answer + b;
      const lhsConst = -b;
      text = `${a}x ${lhsConst >= 0 ? "+ " + lhsConst : "− " + Math.abs(lhsConst)} = ${c}x + ${rhs - c * answer + Math.abs(lhsConst)}`;
      // Recalculate cleanly
      const lhs_c = randInt(1, 10);
      const rhs_c = randInt(1, 5);
      const rhs_const = answer * (a - rhs_c) + lhs_c;
      text = `${a}x − ${lhs_c} = ${rhs_c}x + ${rhs_const - lhs_c}`;
      // Verify: ax - lhs_c = rhs_c * x + (rhs_const - lhs_c)
      // ax - rhs_c*x = rhs_const - lhs_c + lhs_c = rhs_const
      // Actually let me simplify
      const diff = a - rhs_c;
      const rhsVal = diff * answer;
      text = `${a}x − ${lhs_c} = ${rhs_c}x + ${rhsVal - lhs_c}`;
      break;
    }
    case 4: {
      answer = randInt(1, 10);
      const coeff = randInt(2, 4);
      const inner = randInt(1, 8);
      const rhs = coeff * (answer + inner);
      text = `${coeff}(x + ${inner}) = ${rhs}`;
      break;
    }
    default: {
      const mult = randInt(2, 8) * 2;
      answer = round2(randInt(1, 20) / 2);
      const c = randInt(1, 10);
      const rhs = round2(mult * answer + c);
      text = `${mult}x + ${c} = ${rhs}`;
      break;
    }
  }
  return { text: text!, answer: answer!, topic: "algebra", level };
}

function generateFractions(level: number): MathQuestion {
  let text: string, answer: number;

  switch (level) {
    case 1: {
      const num1 = randInt(1, 5);
      const den = randInt(2, 6);
      const num2 = randInt(1, 5);
      answer = round2((num1 + num2) / den);
      text = `${num1}/${den} + ${num2}/${den}`;
      break;
    }
    case 2: {
      const num1 = randInt(3, 9);
      const den = randInt(2, 6);
      const num2 = randInt(1, num1 - 1);
      answer = round2((num1 - num2) / den);
      text = `${num1}/${den} − ${num2}/${den}`;
      break;
    }
    case 3: {
      const n1 = randInt(1, 5);
      const d1 = randInt(2, 5);
      const n2 = randInt(1, 5);
      const d2 = d1 * randInt(1, 3);
      answer = round2(n1 / d1 + n2 / d2);
      text = `${n1}/${d1} + ${n2}/${d2}`;
      break;
    }
    case 4: {
      const n1 = randInt(1, 6);
      const d1 = randInt(2, 5);
      const n2 = randInt(1, 6);
      const d2 = randInt(2, 5);
      answer = round2((n1 * n2) / (d1 * d2));
      text = `${n1}/${d1} × ${n2}/${d2}`;
      break;
    }
    default: {
      const whole = randInt(1, 5);
      const n = randInt(1, 4);
      const d = randInt(2, 5);
      const n2 = randInt(1, 4);
      const d2 = randInt(2, 5);
      answer = round2(whole + n / d - n2 / d2);
      text = `${whole} + ${n}/${d} − ${n2}/${d2}`;
      break;
    }
  }
  return { text: text!, answer: answer!, topic: "fractions", level };
}

const GENERATORS: Record<Exclude<Topic, "mixed">, (level: number) => MathQuestion> = {
  addition: generateAddition,
  multiplication: generateMultiplication,
  algebra: generateAlgebra,
  fractions: generateFractions,
};

const SINGLE_TOPICS: Exclude<Topic, "mixed">[] = ["addition", "multiplication", "algebra", "fractions"];

export function generateQuestion(topic: Topic, level: number, usedKeys: Set<string>): MathQuestion {
  let attempts = 0;
  while (attempts < 50) {
    let q: MathQuestion;
    if (topic === "mixed") {
      const pick = SINGLE_TOPICS[Math.floor(Math.random() * SINGLE_TOPICS.length)];
      q = GENERATORS[pick](level);
      q.topic = "mixed";
    } else {
      q = GENERATORS[topic](level);
    }
    const key = `${q.text}|${q.answer}`;
    if (!usedKeys.has(key)) {
      usedKeys.add(key);
      return q;
    }
    attempts++;
  }
  // Fallback: return anyway
  const fallback = topic === "mixed"
    ? GENERATORS[SINGLE_TOPICS[Math.floor(Math.random() * 4)]](level)
    : GENERATORS[topic](level);
  return fallback;
}
