"use client";

import { useState } from "react";
import Link from "next/link";

const questions = [
  {
    category: "HR",
    question: "Tell me about yourself.",
    answer: "Introduce your education, relevant skills, projects, strengths and career goals. Keep your answer clear and focused."
  },
  {
    category: "HR",
    question: "Why should we hire you?",
    answer: "Explain how your skills, willingness to learn, problem-solving ability and enthusiasm can contribute to the company."
  },
  {
    category: "Technical",
    question: "What is the difference between let, const and var in JavaScript?",
    answer: "var is function-scoped, while let and const are block-scoped. let can be reassigned; const cannot be reassigned."
  },
  {
    category: "Technical",
    question: "What is OOP?",
    answer: "Object-Oriented Programming organizes software around objects and classes. Its main concepts include encapsulation, inheritance, polymorphism and abstraction."
  },
  {
    category: "Technical",
    question: "What is a database?",
    answer: "A database is an organized collection of data that can be stored, retrieved, updated and managed efficiently."
  },
  {
    category: "HR",
    question: "Where do you see yourself in five years?",
    answer: "Describe realistic career goals, professional growth, stronger technical skills and the value you hope to contribute."
  }
];

export default function InterviewPage() {
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const current = questions[index];

  function next() {
    setIndex((index + 1) % questions.length);
    setShowAnswer(false);
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
      <Link href="/dashboard" className="text-cyan-400">← Back to Dashboard</Link>
      <h1 className="mt-6 text-3xl font-bold">AI Interview Preparation</h1>
      <p className="mt-2 text-slate-400">Practice common fresher interview questions.</p>

      <div className="mt-8 max-w-3xl rounded-2xl border border-slate-800 bg-slate-900 p-7">
        <p className="text-sm font-semibold text-cyan-400">{current.category} Interview</p>
        <p className="mt-3 text-sm text-slate-500">Question {index + 1} of {questions.length}</p>
        <h2 className="mt-5 text-2xl font-semibold">{current.question}</h2>

        {showAnswer && (
          <div className="mt-7 rounded-xl bg-slate-800 p-5">
            <h3 className="font-bold text-cyan-400">Suggested Answer</h3>
            <p className="mt-3 leading-7 text-slate-200">{current.answer}</p>
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <button onClick={() => setShowAnswer(!showAnswer)}
            className="rounded-lg bg-cyan-500 px-5 py-3 font-bold text-slate-950">
            {showAnswer ? "Hide Answer" : "Show Answer"}
          </button>
          <button onClick={next}
            className="rounded-lg border border-slate-600 px-5 py-3 hover:border-cyan-400">
            Next Question →
          </button>
        </div>
      </div>
    </main>
  );
}
