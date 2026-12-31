"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  CameraOff,
  CheckCircle2,
  Clock,
  Loader2,
  Mic,
  MicOff,
  PhoneOff,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import InterviewerAvatar from "@/components/InterviewerAvatar";
import { safeFetchJson } from "@/lib/safeFetchJson";

const ROUNDS = [
  "HR Introduction",
  "Technical Knowledge",
  "Problem Solving",
  "Project Discussion",
  "Final HR",
];

export default function InterviewPanel() {
  const [phase, setPhase] = useState("setup"); // setup | live | report
  const [config, setConfig] = useState({
    role: "Junior Software Developer",
    difficulty: "Medium",
    interviewType: "Mixed",
  });

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const vadIntervalRef = useRef(null);
  const recognitionRef = useRef(null);
  const recognitionActiveRef = useRef(false);
  const lastInterimRef = useRef("");
  const silenceTimerRef = useRef(null);
  const speechQueueRef = useRef(false);
  const speechTokenRef = useRef(0);
  const speechStartedAtRef = useRef(0);
  const currentUtteranceRef = useRef(null);
  const speechKeepAliveRef = useRef(null);
  const submittingRef = useRef(false);
  const transcriptRef = useRef("");
  const phaseRef = useRef("setup");
  const micActiveRef = useRef(false);
  const historyRef = useRef([]);
  const currentQuestionRef = useRef("");
  const roundIndexRef = useRef(0);
  const attemptCountRef = useRef(1);
  const hintsGivenRef = useRef(0);

  const [micActive, setMicActive] = useState(false);
  const [camActive, setCamActive] = useState(false);
  const [micStatus, setMicStatus] = useState("WAITING_FOR_CANDIDATE"); // AI_SPEAKING | WAITING_FOR_CANDIDATE | LISTENING | PROCESSING_ANSWER | GENERATING_QUESTION | ERROR
  const [mediaError, setMediaError] = useState("");
  const [apiError, setApiError] = useState("");
  const [connectionStatus, setConnectionStatus] = useState("Disconnected");

  const [roundIndex, setRoundIndex] = useState(0);
  const [attemptCount, setAttemptCount] = useState(1);
  const [hintsGiven, setHintsGiven] = useState(0);
  const [lastEvaluation, setLastEvaluation] = useState("");
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [lastFeedback, setLastFeedback] = useState("");
  const [history, setHistory] = useState([]);
  const [textAnswer, setTextAnswer] = useState("");
  const [interimText, setInterimText] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechPulse, setSpeechPulse] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [report, setReport] = useState(null);
  const [tabSwitches, setTabSwitches] = useState(0);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    micActiveRef.current = micActive;
  }, [micActive]);

  useEffect(() => {
    if (phase !== "live") return;
    const interval = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    if (phase !== "live") return;
    function onVisChange() {
      if (document.hidden) setTabSwitches((c) => c + 1);
    }
    document.addEventListener("visibilitychange", onVisChange);
    return () => document.removeEventListener("visibilitychange", onVisChange);
  }, [phase]);

  useEffect(() => {
    return () => {
      stopAllMedia();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function stopRecognition() {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    recognitionActiveRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
  }

  function stopSpeech() {
    speechQueueRef.current = false;
    speechTokenRef.current += 1;
    currentUtteranceRef.current = null;
    if (speechKeepAliveRef.current) {
      clearInterval(speechKeepAliveRef.current);
      speechKeepAliveRef.current = null;
    }
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }

  function stopAllMedia() {
    stopSpeech();
    stopRecognition();
    if (vadIntervalRef.current) {
      clearInterval(vadIntervalRef.current);
      vadIntervalRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {
        // ignore
      }
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setMicActive(false);
    setCamActive(false);
    setMicStatus("WAITING_FOR_CANDIDATE");
  }

  function speakText(text, autoListenAfter = true) {
    if (typeof window === "undefined" || !window.speechSynthesis || !text) return;
    const wasSpeaking = window.speechSynthesis.speaking;
    stopRecognition();
    stopSpeech();

    const sentences = text
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (sentences.length === 0) return;

    const token = speechTokenRef.current;
    console.log("[Interview] TTS started:", text);
    speechQueueRef.current = true;
    speechStartedAtRef.current = Date.now();
    setIsSpeaking(true);
    setMicStatus("AI_SPEAKING");

    // Chrome long-speech keep-alive workaround
    speechKeepAliveRef.current = setInterval(() => {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      }
    }, 9000);

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang === "en-IN") ||
      voices.find((v) => v.lang.startsWith("en-")) ||
      null;

    let idx = 0;

    function finishSpeaking() {
      if (token !== speechTokenRef.current) return;
      console.log("[Interview] TTS completed");
      speechQueueRef.current = false;
      currentUtteranceRef.current = null;
      if (speechKeepAliveRef.current) {
        clearInterval(speechKeepAliveRef.current);
        speechKeepAliveRef.current = null;
      }
      setIsSpeaking(false);
      setMicStatus("WAITING_FOR_CANDIDATE");
      if (autoListenAfter && phaseRef.current === "live" && micActiveRef.current) {
        setTimeout(() => startSpeechToText(), 220);
      }
    }

    function speakNext() {
      if (token !== speechTokenRef.current || !speechQueueRef.current || idx >= sentences.length) {
        finishSpeaking();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(sentences[idx]);
      currentUtteranceRef.current = utterance;
      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.lang = preferredVoice?.lang || "en-IN";
      utterance.rate = 0.85;
      utterance.pitch = 1.0;

      utterance.onboundary = () => {
        if (token === speechTokenRef.current) setSpeechPulse((p) => p + 1);
      };
      utterance.onend = () => {
        if (token !== speechTokenRef.current) return;
        idx += 1;
        if (speechQueueRef.current && idx < sentences.length) {
          setTimeout(speakNext, 40);
        } else {
          finishSpeaking();
        }
      };
      utterance.onerror = () => {
        if (token !== speechTokenRef.current) return;
        finishSpeaking();
      };

      window.speechSynthesis.speak(utterance);
    }

    // Start immediately if nothing was speaking; otherwise wait 50ms for Chrome cancel() to settle
    if (!wasSpeaking) {
      speakNext();
    } else {
      setTimeout(() => {
        if (token === speechTokenRef.current && speechQueueRef.current) {
          speakNext();
        }
      }, 50);
    }
  }

  async function fetchInterviewWithTimeout(payload) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      console.log("[Interview] Ollama request started:", payload.action);
      const data = await safeFetchJson("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      console.log("[Interview] AI response completed:", data);
      return data;
    } catch (err) {
      if (err.name === "AbortError") {
        throw new Error("AI response timed out after 30s. Please retry.");
      }
      throw err;
    } finally {
      clearTimeout(timeout);
    }
  }

  async function startInterview() {
    setMediaError("");
    setApiError("");
    setConnectionStatus("Requesting permissions...");

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Camera/Microphone API is not supported in this browser.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      streamRef.current = stream;

      // Setup lightweight VAD barge-in detector ONLY while AI is speaking
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 512;
          source.connect(analyser);
          audioCtxRef.current = ctx;

          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          let consecutiveLoudFrames = 0;

          vadIntervalRef.current = setInterval(() => {
            // Only sample VAD while AI is actively speaking; stay idle during candidate SpeechRecognition
            if (
              !speechQueueRef.current ||
              !micActiveRef.current ||
              ctx.state !== "running" ||
              Date.now() - speechStartedAtRef.current < 1000
            ) {
              consecutiveLoudFrames = 0;
              return;
            }
            analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
            const avg = sum / dataArray.length;

            if (avg > 58) {
              consecutiveLoudFrames += 1;
              if (consecutiveLoudFrames >= 5) {
                console.log("[Interview] VAD barge-in detected (avg=" + Math.round(avg) + "), stopping AI speech");
                consecutiveLoudFrames = 0;
                stopSpeech();
                setMicStatus("WAITING_FOR_CANDIDATE");
                setTimeout(() => startSpeechToText(), 250);
              }
            } else {
              consecutiveLoudFrames = 0;
            }
          }, 90);
        }
      } catch {
        // VAD optional fallback
      }
      const videoTrack = stream.getVideoTracks()[0];
      const audioTrack = stream.getAudioTracks()[0];

      const camOk = Boolean(videoTrack && videoTrack.enabled && videoTrack.readyState === "live");
      const micOk = Boolean(audioTrack && audioTrack.enabled && audioTrack.readyState === "live");

      setCamActive(camOk);
      setMicActive(micOk);
      micActiveRef.current = micOk;

      setPhase("live");
      phaseRef.current = "live";
      setElapsedSeconds(0);
      setRoundIndex(0);
      setHistory([]);
      setTabSwitches(0);
      setConnectionStatus("Connected");

      setTimeout(() => {
        if (videoRef.current && streamRef.current) {
          videoRef.current.srcObject = streamRef.current;
        }
      }, 50);

      setLoadingAI(true);
      const data = await fetchInterviewWithTimeout({
        action: "next-question",
        role: config.role,
        difficulty: config.difficulty,
        interviewType: config.interviewType,
        roundIndex: 0,
        history: [],
      });

      setCurrentQuestion(data.nextQuestion);
      currentQuestionRef.current = data.nextQuestion;
      const initialHistory = [{ speaker: "Interviewer", text: data.nextQuestion }];
      setHistory(initialHistory);
      historyRef.current = initialHistory;
      roundIndexRef.current = 0;
      attemptCountRef.current = 1;
      hintsGivenRef.current = 0;
      speakText(data.nextQuestion, true);
    } catch (err) {
      stopAllMedia();
      setPhase("setup");
      phaseRef.current = "setup";
      setConnectionStatus("Disconnected");
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setMediaError(
          "Camera and microphone permissions were denied. Please allow access in your browser settings and try again."
        );
      } else if (err.name === "NotFoundError") {
        setMediaError("No camera or microphone device was found.");
      } else {
        setApiError(err.message || "Could not start interview.");
      }
    } finally {
      setLoadingAI(false);
    }
  }

  function toggleCamera() {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    if (track) {
      track.enabled = !track.enabled;
      setCamActive(track.enabled && track.readyState === "live");
    }
  }

  function toggleMic() {
    if (!streamRef.current) return;
    const track = streamRef.current.getAudioTracks()[0];
    if (track) {
      track.enabled = !track.enabled;
      const active = track.enabled && track.readyState === "live";
      setMicActive(active);
      micActiveRef.current = active;
      if (!active) stopRecognition();
    }
  }

  function startSpeechToText() {
    if (
      typeof window === "undefined" ||
      phaseRef.current !== "live" ||
      !micActiveRef.current ||
      submittingRef.current ||
      recognitionActiveRef.current ||
      speechQueueRef.current
    ) {
      return;
    }

    setMediaError("");
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMicStatus("Error");
      setMediaError(
        "Speech recognition is not supported in this browser. Please type your answer below."
      );
      return;
    }

    stopRecognition();
    const prefix = transcriptRef.current ? `${transcriptRef.current.trim()} ` : "";

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      console.log("[Interview] Speech recognition started");
      recognitionActiveRef.current = true;
      setMicStatus("WAITING_FOR_CANDIDATE");
    };

    recognition.onresult = (event) => {
      let sessionFinal = "";
      let sessionInterim = "";

      for (let i = 0; i < event.results.length; i++) {
        const piece = event.results[i][0]?.transcript || "";
        if (event.results[i].isFinal) {
          sessionFinal += `${piece} `;
        } else {
          sessionInterim += piece;
        }
      }

      const fullFinal = `${prefix}${sessionFinal}`.trim();
      const trimmedInterim = sessionInterim.trim();

      if (fullFinal) {
        transcriptRef.current = fullFinal;
        setTextAnswer(fullFinal);
        console.log("[Interview] Final transcript:", fullFinal);
      }
      lastInterimRef.current = trimmedInterim;
      setInterimText(trimmedInterim);
      if (trimmedInterim) {
        console.log("[Interview] Interim transcript:", trimmedInterim);
      }

      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }

      if (trimmedInterim) {
        setMicStatus("LISTENING");
        return;
      }

      if (fullFinal.length >= 2) {
        setMicStatus("LISTENING");
        const finalDetectedAt = Date.now();
        silenceTimerRef.current = setTimeout(() => {
          const answerToSend = transcriptRef.current.trim();
          if (answerToSend.length >= 2 && !submittingRef.current && !speechQueueRef.current) {
            console.log(
              "[Interview] User finished speaking (silenceWaitMs=" +
                (Date.now() - finalDetectedAt) +
                "), submitting"
            );
            stopRecognition();
            submitAnswer(null, answerToSend);
          }
        }, 1000);
      }
    };

    recognition.onerror = (event) => {
      console.log("[Interview] Recognition error:", event.error);
      recognitionActiveRef.current = false;
      if (event.error === "aborted") return;
      if (event.error === "no-speech") {
        // Normal silence timeout; onend will restart cleanly
        return;
      }
      setMicStatus("ERROR");
      if (event.error === "not-allowed") {
        setMediaError("Microphone permission denied.");
      } else if (event.error === "audio-capture") {
        setMediaError("Microphone disconnected or unavailable. Reconnect and click Retry Mic.");
      } else {
        setMediaError(`Speech recognition error: ${event.error}. Your text is preserved—click Retry Mic or Submit.`);
      }
    };

    recognition.onend = () => {
      console.log("[Interview] Speech recognition stopped");
      recognitionActiveRef.current = false;
      // Promote any unfinalized interim words so slow/short speech is never lost on unexpected onend
      if (lastInterimRef.current && !submittingRef.current) {
        const promoted = `${transcriptRef.current} ${lastInterimRef.current}`.trim();
        transcriptRef.current = promoted;
        setTextAnswer(promoted);
        lastInterimRef.current = "";
      }
      setInterimText("");
      // Auto-restart if still waiting for candidate or candidate paused during long answer
      if (
        !submittingRef.current &&
        phaseRef.current === "live" &&
        micActiveRef.current &&
        !speechQueueRef.current
      ) {
        setTimeout(() => {
          if (
            !submittingRef.current &&
            phaseRef.current === "live" &&
            micActiveRef.current &&
            !speechQueueRef.current &&
            !recognitionActiveRef.current
          ) {
            startSpeechToText();
          }
        }, 200);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      recognitionActiveRef.current = false;
    }
  }

  async function submitAnswer(e, overrideAnswer) {
    if (e) e.preventDefault();
    const answer = (overrideAnswer ?? textAnswer).trim();
    if (!answer || loadingAI || submittingRef.current) return;

    submittingRef.current = true;
    stopRecognition();
    setMicStatus("PROCESSING_ANSWER");
    setApiError("");
    setLoadingAI(true);
    setInterimText("");

    console.log("[Interview] Answer submitted:", answer);

    const activeHistory = historyRef.current;
    const activeQuestion = currentQuestionRef.current;
    const activeRound = roundIndexRef.current;
    const activeAttempt = attemptCountRef.current;
    const activeHints = hintsGivenRef.current;

    const updatedHistory = [...activeHistory, { speaker: "Candidate", text: answer }];

    try {
      const apiStart = Date.now();
      setMicStatus("GENERATING_QUESTION");
      const data = await fetchInterviewWithTimeout({
        action: "next-question",
        role: config.role,
        difficulty: config.difficulty,
        interviewType: config.interviewType,
        roundIndex: activeRound,
        currentQuestion: activeQuestion,
        attemptCount: activeAttempt,
        hintsGiven: activeHints,
        history: updatedHistory,
        candidateAnswer: answer,
      });
      const apiMs = Date.now() - apiStart;
      console.log(
        `[Interview Timing] apiMs=${apiMs}ms | serverTimingMs=${data.serverTimingMs ?? "n/a"}ms`
      );

      // Only commit answer & clear input after API succeeds
      transcriptRef.current = "";
      setTextAnswer("");

      const isRepeatOrThink = data.intent === "repeat" || data.intent === "think";
      const isRetry = data.nextAction === "retry_same_question";
      const nextRound = isRetry ? activeRound : Math.min(activeRound + 1, ROUNDS.length - 1);

      if (!isRepeatOrThink) {
        setLastEvaluation(data.evaluation && data.evaluation !== "N/A" ? data.evaluation : "");
        setLastFeedback(data.feedback || "");
        setRoundIndex(nextRound);
        roundIndexRef.current = nextRound;
        setCurrentQuestion(data.nextQuestion);
        currentQuestionRef.current = data.nextQuestion;

        if (isRetry) {
          if (data.intent === "answer") {
            attemptCountRef.current = activeAttempt + 1;
            setAttemptCount(activeAttempt + 1);
          }
          if (data.hint) {
            hintsGivenRef.current = activeHints + 1;
            setHintsGiven(activeHints + 1);
          }
        } else {
          attemptCountRef.current = 1;
          hintsGivenRef.current = 0;
          setAttemptCount(1);
          setHintsGiven(0);
        }
      }

      setMicStatus("AI_SPEAKING");
      const nextHist = [
        ...updatedHistory,
        { speaker: "Interviewer", text: data.spokenResponse || data.nextQuestion },
      ];
      setHistory(nextHist);
      historyRef.current = nextHist;
      speakText(data.spokenResponse || data.nextQuestion, true);
    } catch (err) {
      // Preserve candidate's answer so they can retry without losing it
      transcriptRef.current = answer;
      setTextAnswer(answer);
      setApiError(err.message);
      setMicStatus("ERROR");
    } finally {
      setLoadingAI(false);
      submittingRef.current = false;
    }
  }

  async function endInterview() {
    stopAllMedia();
    setLoadingAI(true);
    setApiError("");
    setPhase("report");
    phaseRef.current = "report";
    setConnectionStatus("Completed");

    try {
      const data = await fetchInterviewWithTimeout({
        action: "generate-report",
        role: config.role,
        difficulty: config.difficulty,
        interviewType: config.interviewType,
        history,
      });
      setReport(data.report);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoadingAI(false);
    }
  }

  const mins = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
  const secs = String(elapsedSeconds % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      {(mediaError || apiError) && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-300"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{mediaError || apiError}</span>
          </div>
          {phase === "live" && (
            <button
              type="button"
              onClick={() => {
                setMediaError("");
                setApiError("");
                startSpeechToText();
              }}
              className="shrink-0 rounded-lg border border-red-400/40 px-3 py-1 font-semibold text-red-200 hover:bg-red-500/20"
            >
              Retry Mic
            </button>
          )}
        </div>
      )}

      {phase === "setup" && (
        <section className="rounded-2xl border border-slate-800 bg-[#0B1728] p-6">
          <h2 className="text-lg font-bold text-[#F8FAFC]">Configure Live AI Interview</h2>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Select your target role, difficulty, and interview type. Camera and microphone
            permissions will be requested when you click Start Interview.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">Job Role</label>
              <input
                value={config.role}
                onChange={(e) => setConfig({ ...config, role: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#07111F] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">Difficulty</label>
              <select
                value={config.difficulty}
                onChange={(e) => setConfig({ ...config, difficulty: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#07111F] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
              >
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">Interview Type</label>
              <select
                value={config.interviewType}
                onChange={(e) => setConfig({ ...config, interviewType: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#07111F] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
              >
                <option>HR</option>
                <option>Technical</option>
                <option>Behavioral</option>
                <option>Mixed</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-[#101F33] p-4">
            <div className="text-xs text-[#94A3B8]">
              <p className="font-semibold text-[#F8FAFC]">
                Camera &amp; Microphone Required
              </p>
              <p className="mt-0.5">
                Your webcam stream stays in your browser. Speech (en-IN) is converted to
                text for AI evaluation.
              </p>
            </div>
            <button
              type="button"
              onClick={startInterview}
              disabled={loadingAI}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#8B5CF6] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_-6px_rgba(59,130,246,0.5)] transition-all hover:brightness-110"
            >
              <Play className="h-4 w-4" />
              Start Interview
            </button>
          </div>
        </section>
      )}

      {phase === "live" && (
        <div className="rounded-2xl border border-slate-800 bg-[#0B1728] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <span className="text-xs font-semibold text-[#22D3EE]">
                ROUND {roundIndex + 1} OF {ROUNDS.length} • {ROUNDS[roundIndex]}
              </span>
              <h3 className="text-base font-bold text-[#F8FAFC]">{config.role}</h3>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="rounded-full border border-slate-700 bg-[#101F33] px-3 py-1 text-[#22D3EE]">
                {micStatus === "AI_SPEAKING"
                  ? "AI Speaking"
                  : micStatus === "WAITING_FOR_CANDIDATE"
                  ? "Waiting for Your Answer"
                  : micStatus === "LISTENING"
                  ? "Listening"
                  : micStatus === "PROCESSING_ANSWER"
                  ? "Processing Your Answer"
                  : micStatus === "GENERATING_QUESTION"
                  ? "Generating Next Question"
                  : micStatus === "ERROR"
                  ? "Microphone Error"
                  : micStatus}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                {connectionStatus}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-sm font-semibold text-[#F8FAFC]">
                <Clock className="h-3.5 w-3.5 text-[#22D3EE]" />
                {mins}:{secs}
              </span>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <InterviewerAvatar
              isSpeaking={isSpeaking}
              speechPulse={speechPulse}
              micStatus={micStatus}
            />

            <div className="relative aspect-video overflow-hidden rounded-2xl border border-slate-800 bg-[#07111F]">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className={`h-full w-full object-cover ${
                  camActive ? "opacity-100" : "opacity-0"
                }`}
              />
              {!camActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-xs text-[#94A3B8]">
                  <CameraOff className="h-8 w-8 text-slate-600" />
                  <p className="mt-2">Camera is off</p>
                </div>
              )}
              <div className="absolute bottom-3 left-3 rounded-full border border-slate-700 bg-[#0B1728]/90 px-3 py-1 text-[11px] font-medium text-[#94A3B8]">
                Candidate ({camActive ? "Camera On" : "Camera Off"})
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2 rounded-xl border border-slate-800 bg-[#101F33] p-4">
            {lastFeedback && (
              <p className="text-xs text-emerald-300">
                {lastEvaluation && (
                  <span className="mr-2 rounded bg-cyan-400/15 px-2 py-0.5 font-semibold text-[#22D3EE]">
                    {lastEvaluation}
                  </span>
                )}
                <strong>Feedback:</strong> {lastFeedback}
              </p>
            )}
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#22D3EE]">CURRENT QUESTION</p>
                <p className="mt-1 text-sm font-medium text-[#F8FAFC]">
                  {loadingAI ? "Evaluating & preparing next question..." : currentQuestion}
                </p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                {isSpeaking ? (
                  <button
                    type="button"
                    onClick={stopSpeech}
                    className="rounded-lg border border-slate-700 bg-[#0B1728] p-2 text-amber-300 hover:text-amber-200"
                    title="Stop AI voice"
                  >
                    <VolumeX className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => speakText(currentQuestion, false)}
                    disabled={!currentQuestion}
                    className="rounded-lg border border-slate-700 bg-[#0B1728] p-2 text-[#94A3B8] hover:text-[#22D3EE]"
                    title="Replay AI question"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {interimText && (
            <p className="mt-2 text-xs italic text-[#22D3EE]">
              Capturing: &ldquo;{interimText}&rdquo;
            </p>
          )}

          <form onSubmit={(e) => submitAnswer(e)} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={startSpeechToText}
              disabled={isSpeaking || loadingAI || !micActive}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
                micStatus === "LISTENING" || micStatus === "WAITING_FOR_CANDIDATE"
                  ? "border-cyan-400 bg-cyan-400/20 text-[#22D3EE]"
                  : "border-slate-700 bg-[#101F33] text-[#F8FAFC] disabled:opacity-50"
              }`}
            >
              <Mic className="h-4 w-4" />
              {micStatus === "LISTENING"
                ? "Listening (en-IN)..."
                : micStatus === "WAITING_FOR_CANDIDATE"
                ? "Mic Ready (Speak)"
                : "Speak Answer"}
            </button>

            <input
              type="text"
              value={textAnswer}
              onChange={(e) => setTextAnswer(e.target.value)}
              placeholder="Your spoken or typed answer appears here..."
              className="flex-1 rounded-xl border border-slate-700 bg-[#07111F] px-4 py-2.5 text-sm text-[#F8FAFC]"
            />

            <button
              type="submit"
              disabled={loadingAI || !textAnswer.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#8B5CF6] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_6px_18px_-4px_rgba(59,130,246,0.45)] disabled:opacity-50"
            >
              {loadingAI ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Submit
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={toggleMic}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                  micActive
                    ? "border-cyan-400/40 bg-cyan-400/15 text-[#22D3EE]"
                    : "border-slate-700 bg-[#101F33] text-[#94A3B8]"
                }`}
              >
                {micActive ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
                {micActive ? "Mic On" : "Mic Off"}
              </button>

              <button
                type="button"
                onClick={toggleCamera}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                  camActive
                    ? "border-cyan-400/40 bg-cyan-400/15 text-[#22D3EE]"
                    : "border-slate-700 bg-[#101F33] text-[#94A3B8]"
                }`}
              >
                {camActive ? (
                  <Camera className="h-3.5 w-3.5" />
                ) : (
                  <CameraOff className="h-3.5 w-3.5" />
                )}
                {camActive ? "Camera On" : "Camera Off"}
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] text-[#94A3B8]">
                Tab switches: {tabSwitches}
              </span>
              <button
                type="button"
                onClick={endInterview}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/20 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/30"
              >
                <PhoneOff className="h-3.5 w-3.5" />
                End Interview
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === "report" && (
        <div className="space-y-6 rounded-2xl border border-slate-800 bg-[#0B1728] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#F8FAFC]">
                Interview Performance Report
              </h2>
              <p className="text-xs text-[#94A3B8]">
                {config.role} • {config.difficulty} • {config.interviewType}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setReport(null);
                setPhase("setup");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#101F33] px-4 py-2 text-xs font-semibold text-[#F8FAFC]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#22D3EE]" />
              New Interview
            </button>
          </div>

          {loadingAI ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#94A3B8]">
              <Loader2 className="h-5 w-5 animate-spin text-[#22D3EE]" />
              Generating your detailed evaluation report...
            </div>
          ) : report ? (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  ["Overall", report.overallScore],
                  ["Communication", report.communicationSkills],
                  ["Technical", report.technicalKnowledge],
                  ["Relevance", report.answerRelevance],
                  ["Problem Solving", report.problemSolving],
                  ["Delivery", report.confidenceDelivery],
                ].map(([label, score]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-slate-800 bg-[#101F33] p-4 text-center"
                  >
                    <p className="text-xs text-[#94A3B8]">{label}</p>
                    <p className="mt-1 text-2xl font-bold text-[#22D3EE]">
                      {score ?? "—"}/100
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-[#101F33] p-4">
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    Strengths
                  </h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[#F8FAFC]">
                    {(report.strengths || []).map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#101F33] p-4">
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold text-amber-400">
                    <ShieldCheck className="h-4 w-4" />
                    Areas to Improve
                  </h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[#F8FAFC]">
                    {(report.weaknesses || []).map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#101F33] p-4">
                <h3 className="text-sm font-semibold text-[#22D3EE]">
                  Recommended Topics to Study
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(report.recommendedTopics || []).map((t, i) => (
                    <span
                      key={i}
                      className="rounded-lg bg-[#0B1728] px-3 py-1 text-xs text-[#F8FAFC]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#94A3B8]">
              No report data available.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
