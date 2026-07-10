// Single source of truth for habit categories - used by the create/edit
// form, the habit card badge, and the category filter dropdown, so they can
// never drift out of sync with each other or with the server's enum.
export const CATEGORIES = [
  { value: "health", label: "Health", emoji: "🩺" },
  { value: "fitness", label: "Fitness", emoji: "💪" },
  { value: "productivity", label: "Productivity", emoji: "🗂️" },
  { value: "learning", label: "Learning", emoji: "📚" },
  { value: "mindfulness", label: "Mindfulness", emoji: "🧘" },
  { value: "finance", label: "Finance", emoji: "💰" },
  { value: "social", label: "Social", emoji: "👥" },
  { value: "other", label: "Other", emoji: "✨" },
];

const BY_VALUE = Object.fromEntries(CATEGORIES.map((c) => [c.value, c]));

export const getCategory = (value) => BY_VALUE[value] || BY_VALUE.other;
