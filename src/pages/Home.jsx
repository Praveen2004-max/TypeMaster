
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Zap,
  Target,
  Trophy,
  Clock,
  Keyboard,
  BarChart3,
  ShieldCheck,
  Flame,
  CheckCircle2,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { apiRequest } from "../services/api";

function Home() {
  const [activeMode, setActiveMode] = useState("60s");

  const [stats, setStats] = useState({
    totalTests: 0,
    averageWpm: 0,
    averageAccuracy: 0,
    totalParagraphs: 0,
  });

  const [statsLoading, setStatsLoading] = useState(true);

  const modes = ["15s", "30s", "60s", "120s"];

  const features = [
    {
      icon: Zap,
      title: "Real-Time Speed",
      desc: "Track your typing speed instantly with accurate WPM calculations.",
      color: "text-yellow-400",
      bg: "bg-yellow-400/10",
    },
    {
      icon: Target,
      title: "Accuracy Tracking",
      desc: "Identify mistakes and improve your typing accuracy with every test.",
      color: "text-blue-400",
      bg: "bg-blue-400/10",
    },
    {
      icon: Trophy,
      title: "Global Leaderboard",
      desc: "Compete with typists around the world and climb the rankings.",
      color: "text-purple-400",
      bg: "bg-purple-400/10",
    },
    {
      icon: BarChart3,
      title: "Smart Analytics",
      desc: "Understand your progress with detailed performance statistics.",
      color: "text-green-400",
      bg: "bg-green-400/10",
    },
    {
      icon: Clock,
      title: "Custom Tests",
      desc: "Choose different durations and challenge yourself at your own pace.",
      color: "text-pink-400",
      bg: "bg-pink-400/10",
    },
    {
      icon: ShieldCheck,
      title: "Personal Progress",
      desc: "Keep track of your achievements and typing improvement.",
      color: "text-cyan-400",
      bg: "bg-cyan-400/10",
    },
  ];

  // Load public paragraphs and logged-in user's test statistics
  useEffect(() => {
    let isMounted = true;

    const loadHomeData = async () => {
      const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

      const requests = [
        apiRequest("/paragraphs/published"),
      ];

      if (token) {
        requests.push(apiRequest("/tests/my-tests"));
      }

      try {
        const results = await Promise.allSettled(requests);

        if (!isMounted) return;

        const paragraphResult = results[0];

        if (paragraphResult.status === "fulfilled") {
          const response = paragraphResult.value;

          const paragraphs = Array.isArray(response)
            ? response
            : response.paragraphs || response.data || [];

          setStats((previous) => ({
            ...previous,
            totalParagraphs: paragraphs.length,
          }));
        }

        if (token && results[1]?.status === "fulfilled") {
          const response = results[1].value;

          const tests = Array.isArray(response)
            ? response
            : response.tests || response.data || [];

          const totalTests = tests.length;

          const averageWpm = totalTests
            ? Math.round(
                tests.reduce(
                  (sum, test) => sum + (Number(test.wpm) || 0),
                  0
                ) / totalTests
              )
            : 0;

          const averageAccuracy = totalTests
            ? Math.round(
                tests.reduce(
                  (sum, test) => sum + (Number(test.accuracy) || 0),
                  0
                ) / totalTests
              )
            : 0;

          setStats((previous) => ({
            ...previous,
            totalTests,
            averageWpm,
            averageAccuracy,
          }));
        }
      } catch (error) {
        console.error("Home data loading error:", error);
      } finally {
        if (isMounted) {
          setStatsLoading(false);
        }
      }
    };

    loadHomeData();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen overflow-hidden bg-[#09090f] text-white">

      {/* HERO SECTION */}
      <section className="relative px-5 pb-24 pt-24">

        <div className="pointer-events-none absolute left-1/2 top-10 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-yellow-600/15 blur-[140px]" />

        <div className="pointer-events-none absolute right-0 top-60 h-72 w-72 rounded-full bg-blue-600/10 blur-[120px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">

          {/* Hero Content */}
          <div>
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-yellow-500/30 bg-yellow-500/10 px-4 py-2 text-sm text-yellow-300">
              <Sparkles size={15} />
              The Ultimate Typing Experience
              <ChevronRight size={15} />
            </div>

            <h1 className="text-5xl font-bold leading-[1.12] tracking-tight md:text-6xl xl:text-7xl">
              Type Faster.

              <span className="mt-2 block bg-gradient-to-r from-yellow-400 via-orangev b-400 to-blue-400 bg-clip-text text-transparent">
                Think Smarter.
              </span>

              <span className="mt-2 block text-white">
                Go Further.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-gray-400 md:text-lg">
              Improve your typing speed, boost your accuracy
              and unlock your full potential with an advanced
              typing practice platform.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to={`/typing-test?duration=${activeMode.replace("s", "")}`}
                className="group flex items-center gap-3 rounded-xl bg-yellow-600 px-7 py-4 font-semibold text-white shadow-xl shadow-yellow-600/20 transition-all duration-300 hover:bg-yellow-500"
              >
                Start Typing Test

                <ArrowRight
                  size={19}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                to="/practice"
                className="flex items-center gap-2 rounded-xl border border-white/10 px-7 py-4 font-semibold text-gray-300 transition hover:border-yellow-500/50 hover:bg-white/5"
              >
                Explore Practice
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-6 text-sm text-gray-400">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-green-400" />
                Free to Practice
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-green-400" />
                Instant Results
              </span>
            </div>
          </div>

          {/* Typing Preview Card */}
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-yellow-600/20 blur-[100px]" />

            <div className="relative rounded-3xl border border-white/10 bg-[#11111b] p-6 shadow-2xl shadow-black/40 md:p-8">

              <div className="mb-8 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-500/15 text-yellow-400">
                    <Keyboard size={22} />
                  </div>

                  <div>
                    <h3 className="font-semibold">Typing Challenge</h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Test your potential
                    </p>
                  </div>
                </div>

                <span className="flex items-center gap-2 text-xs text-green-400">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
                  Preview
                </span>
              </div>

              {/* Duration Modes */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm text-gray-400">
                  Select Duration
                </span>

                <div className="flex gap-2">
                  {modes.map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setActiveMode(mode)}
                      className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                        activeMode === mode
                          ? "bg-yellow-600 text-white"
                          : "bg-white/5 text-gray-400 hover:bg-white/10"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview Typing Area */}
              <div className="rounded-2xl border border-white/10 bg-[#09090f] p-5 md:p-6">

                <div className="mb-6 flex justify-between">
                  <div>
                    <p className="text-xs text-gray-500">TIME</p>
                    <p className="mt-1 text-3xl font-bold text-yellow-400">
                      {activeMode}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">YOUR AVG WPM</p>
                    <p className="mt-1 text-3xl font-bold text-white">
                      {statsLoading ? "--" : stats.averageWpm}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">ACCURACY</p>
                    <p className="mt-1 text-3xl font-bold text-green-400">
                      {statsLoading ? "--" : `${stats.averageAccuracy}%`}
                    </p>
                  </div>
                </div>

                <div className="mb-6 h-px bg-white/10" />

                <p className="font-mono text-sm leading-9 tracking-wide md:text-base">
                  <span className="text-white">
                    The best way to improve your typing speed
                  </span>{" "}

                  <span className="text-yellow-400">
                    is to practice consistently every single day.
                  </span>{" "}

                  <span className="text-gray-600">
                    Focus on accuracy first and speed will follow
                    naturally with time.
                  </span>
                </p>

                <div className="mt-7 flex items-center gap-2 text-xs text-gray-500">
                  <Keyboard size={15} />
                  This is a preview. Start a test to record your result.
                </div>

              </div>

              {/* Bottom Stats */}
              <div className="mt-5 grid grid-cols-3 gap-3">
                {[
                  [statsLoading ? "--" : stats.totalTests, "Tests Completed"],
                  [statsLoading ? "--" : stats.averageWpm, "Average WPM"],
                  [
                    statsLoading ? "--" : `${stats.averageAccuracy}%`,
                    "Accuracy",
                  ],
                ].map((item) => (
                  <div
                    key={item[1]}
                    className="rounded-xl border border-white/5 bg-white/[0.03] p-3 text-center"
                  >
                    <p className="text-xl font-bold text-white">
                      {item[0]}
                    </p>

                    <p className="mt-1 text-[10px] text-gray-500 md:text-xs">
                      {item[1]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATISTICS SECTION */}
      <section className="border-y border-white/10 bg-[#101019] px-5 py-12">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 md:grid-cols-4">

          {[
            [
              statsLoading ? "..." : stats.totalParagraphs,
              "Practice Paragraphs",
            ],
            ["4", "Typing Durations"],
            [
              statsLoading ? "..." : stats.totalTests,
              "Tests Completed",
            ],
            ["24/7", "Practice Anytime"],
          ].map((stat) => (
            <div key={stat[1]} className="text-center">
              <h2 className="bg-gradient-to-r from-yellow-400 to-blue-400 bg-clip-text text-3xl font-bold text-transparent md:text-4xl">
                {stat[0]}
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                {stat[1]}
              </p>
            </div>
          ))}

        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="px-5 py-24">
        <div className="mx-auto max-w-7xl">

          <div className="mx-auto mb-16 max-w-2xl text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-yellow-400">
              Powerful Features
            </span>

            <h2 className="mt-4 text-3xl font-bold md:text-5xl">
              Everything You Need To
              <span className="text-yellow-400"> Type Better</span>
            </h2>

            <p className="mt-5 leading-7 text-gray-400">
              A complete collection of tools designed to
              help you become a faster and more accurate typist.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-white/10 bg-[#11111b] p-7 transition-all duration-300 hover:-translate-y-2 hover:border-yellow-500/40"
                >
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${feature.bg} ${feature.color}`}
                  >
                    <Icon size={27} />
                  </div>

                  <h3 className="mt-6 text-xl font-semibold transition group-hover:text-yellow-400">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-400">
                    {feature.desc}
                  </p>

                  <div className="mt-6 flex items-center gap-2 text-sm font-medium text-yellow-400">
                    Learn More
                    <ArrowRight size={16} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TYPING MODES SECTION */}
      <section className="border-y border-white/5 bg-[#101019] px-5 py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">

          <div>
            <span className="text-sm font-semibold uppercase tracking-widest text-yellow-400">
              Choose Your Challenge
            </span>

            <h2 className="mt-5 text-4xl font-bold leading-tight md:text-5xl">
              Practice At
              <span className="text-yellow-400"> Your Own Pace.</span>
            </h2>

            <p className="mt-6 leading-8 text-gray-400">
              Whether you are a beginner or an experienced typist,
              choose a duration that matches your skill level
              and push your limits.
            </p>

            <Link
              to="/typing-test"
              className="mt-8 inline-flex items-center gap-3 font-semibold text-yellow-400 hover:text-yellow-300"
            >
              Explore All Tests
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-5">
            {[
              ["15s", "Quick Sprint", "Test your reflexes"],
              ["30s", "Speed Run", "Improve your speed"],
              ["60s", "Classic Test", "Balanced practice"],
              ["120s", "Endurance", "Build consistency"],
            ].map((item, index) => (
              <Link
                to={`/typing-test?duration=${item[0].replace("s", "")}`}
                key={item[0]}
                className="group rounded-2xl border border-white/10 bg-[#151520] p-6 transition-all duration-300 hover:border-yellow-500/50 hover:bg-yellow-500/5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-bold text-yellow-400">
                    {item[0]}
                  </span>

                  <span className="text-xs text-gray-600">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="mt-6 font-semibold">{item[1]}</h3>

                <p className="mt-2 text-xs text-gray-500">
                  {item[2]}
                </p>

                <div className="mt-5 text-yellow-400 transition-transform group-hover:translate-x-2">
                  <ArrowRight size={18} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-5 py-24">
        <div className="mx-auto max-w-7xl">

          <div className="mb-16 text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-yellow-400">
              Simple Process
            </span>

            <h2 className="mt-4 text-3xl font-bold md:text-5xl">
              Start In Three Easy Steps
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              [
                "01",
                "Choose Your Test",
                "Select your preferred typing duration and difficulty level.",
                Keyboard,
              ],
              [
                "02",
                "Start Typing",
                "Type the displayed text and focus on accuracy and consistency.",
                Flame,
              ],
              [
                "03",
                "Track Progress",
                "View your WPM, accuracy and typing performance.",
                BarChart3,
              ],
            ].map((step) => {
              const Icon = step[3];

              return (
                <div
                  key={step[0]}
                  className="rounded-2xl border border-white/10 bg-[#11111b] p-8 text-center"
                >
                  <span className="text-5xl font-bold text-yellow-500/20">
                    {step[0]}
                  </span>

                  <div className="my-6 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-yellow-500/10 text-yellow-400">
                    <Icon size={30} />
                  </div>

                  <h3 className="text-xl font-semibold">{step[1]}</h3>

                  <p className="mt-4 text-sm leading-7 text-gray-400">
                    {step[2]}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="px-5 pb-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-yellow-500/20 bg-gradient-to-br from-yellow-900/60 via-[#17112c] to-blue-900/40 p-10 text-center md:p-16">

          <div className="absolute left-0 top-0 h-72 w-72 rounded-full bg-yellow-500/20 blur-[100px]" />

          <div className="relative">
            <div className="mb-6 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
                <Zap size={32} className="text-yellow-300" />
              </div>
            </div>

            <h2 className="text-3xl font-bold md:text-5xl">
              Ready To Improve Your
              <span className="mt-2 block text-yellow-300">
                Typing Skills?
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-xl leading-7 text-gray-300">
              Start your typing journey today. Practice regularly,
              track your progress and become a typing master.
            </p>

            <Link
              to="/typing-test"
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-white px-8 py-4 font-bold text-yellow-950 transition hover:bg-yellow-100"
            >
              Start Your First Test
              <ArrowRight size={19} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
