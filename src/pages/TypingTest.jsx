
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";

import {
  Clock,
  Zap,
  Target,
  RotateCcw,
  Trophy,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Home,
  Loader2,
  RefreshCw,
  BookOpen,
} from "lucide-react";

import { apiRequest } from "../services/api";

const durations = [15, 30, 60, 120];

function TypingTest() {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // Selected lesson from Practice page
  const selectedLesson = location.state?.paragraph
    ? {
        text: location.state.paragraph,
        title: location.state.lessonTitle || "Practice Lesson",
        level: location.state.lessonLevel || "Practice",
        id: location.state.lessonId || null,
      }
    : null;

  const isLessonMode = Boolean(selectedLesson);

  // Duration
  const queryDuration = Number(searchParams.get("duration"));

  const initialDuration = durations.includes(queryDuration)
    ? queryDuration
    : 60;

  const [duration, setDuration] = useState(initialDuration);
  const [timeLeft, setTimeLeft] = useState(initialDuration);

  // Published paragraphs
  const [paragraphs, setParagraphs] = useState([]);
  const [paragraphIndex, setParagraphIndex] = useState(0);

  const [paragraphLoading, setParagraphLoading] = useState(
    !isLessonMode
  );

  const [paragraphError, setParagraphError] = useState("");

  // Typing states
  const [typedText, setTypedText] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  // Results
  const [results, setResults] = useState(null);

  // Save status
  const [saveStatus, setSaveStatus] = useState("idle");
  const [saveMessage, setSaveMessage] = useState("");

  // Refs
  const inputRef = useRef(null);
  const startTimeRef = useRef(null);
  const typedTextRef = useRef("");
  const finishedRef = useRef(false);

  // Fetch published paragraphs
  const fetchParagraphs = async () => {
    try {
      setParagraphLoading(true);
      setParagraphError("");

      const response = await apiRequest("/paragraphs/published");

      const fetchedParagraphs =
        response.paragraphs ||
        response.data ||
        [];

      if (!Array.isArray(fetchedParagraphs)) {
        throw new Error("Invalid paragraphs response.");
      }

      setParagraphs(fetchedParagraphs);
      setParagraphIndex(0);
    } catch (error) {
      setParagraphError(
        error.message || "Unable to load paragraphs."
      );
    } finally {
      setParagraphLoading(false);
    }
  };

  useEffect(() => {
    if (!isLessonMode) {
      fetchParagraphs();
    }
  }, []);

  // Current paragraph
  const currentParagraph = isLessonMode
    ? selectedLesson
    : paragraphs[paragraphIndex];

  const paragraphText = currentParagraph?.text || "";

  // Correct characters
  const correctChars = typedText
    .split("")
    .filter((char, index) => char === paragraphText[index])
    .length;

  // Incorrect characters
  const incorrectChars = typedText.length - correctChars;

  // Accuracy
  const accuracy =
    typedText.length > 0
      ? Math.round((correctChars / typedText.length) * 100)
      : 100;

  // Elapsed time
  const elapsedTime = duration - timeLeft;

  // WPM
  const wpm =
    elapsedTime > 0
      ? Math.round(correctChars / 5 / (elapsedTime / 60))
      : 0;

  // CPM
  const cpm =
    elapsedTime > 0
      ? Math.round(correctChars / (elapsedTime / 60))
      : 0;

  // Progress
  const progress = paragraphText.length
    ? Math.min(
        (typedText.length / paragraphText.length) * 100,
        100
      )
    : 0;

  // Save result to MongoDB
  const saveTestResult = async (testResults) => {
    const token =
      localStorage.getItem("token") ||
      sessionStorage.getItem("token");

    if (!token) {
      setSaveStatus("login");
      setSaveMessage(
        "Please login to save your typing test history."
      );
      return;
    }

    try {
      setSaveStatus("saving");
      setSaveMessage("");

      const response = await apiRequest("/tests", {
        method: "POST",
        body: JSON.stringify({
          mode: isLessonMode
            ? `Lesson: ${selectedLesson.title}`
            : `Timed ${duration}s`,
          wpm: testResults.wpm,
          accuracy: testResults.accuracy,
          cpm: testResults.cpm,
          duration,
        }),
      });

      setSaveStatus("saved");
      setSaveMessage(
        response.message || "Test result saved successfully!"
      );
    } catch (error) {
      setSaveStatus("error");
      setSaveMessage(
        error.message || "Failed to save test result."
      );
    }
  };

  // Finish test only once
  const finishTest = (finalText, elapsedSeconds) => {
    if (finishedRef.current) return;

    finishedRef.current = true;

    const correct = finalText
      .split("")
      .filter((char, index) => char === paragraphText[index])
      .length;

    const incorrect = finalText.length - correct;

    const finalAccuracy =
      finalText.length > 0
        ? Math.round((correct / finalText.length) * 100)
        : 100;

    const safeElapsed = Math.max(1, elapsedSeconds);

    const finalWpm = Math.round(
      correct / 5 / (safeElapsed / 60)
    );

    const finalCpm = Math.round(
      correct / (safeElapsed / 60)
    );

    const finalResults = {
      wpm: finalWpm,
      cpm: finalCpm,
      accuracy: finalAccuracy,
      correctChars: correct,
      incorrectChars: incorrect,
      totalChars: finalText.length,
    };

    setResults(finalResults);
    setTimeLeft(Math.max(0, duration - elapsedSeconds));

    setIsRunning(false);
    setIsFinished(true);

    saveTestResult(finalResults);
  };

  // Timer
  useEffect(() => {
    if (!isRunning || isFinished) return;

    const timer = setInterval(() => {
      if (!startTimeRef.current) return;

      const elapsed = Math.floor(
        (Date.now() - startTimeRef.current) / 1000
      );

      const remaining = Math.max(0, duration - elapsed);

      setTimeLeft(remaining);

      if (remaining <= 0) {
        clearInterval(timer);
        finishTest(typedTextRef.current, duration);
      }
    }, 250);

    return () => clearInterval(timer);
  }, [isRunning, isFinished, duration]);

  // Typing handler
  const handleTyping = (event) => {
    const value = event.target.value;

    if (finishedRef.current) return;

    if (value.length > paragraphText.length) return;

    if (!isRunning && value.length > 0) {
      startTimeRef.current = Date.now();
      setIsRunning(true);
    }

    typedTextRef.current = value;
    setTypedText(value);

    // Paragraph completed
    if (
      paragraphText.length > 0 &&
      value.length === paragraphText.length
    ) {
      const elapsed = startTimeRef.current
        ? Math.min(
            duration,
            Math.max(
              1,
              Math.ceil(
                (Date.now() - startTimeRef.current) / 1000
              )
            )
          )
        : 1;

      finishTest(value, elapsed);
    }
  };

  // Reset test
  const resetTest = () => {
    typedTextRef.current = "";
    startTimeRef.current = null;
    finishedRef.current = false;

    setTypedText("");
    setTimeLeft(duration);

    setIsRunning(false);
    setIsFinished(false);

    setResults(null);

    setSaveStatus("idle");
    setSaveMessage("");
  };

  // Restart
  const restartTest = () => {
    resetTest();

    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  // Change duration
  const changeDuration = (seconds) => {
    if (isRunning) return;

    setDuration(seconds);
    resetTest();
  };

  // Next paragraph
  const nextParagraph = () => {
    if (
      isRunning ||
      isLessonMode ||
      paragraphs.length < 2
    ) {
      return;
    }

    setParagraphIndex(
      (previous) => (previous + 1) % paragraphs.length
    );

    resetTest();

    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  // Format time
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  // Statistics
  const stats = useMemo(
    () => [
      {
        title: "Time Left",
        value: formatTime(timeLeft),
        icon: Clock,
        color: "text-yellow-400",
      },
      {
        title: "WPM",
        value: wpm,
        icon: Zap,
        color: "text-blue-400",
      },
      {
        title: "Accuracy",
        value: `${accuracy}%`,
        icon: Target,
        color: "text-green-400",
      },
      {
        title: "CPM",
        value: cpm,
        icon: Trophy,
        color: "text-yellow-400",
      },
    ],
    [timeLeft, wpm, accuracy, cpm]
  );

  // Loading
  if (paragraphLoading) {
    return (
      <div className="min-h-screen bg-[#09090f] text-white flex items-center justify-center">
        <div className="text-center">
          <Loader2
            size={45}
            className="animate-spin text-yellow-400 mx-auto mb-4"
          />

          <h2 className="text-xl font-semibold">
            Loading Typing Paragraphs...
          </h2>

          <p className="text-gray-400 mt-2">
            Please wait while we fetch published paragraphs.
          </p>
        </div>
      </div>
    );
  }

  // Error
  if (paragraphError) {
    return (
      <div className="min-h-screen bg-[#09090f] text-white flex items-center justify-center px-4">
        <div className="bg-[#151520] border border-red-500/20 rounded-3xl p-8 max-w-lg w-full text-center">
          <XCircle
            size={45}
            className="text-red-400 mx-auto mb-4"
          />

          <h2 className="text-2xl font-bold mb-3">
            Unable to Load Paragraphs
          </h2>

          <p className="text-gray-400 mb-6">
            {paragraphError}
          </p>

          <button
            onClick={fetchParagraphs}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-yellow-600 hover:bg-yellow-700"
          >
            <RefreshCw size={18} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Empty
  if (!currentParagraph || !paragraphText) {
    return (
      <div className="min-h-screen bg-[#09090f] text-white flex items-center justify-center px-4">
        <div className="bg-[#151520] border border-white/10 rounded-3xl p-8 max-w-lg w-full text-center">
          <BookOpen
            size={45}
            className="text-yellow-400 mx-auto mb-4"
          />

          <h2 className="text-2xl font-bold mb-3">
            No Paragraphs Available
          </h2>

          <p className="text-gray-400 mb-6">
            {isLessonMode
              ? "This lesson does not contain any text."
              : "Admin has not published any typing paragraphs yet. Please check again later."}
          </p>

          {!isLessonMode && (
            <button
              onClick={fetchParagraphs}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-yellow-600 hover:bg-yellow-700"
            >
              <RefreshCw size={18} />
              Refresh Paragraphs
            </button>
          )}

          <div className="mt-5">
            <Link
              to="/practice"
              className="text-yellow-400 hover:text-yellow-300"
            >
              Back to Practice
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090f] text-white">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* Heading */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm mb-5">
            <Zap size={16} />
            Typing Speed Challenge
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Test Your{" "}
            <span className="text-yellow-400">
              Typing Speed
            </span>
          </h1>

          <p className="text-gray-400 max-w-2xl mx-auto">
            Improve your typing speed, accuracy, and productivity with
            our interactive typing test.
          </p>
        </div>

        {/* Current Paragraph Details */}
        <div className="bg-[#151520] border border-white/10 rounded-2xl p-5 mb-8 flex flex-wrap justify-between items-center gap-4">
          <div>
            <p className="text-gray-400 text-sm mb-1">
              {isLessonMode ? "Selected Lesson" : "Current Paragraph"}
            </p>

            <h2 className="text-xl font-semibold">
              {currentParagraph.title ||
                `Paragraph ${paragraphIndex + 1}`}
            </h2>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            {currentParagraph.level && (
              <span className="px-4 py-2 rounded-full bg-yellow-500/10 text-yellow-400 text-sm">
                {currentParagraph.level}
              </span>
            )}

            {isLessonMode ? (
              <span className="text-sm text-gray-400">
                Practice Lesson
              </span>
            ) : (
              <span className="text-sm text-gray-400">
                {paragraphIndex + 1} / {paragraphs.length}
              </span>
            )}
          </div>
        </div>

        {/* Duration */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {durations.map((seconds) => (
            <button
              key={seconds}
              onClick={() => changeDuration(seconds)}
              disabled={isRunning}
              className={`px-6 py-3 rounded-xl border font-medium transition ${
                duration === seconds
                  ? "bg-yellow-600 border-yellow-500 text-white"
                  : "bg-[#151520] border-white/10 text-gray-400 hover:border-yellow-500"
              } disabled:opacity-50`}
            >
              {seconds} Seconds
            </button>
          ))}
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="bg-[#151520] border border-white/10 rounded-2xl p-5"
              >
                <div className="flex items-center gap-3 text-gray-400 mb-3">
                  <Icon size={18} />
                  <span className="text-sm">{stat.title}</span>
                </div>

                <h2 className={`text-3xl font-bold ${stat.color}`}>
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-400 mb-3">
            <span>Typing Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>

          <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-yellow-600 to-blue-500 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Typing Area */}
        <div className="bg-[#151520] border border-white/10 rounded-3xl p-5 sm:p-8 md:p-10 mb-8">

          <div className="flex flex-wrap justify-between items-center gap-3 mb-7">
            <h2 className="text-xl font-semibold">
              Type the paragraph below
            </h2>

            <span className="text-sm text-gray-500">
              {paragraphText.length} Characters
            </span>
          </div>

          {/* Paragraph */}
          <div
            onClick={() => inputRef.current?.focus()}
            className="relative rounded-2xl bg-[#09090f] border border-white/10 p-8 md:p-12 cursor-text min-h-[320px] md:min-h-[400px]"
          >
            <p className="font-mono text-xl md:text-2xl leading-[2.5] tracking-wider break-words select-none">
              {paragraphText.split("").map((char, index) => {
                let color = "text-gray-500";

                if (index < typedText.length) {
                  color =
                    typedText[index] === char
                      ? "text-green-400"
                      : "text-red-400 bg-red-500/20 rounded";
                }

                return (
                  <span key={index} className={`${color} relative`}>
                    {char}

                    {index === typedText.length && !isFinished && (
                      <span className="absolute left-0 top-0 h-full w-[2px] bg-yellow-400 animate-pulse" />
                    )}
                  </span>
                );
              })}
            </p>

            {!isRunning && typedText.length === 0 && (
              <div className="absolute bottom-5 right-6 text-xs text-gray-600">
                Click here or use the typing box below
              </div>
            )}
          </div>

          {/* Input */}
          <div className="mt-8">
            <label className="block text-sm text-gray-400 mb-3">
              Your Typing Area
            </label>

            <textarea
              ref={inputRef}
              value={typedText}
              onChange={handleTyping}
              disabled={isFinished}
              placeholder="Start typing the paragraph here..."
              spellCheck="false"
              autoCapitalize="off"
              autoComplete="off"
              className="w-full min-h-[200px] md:min-h-[260px] resize-y outline-none rounded-2xl bg-[#09090f] border border-white/10 focus:border-yellow-500/60 p-6 md:p-8 text-white font-mono text-lg md:text-xl leading-10 placeholder:text-gray-600 transition disabled:opacity-60"
            />
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-6 mt-6 text-sm">
            <div className="flex items-center gap-2 text-green-400">
              <CheckCircle2 size={16} />
              Correct
            </div>

            <div className="flex items-center gap-2 text-red-400">
              <XCircle size={16} />
              Incorrect
            </div>

            <div className="flex items-center gap-2 text-gray-500">
              <span className="w-3 h-3 rounded-full bg-gray-500" />
              Remaining
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          <button
            onClick={restartTest}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#151520] border border-white/10 hover:border-yellow-500 transition"
          >
            <RotateCcw size={18} />
            Restart Test
          </button>

          {!isLessonMode && (
            <button
              onClick={nextParagraph}
              disabled={isRunning || paragraphs.length < 2}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-yellow-600 hover:bg-yellow-700 transition disabled:opacity-50"
            >
              Next Paragraph
              <ArrowRight size={18} />
            </button>
          )}
        </div>

        {/* Results */}
        {isFinished && results && (
          <div className="bg-[#151520] border border-yellow-500/30 rounded-3xl p-8 md:p-10 mb-10">

            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full bg-yellow-500/10 flex items-center justify-center mx-auto mb-4">
                <Trophy size={32} className="text-yellow-400" />
              </div>

              <h2 className="text-3xl font-bold mb-2">
                Test Completed!
              </h2>

              <p className="text-gray-400">
                Great job! Here is your typing performance.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                ["Words Per Minute", results.wpm, "text-yellow-400"],
                ["Accuracy", `${results.accuracy}%`, "text-green-400"],
                ["Characters Per Minute", results.cpm, "text-blue-400"],
                ["Correct Characters", results.correctChars, "text-green-400"],
                ["Incorrect Characters", results.incorrectChars, "text-red-400"],
                ["Total Characters", results.totalChars, "text-white"],
              ].map(([title, value, color]) => (
                <div
                  key={title}
                  className="bg-[#09090f] rounded-2xl p-5 text-center"
                >
                  <p className="text-gray-400 text-sm mb-2">
                    {title}
                  </p>

                  <h3 className={`text-3xl font-bold ${color}`}>
                    {value}
                  </h3>
                </div>
              ))}
            </div>

            {/* Save Status */}
            <div className="text-center mt-6">
              {saveStatus === "saving" && (
                <p className="text-blue-400 flex items-center justify-center gap-2">
                  <Loader2 size={17} className="animate-spin" />
                  Saving result to database...
                </p>
              )}

              {saveStatus === "saved" && (
                <p className="text-green-400">
                  <CheckCircle2 size={17} className="inline mr-2" />
                  {saveMessage}
                </p>
              )}

              {saveStatus === "login" && (
                <p className="text-yellow-400">
                  {saveMessage}{" "}
                  <Link to="/login" className="underline">
                    Login here
                  </Link>
                </p>
              )}

              {saveStatus === "error" && (
                <p className="text-red-400">
                  {saveMessage}
                </p>
              )}
            </div>

            {/* Result Actions */}
            <div className="flex flex-wrap justify-center gap-4 mt-8">
              <button
                onClick={restartTest}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-yellow-600 hover:bg-yellow-700 transition"
              >
                <RotateCcw size={18} />
                Try Again
              </button>

              {!isLessonMode && (
                <button
                  onClick={nextParagraph}
                  disabled={paragraphs.length < 2}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#09090f] border border-white/10 hover:border-yellow-500 transition disabled:opacity-50"
                >
                  Next Paragraph
                  <ArrowRight size={18} />
                </button>
              )}

              {isLessonMode && (
                <Link
                  to="/practice"
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#09090f] border border-white/10 hover:border-yellow-500 transition"
                >
                  <BookOpen size={18} />
                  More Lessons
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Home */}
        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-yellow-400 transition"
          >
            <Home size={18} />
            Back to Home
          </Link>
        </div>

      </main>
    </div>
  );
}

export default TypingTest;
