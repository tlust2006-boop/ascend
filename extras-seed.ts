// Supplements anyone can switch on, with how the coach guides each.
export const SUPPLEMENTS = [
  {
    name: "Creatine monohydrate", dose: "5 g a day (4 capsules of 1.25 g)", timing: "With breakfast", slot: 1, per_day: 4, unit: "capsules",
    active: false, servings_left: -1,
    guide: "5 g every day, training days and rest days, with a meal. No loading phase: you already saturated in October, and missing doses matters more than timing. Drink to thirst; it doesn't dehydrate you. Expect 2-4 lb of water weight in the first weeks, which is muscle water, not fat. Reorder when about 10 days are left.",
  },
  {
    name: "Whey protein", dose: "1-2 scoops (24 g+ protein each)", timing: "After lifting or to close a protein gap", slot: 3, per_day: 1, unit: "scoops",
    active: false, servings_left: 0,
    guide: "Use it to close the protein gap, not as a meal. Isolate or a whey blend with 24 g+ protein and under 5 g sugar per scoop (ON Gold Standard, Dymatize ISO100, Klean Athlete); isolate if dairy has been rough on your stomach. Best after lifting or blended into a smoothie with milk, banana and peanut butter.",
  },
  {
    name: "Magnesium glycinate", dose: "2 capsules (about 240-300 mg)", timing: "30-60 minutes before bed", slot: 5, per_day: 2, unit: "capsules",
    active: false, servings_left: 0,
    guide: "Two capsules 30-60 minutes before bed to help you wind down. It's the one sleep aid worth taking; it won't knock you out, so it works with the phone-across-the-room routine, not instead of it.",
  },
  {
    name: "Pre-workout", dose: "Half to one scoop (about 200 mg caffeine)", timing: "30 minutes before lifting, only before 2 PM", slot: 3, per_day: 1, unit: "scoops",
    active: false, servings_left: 0,
    guide: "Only on days you lift before 2 PM, 2-3 times a week on your heaviest days. Caffeine's half-life is 5-6 hours, so a late dose costs you sleep, and sleep is worth more than the pump. Mix it in 8-12 oz of water; never dry scoop. Use half a scoop if it has more than 300 mg caffeine.",
  },
  {
    name: "Vitamin D3", dose: "1,000-2,000 IU", timing: "With breakfast", slot: 1, per_day: 1, unit: "softgels",
    active: false, servings_left: 0,
    guide: "Winters mean very little sun for most people. Take it with a meal that has some fat so it absorbs. Worth asking a doctor for a blood test if you're always tired.",
  },

];
