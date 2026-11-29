
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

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
  Crown,
  Medal,
} from "lucide-react";

import { apiRequest } from "../services/api";

// ======================================
// TEST DURATIONS
// ======================================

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

// ======================================
// FALLBACK PARAGRAPHS
// ======================================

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

// ======================================
// HELPERS
// ======================================

const formatTime = (seconds) => {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const minutes = Math.floor(safe / 60);
  const remaining = safe % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remaining
  ).padStart(2, "0")}`;
};

// Extract paragraph text from different lesson formats
const getParagraphContent = (item) => {
  if (!item) return "";

  if (typeof item === "string") {
    return item.trim();
  }

  if (typeof item !== "object") {
    return "";
  }

  const possibleContent = [
    item.content,
    item.text,
    item.paragraph,
    item.paragraphText,
    item.lessonContent,
    item.description,
    item.passage,
  ];

  for (const value of possibleContent) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }

    if (value && typeof value === "object") {
      const nested = getParagraphContent(value);
      if (nested) return nested;
    }
  }

  return "";
};

// ======================================
// MAIN COMPONENT
// ======================================

function TypingTest() {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const routeState = location.state || {};

  const [paragraphZoom, setParagraphZoom] = useState(20);

  const zoomIn = () => {
    setParagraphZoom((prev) => Math.min(prev + 2, 36));
  };

  const zoomOut = () => {
    setParagraphZoom((prev) => Math.max(prev - 2, 14));
  };

  const resetZoom = () => {
    setParagraphZoom(20);
  };

  // ======================================
  // SELECTED LESSON FIX
  // ======================================

  // Supports different navigation state formats:
  // navigate("/typing-test", { state: { paragraph: lesson } })
  // navigate("/typing-test", { state: { lesson: lesson } })
  // navigate("/typing-test", { state: { selectedLesson: lesson } })
  // navigate("/typing-test", { state: lesson })

  const lessonCandidates = [
    routeState.selectedLesson,
    routeState.lesson,
    routeState.paragraph,
    routeState,
  ];

  const selectedLessonData = lessonCandidates.find(
    (item) => getParagraphContent(item)
  );

  const selectedLesson = selectedLessonData
    ? {
        ...(
          typeof selectedLessonData === "object"
            ? selectedLessonData
            : {}
        ),
        content: getParagraphContent(selectedLessonData),
        title:
          selectedLessonData?.title ||
          selectedLessonData?.name ||
          routeState.lessonTitle ||
          "Lesson Practice",
        difficulty:
          selectedLessonData?.difficulty || "Practice",
        _id: selectedLessonData?._id || null,
      }
    : null;

  const durationParam = searchParams.get("duration");

  const requestedDuration =
    durationParam === null ? 60 : Number(durationParam);

  const initialDuration = DURATIONS.some(
    (item) => item.value === requestedDuration
  )
    ? requestedDuration
    : 60;

  // ======================================
  // STATES
  // ======================================

  const [duration, setDuration] = useState(initialDuration);
  const [timeLeft, setTimeLeft] = useState(initialDuration);

  const [paragraphs, setParagraphs] = useState([]);
  const [paragraphIndex, setParagraphIndex] = useState(0);

  const [typedText, setTypedText] = useState("");

  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [loadError, setLoadError] = useState("");

  const [results, setResults] = useState(null);

  const [saveStatus, setSaveStatus] = useState("idle");
  const [saveMessage, setSaveMessage] = useState("");

  // ======================================
  // REFS
  // ======================================

  const inputRef = useRef(null);
  const startTimeRef = useRef(null);
  const typedTextRef = useRef("");
  const finishedRef = useRef(false);

  // ======================================
  // ACTIVE PARAGRAPH
  // ======================================

  const activeParagraph =
    selectedLesson || paragraphs[paragraphIndex];

  const paragraphText =
    getParagraphContent(activeParagraph);

  // ======================================
  // FETCH PARAGRAPHS
  // ======================================

  useEffect(() => {
    let mounted = true;

    const fetchParagraphs = async () => {
      // If a valid lesson was selected, use it directly.
      if (selectedLesson?.content) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setLoadError("");

        const response = await apiRequest(
          "/paragraphs/published"
        );

        const data =
          response?.paragraphs ||
          response?.data?.paragraphs ||
          response?.data ||
          [];

        if (!Array.isArray(data)) {
          throw new Error("Invalid paragraph response.");
        }

        if (mounted) {
          setParagraphs(
            data.length > 0 ? data : SAMPLE_PARAGRAPHS
          );
        }
      } catch (error) {
        console.error("Paragraph loading error:", error);

        if (mounted) {
          setParagraphs(SAMPLE_PARAGRAPHS);

          setLoadError(
            "Unable to load server paragraphs. Sample paragraphs are displayed."
          );
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    fetchParagraphs();

    return () => {
      mounted = false;
    };
  }, [selectedLesson]);

  // ======================================
  // LIVE STATISTICS
  // ======================================

  const correctChars = useMemo(() => {
    let count = 0;

    for (let i = 0; i < typedText.length; i++) {
      if (typedText[i] === paragraphText[i]) {
        count++;
      }
    }

    return count;
  }, [typedText, paragraphText]);

  const incorrectChars = typedText.length - correctChars;

  const accuracy = typedText.length
    ? Math.round((correctChars / typedText.length) * 100)
    : 100;

  const elapsedSeconds =
    duration === null
      ? timeLeft
      : duration - timeLeft;

  const effectiveElapsed = isFinished
    ? results?.duration || 1
    : Math.max(1, elapsedSeconds);

  const wpm =
    typedText.length > 0
      ? Math.round(
          correctChars / 5 / (effectiveElapsed / 60)
        )
      : 0;

  const cpm =
    typedText.length > 0
      ? Math.round(correctChars / (effectiveElapsed / 60))
      : 0;

  const progress = paragraphText.length
    ? Math.min(
        (typedText.length / paragraphText.length) * 100,
        100
      )
    : 0;

  // ======================================
  // RESET TEST
  // ======================================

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

  // ======================================
  // SAVE RESULT
  // ======================================

  const saveResult = useCallback(
    async (testResults) => {
      try {
        setSaveStatus("saving");
        setSaveMessage("Saving your result...");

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

        setSaveMessage(
          "Your typing result has been saved successfully!"
        );
      } catch (error) {
        console.error("Save result error:", error);

        setSaveStatus("error");

        setSaveMessage(
          error.message || "Unable to save your result."
        );
      }
    },
    [selectedLesson, duration, activeParagraph]
  );

  // ======================================
  // FINISH TEST
  // ======================================

  const finishTest = useCallback(
    (finalText, elapsed) => {
      if (finishedRef.current) return;

      finishedRef.current = true;

      const safeElapsed = Math.max(
        1,
        Math.floor(elapsed)
      );

      let correct = 0;

      for (let i = 0; i < finalText.length; i++) {
        if (finalText[i] === paragraphText[i]) {
          correct++;
        }
      }

      const incorrect = finalText.length - correct;

      const finalAccuracy = finalText.length
        ? Math.round(
            (correct / finalText.length) * 100
          )
        : 100;

      const finalResults = {
        wpm: Math.round(
          correct / 5 / (safeElapsed / 60)
        ),

        cpm: Math.round(
          correct / (safeElapsed / 60)
        ),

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

  // ======================================
  // TIMER
  // ======================================

  useEffect(() => {
    if (!isRunning || !startTimeRef.current) {
      return;
    }

    const updateTimer = () => {
      const elapsed = Math.floor(
        (Date.now() - startTimeRef.current) / 1000
      );

      if (duration === null) {
        setTimeLeft(elapsed);
        return;
      }

      const remaining = Math.max(
        0,
        duration - elapsed
      );

      setTimeLeft(remaining);

      if (remaining <= 0) {
        finishTest(
          typedTextRef.current,
          duration
        );
      }
    };

    updateTimer();

    const interval = setInterval(updateTimer, 200);

    return () => clearInterval(interval);
  }, [isRunning, duration, finishTest]);

  // ======================================
  // CHANGE DURATION
  // ======================================

  const changeDuration = (newDuration) => {
    if (isRunning) return;

    setDuration(newDuration);

    resetTest(newDuration);

    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  // ======================================
  // HANDLE TYPING
  // ======================================

  const handleTyping = (event) => {
    if (isFinished || !paragraphText) return;

    const value = event.target.value.slice(
      0,
      paragraphText.length
    );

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

  // ======================================
  // NEXT PARAGRAPH
  // ======================================

  const nextParagraph = () => {
    if (selectedLesson || !paragraphs.length) return;

    const nextIndex =
      (paragraphIndex + 1) % paragraphs.length;

    setParagraphIndex(nextIndex);

    resetTest(duration);

    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  // ======================================
  // RESTART
  // ======================================

  const restartTest = () => {
    resetTest(duration);

    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  // ======================================
  // CHARACTER RENDERING
  // ======================================

  const renderParagraph = () => {
    return paragraphText.split("").map((character, index) => {
      let className =
        "transition-colors duration-100 ";

      if (index < typedText.length) {
        className +=
          typedText[index] === character
            ? "text-yellow-400 bg-yellow-400/10"
            : "text-red-400 bg-red-500/10 underline decoration-red-500";
      } else if (index === typedText.length && !isFinished) {
        className +=
          "text-yellow-100 bg-yellow-400/20 rounded-sm ring-1 ring-yellow-400";
      } else {
        className += "text-gray-400";
      }

      return (
        <span className={className} key={index}>
          {character === " " ? "\u00A0" : character}
        </span>
      );
    });
  };

  // ======================================
  // LOADING SCREEN
  // ======================================

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#171717]">
        <Loader2 className="w-12 h-12 text-yellow-400 animate-spin" />

        <h2 className="mt-5 text-xl font-bold text-yellow-100">
          Preparing Your Typing Test
        </h2>

        <p className="mt-2 text-sm text-yellow-200/50">
          Loading your practice paragraph...
        </p>
      </div>
    );
  }

  if (!paragraphText) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#171717] px-5 text-center">
        <AlertCircle className="w-12 h-12 text-yellow-400" />

        <h2 className="mt-4 text-2xl font-bold text-white">
          No Paragraph Available
        </h2>

        <p className="mt-2 text-gray-400">
          No lesson paragraph was found. Please select a lesson again.
        </p>

        <Link
          to="/dashboard"
          className="mt-6 rounded-xl bg-yellow-400 px-6 py-3 font-bold text-black hover:bg-yellow-300"
        >
          Go to Dashboard
        </Link>
      </div>
    );
  }

  // ======================================
  // STAT CARDS
  // ======================================

  const stats = [
    {
      label: duration === null ? "Elapsed Time" : "Time Left",
      value: formatTime(timeLeft),
      subtitle:
        duration === null
          ? "Unlimited practice"
          : "Countdown timer",
      icon: Clock,
    },
    {
      label: "WPM",
      value: wpm,
      subtitle: "Words per minute",
      icon: Zap,
    },
    {
      label: "Accuracy",
      value: `${accuracy}%`,
      subtitle: "Typing precision",
      icon: Target,
    },
    {
      label: "Errors",
      value: incorrectChars,
      subtitle: "Incorrect characters",
      icon: XCircle,
    },
  ];

  // ======================================
  // MAIN UI
  // ======================================

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#171717] px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto w-full min-w-0 max-w-6xl">

        {/* HEADER */}

        <header className="mb-10 flex items-center justify-between gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-gray-300 transition hover:border-yellow-400/50 hover:text-yellow-400"
          >
            <ArrowLeft size={17} />
            <span className="hidden sm:inline">
              Dashboard
            </span>
          </Link>

          <Link to="/" className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-yellow-300 to-yellow-600 text-black shadow-lg shadow-yellow-500/20">
              <Keyboard size={23} />
            </div>

            <div>
              <h2 className="text-xl font-black tracking-tight text-white">
                TypeMaster
              </h2>

              <p className="text-[9px] font-bold tracking-[3px] text-yellow-400">
                PREMIUM EDITION
              </p>
            </div>
          </Link>

          <button
            onClick={restartTest}
            disabled={isRunning}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-gray-300 transition hover:border-yellow-400/50 hover:text-yellow-400 disabled:opacity-40"
          >
            <RotateCcw size={16} />
            <span className="hidden sm:inline">
              Restart
            </span>
          </button>
        </header>

        {/* HERO */}

        <section className="mb-10 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-5 py-2 text-xs font-extrabold tracking-[2px] text-yellow-400">
            <Crown size={15} />
            PREMIUM TYPING EXPERIENCE
          </div>

          <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
            Master Your{" "}
            <span className="bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-500 bg-clip-text text-transparent">
              Typing Speed
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-400 sm:text-base">
            Improve your speed, accuracy and confidence with
            every typing challenge.
          </p>

          <div className="mx-auto mt-7 h-1 w-24 rounded-full bg-gradient-to-r from-yellow-200 to-yellow-600" />
        </section>

        {/* ERROR MESSAGE */}

        {loadError && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-yellow-400/20 bg-yellow-400/10 p-4 text-sm text-yellow-200">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {loadError}
          </div>
        )}

        {/* DURATION SELECTOR */}

        <section className="mb-6 rounded-2xl border border-white/10 bg-[#202020] p-5 shadow-xl shadow-black/20 sm:p-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-yellow-400/10 text-yellow-400">
              <Timer size={23} />
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-white">
                Choose Test Duration
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Select your preferred typing time.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {DURATIONS.map((item) => {
              const active = duration === item.value;

              return (
                <button
                  key={item.label}
                  onClick={() => changeDuration(item.value)}
                  disabled={isRunning}
                  className={`rounded-xl border px-4 py-3 text-xs font-bold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${
                    active
                      ? "border-yellow-300 bg-gradient-to-r from-yellow-300 to-yellow-500 text-black shadow-lg shadow-yellow-500/20"
                      : "border-white/10 bg-white/5 text-gray-400 hover:border-yellow-400/50 hover:bg-yellow-400/10 hover:text-yellow-300"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {isRunning && (
            <p className="mt-4 text-xs text-yellow-300">
              Restart the test before changing its duration.
            </p>
          )}
        </section>

        {/* STATISTICS */}

        <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="group min-w-0 rounded-2xl border border-white/10 bg-[#202020] p-5 transition duration-300 hover:-translate-y-1 hover:border-yellow-400/30 hover:shadow-xl hover:shadow-yellow-500/5"
              >
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-yellow-400/10 text-yellow-400">
                    <Icon size={19} />
                  </div>

                  <span className="text-xs font-bold text-gray-400">
                    {stat.label}
                  </span>
                </div>

                <h2 className="mt-5 text-3xl font-black tracking-tight text-yellow-300 tabular-nums">
                  {stat.value}
                </h2>

                <p className="mt-1 text-[11px] text-gray-500">
                  {stat.subtitle}
                </p>
              </div>
            );
          })}
        </section>

        {/* PROGRESS */}

        <section className="mb-6 rounded-2xl border border-white/10 bg-[#202020] p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-white">
                Typing Progress
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                {typedText.length} / {paragraphText.length} characters
              </p>
            </div>

            <span className="text-xl font-black text-yellow-400">
              {Math.round(progress)}%
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-600 shadow-lg shadow-yellow-500/20 transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        {/* TYPING AREA */}

        <section className="w-full min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#202020] p-4 shadow-2xl shadow-black/20 sm:p-8">

          {/* PARAGRAPH HEADER */}

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-extrabold tracking-[2px] text-yellow-400">
                {selectedLesson ? "LESSON PRACTICE" : "TYPING CHALLENGE"}
              </span>

              <h2 className="mt-2 text-xl font-black text-white sm:text-2xl">
                {activeParagraph.title || "Typing Practice"}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-yellow-400/20 bg-yellow-400/10 px-4 py-2 text-xs font-bold text-yellow-300">
                {activeParagraph.difficulty || "Practice"}
              </span>

              {/* ZOOM CONTROLS */}
              <div className="flex items-center gap-1 rounded-xl border border-yellow-400/20 bg-[#181818] p-1.5">
                <button
                  type="button"
                  onClick={zoomOut}
                  disabled={paragraphZoom <= 14}
                  title="Zoom Out"
                  className="grid h-9 w-9 place-items-center rounded-lg text-yellow-400 transition hover:bg-yellow-400/10 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <span className="text-xl font-bold">−</span>
                </button>

                <button
                  type="button"
                  onClick={resetZoom}
                  title="Reset Zoom"
                  className="min-w-14 rounded-lg px-2 py-2 text-xs font-bold text-white transition hover:bg-yellow-400/10"
                >
                  {paragraphZoom}px
                </button>

                <button
                  type="button"
                  onClick={zoomIn}
                  disabled={paragraphZoom >= 36}
                  title="Zoom In"
                  className="grid h-9 w-9 place-items-center rounded-lg text-yellow-400 transition hover:bg-yellow-400/10 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <span className="text-xl font-bold">+</span>
                </button>
              </div>
            </div>
          </div>

          {/* INSTRUCTIONS */}

          <div className="mb-5 flex items-start gap-3 rounded-xl border border-yellow-400/10 bg-yellow-400/5 p-4 text-xs leading-6 text-yellow-200/80">
            <Keyboard size={18} className="mt-1 shrink-0 text-yellow-400" />

            <span>
              Type the paragraph below. Correct characters will be
              highlighted in gold and incorrect characters in red.
            </span>
          </div>

          {/* PARAGRAPH - OVERFLOW FIXED */}

          {/* PARAGRAPH */}

          <div
            className="mb-6 min-h-52 w-full max-w-full overflow-hidden rounded-2xl border border-yellow-400/20 bg-[#181818] p-5 shadow-inner sm:p-8"
          >
            <div
              className="w-full font-['Roboto_Mono'] font-medium leading-[2.2] tracking-wide text-left"
              style={{
                fontSize: `${paragraphZoom}px`,
                overflowWrap: "anywhere",
                wordBreak: "normal",
                whiteSpace: "pre-wrap",
              }}
            >
              {renderParagraph()}
            </div>
          </div>  

          {/* TEXTAREA */}

          <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#181818] p-4 transition focus-within:border-yellow-400/60 focus-within:ring-4 focus-within:ring-yellow-400/10 sm:p-5">
            <label
              htmlFor="typing-input"
              className="mb-4 flex items-center gap-2 text-[10px] font-extrabold tracking-[2px] text-yellow-400"
            >
              <Keyboard size={15} />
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
                  ? "Test completed! Check your results below."
                  : "Start typing here..."
              }
              spellCheck="false"
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              className="block min-h-48 w-full max-w-full resize-y break-words rounded-xl border border-white/10 bg-[#222222] p-5 font-mono text-sm leading-8 text-yellow-100 outline-none transition placeholder:text-gray-600 focus:border-yellow-400/50 sm:text-base disabled:cursor-not-allowed disabled:opacity-50"
            />

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[11px]">
              <span className="flex items-center gap-2 text-gray-500">
                {isRunning ? (
                  <>
                    <span className="h-2 w-2 animate-pulse rounded-full bg-yellow-400" />
                    Test in progress
                  </>
                ) : isFinished ? (
                  <>
                    <CheckCircle2 size={14} className="text-emerald-400" />
                    Test completed
                  </>
                ) : (
                  "Timer starts when you type"
                )}
              </span>

              <span className="text-gray-500">
                {typedText.length} characters typed
              </span>
            </div>
          </div>

          {/* ACTION BUTTONS */}

          <div className="mt-6 flex flex-col justify-end gap-3 sm:flex-row">
            <button
              onClick={restartTest}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-bold text-gray-300 transition hover:border-yellow-400/40 hover:bg-yellow-400/10 hover:text-yellow-300"
            >
              <RefreshCw size={17} />
              Restart Test
            </button>

            {!selectedLesson && (
              <button
                onClick={nextParagraph}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-yellow-300 to-yellow-500 px-6 py-3.5 text-sm font-black text-black shadow-lg shadow-yellow-500/20 transition hover:-translate-y-0.5 hover:shadow-yellow-500/30"
              >
                Next Paragraph
                <ArrowRight size={17} />
              </button>
            )}
          </div>
        </section>

        {/* RESULT SECTION */}

        {isFinished && results && (
          <section className="mt-7 w-full min-w-0 overflow-hidden rounded-2xl border border-yellow-400/20 bg-[#202020] shadow-2xl shadow-yellow-500/5">
            <div className="h-1.5 bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-600" />

            <div className="p-5 sm:p-9">
              <div className="mb-8 flex flex-wrap items-center gap-4">
                <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-yellow-200 to-yellow-600 text-black shadow-lg shadow-yellow-500/20">
                  <Trophy size={31} />
                </div>

                <div>
                  <span className="text-[10px] font-extrabold tracking-[2px] text-yellow-400">
                    PERFORMANCE REPORT
                  </span>

                  <h2 className="mt-1 text-2xl font-black text-white sm:text-3xl">
                    Excellent Work!
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    Your typing performance summary is ready.
                  </p>
                </div>
              </div>

              {/* RESULT CARDS */}

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  {
                    label: "WPM",
                    value: results.wpm,
                    icon: Zap,
                  },
                  {
                    label: "Accuracy",
                    value: `${results.accuracy}%`,
                    icon: Target,
                  },
                  {
                    label: "CPM",
                    value: results.cpm,
                    icon: Gauge,
                  },
                  {
                    label: "Time Taken",
                    value: formatTime(results.duration),
                    icon: Clock,
                  },
                  {
                    label: "Correct",
                    value: results.correctCharacters,
                    icon: CheckCircle2,
                    color: "text-emerald-400",
                  },
                  {
                    label: "Incorrect",
                    value: results.incorrectCharacters,
                    icon: XCircle,
                    color: "text-red-400",
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="min-w-0 rounded-xl border border-white/10 bg-[#181818] p-4 transition hover:border-yellow-400/30 sm:p-5"
                    >
                      <div className="flex items-center gap-2">
                        <Icon
                          size={16}
                          className="shrink-0 text-yellow-400"
                        />

                        <p className="text-xs font-bold text-gray-500">
                          {item.label}
                        </p>
                      </div>

                      <h3
                        className={`mt-3 break-words text-2xl font-black ${
                          item.color || "text-yellow-300"
                        }`}
                      >
                        {item.value}
                      </h3>
                    </div>
                  );
                })}
              </div>

              {/* SAVE STATUS */}

              <div
                className={`mt-6 flex items-start gap-3 break-words rounded-xl border p-4 text-xs font-semibold ${
                  saveStatus === "saved"
                    ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                    : saveStatus === "error"
                      ? "border-red-400/20 bg-red-400/10 text-red-300"
                      : "border-yellow-400/20 bg-yellow-400/10 text-yellow-200"
                }`}
              >
                {saveStatus === "saving" ? (
                  <Loader2 size={18} className="shrink-0 animate-spin" />
                ) : saveStatus === "saved" ? (
                  <CheckCircle2 size={18} className="shrink-0" />
                ) : saveStatus === "error" ? (
                  <AlertCircle size={18} className="shrink-0" />
                ) : (
                  <Clock size={18} className="shrink-0" />
                )}

                <span>
                  {saveMessage || "Your result is ready."}
                </span>
              </div>

              {/* RESULT BUTTONS */}

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <button
                  onClick={restartTest}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-bold text-gray-300 transition hover:border-yellow-400/40 hover:text-yellow-300"
                >
                  <RotateCcw size={17} />
                  Try Again
                </button>

                {!selectedLesson && (
                  <button
                    onClick={nextParagraph}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-yellow-300 to-yellow-500 px-6 py-3.5 text-sm font-black text-black transition hover:shadow-lg hover:shadow-yellow-500/20"
                  >
                    Next Challenge
                    <ArrowRight size={17} />
                  </button>
                )}

                <Link
                  to="/dashboard"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-bold text-gray-300 transition hover:border-yellow-400/40 hover:text-yellow-300"
                >
                  <Home size={17} />
                  Dashboard
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* FOOTER */}

        <footer className="py-10 text-center">
          <div className="mb-3 flex justify-center">
            <Medal size={23} className="text-yellow-400" />
          </div>

          <p className="text-sm font-bold text-yellow-300">
            Practice. Improve. Master.
          </p>

          <p className="mt-2 text-xs text-gray-600">
            © {new Date().getFullYear()} TypeMaster. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}

export default TypingTest;
