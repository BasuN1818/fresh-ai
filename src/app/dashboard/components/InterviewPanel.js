"use client";

import { useState } from "react";

const questions = [
  {
    category: "HR",
    difficulty: "Easy",
    question: "Tell me about yourself.",
    answer: "Introduce your education, relevant skills, projects, strengths and career goals. Keep your answer clear and focused."
  },
  {
    category: "HR",
    difficulty: "Easy",
    question: "Why should we hire you?",
    answer: "Explain your skills, willingness to learn, problem-solving ability and how you can contribute to the company."
  },
  {
    category: "HR",
    difficulty: "Medium",
    question: "What are your biggest strengths and weaknesses?",
    answer: "Mention strengths supported by examples. For a weakness, explain what you are doing to improve it."
  },
  {
    category: "HR",
    difficulty: "Medium",
    question: "Where do you see yourself in five years?",
    answer: "Discuss realistic professional growth, stronger skills, increased responsibility and the value you want to bring."
  },
  {
    category: "HR",
    difficulty: "Medium",
    question: "How do you handle pressure and deadlines?",
    answer: "Explain how you prioritize tasks, divide work into smaller steps and communicate when you need help."
  },
  {
    category: "HR",
    difficulty: "Easy",
    question: "Why do you want to work for our company?",
    answer: "Research the company and connect its work, culture or products with your interests and career goals."
  },
  {
    category: "HR",
    difficulty: "Medium",
    question: "Describe a challenge you faced and how you solved it.",
    answer: "Use the STAR method: Situation, Task, Action and Result. Explain your personal contribution."
  },
  {
    category: "HR",
    difficulty: "Medium",
    question: "Are you comfortable working in a team?",
    answer: "Give an example of teamwork, explaining how you communicated, shared responsibilities and handled differences."
  },
  {
    category: "HR",
    difficulty: "Easy",
    question: "What motivates you to learn new skills?",
    answer: "Discuss curiosity, career growth, solving problems and keeping up with changes in your field."
  },
  {
    category: "HR",
    difficulty: "Medium",
    question: "How would you respond to constructive criticism?",
    answer: "Listen carefully, ask questions if needed, identify improvements and apply the feedback."
  },
  {
    category: "Technical",
    difficulty: "Easy",
    question: "What is the difference between let, const and var in JavaScript?",
    answer: "var is function-scoped, while let and const are block-scoped. let can be reassigned; const cannot be reassigned."
  },
  {
    category: "Technical",
    difficulty: "Easy",
    question: "What is Object-Oriented Programming?",
    answer: "OOP organizes software around objects and classes. Its main concepts include encapsulation, inheritance, polymorphism and abstraction."
  },
  {
    category: "Technical",
    difficulty: "Medium",
    question: "What is the difference between SQL and NoSQL databases?",
    answer: "SQL databases generally use structured relational tables and schemas. NoSQL databases support different data models such as documents and key-value structures."
  },
  {
    category: "Technical",
    difficulty: "Medium",
    question: "Explain the difference between frontend and backend development.",
    answer: "Frontend handles the user interface and browser interactions. Backend handles server logic, databases, authentication and APIs."
  },
  {
    category: "Technical",
    difficulty: "Easy",
    question: "What is an API?",
    answer: "An API is an interface that allows software systems to communicate and exchange information."
  },
  {
    category: "Technical",
    difficulty: "Medium",
    question: "What is the difference between == and === in JavaScript?",
    answer: "Double equals allows type conversion before comparison. Triple equals checks both value and type without that conversion."
  },
  {
    category: "Technical",
    difficulty: "Medium",
    question: "What is the purpose of Git and GitHub?",
    answer: "Git tracks code changes and supports version control. GitHub hosts Git repositories and supports collaboration."
  },
  {
    category: "Technical",
    difficulty: "Medium",
    question: "What is the difference between GET and POST requests?",
    answer: "GET is generally used to retrieve data. POST is generally used to submit data or create resources."
  },
  {
    category: "Technical",
    difficulty: "Hard",
    question: "Explain how authentication and authorization differ.",
    answer: "Authentication verifies who a user is. Authorization determines what that authenticated user is allowed to access."
  },
  {
    category: "Technical",
    difficulty: "Hard",
    question: "What is the purpose of indexing in a database?",
    answer: "Indexes help databases locate records more efficiently. They can improve read performance but require storage and maintenance."
  },
  {
    category: "Aptitude",
    difficulty: "Easy",
    question: "A product costs ₹800 and has a 10% discount. What is its final price?",
    answer: "10% of ₹800 is ₹80. Final price = ₹800 − ₹80 = ₹720."
  },
  {
    category: "Aptitude",
    difficulty: "Easy",
    question: "A car travels 120 km in 2 hours. What is its average speed?",
    answer: "Average speed = Distance ÷ Time = 120 ÷ 2 = 60 km/h."
  },
  {
    category: "Aptitude",
    difficulty: "Medium",
    question: "What is the average of 10, 20, 30, 40 and 50?",
    answer: "Add all values: 150. Divide by 5. Average = 30."
  },
  {
    category: "Aptitude",
    difficulty: "Medium",
    question: "If 5 workers complete a task in 10 days, how many worker-days are required?",
    answer: "Total work = 5 × 10 = 50 worker-days, assuming equal productivity."
  },
  {
    category: "Aptitude",
    difficulty: "Medium",
    question: "A number increases from 200 to 250. What is the percentage increase?",
    answer: "Increase = 50. Percentage increase = (50 ÷ 200) × 100 = 25%."
  },
  {
    category: "Aptitude",
    difficulty: "Hard",
    question: "A train travels 180 km at 60 km/h. How long does the journey take?",
    answer: "Time = Distance ÷ Speed = 180 ÷ 60 = 3 hours."
  },
  {
    category: "Communication",
    difficulty: "Easy",
    question: "How would you introduce yourself in a professional meeting?",
    answer: "Mention your name, educational background, current role or goal, relevant skills and the reason you are attending."
  },
  {
    category: "Communication",
    difficulty: "Medium",
    question: "How would you explain a technical concept to a non-technical person?",
    answer: "Use simple language, familiar examples and avoid unnecessary technical terms. Check whether the person understands."
  },
  {
    category: "Communication",
    difficulty: "Medium",
    question: "How would you handle a disagreement with a colleague?",
    answer: "Listen to their perspective, explain your reasoning respectfully, focus on shared goals and work toward a practical solution."
  },
  {
    category: "Communication",
    difficulty: "Medium",
    question: "What would you do if you did not understand an interview question?",
    answer: "Politely ask the interviewer to repeat or clarify the question. Take a moment to understand it before responding."
  }
];

const categories = [
  "All",
  "HR",
  "Technical",
  "Aptitude",
  "Communication"
];

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

export default function InterviewPanel() {
  const [category, setCategory] = useState("All");
  const [sessionQuestions, setSessionQuestions] = useState(questions);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [sessionNumber, setSessionNumber] = useState(1);

  const current = sessionQuestions[index];
  const completed = index >= sessionQuestions.length;
  const progress = sessionQuestions.length
    ? Math.round((Math.min(index + 1, sessionQuestions.length) / sessionQuestions.length) * 100)
    : 0;

  function startSession(nextCategory = category) {
    const filtered = nextCategory === "All"
      ? questions
      : questions.filter(item => item.category === nextCategory);

    setCategory(nextCategory);
    setSessionQuestions(shuffle(filtered));
    setIndex(0);
    setShowAnswer(false);
    setSessionNumber(previous => previous + 1);
  }

  function nextQuestion() {
    setIndex(previous => previous + 1);
    setShowAnswer(false);
  }

  return (
    <div className="p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Interview Preparation</h1>
          <p className="mt-2 text-slate-400">
            Practice different questions and improve your interview confidence.
          </p>
        </div>

        <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300">
          {questions.length}+ Practice Questions
        </span>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm text-slate-400">Question Bank</p>
          <p className="mt-2 text-2xl font-bold text-cyan-400">{questions.length}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm text-slate-400">Current Session</p>
          <p className="mt-2 text-2xl font-bold text-cyan-400">#{sessionNumber}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm text-slate-400">Questions in Session</p>
          <p className="mt-2 text-2xl font-bold text-cyan-400">
            {sessionQuestions.length}
          </p>
        </div>
      </div>

      <div className="mt-7 rounded-2xl border border-slate-800 bg-slate-900 p-5 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">Choose Your Practice Category</h2>
            <p className="mt-1 text-sm text-slate-400">
              Selecting a category starts a fresh session.
            </p>
          </div>

          <select
            value={category}
            onChange={e => startSession(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
          >
            {categories.map(item => (
              <option key={item} value={item}>{item} Questions</option>
            ))}
          </select>
        </div>

        {!completed ? (
          <>
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-lg bg-cyan-500/10 px-3 py-2 text-sm font-semibold text-cyan-400">
                {current.category}
              </span>
              <span className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                current.difficulty === "Easy"
                  ? "bg-green-500/10 text-green-400"
                  : current.difficulty === "Medium"
                  ? "bg-yellow-500/10 text-yellow-400"
                  : "bg-red-500/10 text-red-400"
              }`}>
                {current.difficulty}
              </span>
            </div>

            <div className="mt-5 flex items-center justify-between text-sm text-slate-400">
              <span>Question {index + 1} of {sessionQuestions.length}</span>
              <span>{progress}%</span>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-cyan-400 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>

            <h2 className="mt-8 text-2xl font-bold leading-relaxed md:text-3xl">
              {current.question}
            </h2>

            {showAnswer && (
              <div className="mt-7 rounded-xl border border-cyan-500/20 bg-slate-800 p-5">
                <h3 className="font-bold text-cyan-400">Suggested Answer / Explanation</h3>
                <p className="mt-3 leading-7 text-slate-200">{current.answer}</p>
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setShowAnswer(previous => !previous)}
                className="rounded-xl bg-cyan-500 px-5 py-3 font-bold text-slate-950 hover:bg-cyan-400"
              >
                {showAnswer ? "Hide Answer" : "Show Suggested Answer"}
              </button>

              <button
                type="button"
                onClick={nextQuestion}
                className="rounded-xl border border-slate-600 px-5 py-3 font-semibold text-white hover:border-cyan-400"
              >
                Next Question →
              </button>
            </div>
          </>
        ) : (
          <div className="py-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10 text-3xl text-green-400">
              ✓
            </div>
            <h2 className="mt-5 text-2xl font-bold">Session Completed!</h2>
            <p className="mt-3 text-slate-400">
              You completed all {sessionQuestions.length} questions in this session.
              No questions were repeated.
            </p>
            <button
              type="button"
              onClick={() => startSession()}
              className="mt-7 rounded-xl bg-cyan-500 px-6 py-3 font-bold text-slate-950 hover:bg-cyan-400"
            >
              Start New Interview Session →
            </button>
          </div>
        )}
      </div>

      <p className="mt-5 text-sm text-slate-500">
        Your question order is shuffled for each new session. Questions can appear
        again in a different session, as requested in your session-based preference.
      </p>
    </div>
  );
}
