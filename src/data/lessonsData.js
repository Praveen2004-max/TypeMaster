
export const defaultLessons = [
  {
    id: 1,
    title: "Home Row Basics",
    level: "Beginner",
    duration: "5 min",
    category: "Keyboard Basics",
    text: "The quick brown fox jumps over the lazy dog. Practice typing every letter carefully and maintain a steady rhythm.",
    status: "Published",
  },
  {
    id: 2,
    title: "Top Row Practice",
    level: "Beginner",
    duration: "8 min",
    category: "Keyboard Basics",
    text: "Learning the top row of the keyboard will help you improve your typing speed and accuracy.",
    status: "Published",
  },
  {
    id: 3,
    title: "Bottom Row Training",
    level: "Beginner",
    duration: "10 min",
    category: "Keyboard Basics",
    text: "Keep your fingers relaxed while practicing the bottom row. Accuracy is more important than speed.",
    status: "Draft",
  },
  {
    id: 4,
    title: "Speed Building",
    level: "Intermediate",
    duration: "12 min",
    category: "Speed",
    text: "Consistent practice helps develop muscle memory. Focus on typing complete sentences without looking at the keyboard.",
    status: "Published",
  },
  {
    id: 5,
    title: "Advanced Accuracy",
    level: "Advanced",
    duration: "15 min",
    category: "Accuracy",
    text: "Professional typing requires a balance of speed, accuracy, concentration, and correct finger placement.",
    status: "Draft",
  },
];

const STORAGE_KEY = "typemaster_lessons";

export function getLessons() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved !== null) {
      return JSON.parse(saved);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultLessons));
    return defaultLessons;
  } catch (error) {
    console.error("Unable to load lessons:", error);
    return defaultLessons;
  }
}

export function saveLessons(lessons) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lessons));

  // Same browser tab mein bhi pages ko update notify karega
  window.dispatchEvent(new Event("typemaster-lessons-updated"));
}

export function subscribeToLessons(callback) {
  window.addEventListener("typemaster-lessons-updated", callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener("typemaster-lessons-updated", callback);
    window.removeEventListener("storage", callback);
  };
}
