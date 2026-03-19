export type EducationLevel = "primary" | "highschool" | "university";

export type Topic =
  | "addition"
  | "subtraction"
  | "multiplication"
  | "division"
  | "fractions"
  | "algebra"
  | "functions"
  | "trigonometry"
  | "linear-equations"
  | "probability"
  | "statistics"
  | "calculus"
  | "advanced-calculus"
  | "mixed";

export const EDUCATION_LABELS: Record<EducationLevel, string> = {
  primary: "Primary School",
  highschool: "High School",
  university: "University / College",
};

export const EDUCATION_DESCRIPTIONS: Record<EducationLevel, string> = {
  primary: "Simple math with small numbers",
  highschool: "Multi-step problems, algebra & trig",
  university: "Calculus, advanced problems",
};

export const TOPIC_LABELS: Record<Topic, string> = {
  addition: "Addition",
  subtraction: "Subtraction",
  multiplication: "Multiplication",
  division: "Division",
  fractions: "Fractions",
  algebra: "Algebra",
  functions: "Functions",
  trigonometry: "Trigonometry",
  "linear-equations": "Linear Equations",
  probability: "Probability",
  statistics: "Statistics",
  calculus: "Calculus",
  "advanced-calculus": "Advanced Calculus",
  mixed: "Mixed",
};

export const LEVEL_TOPICS: Record<EducationLevel, Topic[]> = {
  primary: ["addition", "subtraction", "multiplication", "division", "fractions", "mixed"],
  highschool: [
    "addition", "subtraction", "multiplication", "division", "fractions",
    "algebra", "functions", "trigonometry", "linear-equations",
    "probability", "statistics", "mixed",
  ],
  university: [
    "addition", "subtraction", "multiplication", "division", "fractions",
    "algebra", "functions", "trigonometry", "linear-equations",
    "probability", "statistics", "calculus", "advanced-calculus", "mixed",
  ],
};
