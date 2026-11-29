
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Clock,
  Zap,
  Target,
  Keyboard,
  Trophy,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  Home,
  RefreshCw,
  Timer,
  Gauge,
  Play,
  Sparkles,
} from "lucide-react";

import { apiRequest } from "../services/api";

const DURATIONS = [
  { value: 15, label: "15 Sec" },
  { value: 30, label: "30 Sec" },
  { value: 60, label: "1 Min" },
  { value: 120, label: "2 Min" },
  { value: 180, label: "3 Min" },
  { value: 240, label: "4 Min" },
  { value: 300, label: "5 Min" },
  { value: 360, label: "6 Min" },
  { value: 420, label: "7 Min" },
  { value: 480, label: "8 Min" },
  { value: 540, label: "9 Min" },
  { value: 600, label: "10 Min" },
  { value: null, label: "Full Time" },
];

const SAMPLE_PARAGRAPHS = [
  {
    _id: "sample-1",
    title: "Technology and Modern Life",
    difficulty: "Easy",
    content:
      "Technology has changed the way people communicate, learn, and work. With the help of modern computers and the internet, people can access information from almost anywhere in the world. Digital tools make everyday tasks faster and more convenient. However, using technology wisely is important because balance helps us stay productive, healthy, and connected with the people around us.",
  },
  {
    _id: "sample-2",
    title: "The Power of Consistency",
    difficulty: "Medium",
    content:
      "Success does not usually happen overnight. It is the result of small efforts repeated consistently over a long period of time. People who practice every day gradually improve their skills and confidence. Even when progress seems slow, every attempt teaches something valuable. The key is to remain patient, learn from mistakes, and keep moving forward with determination.",
  },
  {
    _id: "sample-3",
    title: "The Future of Artificial Intelligence",
    difficulty: "Hard",
    content:
      "Artificial intelligence is transforming industries by helping people analyze information, automate repetitive tasks, and solve complex problems. Modern systems can recognize patterns, understand language, and support decision making. Despite these advances, responsible development remains essential. Human judgment, transparency, privacy, and fairness must guide the use of intelligent technology as it becomes part of everyday life.",
  },
];

const formatTime = (seconds) => {
  const safeSeconds = Math.max(0, Math.floor(seconds || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = safeSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
};

function TypingTest() {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const selectedLesson = location.state?.paragraph || null;

  const requestedDuration = Number(searchParams.get("duration"));

  const initialDuration = DURATIONS.some(
    (item) => item.value === requestedDuration
  )
    ? requestedDuration
    : 60;

  const [duration, setDuration] = useState(initialDuration);
  const [timeLeft, setTimeLeft] = useState(initialDuration);

  const [paragraphs, setParagraphs] = useState([]);
  const [paragraphIndex, setParagraphIndex] = useState(0);

  const [typedText, setTypedText] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isLoading, setIsLoading] = useState(!selectedLesson);
  const [loadError, setLoadError] = useState("");

  const [results, setResults] = useState(null);
  const [saveStatus, setSaveStatus] = useState("idle");
  const [saveMessage, setSaveMessage] = useState("");

  const inputRef = useRef(null);
  const startTimeRef = useRef(null);
  const typedTextRef = useRef("");
  const finishedRef = useRef(false);

  const activeParagraph = selectedLesson || paragraphs[paragraphIndex];

  const paragraphText =
    activeParagraph?.content ||
    activeParagraph?.text ||
    activeParagraph?.paragraph ||
    "";

  // FETCH PARAGRAPHS
  useEffect(() => {
    if (selectedLesson) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    const fetchParagraphs = async () => {
      try {
        setIsLoading(true);
        setLoadError("");

        const response = await apiRequest("/paragraphs/published");

        const data =
          response?.paragraphs ||
          response?.data?.paragraphs ||
          response?.data ||
          [];

        if (!Array.isArray(data)) {
          throw new Error("Invalid paragraph data received.");
        }

        if (isMounted) {
          setParagraphs(data.length ? data : SAMPLE_PARAGRAPHS);
        }
      } catch (error) {
        console.error("Paragraph fetch error:", error);

        if (isMounted) {
          setParagraphs(SAMPLE_PARAGRAPHS);
          setLoadError(
            "Server paragraphs could not be loaded. Sample paragraphs are being shown."
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchParagraphs();

    return () => {
      isMounted = false;
    };
  }, [selectedLesson]);

  // LIVE STATISTICS
  const correctChars = useMemo(() => {
    let count = 0;

    for (let i = 0; i < typedText.length; i++) {
      if (typedText[i] === paragraphText[i]) count++;
    }

    return count;
  }, [typedText, paragraphText]);

  const incorrectChars = typedText.length - correctChars;

  const accuracy = typedText.length
    ? Math.round((correctChars / typedText.length) * 100)
    : 100;

  const elapsedSeconds = duration === null
    ? timeLeft
    : duration - timeLeft;

  const effectiveElapsed = isFinished
    ? results?.duration || 0
    : elapsedSeconds;

  const wpm =
    effectiveElapsed > 0
      ? Math.round(correctChars / 5 / (effectiveElapsed / 60))
      : 0;

  const cpm =
    effectiveElapsed > 0
      ? Math.round(correctChars / (effectiveElapsed / 60))
      : 0;

  const progress = paragraphText.length
    ? Math.min((typedText.length / paragraphText.length) * 100, 100)
    : 0;

  // SAVE RESULT
  const saveResult = useCallback(
    async (testResults) => {
      try {
        setSaveStatus("saving");
        setSaveMessage("");

        const mode = selectedLesson
          ? `Lesson: ${selectedLesson.title || "Practice"}`
          : duration === null
            ? "Full Time"
            : `Timed ${duration}s`;

        await apiRequest("/tests", {
          method: "POST",
          body: JSON.stringify({
            mode,
            wpm: testResults.wpm,
            accuracy: testResults.accuracy,
            cpm: testResults.cpm,
            duration: testResults.duration,
            totalCharacters: testResults.totalCharacters,
            correctCharacters: testResults.correctCharacters,
            incorrectCharacters: testResults.incorrectCharacters,
            errors: testResults.incorrectCharacters,
            paragraphId: activeParagraph?._id || null,
          }),
        });

        setSaveStatus("saved");
        setSaveMessage("Your result has been saved successfully.");
      } catch (error) {
        console.error("Result save error:", error);
        setSaveStatus("error");
        setSaveMessage(
          error.message || "Could not save your result."
        );
      }
    },
    [selectedLesson, duration, activeParagraph]
  );

  // FINISH TEST
  const finishTest = useCallback(
    (finalText, elapsed) => {
      if (finishedRef.current) return;

      finishedRef.current = true;

      const safeElapsed = Math.max(1, Math.floor(elapsed));

      const correct = finalText
        .split("")
        .filter((char, index) => char === paragraphText[index]).length;

      const incorrect = finalText.length - correct;

      const finalAccuracy = finalText.length
        ? Math.round((correct / finalText.length) * 100)
        : 100;

      const finalResults = {
        wpm: Math.round(correct / 5 / (safeElapsed / 60)),
        cpm: Math.round(correct / (safeElapsed / 60)),
        accuracy: finalAccuracy,
        correctCharacters: correct,
        incorrectCharacters: incorrect,
        totalCharacters: finalText.length,
        duration: safeElapsed,
      };

      setResults(finalResults);
      setIsRunning(false);
      setIsFinished(true);

      setTimeLeft(
        duration === null
          ? safeElapsed
          : Math.max(0, duration - safeElapsed)
      );

      saveResult(finalResults);
    },
    [paragraphText, duration, saveResult]
  );

  // TIMER
  useEffect(() => {
    if (!isRunning || !startTimeRef.current) return;

    const updateTimer = () => {
      const elapsed = Math.floor(
        (Date.now() - startTimeRef.current) / 1000
      );

      if (duration === null) {
        setTimeLeft(elapsed);
        return;
      }

      const remaining = Math.max(0, duration - elapsed);
      setTimeLeft(remaining);

      if (remaining <= 0) {
        finishTest(typedTextRef.current, duration);
      }
    };

    updateTimer();

    const interval = setInterval(updateTimer, 200);

    return () => clearInterval(interval);
  }, [isRunning, duration, finishTest]);

  // RESET TEST
  const resetTest = useCallback(
    (newDuration = duration) => {
      typedTextRef.current = "";
      startTimeRef.current = null;
      finishedRef.current = false;

      setTypedText("");
      setTimeLeft(newDuration ?? 0);
      setIsRunning(false);
      setIsFinished(false);
      setResults(null);
      setSaveStatus("idle");
      setSaveMessage("");

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    },
    [duration]
  );

  const changeDuration = (newDuration) => {
    if (isRunning) return;

    setDuration(newDuration);
    resetTest(newDuration);

    setTimeout(() => inputRef.current?.focus(), 50);
  };

  // HANDLE TYPING
  const handleTyping = (event) => {
    if (isFinished || !paragraphText) return;

    const value = event.target.value.slice(0, paragraphText.length);

    if (!startTimeRef.current && value.length > 0) {
      startTimeRef.current = Date.now();
      setIsRunning(true);
    }

    typedTextRef.current = value;
    setTypedText(value);

    if (value.length >= paragraphText.length) {
      const elapsed = startTimeRef.current
        ? (Date.now() - startTimeRef.current) / 1000
        : 1;

      finishTest(value, elapsed);
    }
  };

  // NEXT PARAGRAPH
  const nextParagraph = () => {
    if (selectedLesson || !paragraphs.length) return;

    const nextIndex = (paragraphIndex + 1) % paragraphs.length;

    setParagraphIndex(nextIndex);
    resetTest(duration);

    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const restartTest = () => {
    resetTest(duration);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  // CHARACTER HIGHLIGHTING
  const renderParagraph = () =>
    paragraphText.split("").map((character, index) => {
      let className = "transition-colors duration-100 ";

      if (index < typedText.length) {
        className +=
          typedText[index] === character
            ? "text-emerald-600 bg-emerald-50"
            : "text-red-500 bg-red-100 underline decoration-red-400";
      } else if (index === typedText.length && !isFinished) {
        className += "text-indigo-700 bg-indigo-100 rounded-sm";
      } else {
        className += "text-slate-400";
      }

      return (
        <span className={className} key={index}>
          {character === " " ? "\u00A0" : character}
        </span>
      );
    });

  // LOADING
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
        <h2 className="mt-5 text-xl font-bold text-slate-800">
          Preparing your typing test...
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Loading your practice paragraph
        </p>
      </div>
    );
  }

  if (!paragraphText) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-5 text-center">
        <AlertCircle className="w-12 h-12 text-red-500" />
        <h2 className="mt-4 text-2xl font-bold text-slate-800">
          No paragraph available
        </h2>
        <p className="mt-2 text-slate-500">
          Please add a published paragraph or select a lesson.
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
        >
          <Home size={17} />
          Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-sky-50/50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* TOP NAVIGATION */}
        <header className="mb-10 flex items-center justify-between gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600"
          >
            <ArrowLeft size={17} />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-lg font-black tracking-tight text-slate-800"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-lg shadow-indigo-200">
              <Keyboard size={21} />
            </span>
            TypeMaster
          </Link>

          <button
            onClick={restartTest}
            disabled={isRunning}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw size={16} />
            <span className="hidden sm:inline">Restart</span>
          </button>
        </header>

        {/* PAGE HEADING */}
        <section className="mb-9 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-xs font-extrabold tracking-widest text-indigo-600">
            <Sparkles size={14} />
            IMPROVE YOUR SKILLS
          </div>

          <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Master Your{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-sky-500 bg-clip-text text-transparent">
              Typing Speed
            </span>
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
            Practice regularly, improve your accuracy, and become a faster
            typist.
          </p>
        </section>

        {loadError && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {loadError}
          </div>
        )}

        {/* DURATION SELECTOR */}
        <section className="mb-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
              <Timer size={21} />
            </div>

            <div>
              <h3 className="font-extrabold text-slate-800">
                Choose Test Duration
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Select how long you want to practice.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {DURATIONS.map((item) => (
              <button
                key={item.label}
                onClick={() => changeDuration(item.value)}
                disabled={isRunning}
                className={`rounded-xl border px-4 py-3 text-xs font-bold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
                  duration === item.value
                    ? "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-200"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {isRunning && (
            <p className="mt-3 text-xs text-amber-600">
              Finish or restart your current test to change duration.
            </p>
          )}
        </section>

        {/* STATISTICS */}
        <section className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            {
              label: duration === null ? "Elapsed Time" : "Time Left",
              value: formatTime(timeLeft),
              sub: duration === null ? "Unlimited practice" : "Countdown timer",
              icon: Clock,
              color: "bg-sky-50 text-sky-600",
            },
            {
              label: "WPM",
              value: wpm,
              sub: "Words per minute",
              icon: Zap,
              color: "bg-amber-50 text-amber-600",
            },
            {
              label: "Accuracy",
              value: `${accuracy}%`,
              sub: "Typing precision",
              icon: Target,
              color: "bg-emerald-50 text-emerald-600",
            },
            {
              label: "Errors",
              value: incorrectChars,
              sub: "Incorrect characters",
              icon: XCircle,
              color: "bg-rose-50 text-rose-600",
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:p-5"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-xl ${stat.color}`}
                  >
                    <Icon size={18} />
                  </span>
                  <span className="text-xs font-bold text-slate-500">
                    {stat.label}
                  </span>
                </div>

                <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-800 tabular-nums">
                  {stat.value}
                </h2>

                <p className="mt-1 text-[11px] text-slate-400">
                  {stat.sub}
                </p>
              </div>
            );
          })}
        </section>

        {/* PROGRESS */}
        <section className="mb-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-800">
                Typing Progress
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                {typedText.length} / {paragraphText.length} characters
              </p>
            </div>

            <span className="text-lg font-black text-indigo-600">
              {Math.round(progress)}%
            </span>
          </div>

          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-sky-500 transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        {/* TYPING AREA */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-extrabold tracking-widest text-indigo-600">
                {selectedLesson ? "LESSON PRACTICE" : "TYPING CHALLENGE"}
              </span>

              <h2 className="mt-2 text-xl font-black text-slate-800">
                {activeParagraph.title || "Your Typing Paragraph"}
              </h2>
            </div>

            <span className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
              {activeParagraph.difficulty || "Practice"}
            </span>
          </div>

          <div className="mb-5 flex items-start gap-2 rounded-xl bg-indigo-50 p-3 text-xs leading-6 text-indigo-700">
            <Keyboard size={17} className="mt-1 shrink-0" />
            Type the text below. Correct characters turn green and mistakes
            turn red.
          </div>

          {/* PARAGRAPH */}
          <div className="mb-6 min-h-48 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 font-mono text-base leading-[2.2] tracking-wide shadow-inner sm:p-7 sm:text-lg">
            {renderParagraph()}
          </div>

          {/* INPUT */}
          <div className="rounded-2xl border border-slate-200 p-3 transition focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-100 sm:p-4">
            <label
              htmlFor="typing-input"
              className="mb-3 block text-[10px] font-extrabold tracking-widest text-slate-500"
            >
              YOUR TYPING AREA
            </label>

            <textarea
              id="typing-input"
              ref={inputRef}
              value={typedText}
              onChange={handleTyping}
              disabled={isFinished}
              placeholder={
                isFinished
                  ? "Test completed! Check your result below."
                  : "Start typing here..."
              }
              spellCheck="false"
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              className="min-h-40 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm leading-8 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white sm:text-base disabled:cursor-not-allowed disabled:opacity-60"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
              <span className="flex items-center gap-2">
                {isRunning ? (
                  <>
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                    Test in progress
                  </>
                ) : isFinished ? (
                  "Test completed"
                ) : (
                  "Timer starts when you type"
                )}
              </span>

              <span>{typedText.length} characters typed</span>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="mt-5 flex flex-col justify-end gap-3 sm:flex-row">
            <button
              onClick={restartTest}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
            >
              <RefreshCw size={17} />
              Restart Test
            </button>

            {!selectedLesson && (
              <button
                onClick={nextParagraph}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                Next Paragraph
                <ArrowRight size={17} />
              </button>
            )}
          </div>
        </section>

        {/* RESULTS */}
        {isFinished && results && (
          <section className="mt-6 overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-lg shadow-indigo-100/50">
            <div className="h-1.5 bg-gradient-to-r from-indigo-600 via-violet-500 to-sky-500" />

            <div className="p-5 sm:p-8">
              <div className="mb-7 flex items-center gap-4">
                <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-amber-50 text-amber-500">
                  <Trophy size={29} />
                </div>

                <div>
                  <span className="text-[10px] font-extrabold tracking-widest text-indigo-600">
                    TEST COMPLETED
                  </span>
                  <h2 className="mt-1 text-2xl font-black text-slate-800">
                    Excellent Work!
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Your typing performance summary is ready.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  { label: "WPM", value: results.wpm },
                  { label: "Accuracy", value: `${results.accuracy}%` },
                  { label: "CPM", value: results.cpm },
                  { label: "Time Taken", value: formatTime(results.duration) },
                  {
                    label: "Correct",
                    value: results.correctCharacters,
                    color: "text-emerald-600",
                  },
                  {
                    label: "Incorrect",
                    value: results.incorrectCharacters,
                    color: "text-rose-500",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <p className="text-xs font-bold text-slate-400">
                      {item.label}
                    </p>
                    <h3
                      className={`mt-2 text-2xl font-black ${
                        item.color || "text-slate-800"
                      }`}
                    >
                      {item.value}
                    </h3>
                  </div>
                ))}
              </div>

              {/* SAVE STATUS */}
              <div
                className={`mt-5 flex items-center gap-2 rounded-xl p-3 text-xs font-semibold ${
                  saveStatus === "saved"
                    ? "bg-emerald-50 text-emerald-700"
                    : saveStatus === "error"
                      ? "bg-rose-50 text-rose-600"
                      : "bg-amber-50 text-amber-700"
                }`}
              >
                {saveStatus === "saving" ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : saveStatus === "saved" ? (
                  <CheckCircle2 size={17} />
                ) : saveStatus === "error" ? (
                  <AlertCircle size={17} />
                ) : (
                  <Clock size={17} />
                )}

                {saveMessage || "Your result is ready."}
              </div>

              {/* RESULT ACTIONS */}
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <button
                  onClick={restartTest}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                >
                  <RotateCcw size={17} />
                  Try Again
                </button>

                {!selectedLesson && (
                  <button
                    onClick={nextParagraph}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
                  >
                    Next Challenge
                    <ArrowRight size={17} />
                  </button>
                )}

                <Link
                  to="/dashboard"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-5 py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
                >
                  <Home size={17} />
                  Dashboard
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* FOOTER */}
        <footer className="py-8 text-center">
          <p className="inline-flex items-center gap-2 text-xs text-slate-400">
            <Gauge size={15} />
            Practice daily. Progress consistently. Type confidently.
          </p>
        </footer>
      </div>
    </div>
  );
}

export default TypingTest;
