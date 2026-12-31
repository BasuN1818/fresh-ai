import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { generateAIChat } from "@/lib/ai";

const ROUNDS = [
  "HR Introduction",
  "Technical Knowledge",
  "Problem Solving",
  "Project Discussion",
  "Final HR",
];

function extractJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return {};
      }
    }
    return {};
  }
}

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to use AI Live Interview." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      action,
      role,
      difficulty,
      interviewType,
      roundIndex = 0,
      currentQuestion = "",
      attemptCount = 1,
      hintsGiven = 0,
      history = [],
      candidateAnswer = "",
    } = body;

    if (!role || !difficulty || !interviewType) {
      return NextResponse.json(
        { error: "Missing required interview configuration (role, difficulty, interviewType)." },
        { status: 400 }
      );
    }

    if (action === "next-question") {
      const turnStart = Date.now();
      const currentRound = ROUNDS[Math.min(roundIndex, ROUNDS.length - 1)];
      const isFirst = history.length === 0 && !currentQuestion;

      // Deterministic handling for Repeat & Let Me Think so state never resets
      const normalized = candidateAnswer.trim().toLowerCase();
      if (
        currentQuestion &&
        /^(repeat|repeat the question|say that again|can you repeat( that)?|i didn'?t hear you)\.?$/i.test(
          normalized
        )
      ) {
        return NextResponse.json({
          intent: "repeat",
          evaluation: "N/A",
          feedback: "",
          hint: "",
          correctAnswer: "",
          retryAllowed: true,
          nextAction: "retry_same_question",
          nextQuestion: currentQuestion,
          spokenResponse: `Sure. ${currentQuestion}`,
          roundName: currentRound,
          isComplete: false,
        });
      }

      if (currentQuestion && /^(let me think|one second|give me a moment)\.?$/i.test(normalized)) {
        return NextResponse.json({
          intent: "think",
          evaluation: "N/A",
          feedback: "",
          hint: "",
          correctAnswer: "",
          retryAllowed: true,
          nextAction: "retry_same_question",
          nextQuestion: currentQuestion,
          spokenResponse: "Take your time. Whenever you're ready, go ahead.",
          roundName: currentRound,
          isComplete: false,
        });
      }

      if (isFirst) {
        const raw = await generateAIChat({
          messages: [
            {
              role: "system",
              content: `You are a friendly, natural human interviewer conducting a ${difficulty} ${interviewType} interview for an Indian fresher applying for "${role}".
Speak in short, warm, conversational sentences. Ask one opening question.`,
            },
            {
              role: "user",
              content: `Start the interview (Round 1: ${currentRound}). Return ONLY valid JSON: {"spokenResponse": string, "nextQuestion": string}`,
            },
          ],
          format: "json",
        });

        const parsed = extractJson(raw);
        const q =
          parsed.nextQuestion ||
          parsed.spokenResponse ||
          "Hi! Tell me a little about yourself and what got you interested in this role.";

        return NextResponse.json({
          intent: "opening",
          evaluation: "N/A",
          feedback: "",
          hint: "",
          correctAnswer: "",
          retryAllowed: true,
          nextAction: "ask_first",
          nextQuestion: q,
          spokenResponse: parsed.spokenResponse || q,
          roundName: currentRound,
          isComplete: false,
        });
      }

      const systemPrompt = `You are a friendly, patient, human-like technical & HR interviewer interviewing an Indian fresher for "${role}" (${difficulty}, ${interviewType}).
Current Round: ${currentRound}. Current Question: "${currentQuestion}".
Attempt on current question: ${attemptCount} (max 2). Hints given: ${hintsGiven}.

Rules:
1. Read the full conversation history and respond DIRECTLY to what the candidate just said.
2. Detect intent: "answer", "question_to_interviewer", "clarification", "repeat", "hint", "example", "dont_know", "unrelated".
3. If the candidate asks a question, needs clarification, or refers to something earlier, answer naturally and then guide back to the interview.
4. If the candidate answers:
   - Evaluate as "Correct", "Partially Correct", "Incorrect", or "Needs Clarification".
   - If Correct: briefly appreciate what was good and ask a natural follow-up question based on what they said (do NOT jump to an unrelated question).
   - If Partially Correct or Incorrect and attemptCount < 2: explain what is missing in simple English, give a helpful hint, and let them try once more ("nextAction": "retry_same_question").
   - If still incorrect on attempt 2 (or "dont_know"): explain the answer simply with a short example and ask a new follow-up question ("nextAction": "move_to_next_question").
5. Keep "spokenResponse" natural, warm, and concise (2-4 short sentences, no robotic labels like "Feedback:" or "Next question:").

Return ONLY valid JSON:
{
  "intent": string,
  "evaluation": "Correct" | "Partially Correct" | "Incorrect" | "Needs Clarification" | "N/A",
  "feedback": string,
  "hint": string,
  "correctAnswer": string,
  "retryAllowed": boolean,
  "nextAction": "retry_same_question" | "move_to_next_question",
  "nextQuestion": string,
  "spokenResponse": string
}`;

      const recentTurns = history.slice(-6).map((h) => ({
        role: h.speaker === "Interviewer" ? "assistant" : "user",
        content: h.text,
      }));

      const raw = await generateAIChat({
        messages: [
          { role: "system", content: systemPrompt },
          ...recentTurns,
          { role: "user", content: candidateAnswer },
        ],
        format: "json",
        maxOutputTokens: 280,
        temperature: 0.6,
      });

      const parsed = extractJson(raw);
      const intent = parsed.intent || "answer";
      const evaluation = parsed.evaluation || "N/A";
      let nextAction = parsed.nextAction || "move_to_next_question";
      let nextQuestion = parsed.nextQuestion || currentQuestion;
      const feedback = parsed.feedback || "";
      const hint = parsed.hint || "";
      const correctAnswer = parsed.correctAnswer || "";

      if (intent === "answer" && attemptCount >= 2 && nextAction === "retry_same_question") {
        nextAction = "move_to_next_question";
      }
      if (nextAction === "retry_same_question") {
        nextQuestion = currentQuestion;
      }

      const spokenResponse =
        parsed.spokenResponse ||
        [feedback, nextAction === "move_to_next_question" ? nextQuestion : hint]
          .filter(Boolean)
          .join(" ");

      return NextResponse.json({
        intent,
        evaluation,
        feedback,
        hint,
        correctAnswer,
        retryAllowed: nextAction === "retry_same_question",
        nextAction,
        nextQuestion,
        spokenResponse,
        roundName: currentRound,
        serverTimingMs: Date.now() - turnStart,
        isComplete: roundIndex >= ROUNDS.length - 1 && nextAction === "move_to_next_question",
      });
    }

    if (action === "generate-report") {
      const prompt = `You are a senior technical & HR interviewer evaluating a fresher candidate for "${role}" (${difficulty}, ${interviewType}).
Interview transcript:
${history.map((h) => `${h.speaker}: ${h.text}`).join("\n")}

Generate an honest, constructive evaluation based ONLY on the transcript above.
Return ONLY valid JSON with these exact keys:
- "overallScore" (number 0-100)
- "communicationSkills" (number 0-100)
- "technicalKnowledge" (number 0-100)
- "answerRelevance" (number 0-100)
- "problemSolving" (number 0-100)
- "confidenceDelivery" (number 0-100, based on response clarity and structure, not emotion detection)
- "strengths" (array of strings)
- "weaknesses" (array of strings)
- "suggestedImprovements" (array of strings)
- "recommendedTopics" (array of strings)`;

      const raw = await generateAIChat({
        messages: [{ role: "user", content: prompt }],
        format: "json",
      });

      const report = extractJson(raw);
      return NextResponse.json({ report });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (err) {
    console.error("Interview API error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to process interview request." },
      { status: 500 }
    );
  }
}
