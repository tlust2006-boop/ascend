// Starting data, from Tyler's coaching chat (program as of Nov 17 to Dec 2, 2026) and Fitbod.

export const DAY_NAMES = ["Push", "Pull", "Arms + Delts", "Chest + Back"];

type Row = [day: number, group: string, exercise: string, sets: number, low: number, high: number];

// [day, group, exercise, sets, rep low, rep high]. Same group letter = superset.
const ROWS: Row[] = [
  [1, "1", "Barbell Bench Press", 3, 8, 8],
  [1, "2", "Dumbbell Incline Bench Press", 3, 8, 12],
  [1, "3", "Dumbbell Shoulder Press", 3, 8, 10],
  [1, "4a", "Low Cable Chest Fly", 3, 12, 15],
  [1, "4b", "Dumbbell Lateral Raise", 3, 15, 20],
  [1, "5a", "Cable Rope Overhead Triceps Extension", 3, 10, 15],
  [1, "5b", "Cable Tricep Pushdown", 3, 10, 15],
  [2, "1", "Pull Up", 3, 6, 8],
  [2, "2", "Lat Pulldown", 3, 8, 12],
  [2, "3", "Cable Row", 3, 8, 12],
  [2, "4a", "Straight-Arm Pulldown", 3, 12, 12],
  [2, "4b", "Dumbbell Shrug", 3, 12, 15],
  [2, "5a", "EZ-Bar Curl", 3, 10, 15],
  [2, "5b", "Hammer Curls", 3, 10, 15],
  [3, "1", "Machine Shoulder Press", 3, 8, 10],
  [3, "2a", "Dumbbell Lateral Raise", 4, 15, 20],
  [3, "2b", "Cable Face Pull", 3, 15, 15],
  [3, "3a", "EZ-Bar Curl", 3, 10, 15],
  [3, "3b", "Skullcrusher", 3, 10, 15],
  [3, "4a", "Hammer Curls", 3, 10, 15],
  [3, "4b", "Cable Rope Overhead Triceps Extension", 3, 10, 15],
  [3, "5", "Preacher Curl", 3, 10, 12],
  [3, "6", "Hanging Knee Raise", 3, 12, 15],
  [4, "1", "Lat Pulldown", 3, 8, 12],
  [4, "2", "Cable Row", 3, 8, 12],
  [4, "3", "Machine Fly", 3, 12, 15],
  [4, "4a", "Straight-Arm Pulldown", 3, 12, 12],
  [4, "4b", "Dumbbell Lateral Raise", 3, 15, 20],
  [4, "5a", "EZ-Bar Curl", 3, 10, 15],
  [4, "5b", "Cable Tricep Pushdown", 3, 10, 15],
];

export const PROGRAM = ROWS.map(([day, group, exercise, sets, rep_low, rep_high], i) => ({
  day,
  day_name: DAY_NAMES[day - 1],
  pos: i,
  grp: group,
  exercise,
  sets,
  rep_low,
  rep_high,
  active: true,
}));

// Working weight (lb; dumbbells per hand; pull-up is added weight) and the jump the gym allows.
export const LIFTS: { exercise: string; weight: number; step: number }[] = [
  { exercise: "Barbell Bench Press", weight: 160, step: 5 },
  { exercise: "Dumbbell Incline Bench Press", weight: 55, step: 5 },
  { exercise: "Dumbbell Shoulder Press", weight: 45, step: 5 },
  { exercise: "Low Cable Chest Fly", weight: 20, step: 7.5 },
  { exercise: "Dumbbell Lateral Raise", weight: 20, step: 5 },
  { exercise: "Cable Rope Overhead Triceps Extension", weight: 50, step: 7.5 },
  { exercise: "Cable Tricep Pushdown", weight: 50, step: 7.5 },
  { exercise: "Pull Up", weight: 20, step: 5 },
  { exercise: "Lat Pulldown", weight: 160, step: 15 },
  { exercise: "Cable Row", weight: 160, step: 15 },
  { exercise: "Straight-Arm Pulldown", weight: 57.5, step: 7.5 },
  { exercise: "Dumbbell Shrug", weight: 60, step: 5 },
  { exercise: "EZ-Bar Curl", weight: 60, step: 10 },
  { exercise: "Hammer Curls", weight: 30, step: 5 },
  { exercise: "Machine Shoulder Press", weight: 80, step: 10 },
  { exercise: "Cable Face Pull", weight: 65, step: 7.5 },
  { exercise: "Skullcrusher", weight: 60, step: 10 },
  { exercise: "Preacher Curl", weight: 40, step: 10 },
  { exercise: "Hanging Knee Raise", weight: 0, step: 0 },
  { exercise: "Machine Fly", weight: 130, step: 10 },
];

// Every number here was given in the chat.
export const FOODS = [
  { name: "Boost Very High Calorie", cal: 520, protein: 22, carbs: 45, fat: 22 },
  { name: "Valor smoothie, Pumpkin Cheesecake 16 oz", cal: 446, protein: 44, carbs: 40, fat: 12 },
  { name: "Chipotle bowl (double rice, double chicken)", cal: 1125, protein: 92, carbs: 123, fat: 33 },
  { name: "Beef burrito bowl", cal: 1080, protein: 75, carbs: 145, fat: 20 },
  { name: "Chicken & potato bake + 2 bread", cal: 905, protein: 57, carbs: 142, fat: 23 },
  { name: "Oatmeal, banana, honey, 1 scoop PB", cal: 715, protein: 24, carbs: 100, fat: 22 },
  { name: "Cottage cheese + honey, 2 bread with jam, banana", cal: 595, protein: 33, carbs: 95, fat: 9 },
  { name: "Pesto chicken thighs + potatoes", cal: 942, protein: 72, carbs: 41, fat: 54 },
  { name: "Lemon-garlic salmon + sweet potato", cal: 780, protein: 48, carbs: 45, fat: 41 },
  { name: "4 eggs", cal: 280, protein: 24, carbs: 2, fat: 20 },
  { name: "Bagel with butter", cal: 400, protein: 11, carbs: 60, fat: 14 },
  { name: "Whole milk, 16 oz", cal: 300, protein: 16, carbs: 24, fat: 16 },
  { name: "Banana", cal: 105, protein: 1, carbs: 27, fat: 0 },
];

// No-cook meals for the slots between cooked lunches and dinners. Macros are the chat's numbers;
// `buy` is what goes on the grocery list per serving.
export type Quick = {
  key: string; title: string; slots: number[]; cal: number; protein: number; carbs: number; fat: number;
  buy: { name: string; amount: number; unit: string }[];
  /** A bottle or other fixed serving: never scaled up or down. */
  fixed?: boolean;
  /** How to make it, a few short steps. */
  steps?: string[];
  /** Specific to one person (a local shop's smoothie, a shake they keep): off unless their settings list it. */
  personal?: boolean;
};

export const QUICK_STEPS: Record<string, string[]> = {
  breakfast: ["Crack the eggs into a bowl with a pinch of salt and whisk.", "Melt a little butter in a nonstick pan over medium-low, add the eggs and stir slowly until just set, about 2 minutes.", "Toast the bagel (or warm it in the pan) and butter it.", "Serve with the banana and a glass of milk."],
  oats: ["Add the oats and milk (or water) to a big microwave-safe bowl.", "Microwave 2 minutes, stir, then 30-60 seconds more until thick. Watch it so it doesn't boil over.", "Stir in the peanut butter and honey, then slice the banana on top."],
  overnight: ["The night before: in a jar or container, stir the oats, protein powder, chia seeds and milk until no dry powder is left.", "Lid on, into the fridge overnight (at least 4 hours).", "In the morning, stir, add a splash of milk if it's too thick, and top with the berries. Eat it cold.", "Forgot to prep it? Microwave the same mix 2 minutes and stir in the protein powder after."],
  parfait: ["Spoon half the yogurt into a bowl or cup.", "Add half the berries and granola, then the rest of the yogurt.", "Top with the remaining berries and granola and drizzle the honey. Add the granola last so it stays crunchy."],
  pbtoast: ["Toast the bread.", "Spread the peanut butter on while it's warm.", "Slice the banana on top (a pinch of salt or cinnamon is great).", "Serve with the milk."],
  eggbagel: ["Whisk the eggs with a pinch of salt.", "Cook in a nonstick pan over medium-low, folding gently, until just set; lay the cheese on top to melt.", "Toast the bagel and stack the eggs inside.", "Serve with the orange juice."],
  pbj: ["Spread peanut butter on one slice of bread and jam on the other.", "Press together and cut in half.", "Serve with the chocolate milk."],
  cottage: ["Spoon the cottage cheese into a bowl and drizzle with the honey.", "Toast the bread and spread with jam.", "Slice the banana on the side or on the cottage cheese."],
  boost: ["Shake well and drink cold. Use it when a meal slips."],
  smoothie: ["Grab a 16 oz Pumpkin Cheesecake at Valor."],
};
export const QUICK: Quick[] = [
  {
    key: "breakfast", title: "4 eggs, bagel with butter, banana, 16 oz whole milk", slots: [1],
    cal: 1085, protein: 52, carbs: 113, fat: 50,
    buy: [{ name: "eggs", amount: 4, unit: "" }, { name: "bagels", amount: 1, unit: "" }, { name: "butter", amount: 1, unit: "tbsp" },
      { name: "bananas", amount: 1, unit: "" }, { name: "whole milk", amount: 16, unit: "oz" }],
  },
  {
    key: "oats", title: "Oatmeal, banana, honey, 1 scoop PB", slots: [3, 1],
    cal: 715, protein: 24, carbs: 100, fat: 22,
    buy: [{ name: "old-fashioned oats", amount: 0.5, unit: "cup" }, { name: "whole milk", amount: 5.3, unit: "oz" },
      { name: "bananas", amount: 1, unit: "" }, { name: "honey", amount: 1, unit: "tbsp" }, { name: "peanut butter", amount: 1, unit: "tbsp" }],
  },
  {
    key: "boost", title: "Boost Very High Calorie", slots: [3, 5],
    cal: 520, protein: 22, carbs: 45, fat: 22, buy: [{ name: "Boost Very High Calorie", amount: 1, unit: "bottle" }], fixed: true, personal: true,
  },
  {
    key: "cottage", title: "Cottage cheese with honey, 2 bread with jam, banana", slots: [5, 3],
    cal: 595, protein: 33, carbs: 95, fat: 9,
    buy: [{ name: "cottage cheese", amount: 1, unit: "cup" }, { name: "honey", amount: 1, unit: "tbsp" }, { name: "bread", amount: 2, unit: "slices" },
      { name: "jam", amount: 1, unit: "tbsp" }, { name: "bananas", amount: 1, unit: "" }],
  },
  {
    key: "smoothie", title: "Valor smoothie, Pumpkin Cheesecake 16 oz", slots: [3],
    cal: 446, protein: 44, carbs: 40, fat: 12, buy: [], fixed: true, personal: true,
  },
  {
    key: "parfait", title: "Greek yogurt parfait with granola, berries and honey", slots: [1, 3],
    cal: 620, protein: 40, carbs: 85, fat: 14,
    buy: [{ name: "2% Greek yogurt", amount: 1.5, unit: "cup" }, { name: "granola", amount: 0.5, unit: "cup" },
      { name: "mixed berries", amount: 1, unit: "cup" }, { name: "honey", amount: 1, unit: "tbsp" }],
  },
  {
    key: "pbtoast", title: "Peanut butter banana toast and whole milk", slots: [1, 3],
    cal: 755, protein: 33, carbs: 88, fat: 34,
    buy: [{ name: "bread", amount: 2, unit: "slices" }, { name: "peanut butter", amount: 2, unit: "tbsp" },
      { name: "bananas", amount: 1, unit: "" }, { name: "whole milk", amount: 16, unit: "oz" }],
  },
  {
    key: "overnight", title: "Protein overnight oats with chia and berries", slots: [1, 3],
    cal: 595, protein: 42, carbs: 70, fat: 17,
    buy: [{ name: "old-fashioned oats", amount: 0.75, unit: "cup" }, { name: "whey protein", amount: 1, unit: "scoop" },
      { name: "whole milk", amount: 8, unit: "oz" }, { name: "chia seeds", amount: 1, unit: "tbsp" }, { name: "mixed berries", amount: 0.5, unit: "cup" }],
  },
  {
    key: "eggbagel", title: "Egg and cheddar bagel with orange juice", slots: [1],
    cal: 765, protein: 37, carbs: 95, fat: 26,
    buy: [{ name: "eggs", amount: 3, unit: "" }, { name: "bagels", amount: 1, unit: "" },
      { name: "cheddar", amount: 1, unit: "slice" }, { name: "orange juice", amount: 12, unit: "oz" }],
  },
  {
    key: "pbj", title: "PB&J and chocolate milk", slots: [3, 5],
    cal: 715, protein: 28, carbs: 95, fat: 27,
    buy: [{ name: "bread", amount: 2, unit: "slices" }, { name: "peanut butter", amount: 2, unit: "tbsp" },
      { name: "jam", amount: 1, unit: "tbsp" }, { name: "chocolate milk", amount: 12, unit: "oz" }],
  },
];

export const SETTINGS = [
  { key: "cal", value: "3400" },
  { key: "protein", value: "155" },
  { key: "carbs", value: "480" },
  { key: "fat", value: "95" },
  { key: "bed", value: "00:00" },
  { key: "wake", value: "08:30" },
  { key: "goal_weight", value: "165" },
  { key: "next_day", value: "1" },
];

export const WEIGHTS: { date: string; lb: number }[] = [];
