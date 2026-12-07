// The starting recipe library every ASCEND shares: simple, flavorful, mostly oven tin-tray bakes.
export const RECIPES: {
  title: string; description: string; servings: number; notes: string; source: string; image: string;
  cal: number; protein: number; carbs: number; fat: number;
  ingredients: { id: string; name: string; amount: number | null; unit: string }[];
  steps: { title: string; content: string; timer: number }[];
}[] = [
 {
  "title": "Loaded Turkey Bowl",
  "description": "Big macro-hitting bowl. Cook the whole pack \u2014 dinner tonight, lunch tomorrow.",
  "servings": 2,
  "notes": "~1,400 cal and 80g protein per serving. Cook the full pack of meat even though it's more than you'll eat \u2014 the second serving is tomorrow's lunch, and that's the whole habit worth building. Let it cool before it goes in a container.",
  "ingredients": [
   {
    "id": "0001",
    "name": "ground turkey (or ground beef)",
    "amount": 1,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "medium potatoes, cubed",
    "amount": 3,
    "unit": ""
   },
   {
    "id": "0003",
    "name": "olive oil",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0004",
    "name": "salt",
    "amount": 1.5,
    "unit": "tsp"
   },
   {
    "id": "0005",
    "name": "black pepper",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0006",
    "name": "garlic powder",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0007",
    "name": "frozen sweet corn",
    "amount": 1.5,
    "unit": "cup"
   },
   {
    "id": "0008",
    "name": "shredded mozzarella",
    "amount": 0.5,
    "unit": "cup"
   },
   {
    "id": "0009",
    "name": "shredded Gruy\u00e8re",
    "amount": 0.25,
    "unit": "cup"
   },
   {
    "id": "0010",
    "name": "beefsteak tomato, sliced",
    "amount": 1,
    "unit": ""
   }
  ],
  "steps": [
   {
    "title": "Potatoes in the air fryer",
    "content": "Cube {0002} into 1-inch pieces, skin on. Toss with half the {0003}, plus salt and pepper. Air fryer at 400\u00b0F. Shake the basket at the halfway point.",
    "timer": 1200
   },
   {
    "title": "Heat the pan empty",
    "content": "While the potatoes cook, put a pan on medium-high with nothing in it. Flick in a drop of water \u2014 it should bead and skate across the surface. If it sizzles away instantly, wait longer.",
    "timer": 120
   },
   {
    "title": "Oil in",
    "content": "Add the rest of the {0003} and let it heat. Turkey is lean, so don't be shy here.",
    "timer": 30
   },
   {
    "title": "Meat in \u2014 don't touch it",
    "content": "Add {0001} and spread it out. Do not stir, poke, or break it up. This is the browning step you've been missing.",
    "timer": 240
   },
   {
    "title": "Break it up and season",
    "content": "Now break the meat apart with a spatula. Add {0004}, {0005}, and {0006}. Season more heavily than feels right \u2014 turkey is bland on its own.",
    "timer": 0
   },
   {
    "title": "Finish the meat",
    "content": "Keep cooking, stirring occasionally, until no pink is left. Pull it the moment it's done \u2014 overcooked turkey goes dry fast.",
    "timer": 420
   },
   {
    "title": "Corn",
    "content": "Put {0007} in a bowl and microwave. Drain any water off.",
    "timer": 180
   },
   {
    "title": "Build the bowl",
    "content": "Potatoes down first, meat over the top, corn on the side. Scatter {0008} and {0009} over the hot meat so it melts. Lay {0010} on the side. Glass of whole milk with it.",
    "timer": 0
   }
  ],
  "cal": 1010,
  "protein": 62,
  "carbs": 79,
  "fat": 52,
  "source": "coach",
  "image": "/food/r_db927a41bf1d79914433.jpg"
 },
 {
  "title": "Lemon-Garlic Chicken & Potato Tray-Bake with Broccoli and Lemon Rice",
  "description": "45 min \u00b7 4 portions \u00b7 ~910 cal, 56 g protein each",
  "servings": 4,
  "notes": "Cover the trays with foil and refrigerate up to 4 days. Reheat a portion in the tray, covered, at 350\u00b0F for 15 minutes, or microwave 2-3 minutes with a splash of water, and finish with a squeeze of lemon.",
  "ingredients": [
   {
    "id": "0001",
    "name": "baby gold potatoes, halved or quartered into 3/4-inch pieces",
    "amount": 3.5,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "boneless skinless chicken breast, cut into 1.5-inch chunks",
    "amount": 12,
    "unit": "oz"
   },
   {
    "id": "0003",
    "name": "boneless skinless chicken thighs, trimmed of fat, cut into 1.5-inch chunks",
    "amount": 1,
    "unit": "lb"
   },
   {
    "id": "0004",
    "name": "broccoli florets",
    "amount": 1,
    "unit": "lb"
   },
   {
    "id": "0005",
    "name": "microwave long-grain rice",
    "amount": 2,
    "unit": "pouches (8.8 oz each)"
   },
   {
    "id": "0006",
    "name": "lemons",
    "amount": 2,
    "unit": "whole"
   },
   {
    "id": "0007",
    "name": "garlic, grated",
    "amount": 6,
    "unit": "cloves"
   },
   {
    "id": "0008",
    "name": "honey",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0009",
    "name": "dried oregano",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0010",
    "name": "red pepper flakes",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0011",
    "name": "olive oil",
    "amount": 4,
    "unit": "tbsp"
   },
   {
    "id": "0012",
    "name": "salt, plus black pepper",
    "amount": 2,
    "unit": "tsp"
   }
  ],
  "steps": [
   {
    "title": "Roast potatoes",
    "content": "Heat the oven to 425\u00b0F. Toss the potatoes with 2 tbsp olive oil, 1 tsp salt and pepper, then spread them across two 9x13 foil trays. Roast.",
    "timer": 1200
   },
   {
    "title": "Make marinade",
    "content": "While the potatoes roast, zest both lemons into a bowl. Add the juice of 1 lemon, grated garlic, honey, oregano, red pepper flakes, 2 tbsp olive oil and 1 tsp salt. Toss the breast and thigh chunks in it.",
    "timer": 0
   },
   {
    "title": "Add chicken",
    "content": "Pull the trays out, push the potatoes to the sides, and nestle the chicken in the middle, dividing it evenly. Roast.",
    "timer": 720
   },
   {
    "title": "Add broccoli",
    "content": "Toss the broccoli with a pinch of salt. Tuck it into the trays and spoon the pan juices over it. Roast until the chicken reaches 165\u00b0F and the potato edges are crisp.",
    "timer": 660
   },
   {
    "title": "Heat rice",
    "content": "Microwave the rice pouches as directed, then squeeze in the juice of the remaining lemon and add a pinch of salt and pepper.",
    "timer": 120
   },
   {
    "title": "Fold together",
    "content": "Spoon the lemon rice into the trays beside the chicken and potatoes, and toss gently to combine.",
    "timer": 0
   },
   {
    "title": "Rest and cool",
    "content": "Rest 5 minutes, then eat straight from the tray or cover and refrigerate the remaining portions in the trays.",
    "timer": 300
   }
  ],
  "cal": 910,
  "protein": 56,
  "carbs": 121,
  "fat": 22,
  "source": "ai",
  "image": "/food/r_5770f2feb6208846d6aa.jpg"
 },
 {
  "title": "Cheesy Soy Butter Rice with Soft Egg (Miss Kim style)",
  "description": "Buttery soy rice with parmesan and a soft egg that mixes into a creamy, cheesy sauce. About 6 minutes.",
  "servings": 1,
  "notes": "Use 2 eggs if it's a meal and not a snack. The yolk is what makes it creamy, so a second egg makes it even closer to mac and cheese.",
  "ingredients": [
   {
    "id": "0001",
    "name": "cooked rice (short-grain if you have it; leftover is fine)",
    "amount": 1.5,
    "unit": "cup"
   },
   {
    "id": "0002",
    "name": "salted butter",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0003",
    "name": "white miso (optional)",
    "amount": 0.5,
    "unit": "tsp"
   },
   {
    "id": "0004",
    "name": "soy sauce",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0005",
    "name": "grated parmesan",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0006",
    "name": "large egg",
    "amount": 1,
    "unit": ""
   },
   {
    "id": "0007",
    "name": "sesame seeds, white and black",
    "amount": 1,
    "unit": "tsp"
   }
  ],
  "steps": [
   {
    "title": "Butter (+ miso)",
    "content": "Pan on heat 4. Add {0002} and let it melt until it foams. If you're using {0003}, stir it into the butter until it dissolves.",
    "timer": 60
   },
   {
    "title": "Rice in",
    "content": "Add {0001}, break up any clumps, and toss for 2 minutes until every grain is coated and hot.",
    "timer": 120
   },
   {
    "title": "Soy goes in last",
    "content": "Drizzle in {0004} and toss for 1 minute until the rice looks glossy and golden. Take the pan off the heat.",
    "timer": 60
   },
   {
    "title": "Parmesan off the heat",
    "content": "With the pan off the heat, sprinkle {0005} over the rice and stir for 30 seconds until it melts in. Off the heat keeps it from turning clumpy and stringy.",
    "timer": 30
   },
   {
    "title": "Microwave-poach the egg",
    "content": "Put \u00bd cup water in a mug and crack in {0006}. Cover the mug with a plate and microwave for 45 seconds. If the white is still see-through, add 10 seconds at a time. Lift the egg out with a spoon right away.",
    "timer": 45
   },
   {
    "title": "Build the bowl",
    "content": "Pack the rice into a bowl, set the egg on top, and sprinkle with {0007}. Break the yolk and mix it through all of the rice before you start eating.",
    "timer": 0
   }
  ],
  "cal": 520,
  "protein": 16,
  "carbs": 70,
  "fat": 19,
  "source": "coach",
  "image": "/food/r_9a2fd64ce994c084bc9a.jpg"
 },
 {
  "title": "Chicken, Bacon & Gruy\u00e8re Melt",
  "description": "Uses 2 cooked thighs from the MON container. About 12 minutes.",
  "servings": 1,
  "notes": "Before you leave for basketball: wrap 2 more thighs tight and freeze them, labeled CHICKEN 9/22. The last 2 stay in the fridge for Wednesday.",
  "ingredients": [
   {
    "id": "0001",
    "name": "cooked chicken thighs, cold from the fridge",
    "amount": 2,
    "unit": ""
   },
   {
    "id": "0002",
    "name": "slices beef bacon",
    "amount": 3,
    "unit": ""
   },
   {
    "id": "0003",
    "name": "slices bread",
    "amount": 2,
    "unit": ""
   },
   {
    "id": "0004",
    "name": "tsp Dijon mustard",
    "amount": 2,
    "unit": ""
   },
   {
    "id": "0005",
    "name": "shredded Gruy\u00e8re",
    "amount": 0.75,
    "unit": "cup"
   },
   {
    "id": "0006",
    "name": "butter, softened",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0007",
    "name": "cup leftover broccoli",
    "amount": 1,
    "unit": ""
   },
   {
    "id": "0008",
    "name": "whole milk",
    "amount": 16,
    "unit": "fl_oz"
   }
  ],
  "steps": [
   {
    "title": "Bacon first",
    "content": "Pan on heat 4. Lay in {0002} and cook 4 to 5 minutes, flipping once, until crisp. Move it to a paper towel and leave the fat in the pan.",
    "timer": 270
   },
   {
    "title": "Slice the chicken",
    "content": "While the bacon cooks, slice {0001} into strips about the width of your finger.",
    "timer": 0
   },
   {
    "title": "Build it",
    "content": "Spread {0004} on the inside of both {0003}. Pile on the chicken, then the bacon, then {0005}. Spread {0006} on the outside of both slices, all the way to the edges.",
    "timer": 0
   },
   {
    "title": "First side",
    "content": "Same pan, still heat 4. Sandwich in, and press down with a spatula for the first 10 seconds. Cook 3 minutes until the bottom is golden.",
    "timer": 180
   },
   {
    "title": "Flip",
    "content": "Flip and cook 3 more minutes. The cheese should be melted when you lift the edge. If the bread is browning too fast, drop to heat 3.",
    "timer": 180
   },
   {
    "title": "Broccoli and milk",
    "content": "Put {0007} in a covered bowl and microwave 90 seconds. Pour {0008}. Cut the sandwich diagonally and eat by 6:10 so it settles before you play.",
    "timer": 90
   }
  ],
  "cal": 1405,
  "protein": 93,
  "carbs": 65,
  "fat": 85,
  "source": "coach",
  "image": "/food/r_dc0ad7c85aa7e0415234.jpg"
 },
 {
  "title": "Hibachi Eggs + PBJ",
  "description": "~1,250 cal \u00b7 50g protein \u00b7 60g fat \u00b7 115g carbs. About 10 minutes.",
  "servings": 1,
  "notes": "Breakdown: eggs ~310 cal/24g \u00b7 PBJ ~450 cal/16g \u00b7 milk ~300 cal/16g \u00b7 yogurt ~150 cal/15g. Three things cause sticking: pan not hot enough, cooking spray instead of real oil, and not enough of it. All three are fixed below.",
  "ingredients": [
   {
    "id": "0001",
    "name": "large eggs",
    "amount": 4,
    "unit": ""
   },
   {
    "id": "0002",
    "name": "oil, poured from the bottle",
    "amount": 1.5,
    "unit": "tbsp"
   },
   {
    "id": "0003",
    "name": "soy sauce",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0004",
    "name": "slices bread",
    "amount": 2,
    "unit": ""
   },
   {
    "id": "0005",
    "name": "peanut butter",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0006",
    "name": "jelly",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0007",
    "name": "whole milk",
    "amount": 16,
    "unit": "fl_oz"
   },
   {
    "id": "0008",
    "name": "yogurt cup",
    "amount": 1,
    "unit": ""
   }
  ],
  "steps": [
   {
    "title": "Pan empty on 8 for 2 full minutes",
    "content": "Pan on heat 8, completely empty, for a full 2 minutes. Test it: flick a drop of water in. If it sizzles and vanishes, it's not ready. If it beads up and skates across the surface, it is. This is the step that stops the sticking.",
    "timer": 120
   },
   {
    "title": "Real oil, not spray",
    "content": "Pour {0002} in from the bottle \u2014 never cooking spray. Spray burns off instantly at this heat and leaves a sticky residue that builds up over time. Tilt the pan so the oil coats the whole bottom and shimmers.",
    "timer": 15
   },
   {
    "title": "Eggs in, chop without stopping",
    "content": "Crack {0001} straight into the hot pan. Break the yolks immediately and chop constantly with the spatula, scraping the bottom the whole time. Never let them sit still \u2014 that's when they weld on. About 90 seconds.",
    "timer": 90
   },
   {
    "title": "Soy at the end",
    "content": "While they're still slightly wet, splash in {0003}, chop 15 more seconds, then take the pan off the heat. They finish cooking on the way to the plate.",
    "timer": 15
   },
   {
    "title": "PBJ and the rest",
    "content": "Spread {0005} and {0006} on {0004}. Pour {0007} and grab {0008}.",
    "timer": 0
   }
  ],
  "cal": 1250,
  "protein": 50,
  "carbs": 115,
  "fat": 60,
  "source": "coach",
  "image": "/food/r_7db7694a5669ecc0a696.jpg"
 },
 {
  "title": "Pesto Chicken Pasta with Broccoli (Baked Pasta)",
  "description": "45 min \u00b7 4 portions \u00b7 ~910 cal, 60 g protein each",
  "servings": 4,
  "notes": "Keeps 3-4 days covered in the fridge in the same tray; splash 1 tbsp water on a portion and microwave 2-3 minutes, stirring halfway, or reheat covered in a 350\u00b0F oven for 15 minutes.",
  "ingredients": [
   {
    "id": "0001",
    "name": "dry penne",
    "amount": 20,
    "unit": "oz"
   },
   {
    "id": "0002",
    "name": "boneless skinless chicken breast, cut in 3/4-inch cubes",
    "amount": 1.25,
    "unit": "lb"
   },
   {
    "id": "0003",
    "name": "low-sodium chicken broth, hot",
    "amount": 5,
    "unit": "cups"
   },
   {
    "id": "0004",
    "name": "broccoli florets",
    "amount": 1,
    "unit": "lb"
   },
   {
    "id": "0005",
    "name": "cherry tomatoes",
    "amount": 1,
    "unit": "pint"
   },
   {
    "id": "0006",
    "name": "jarred basil pesto",
    "amount": 6,
    "unit": "tbsp"
   },
   {
    "id": "0007",
    "name": "shredded part-skim mozzarella",
    "amount": 3,
    "unit": "oz"
   },
   {
    "id": "0008",
    "name": "garlic, minced",
    "amount": 4,
    "unit": "cloves"
   },
   {
    "id": "0009",
    "name": "Italian seasoning",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0010",
    "name": "lemon",
    "amount": 1,
    "unit": "whole"
   },
   {
    "id": "0011",
    "name": "olive oil",
    "amount": 2,
    "unit": "tsp"
   }
  ],
  "steps": [
   {
    "title": "Heat oven",
    "content": "Heat the oven to 425\u00b0F. Heat the chicken broth in the microwave or a kettle until steaming.",
    "timer": 0
   },
   {
    "title": "Season chicken",
    "content": "In a large deep foil tray, toss the chicken cubes with the olive oil, garlic, Italian seasoning, 1 tsp salt and plenty of black pepper. Push to one side.",
    "timer": 0
   },
   {
    "title": "Add pasta",
    "content": "Spread the dry penne in the tray, pour in the hot broth, and press the pasta under the liquid. Settle the chicken on top.",
    "timer": 0
   },
   {
    "title": "Bake covered",
    "content": "Seal the tray tightly with foil and bake at 425\u00b0F for 28 minutes, until the pasta is nearly tender.",
    "timer": 1680
   },
   {
    "title": "Add veg and pesto",
    "content": "Uncover and stir in the broccoli, halved cherry tomatoes and pesto. Add the zest of the lemon.",
    "timer": 0
   },
   {
    "title": "Melt cheese",
    "content": "Top with the mozzarella and bake uncovered at 425\u00b0F for 10 minutes, until the broccoli is tender and the cheese is bubbling.",
    "timer": 600
   },
   {
    "title": "Rest and finish",
    "content": "Rest 3 minutes, squeeze the lemon juice over the top, stir once, and season with salt. Cool, cover, and portion into 4.",
    "timer": 180
   }
  ],
  "cal": 910,
  "protein": 60,
  "carbs": 115,
  "fat": 22,
  "source": "ai",
  "image": "/food/r_54e6a3910c9aea5be852.jpg"
 },
 {
  "title": "Hot Honey Chicken Sandwich + Yogurt Bowl (no toaster)",
  "description": "Bread toasted in the pan instead of the toaster. About 10 minutes, ~1,750 calories and 100g protein with the yogurt bowl.",
  "servings": 1,
  "notes": "Pan-toasting is better than a toaster here anyway. Before you leave for the gym, put a turkey in a bowl of cold water for an hour, or in the fridge if dinner is later.",
  "ingredients": [
   {
    "id": "0001",
    "name": "cooked chicken tenders, from the WED container",
    "amount": 5,
    "unit": ""
   },
   {
    "id": "0002",
    "name": "butter",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0003",
    "name": "slices bread",
    "amount": 2,
    "unit": ""
   },
   {
    "id": "0004",
    "name": "tsp Dijon mustard",
    "amount": 2,
    "unit": ""
   },
   {
    "id": "0005",
    "name": "slices muenster",
    "amount": 2,
    "unit": ""
   },
   {
    "id": "0006",
    "name": "hot honey",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0007",
    "name": "whole milk",
    "amount": 16,
    "unit": "fl_oz"
   },
   {
    "id": "0008",
    "name": "Greek yogurt",
    "amount": 1.5,
    "unit": "cup"
   },
   {
    "id": "0009",
    "name": "granola",
    "amount": 0.5,
    "unit": "cup"
   },
   {
    "id": "0010",
    "name": "berries",
    "amount": 0.5,
    "unit": "cup"
   },
   {
    "id": "0011",
    "name": "banana",
    "amount": 1,
    "unit": ""
   }
  ],
  "steps": [
   {
    "title": "Toast the bread in the pan",
    "content": "Pan on heat 4. Melt half of {0002}, then lay {0003} flat in the pan. Toast 2 minutes, flip, and give it 2 more. It's done when it's golden and firm. Set the slices on a plate.",
    "timer": 240
   },
   {
    "title": "Warm the chicken",
    "content": "Same pan, still heat 4. Add the rest of the butter and lay in {0001}. Warm 2 minutes, then flip and give them 2 more.",
    "timer": 240
   },
   {
    "title": "Melt the cheese on top",
    "content": "Lay {0005} right on top of the chicken in the pan, cover with a plate or lid, and give it 30 seconds. The trapped steam melts the cheese.",
    "timer": 30
   },
   {
    "title": "Build it",
    "content": "Spread {0004} on the bottom slice. Slide the chicken and cheese on as one piece, drizzle {0006} over it, and close the sandwich.",
    "timer": 0
   },
   {
    "title": "Yogurt bowl alongside",
    "content": "In a separate bowl: {0008}, then {0009}, {0010}, and {0011} sliced on top. Pour {0007}.",
    "timer": 0
   }
  ],
  "cal": 1750,
  "protein": 100,
  "carbs": 190,
  "fat": 75,
  "source": "coach",
  "image": "/food/r_0f8e511500b166a0daa3.jpg"
 },
 {
  "title": "Harissa Turkey Meatball & Sweet Potato Rice Tray-Bake",
  "description": "45 min \u00b7 4 portions \u00b7 ~915 cal, 57 g protein each",
  "servings": 4,
  "notes": "Cover the tray and the sauce separately in the fridge for up to 4 days. Microwave a portion 2-3 minutes, splashing in a spoonful of water to re-steam the rice, then add the cold yogurt sauce.",
  "ingredients": [
   {
    "id": "0001",
    "name": "99% lean ground turkey",
    "amount": 1.5,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "egg",
    "amount": 1,
    "unit": ""
   },
   {
    "id": "0003",
    "name": "panko breadcrumbs",
    "amount": 0.5,
    "unit": "cup"
   },
   {
    "id": "0004",
    "name": "harissa paste",
    "amount": 4,
    "unit": "tbsp"
   },
   {
    "id": "0005",
    "name": "sweet potatoes, cut into \u00bd-inch cubes",
    "amount": 2,
    "unit": "lb"
   },
   {
    "id": "0006",
    "name": "long-grain white rice, dry",
    "amount": 2.25,
    "unit": "cups"
   },
   {
    "id": "0007",
    "name": "low-sodium chicken broth, hot",
    "amount": 4,
    "unit": "cups"
   },
   {
    "id": "0008",
    "name": "red onion, diced",
    "amount": 1,
    "unit": ""
   },
   {
    "id": "0009",
    "name": "nonfat Greek yogurt",
    "amount": 1,
    "unit": "cup"
   },
   {
    "id": "0010",
    "name": "lemon",
    "amount": 1,
    "unit": ""
   },
   {
    "id": "0011",
    "name": "olive oil",
    "amount": 2,
    "unit": "tbsp"
   }
  ],
  "steps": [
   {
    "title": "Start the rice",
    "content": "Heat the oven to 425\u00b0F. In a deep 9x13 foil tray, stir the rice, hot broth, diced red onion, 1 tbsp harissa, 1 tbsp olive oil, 1 tsp salt and pepper. Cover tightly with foil and bake 15 minutes.",
    "timer": 900
   },
   {
    "title": "Mix the meatballs",
    "content": "While the rice bakes, mix the turkey, egg, panko, 3 tbsp harissa, \u00be tsp salt and pepper in a bowl. Shape into 16 meatballs.",
    "timer": 0
   },
   {
    "title": "Toss the potatoes",
    "content": "Toss the sweet potato cubes with 1 tbsp olive oil, salt and pepper.",
    "timer": 0
   },
   {
    "title": "Load the tray",
    "content": "Pull the tray out and scatter the sweet potatoes over the par-cooked rice. Nestle the meatballs on top, re-cover with foil and bake 17 minutes.",
    "timer": 1020
   },
   {
    "title": "Brown uncovered",
    "content": "Remove the foil and bake 8 more minutes, until the meatballs reach 165\u00b0F, the potatoes are tender and the rice has absorbed the broth.",
    "timer": 480
   },
   {
    "title": "Make the sauce",
    "content": "Stir the Greek yogurt with the juice of the lemon, a little lemon zest and a pinch of salt.",
    "timer": 0
   },
   {
    "title": "Rest and finish",
    "content": "Rest the tray 5 minutes, then fluff the rice around the meatballs. Drizzle each portion with lemon yogurt.",
    "timer": 300
   }
  ],
  "cal": 915,
  "protein": 57,
  "carbs": 138,
  "fat": 14,
  "source": "ai",
  "image": "/food/r_c5258f9261d1a21e3850.jpg"
 },
 {
  "title": "Ground Beef Rice Bowl",
  "description": "45 min \u00b7 4 portions \u00b7 ~900 cal, 57 g protein each",
  "servings": 4,
  "notes": "Keeps 3-4 days covered in the fridge in the same tray. Reheat a portion in the microwave with 1 tbsp water, covered, for 2 minutes, or put the foil-covered tray in a 350\u00b0F oven for 15 minutes. Add extra sriracha on top if you want it hotter.",
  "ingredients": [
   {
    "id": "0001",
    "name": "96% lean ground beef",
    "amount": 2,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "jasmine rice, rinsed",
    "amount": 2.5,
    "unit": "cups"
   },
   {
    "id": "0003",
    "name": "low-sodium chicken broth",
    "amount": 3,
    "unit": "cups"
   },
   {
    "id": "0004",
    "name": "low-sodium soy sauce",
    "amount": null,
    "unit": "cup"
   },
   {
    "id": "0005",
    "name": "honey",
    "amount": 4,
    "unit": "tbsp"
   },
   {
    "id": "0006",
    "name": "sriracha",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0007",
    "name": "garlic, minced",
    "amount": 5,
    "unit": "cloves"
   },
   {
    "id": "0008",
    "name": "fresh ginger, grated",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0009",
    "name": "frozen broccoli and carrot mix",
    "amount": 16,
    "unit": "oz"
   },
   {
    "id": "0010",
    "name": "scallions, sliced",
    "amount": 4,
    "unit": "whole"
   },
   {
    "id": "0011",
    "name": "toasted sesame oil",
    "amount": 2,
    "unit": "tbsp"
   }
  ],
  "steps": [
   {
    "title": "Preheat oven",
    "content": "Heat the oven to 425\u00b0F with a rack in the middle.",
    "timer": 0
   },
   {
    "title": "Build rice base",
    "content": "In a deep full-size foil tin tray, whisk the broth, soy sauce, honey, sriracha, sesame oil, garlic and ginger. Stir in the rinsed jasmine rice and spread it flat.",
    "timer": 0
   },
   {
    "title": "Top with beef",
    "content": "Pinch the ground beef into golf-ball chunks over the rice. Season with 1 tsp salt and plenty of pepper, then scatter the frozen broccoli and carrots on top.",
    "timer": 0
   },
   {
    "title": "Cover and bake",
    "content": "Seal the tray tightly with foil and bake at 425\u00b0F until the rice is tender and the beef is cooked through.",
    "timer": 1800
   },
   {
    "title": "Break and stir",
    "content": "Uncover, break the beef into crumbles with a fork, and stir it through the rice and veg so the sauce coats everything. Bake uncovered at 425\u00b0F to dry the top and lightly crisp the edges.",
    "timer": 600
   },
   {
    "title": "Rest and finish",
    "content": "Let the tray sit 5 minutes so the rice absorbs the last of the liquid. Fluff, then fold in the sliced scallions.",
    "timer": 300
   },
   {
    "title": "Portion and store",
    "content": "Cool 15 minutes, then re-cover the tray with foil and refrigerate. Eat straight from the tray, one quarter per meal.",
    "timer": 0
   }
  ],
  "cal": 900,
  "protein": 57,
  "carbs": 122,
  "fat": 18,
  "source": "ai",
  "image": "/food/r_c4239eebce7c1bdcac11.jpg"
 },
 {
  "title": "Greek Lemon Chicken & Crispy Potato Tray-Bake",
  "description": "45 min \u00b7 4 portions \u00b7 ~890 cal, 54 g protein each",
  "servings": 4,
  "notes": "Cover the trays with foil and keep in the fridge up to 4 days. Reheat portions in the tray (or microwave) with a splash of water, covered, for 2-3 minutes. A squeeze of lemon or a spoon of tzatziki wakes it up.",
  "ingredients": [
   {
    "id": "0001",
    "name": "baby gold potatoes, quartered (about 3/4-inch pieces)",
    "amount": 1.5,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "red onion, cut in wedges",
    "amount": 1,
    "unit": "large"
   },
   {
    "id": "0003",
    "name": "boneless skinless chicken thighs, trimmed of visible fat, cut in 1.5-inch chunks",
    "amount": 1,
    "unit": "lb"
   },
   {
    "id": "0004",
    "name": "chicken breast, cut in 1.5-inch chunks",
    "amount": 8,
    "unit": "oz"
   },
   {
    "id": "0005",
    "name": "nonfat plain Greek yogurt",
    "amount": 1,
    "unit": "cup"
   },
   {
    "id": "0006",
    "name": "lemons (juice of both, zest of one)",
    "amount": 2,
    "unit": "whole"
   },
   {
    "id": "0007",
    "name": "garlic, grated",
    "amount": 6,
    "unit": "cloves"
   },
   {
    "id": "0008",
    "name": "dried oregano",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0009",
    "name": "microwave rice (about 8.5 oz each), plain or garlic",
    "amount": 3,
    "unit": "pouches"
   },
   {
    "id": "0010",
    "name": "feta, crumbled",
    "amount": 3,
    "unit": "oz"
   },
   {
    "id": "0011",
    "name": "olive oil",
    "amount": 3,
    "unit": "tbsp"
   },
   {
    "id": "0012",
    "name": "salt",
    "amount": 1.5,
    "unit": "tsp"
   },
   {
    "id": "0013",
    "name": "black pepper",
    "amount": 1,
    "unit": "tsp"
   }
  ],
  "steps": [
   {
    "title": "Heat oven",
    "content": "Heat oven to 425\u00b0F. Set two 9x13 foil tin trays on a baking sheet so they are easy to move.",
    "timer": 0
   },
   {
    "title": "Season potatoes",
    "content": "Divide the potatoes and onion wedges between the trays. Toss with 2 tbsp olive oil, 1 tbsp oregano, 1 tsp salt and the pepper. Spread in a single layer.",
    "timer": 0
   },
   {
    "title": "Roast potatoes",
    "content": "Roast the trays on the middle and lower racks, swapping them halfway, until the potatoes are just starting to brown.",
    "timer": 1200
   },
   {
    "title": "Marinate chicken",
    "content": "While the potatoes roast, mix the yogurt, lemon juice, garlic, 1 tbsp oregano, 1 tbsp olive oil and 1/2 tsp salt in a bowl. Stir in the thigh and breast chunks.",
    "timer": 0
   },
   {
    "title": "Add chicken",
    "content": "Push the potatoes to the sides of the trays. Spoon the chicken and marinade into the centers. Bake until the chicken reaches 165\u00b0F inside and the yogurt browns in spots.",
    "timer": 1080
   },
   {
    "title": "Add rice",
    "content": "Squeeze the rice pouches over the trays, breaking up clumps. Stir the rice into the pan juices and bake until hot and the edges crisp.",
    "timer": 420
   },
   {
    "title": "Finish and cool",
    "content": "Scatter the feta and lemon zest over the trays. Rest 5 minutes, then cool uncovered for 20 minutes before covering.",
    "timer": 300
   }
  ],
  "cal": 890,
  "protein": 54,
  "carbs": 122,
  "fat": 20,
  "source": "ai",
  "image": "/food/r_4a124f3992aca0e51199.jpg"
 },
 {
  "title": "Pan-Seared Steak, Air Fryer Potatoes, Broccoli",
  "description": "About 30 minutes. Potatoes get re-crisped while the steak rests, so everything lands hot.",
  "servings": 1,
  "notes": "~1,000 calories and 65g protein. The 6-minute rest is the difference between a juicy steak and a dry one.",
  "ingredients": [
   {
    "id": "0001",
    "name": "steak (ribeye or NY strip, ~12 oz)",
    "amount": 1,
    "unit": ""
   },
   {
    "id": "0002",
    "name": "yellow potatoes",
    "amount": 2,
    "unit": ""
   },
   {
    "id": "0003",
    "name": "frozen broccoli",
    "amount": 1.5,
    "unit": "cup"
   },
   {
    "id": "0004",
    "name": "oil (potatoes)",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0005",
    "name": "oil (steak)",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0006",
    "name": "salt",
    "amount": 1.5,
    "unit": "tsp"
   },
   {
    "id": "0007",
    "name": "black pepper",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0008",
    "name": "garlic powder",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0009",
    "name": "smoked paprika",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0010",
    "name": "butter",
    "amount": 2,
    "unit": "tbsp"
   }
  ],
  "steps": [
   {
    "title": "Steak out and seasoned first",
    "content": "Take {0001} out of the fridge now. Pat it dry with paper towels and season both sides heavily with {0006} and {0007} \u2014 more than feels right. Leave it on the counter uncovered while the potatoes cook.",
    "timer": 0
   },
   {
    "title": "Potatoes into the air fryer",
    "content": "Cube {0002} into 1-inch pieces, skin on. Toss with {0004}, a pinch of {0006}, {0008}, and {0009}. Air fryer at 400\u00b0F for 20 minutes, shaking the basket at 10.",
    "timer": 1200
   },
   {
    "title": "Get the pan ripping hot",
    "content": "With about 8 minutes left on the potatoes: pan on heat 9, empty, for 3 minutes. It should be smoking slightly. Add {0005}.",
    "timer": 180
   },
   {
    "title": "Steak in, don't touch",
    "content": "Steak in. Don't move it, don't poke it, for 4 minutes. That's the crust forming. When the potato timer goes off, leave them sitting in the basket with the air fryer off.",
    "timer": 240
   },
   {
    "title": "Flip, then butter baste",
    "content": "Flip and cook 3 to 4 more minutes for medium. Drop the dial to 5, add {0010}, tilt the pan, and spoon the foaming butter over the steak for the last minute.",
    "timer": 240
   },
   {
    "title": "Rest the steak, re-crisp the potatoes",
    "content": "Steak onto a plate or cutting board, untouched for 6 minutes. Meanwhile: air fryer back on at 400\u00b0F for 2 minutes to re-crisp the potatoes, and microwave {0003} in a covered bowl with a splash of water.",
    "timer": 360
   },
   {
    "title": "Cut against the grain",
    "content": "Find the lines running through the meat and cut across them, not along them. Slice about \u00bd inch thick. Plate with the potatoes and broccoli, and pour any juice from the board over the top.",
    "timer": 0
   }
  ],
  "cal": 1250,
  "protein": 75,
  "carbs": 42,
  "fat": 85,
  "source": "coach",
  "image": "/food/r_74d7d6c6253d0336d497.jpg"
 },
 {
  "title": "Chicken Sausage, Potatoes & Eggs",
  "description": "45 min \u00b7 4 portions \u00b7 ~890 cal, 54 g protein each",
  "servings": 4,
  "notes": "Keeps covered in the fridge in its tray for 3-4 days. Reheat a portion in the tray at 350\u00b0F for 12-15 minutes (or microwave in a bowl for 2 minutes), then add a splash of hot sauce.",
  "ingredients": [
   {
    "id": "0001",
    "name": "fully cooked lean chicken sausage (about 8 links)",
    "amount": 24,
    "unit": "oz"
   },
   {
    "id": "0002",
    "name": "Yukon gold potatoes",
    "amount": 5,
    "unit": "lb"
   },
   {
    "id": "0003",
    "name": "bell peppers (any color)",
    "amount": 2,
    "unit": "whole"
   },
   {
    "id": "0004",
    "name": "red onion",
    "amount": 1,
    "unit": "large"
   },
   {
    "id": "0005",
    "name": "olive oil",
    "amount": 1.5,
    "unit": "tbsp"
   },
   {
    "id": "0006",
    "name": "smoked paprika",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0007",
    "name": "garlic powder",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0008",
    "name": "eggs",
    "amount": 6,
    "unit": "whole"
   },
   {
    "id": "0009",
    "name": "liquid egg whites",
    "amount": 1,
    "unit": "cup"
   },
   {
    "id": "0010",
    "name": "Frank's hot sauce, divided",
    "amount": 4,
    "unit": "tbsp"
   },
   {
    "id": "0011",
    "name": "scallions, sliced",
    "amount": 4,
    "unit": "whole"
   }
  ],
  "steps": [
   {
    "title": "Prep and preheat",
    "content": "Heat the oven to 450\u00b0F with a rack in the middle. Dice the potatoes into 1/2-inch cubes, slice the peppers and onion into strips, and slice the sausage into 1/2-inch coins.",
    "timer": 0
   },
   {
    "title": "Season potatoes",
    "content": "Toss the potatoes with the olive oil, smoked paprika, garlic powder, 1 tsp salt and plenty of pepper. Spread them in a single layer across two 9x13 foil trays.",
    "timer": 0
   },
   {
    "title": "Roast potatoes",
    "content": "Roast the trays for 15 minutes, until the edges start to brown.",
    "timer": 900
   },
   {
    "title": "Add sausage and veg",
    "content": "Stir the sausage, peppers and onion into the potatoes with a pinch of salt. Roast 12 minutes until the sausage is browned and the potatoes are tender.",
    "timer": 720
   },
   {
    "title": "Whisk the eggs",
    "content": "While the trays roast, whisk the eggs, egg whites, 2 tbsp hot sauce, 1/2 tsp salt and pepper in a bowl.",
    "timer": 0
   },
   {
    "title": "Bake the eggs",
    "content": "Pour the egg mixture evenly over both trays. Bake 8-10 minutes at 450\u00b0F until set with no jiggle in the center.",
    "timer": 540
   },
   {
    "title": "Finish and portion",
    "content": "Drizzle the remaining 2 tbsp hot sauce over the trays and scatter on the scallions. Rest 10 minutes, then cut each tray into 2 portions, cover with foil and chill.",
    "timer": 0
   }
  ],
  "cal": 890,
  "protein": 54,
  "carbs": 113,
  "fat": 23,
  "source": "ai",
  "image": "/food/r_b4ec304e7b805096e8ca.jpg"
 },
 {
  "title": "Smash Burgers",
  "description": "Nonstick pan, 12 minutes. ~1,000 cal / 55g protein.",
  "servings": 1,
  "notes": "Two double burgers: ~1,000 cal / 55g protein. With a chocolate milk, ~1,210 / 63g. If you only want one burger now, cook all four patties anyway \u2014 cooked beef keeps 3\u20134 days and reheats in a pan in 2 minutes.",
  "ingredients": [
   {
    "id": "0001",
    "name": "ground beef 80/20",
    "amount": 1,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "burger buns",
    "amount": 2,
    "unit": ""
   },
   {
    "id": "0003",
    "name": "slices cheddar",
    "amount": 4,
    "unit": ""
   },
   {
    "id": "0004",
    "name": "salt",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0005",
    "name": "black pepper",
    "amount": 0.5,
    "unit": "tsp"
   },
   {
    "id": "0006",
    "name": "butter",
    "amount": 1,
    "unit": "tbsp"
   }
  ],
  "steps": [
   {
    "title": "Ball the meat",
    "content": "Divide {0001} into 4 loose balls, about the size of a golf ball plus a bit. Don't pack them tight \u2014 loose meat smashes flat, packed meat bounces back. Don't season them yet. Take 2 creatine capsules while you're at it.",
    "timer": 0
   },
   {
    "title": "Heat the pan",
    "content": "Nonstick pan on dial 7. Let it heat empty for 2 full minutes. No oil \u2014 80/20 beef renders its own fat and you want the pan dry and hot for the crust.",
    "timer": 120
   },
   {
    "title": "Smash",
    "content": "Two balls in the pan, well apart. Press each one FLAT with a spatula \u2014 hard, 10 seconds, until it's about 1/4 inch thick and the edges go ragged. Season the tops with {0004} and {0005} now.",
    "timer": 0
   },
   {
    "title": "Don't touch them",
    "content": "Leave them completely alone. You're waiting for the edges to go deep brown and crispy. This is the whole point of a smash burger \u2014 moving them early kills the crust.",
    "timer": 150
   },
   {
    "title": "Flip and cheese",
    "content": "Scrape under with the spatula edge \u2014 get all the browned crust, that's the good part. Flip. Lay 2 of {0003} on each patty immediately.",
    "timer": 60
   },
   {
    "title": "Pull and repeat",
    "content": "Patties out onto a plate. Second two balls into the pan, same thing: smash, season, 2.5 min, flip, cheese, 1 min.",
    "timer": 210
   },
   {
    "title": "Toast the buns",
    "content": "Drop the dial to 4. Add {0006} to the pan with all the rendered beef fat. Cut side of {0002} down, 60\u201390 seconds until golden.",
    "timer": 90
   },
   {
    "title": "Build",
    "content": "Two patties per bun. Ketchup, mustard, whatever you have. Chocolate milk alongside \u2014 210 calories for zero effort.",
    "timer": 0
   }
  ],
  "cal": 1000,
  "protein": 55,
  "carbs": 50,
  "fat": 64,
  "source": "coach",
  "image": "/food/r_d0cb24fe974f9c6e5538.jpg"
 },
 {
  "title": "Honey Garlic Thighs, Sweet Potato Wedges & Crispy Tenders",
  "description": "45 min \u00b7 4 portions \u00b7 ~890 cal, 58 g protein each",
  "servings": 4,
  "notes": "Keeps 3 days covered in the fridge in the trays. Reheat a portion in the microwave 2 minutes with a splash of water on the rice, or 6-8",
  "ingredients": [
   {
    "id": "0001",
    "name": "boneless skinless chicken thighs, trimmed of visible fat",
    "amount": 1,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "chicken breast tenders",
    "amount": 14,
    "unit": "oz"
   },
   {
    "id": "0003",
    "name": "sweet potatoes, cut into wedges",
    "amount": 3,
    "unit": "lb"
   },
   {
    "id": "0004",
    "name": "panko breadcrumbs",
    "amount": 1,
    "unit": "cup"
   },
   {
    "id": "0005",
    "name": "egg",
    "amount": 1,
    "unit": "large"
   },
   {
    "id": "0006",
    "name": "honey",
    "amount": 4,
    "unit": "tbsp"
   },
   {
    "id": "0007",
    "name": "soy sauce",
    "amount": 3,
    "unit": "tbsp"
   },
   {
    "id": "0008",
    "name": "garlic, minced",
    "amount": 6,
    "unit": "cloves"
   },
   {
    "id": "0009",
    "name": "microwave jasmine rice",
    "amount": 2,
    "unit": "pouches (8.5 oz each)"
   },
   {
    "id": "0010",
    "name": "smoked paprika",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0011",
    "name": "olive oil, plus cooking spray",
    "amount": 1,
    "unit": "tbsp"
   }
  ],
  "steps": [
   {
    "title": "Prep glaze",
    "content": "Heat oven to 425\u00b0F with racks in the middle and upper third. Stir the honey, soy sauce and garlic in a small bowl, then spoon 1 tbsp of it over the thighs and toss. Set the rest aside.",
    "timer": 0
   },
   {
    "title": "Season wedges",
    "content": "Toss the sweet potato wedges with the olive oil, 1 tsp smoked paprika, salt and pepper. Spread them in a single layer across two disposable foil trays.",
    "timer": 0
   },
   {
    "title": "Roast wedges",
    "content": "Roast the wedges at 425\u00b0F so they get a head start and begin to crisp.",
    "timer": 600
   },
   {
    "title": "Crumb tenders",
    "content": "Beat the egg with 1 tbsp water in a bowl. In another bowl mix the panko, 1 tsp smoked paprika, salt and pepper. Dip the tenders in the egg, press into the panko, then mist both sides with cooking spray.",
    "timer": 0
   },
   {
    "title": "Add chicken",
    "content": "Pull the trays out and push the wedges to one side. Add the marinated thighs and the crumbed tenders to the empty side, spaced apart. Bake at 425\u00b0F until the tenders are golden and the chicken reaches 165\u00b0F.",
    "timer": 1200
   },
   {
    "title": "Glaze thighs",
    "content": "Brush the thighs and the wedges with the remaining honey-garlic glaze, leaving the tenders dry so they stay crispy. Bake until the glaze turns sticky and bubbly.",
    "timer": 360
   },
   {
    "title": "Add rice",
    "content": "Microwave the rice pouches 90 seconds. Spoon the rice into the trays beside the chicken and drizzle any tray glaze over it. Cool 10 minutes, then cover with foil.",
    "timer": 600
   }
  ],
  "cal": 890,
  "protein": 58,
  "carbs": 135,
  "fat": 14,
  "source": "ai",
  "image": "/food/r_f9556f9281ac1d0d7e3e.jpg"
 },
 {
  "title": "Steak & Soy Butter Rice",
  "description": "Stovetop rice, no cooker needed. ~1,330 cal / 77g protein. Rice batch makes 5 portions.",
  "servings": 1,
  "notes": "~1,330 cal / 77g protein. Steak doneness by feel: press the center with a finger \u2014 soft is rare, slight spring is medium-rare, firm is medium-well. These times land around medium-rare on a 1-inch steak. Leftover plain sesame rice keeps 4\u20135 days; do the butter-soy pan step fresh each portion, it takes 3 minutes.",
  "ingredients": [
   {
    "id": "0001",
    "name": "NY strip or ribeye",
    "amount": 12,
    "unit": "oz"
   },
   {
    "id": "0002",
    "name": "short-grain rice",
    "amount": 3,
    "unit": "cup"
   },
   {
    "id": "0003",
    "name": "water",
    "amount": 3.5,
    "unit": "cup"
   },
   {
    "id": "0004",
    "name": "butter",
    "amount": 3,
    "unit": "tbsp"
   },
   {
    "id": "0005",
    "name": "soy sauce",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0006",
    "name": "sesame oil",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0007",
    "name": "toasted sesame seeds",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0008",
    "name": "vegetable oil",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0009",
    "name": "salt",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0010",
    "name": "black pepper",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0011",
    "name": "scallions",
    "amount": 2,
    "unit": ""
   }
  ],
  "steps": [
   {
    "title": "Rinse the rice",
    "content": "Put {0002} in your biggest pot with a lid. Fill with cold water, swish with your hand, tip the cloudy water out while holding the rice back. Repeat 2\u20133 times until it runs mostly clear.",
    "timer": 0
   },
   {
    "title": "Measure and boil",
    "content": "Add exactly {0003} \u2014 measured, not eyeballed. This is absorption cooking: all the water gets soaked up, none gets drained. Lid ON. Dial 8. Wait until you hear it boiling and see steam escaping.",
    "timer": 420
   },
   {
    "title": "Drop to a simmer",
    "content": "The second it boils, drop the dial to 2. LID STAYS ON for the next 15 minutes. Don't lift it, don't stir, don't peek \u2014 every look lets steam out and that steam is doing the cooking.",
    "timer": 900
   },
   {
    "title": "Season the steak while it simmers",
    "content": "Pat {0001} completely dry with paper towels \u2014 wet steak steams instead of searing. Salt and pepper both sides, heavier than feels right. Leave it on the counter.",
    "timer": 0
   },
   {
    "title": "Rice off heat, still covered",
    "content": "At 15 minutes, take the pot off the burner. LID STILL ON. It sits like this while you cook the steak \u2014 the trapped steam finishes the grains. This is the step that decides whether the rice is right.",
    "timer": 600
   },
   {
    "title": "Heat the pan",
    "content": "Nonstick on dial 7, empty, 2 full minutes. Then {0008} \u2014 vegetable, not olive. Olive oil smokes at this heat and goes bitter. Swirl to coat.",
    "timer": 120
   },
   {
    "title": "Sear side one",
    "content": "Steak in, laying it away from you so the oil doesn't splash toward you. DO NOT TOUCH IT. No moving, no peeking, no pressing down. You're building the crust.",
    "timer": 270
   },
   {
    "title": "Flip and baste",
    "content": "Flip once. Add 1 tbsp of {0004}. Tilt the pan so the butter pools, and spoon it over the steak repeatedly for the last minute.",
    "timer": 210
   },
   {
    "title": "Rest the steak",
    "content": "Steak onto a board or plate. Leave it completely alone. Cut it early and the juice runs out onto the board instead of staying in the meat. Don't cover it tightly or the crust goes soft.",
    "timer": 420
   },
   {
    "title": "Fluff and portion the rice",
    "content": "Lid off now. Stir {0006} through the whole batch \u2014 that's your sesame rice. Fluff by cutting down and lifting, not stirring in circles. Scoop one portion out, container the rest for the week.",
    "timer": 0
   },
   {
    "title": "Soy butter the rice",
    "content": "Steak pan, dial down to 5. Remaining 2 tbsp of {0004}, let it foam. Your portion of rice in, break up clumps. Drizzle {0005} around the EDGE of the pan, not on the rice \u2014 hitting hot metal first is what turns it golden instead of soggy. Toss constantly until every grain is coated and evenly brown.",
    "timer": 180
   },
   {
    "title": "Plate",
    "content": "Rice into a bowl, {0007} and sliced {0011} over the top. Slice the steak AGAINST the grain \u2014 find the lines running through the meat and cut across them, not with them. Lay it over the rice.",
    "timer": 0
   }
  ],
  "cal": 1330,
  "protein": 77,
  "carbs": 88,
  "fat": 75,
  "source": "coach",
  "image": "/food/r_6199cebcc9ed071dffbf.jpg"
 },
 {
  "title": "Mushroom Cream Fettuccine & Crispy Chicken",
  "description": "Oven + two pans, 30 minutes. Makes 2 portions \u2014 ~1,200 cal / 78g protein each.",
  "servings": 2,
  "notes": "~1,200 cal / 78g protein per portion. Store the second portion with the chicken in a SEPARATE container from the pasta \u2014 it stays crispy that way. Reheat: pasta in the microwave 2 min with a splash of milk, chicken in the air fryer 375\u00b0F for 5 min.",
  "ingredients": [
   {
    "id": "0001",
    "name": "Italian panko crusted chicken cutlets",
    "amount": 4,
    "unit": ""
   },
   {
    "id": "0002",
    "name": "fettuccine",
    "amount": 8,
    "unit": "oz"
   },
   {
    "id": "0003",
    "name": "baby bella mushrooms",
    "amount": 8,
    "unit": "oz"
   },
   {
    "id": "0004",
    "name": "heavy cream",
    "amount": 1,
    "unit": "cup"
   },
   {
    "id": "0005",
    "name": "pecorino romano, grated",
    "amount": 0.5,
    "unit": "cup"
   },
   {
    "id": "0006",
    "name": "butter",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0007",
    "name": "garlic powder",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0008",
    "name": "olive oil",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0009",
    "name": "salt",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0010",
    "name": "black pepper",
    "amount": 1,
    "unit": "tsp"
   }
  ],
  "steps": [
   {
    "title": "Chicken in the oven",
    "content": "Oven 400\u00b0F. {0001} in a foil tray, single layer with gaps. Drizzle {0008} over the tops. In for 20 minutes, no flip, no cover. This runs in the background while you do everything else. Take 4 creatine capsules.",
    "timer": 1200
   },
   {
    "title": "Water on",
    "content": "Big pot, fill it, heavy pinch of salt. Dial 8, lid on. It'll boil while you start the mushrooms.",
    "timer": 480
   },
   {
    "title": "Brown the mushrooms",
    "content": "Slice {0003}. Nonstick on dial 6, add {0006}. Mushrooms in, SPREAD OUT \u2014 crowded mushrooms release water and steam instead of browning, which is the difference between this tasting like something and tasting like nothing. Don't stir for the first 3 minutes.",
    "timer": 420
   },
   {
    "title": "Pasta in",
    "content": "When the water boils, {0002} in. Cook 2 minutes LESS than the box says \u2014 it finishes in the sauce. Before you drain, scoop out a mug of the starchy pasta water and set it aside. You will want it.",
    "timer": 540
   },
   {
    "title": "Build the sauce",
    "content": "Mushrooms browned? Drop the dial to 4. Add {0007}, stir 30 seconds. Pour in {0004}. Let it bubble gently \u2014 NOT a hard boil, cream splits if you boil it. It should thicken enough to coat a spoon.",
    "timer": 300
   },
   {
    "title": "Cheese and pasta",
    "content": "Off the heat for a second, stir in {0005} until it disappears. Back on 4. Drained pasta straight into the sauce, toss hard for a minute so every strand is coated. Too thick? Splash of that pasta water. Season with {0009} and {0010} \u2014 go light on salt, pecorino is already salty.",
    "timer": 120
   },
   {
    "title": "Plate it",
    "content": "Half the pasta into a bowl, half into a container for tomorrow. Pull the chicken \u2014 check the thickest one is opaque through. Slice 2 cutlets and lay them ON TOP of the pasta, never stirred in. Breading in sauce goes soggy in 60 seconds.",
    "timer": 0
   }
  ],
  "cal": 1200,
  "protein": 78,
  "carbs": 95,
  "fat": 56,
  "source": "coach",
  "image": "/food/r_fbe9b03bf058565e4de6.jpg"
 },
 {
  "title": "Steak & Baked Sweet Potato",
  "description": "Pan sear + oven finish. ~40 min. ~1,400 cal / 76g protein.",
  "servings": 1,
  "notes": "~1,400 cal / 76g protein, ~1,610 with a chocolate milk. Two fixes for last time's raw center: the steak starts at room temperature, and the oven finish brings the middle up after the crust is built. Shorter pan time is correct now \u2014 3 and 2 instead of 4:30 and 3:30 \u2014 because the oven is doing the interior. Steak by feel after resting: soft is rare, slight spring is medium-rare, firm is medium-well.",
  "ingredients": [
   {
    "id": "0001",
    "name": "NY strip steak",
    "amount": 12,
    "unit": "oz"
   },
   {
    "id": "0002",
    "name": "large sweet potato",
    "amount": 1,
    "unit": ""
   },
   {
    "id": "0003",
    "name": "butter",
    "amount": 3,
    "unit": "tbsp"
   },
   {
    "id": "0004",
    "name": "vegetable oil",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0005",
    "name": "olive oil",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0006",
    "name": "salt",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0007",
    "name": "black pepper",
    "amount": 1,
    "unit": "tsp"
   }
  ],
  "steps": [
   {
    "title": "Microwave the potato",
    "content": "{0002} pierced 8\u201310 times, half an inch deep, all the way around. Onto a plate, microwave 10 minutes, FLIP at the 5-minute mark. Oven to 425\u00b0F now. Take 4 creatine capsules.",
    "timer": 600
   },
   {
    "title": "Potato into the oven",
    "content": "Rub the hot potato with {0005} and a pinch of {0006} \u2014 use a towel, it's molten. Foil tray, into the 425\u00b0F oven, 20 minutes. Leave the oven ON after \u2014 the steak is going in there too.",
    "timer": 1200
   },
   {
    "title": "At 8 min \u2014 season the steak",
    "content": "Pat {0001} bone dry with paper towels. Wet steak steams instead of searing. Salt and pepper both sides, heavier than feels right. It should already be room temperature \u2014 that's half the reason last time came out raw in the middle.",
    "timer": 420
   },
   {
    "title": "At 16 min \u2014 heat the pan",
    "content": "Nonstick on dial 7, empty, 2 full minutes. Then {0004} \u2014 vegetable oil from the bottle, not the tallow spray. Spray burns off at this heat and gums up the coating. Swirl.",
    "timer": 120
   },
   {
    "title": "Sear side one",
    "content": "Steak in, laid away from you. DO NOT TOUCH IT. No moving, no peeking, no pressing. 3 minutes is all you need \u2014 the oven finishes the inside.",
    "timer": 180
   },
   {
    "title": "Flip and baste",
    "content": "Flip once. Add 1 tbsp of {0003}. Tilt the pan and spoon the foaming butter over the steak the whole time.",
    "timer": 120
   },
   {
    "title": "Steak into the oven",
    "content": "Steak onto a foil tray \u2014 NOT the nonstick pan, the handle won't survive 425\u00b0F. Tray into the oven alongside the potato. This is the fix for the raw center: the pan builds crust, the oven brings the middle up evenly.",
    "timer": 270
   },
   {
    "title": "Rest the steak, test the potato",
    "content": "Steak out onto a board, left completely alone. Cutting early dumps the juice onto the board. Meanwhile slide a knife into the thickest part of the potato \u2014 ZERO resistance, like soft butter. Any firmness means 8 more minutes.",
    "timer": 420
   },
   {
    "title": "Open the potato",
    "content": "Score it lengthwise, an inch deep. Push both ends toward each other with your thumbs \u2014 it pops open and fluffs. Remaining 2 tbsp of {0003} inside, salt, let it melt in.",
    "timer": 0
   },
   {
    "title": "Slice and plate",
    "content": "Cut the steak AGAINST the grain \u2014 find the lines running through the meat and cut across them, not with them. Chocolate milk alongside for 210 free calories.",
    "timer": 0
   }
  ],
  "cal": 1400,
  "protein": 76,
  "carbs": 40,
  "fat": 105,
  "source": "coach",
  "image": "/food/r_82ae1aae2e3562968d83.jpg"
 },
 {
  "title": "Miso Salmon & Soy Butter Rice Tray-Bake",
  "description": "50 min \u00b7 4 portions \u00b7 ~930 cal, 56 g protein each",
  "servings": 4,
  "notes": "Cover the tray with foil and refrigerate up to 3",
  "ingredients": [
   {
    "id": "0001",
    "name": "skinless sockeye or coho salmon fillets (leaner than Atlantic), cut into 4 pieces",
    "amount": 600,
    "unit": "g"
   },
   {
    "id": "0002",
    "name": "jasmine rice",
    "amount": 2.25,
    "unit": "cups (450 g)"
   },
   {
    "id": "0003",
    "name": "frozen shelled edamame",
    "amount": 340,
    "unit": "g"
   },
   {
    "id": "0004",
    "name": "broccoli florets",
    "amount": 400,
    "unit": "g"
   },
   {
    "id": "0005",
    "name": "white miso",
    "amount": 3,
    "unit": "tbsp"
   },
   {
    "id": "0006",
    "name": "low-sodium soy sauce, divided",
    "amount": 4,
    "unit": "tbsp"
   },
   {
    "id": "0007",
    "name": "mirin",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0008",
    "name": "honey",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0009",
    "name": "butter",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0010",
    "name": "garlic, grated",
    "amount": 4,
    "unit": "cloves"
   },
   {
    "id": "0011",
    "name": "neutral oil",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0012",
    "name": "very hot water",
    "amount": 3.5,
    "unit": "cups"
   }
  ],
  "steps": [
   {
    "title": "Prep tray",
    "content": "Heat the oven to 400\u00b0F. Rinse the rice until the water runs mostly clear, then spread it in a deep 9x13 foil tray.",
    "timer": 0
   },
   {
    "title": "Soy butter liquid",
    "content": "Stir the hot water, butter, garlic, 2 tbsp soy sauce and a pinch of salt into the rice until the butter melts. Cover the tray tightly with foil.",
    "timer": 0
   },
   {
    "title": "Bake rice",
    "content": "Bake the covered tray at 400\u00b0F until the rice has absorbed most of the liquid.",
    "timer": 1500
   },
   {
    "title": "Make glaze",
    "content": "While the rice bakes, whisk the miso, remaining 2 tbsp soy, mirin and honey. Toss the broccoli with the oil, salt and pepper.",
    "timer": 0
   },
   {
    "title": "Add toppings",
    "content": "Uncover the tray. Scatter the frozen edamame and broccoli over the rice. Nestle in the salmon and brush it with half the glaze.",
    "timer": 0
   },
   {
    "title": "Roast together",
    "content": "Bake uncovered at 400\u00b0F until the salmon flakes and the broccoli edges brown.",
    "timer": 720
   },
   {
    "title": "Broil and finish",
    "content": "Broil on high until the glaze bubbles and chars in spots, watching closely. Drizzle with the remaining glaze, then fluff the rice around the salmon.",
    "timer": 150
   }
  ],
  "cal": 930,
  "protein": 56,
  "carbs": 122,
  "fat": 24,
  "source": "ai",
  "image": "/food/r_0518b4045c0fa7e75a63.jpg"
 },
 {
  "title": "Baked Beef Bolognese Rigatoni",
  "description": "45 min \u00b7 4 portions \u00b7 ~880 cal, 57 g protein each",
  "servings": 4,
  "notes": "Keeps",
  "ingredients": [
   {
    "id": "0001",
    "name": "96% lean ground beef",
    "amount": 1.25,
    "unit": "lb (565 g)"
   },
   {
    "id": "0002",
    "name": "dry rigatoni",
    "amount": 500,
    "unit": "g (about 18 oz)"
   },
   {
    "id": "0003",
    "name": "marinara sauce",
    "amount": 24,
    "unit": "oz jar"
   },
   {
    "id": "0004",
    "name": "tomato paste",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0005",
    "name": "yellow onion, finely diced",
    "amount": 1,
    "unit": "large"
   },
   {
    "id": "0006",
    "name": "garlic, minced",
    "amount": 6,
    "unit": "cloves"
   },
   {
    "id": "0007",
    "name": "Italian seasoning",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0008",
    "name": "red pepper flakes",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0009",
    "name": "shredded part-skim mozzarella",
    "amount": 5,
    "unit": "oz (140 g)"
   },
   {
    "id": "0010",
    "name": "grated Parmesan",
    "amount": 0.25,
    "unit": "cup"
   },
   {
    "id": "0011",
    "name": "hot water",
    "amount": 2.5,
    "unit": "cups"
   },
   {
    "id": "0012",
    "name": "olive oil",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0013",
    "name": "salt, plus black pepper",
    "amount": 2,
    "unit": "tsp"
   }
  ],
  "steps": [
   {
    "title": "Heat oven",
    "content": "Set the oven to 425\u00b0F with a rack in the middle. Set out two 9x13 deep foil tin trays.",
    "timer": 0
   },
   {
    "title": "Build the base",
    "content": "Divide the dry rigatoni, onion, garlic, tomato paste, Italian seasoning, red pepper flakes, olive oil, salt and pepper between both trays. Pour in the marinara and hot water, and stir so every piece of pasta is submerged.",
    "timer": 0
   },
   {
    "title": "Add the beef",
    "content": "Crumble the raw ground beef in small chunks over both trays and press it down into the sauce. Do not stir it in yet.",
    "timer": 0
   },
   {
    "title": "Cover and bake",
    "content": "Seal each tray tightly with foil. Bake at 425\u00b0F until the pasta is nearly tender.",
    "timer": 1800
   },
   {
    "title": "Break and stir",
    "content": "Remove the foil carefully. Break the beef into small crumbles and stir everything well. Add a splash of hot water if the pasta looks dry.",
    "timer": 0
   },
   {
    "title": "Cheese and finish",
    "content": "Top with the mozzarella and Parmesan. Bake uncovered at 425\u00b0F until bubbling and browned in spots.",
    "timer": 540
   },
   {
    "title": "Rest and store",
    "content": "Rest 5 minutes, then cool. Cover each tray with foil or a lid and refrigerate. Eat straight from the tray.",
    "timer": 300
   }
  ],
  "cal": 880,
  "protein": 57,
  "carbs": 111,
  "fat": 21,
  "source": "ai",
  "image": "/food/r_7914f0a72275c2d02b9f.jpg"
 },
 {
  "title": "Pumpkin Spice Bread",
  "description": "One foil tray, one bowl, 35 minutes in the oven. About 4,160 calories banked for the week.",
  "servings": 12,
  "notes": "MACROS \u2014 whole tray: ~4,160 cal, 55g protein. Cut into 12 squares: ~345 cal, 5g protein each. Two squares with 12 oz whole milk is a 915 cal / 25g protein meal.\n\nLOAF PAN INSTEAD: if your tray is a disposable loaf pan, this batter fills two of them. Bake 55-65 min at 350\u00b0F, same toothpick test. Don't try to fit it all in one \u2014 it overflows and the center stays raw.\n\nSTORAGE: wrapped on the counter for 3 days, then move it to the fridge. It'll hold through Thursday either way. Don't freeze it, you're eating it too soon to bother.\n\nWHAT TO BUY: pumpkin pur\u00e9e (not pumpkin pie filling \u2014 that's pre-sweetened and spiced), flour, brown sugar, baking soda, baking powder, pumpkin pie spice, vanilla. You've got the eggs and oil.",
  "ingredients": [
   {
    "id": "0001",
    "name": "all-purpose flour",
    "amount": 2.5,
    "unit": "cup"
   },
   {
    "id": "0002",
    "name": "brown sugar, packed",
    "amount": 1.5,
    "unit": "cup"
   },
   {
    "id": "0003",
    "name": "canned pumpkin pur\u00e9e (one 15 oz can)",
    "amount": 15,
    "unit": "oz"
   },
   {
    "id": "0004",
    "name": "vegetable or canola oil",
    "amount": 0.75,
    "unit": "cup"
   },
   {
    "id": "0005",
    "name": "large eggs",
    "amount": 3,
    "unit": ""
   },
   {
    "id": "0006",
    "name": "baking soda",
    "amount": 1.5,
    "unit": "tsp"
   },
   {
    "id": "0007",
    "name": "baking powder",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0008",
    "name": "salt",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0009",
    "name": "pumpkin pie spice",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0010",
    "name": "vanilla extract",
    "amount": 2,
    "unit": "tsp"
   }
  ],
  "steps": [
   {
    "title": "Preheat and grease the tray",
    "content": "Oven to 350\u00b0F. Grease the foil tray generously with oil or butter \u2014 bottom and all four sides. Foil trays stick badly if you skip this. Set the tray on a baking sheet if you have one; foil is thin and the bottom browns fast.",
    "timer": 0
   },
   {
    "title": "Whisk the dry",
    "content": "In a bowl, whisk together {0001}, {0006}, {0007}, {0008} and {0009}. Get the leaveners evenly distributed or you'll have flat spots.",
    "timer": 0
   },
   {
    "title": "Whisk the wet",
    "content": "In a second bowl, whisk {0003}, {0002}, {0004}, {0005} and {0010} until smooth. The brown sugar goes in with the wet, not the dry \u2014 it dissolves into the pumpkin.",
    "timer": 0
   },
   {
    "title": "Combine, barely",
    "content": "Fold the dry into the wet until you no longer see streaks of flour. Stop there. Lumps are fine. Overmixing develops gluten and turns it tough and rubbery instead of tender.",
    "timer": 0
   },
   {
    "title": "Into the tray",
    "content": "Pour into the greased tray and spread level with a spoon. It should sit about 1\u00bd inches deep in a 9\u00d713.",
    "timer": 0
   },
   {
    "title": "Bake",
    "content": "35 minutes at 350\u00b0F. Check at 32: a toothpick in the center should come out with a few moist crumbs, not wet batter. If it's still wet, give it 4 more minutes and check again.",
    "timer": 2100
   },
   {
    "title": "Cool before cutting",
    "content": "20 minutes in the tray, minimum. Cutting it hot squashes the crumb and it goes gummy. Then cut into 12 squares.",
    "timer": 1200
   }
  ],
  "cal": 347,
  "protein": 5,
  "carbs": 51,
  "fat": 15,
  "source": "coach",
  "image": "/food/r_94c3cd0a7adaac3bf9df.jpg"
 },
 {
  "title": "Lemon-Garlic Salmon with Roasted Sweet Potato Rounds",
  "description": "40 min \u00b7 4 portions \u00b7 ~940 cal, 50 g protein each",
  "servings": 4,
  "notes": "Keeps 3 days covered in the fridge in the foil trays. Reheat in the tray, or microwave in a bowl, with a splash of water at 50% power for 2-3 minutes, or in a 350\u00b0F oven for 10 minutes, so the salmon stays tender. Add a squeeze of lemon after reheating.",
  "ingredients": [
   {
    "id": "0001",
    "name": "skinless wild sockeye or coho salmon fillets, cut into 4 pieces",
    "amount": 1.5,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "sweet potatoes (about 4 medium), scrubbed and sliced into 1/2-inch rounds",
    "amount": 2.6,
    "unit": "lb"
   },
   {
    "id": "0003",
    "name": "microwave jasmine rice (about 8.5 oz each)",
    "amount": 4,
    "unit": "pouches"
   },
   {
    "id": "0004",
    "name": "broccoli florets",
    "amount": 12,
    "unit": "oz"
   },
   {
    "id": "0005",
    "name": "garlic, minced",
    "amount": 6,
    "unit": "cloves"
   },
   {
    "id": "0006",
    "name": "lemons (zest of 2, juice of all 3)",
    "amount": 3,
    "unit": "whole"
   },
   {
    "id": "0007",
    "name": "honey",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0008",
    "name": "smoked paprika",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0009",
    "name": "red pepper flakes",
    "amount": 0.5,
    "unit": "tsp"
   },
   {
    "id": "0010",
    "name": "fresh parsley, chopped",
    "amount": 0.5,
    "unit": "cup"
   },
   {
    "id": "0011",
    "name": "olive oil",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0012",
    "name": "salt",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0013",
    "name": "black pepper",
    "amount": 0.5,
    "unit": "tsp"
   }
  ],
  "steps": [
   {
    "title": "Season sweet potatoes",
    "content": "Heat oven to 425\u00b0F. Toss sweet potato rounds with 1 tbsp olive oil, smoked paprika, half the salt and the pepper. Spread in a single layer across two 9x13 foil trays.",
    "timer": 0
   },
   {
    "title": "Roast potatoes",
    "content": "Roast the sweet potato rounds on the middle and upper racks, 20 minutes, until edges start to brown.",
    "timer": 1200
   },
   {
    "title": "Mix lemon glaze",
    "content": "Stir garlic, zest of 2 lemons, juice of 2 lemons, honey, red pepper flakes, remaining 1 tbsp oil and a pinch of salt in a small bowl.",
    "timer": 0
   },
   {
    "title": "Add rice and broccoli",
    "content": "Pull trays out. Squeeze 2 rice pouches into each tray, breaking up clumps, and sprinkle each with 2 tbsp water. Tuck in the broccoli and drizzle with a third of the glaze.",
    "timer": 0
   },
   {
    "title": "Top with salmon",
    "content": "Pat salmon dry, season with remaining salt, and set 2 pieces on the rice in each tray. Spoon the rest of the glaze over the fish.",
    "timer": 0
   },
   {
    "title": "Roast everything",
    "content": "Return trays to the oven and roast at 425\u00b0F for 12 minutes, until the salmon flakes and the rice is steaming hot.",
    "timer": 720
   },
   {
    "title": "Finish and cool",
    "content": "Squeeze the last lemon over the trays and scatter with parsley. Cool 10 minutes, cover with foil and refrigerate in the trays.",
    "timer": 600
   }
  ],
  "cal": 940,
  "protein": 50,
  "carbs": 147,
  "fat": 17,
  "source": "ai",
  "image": "/food/r_c94f1ac60b8c5f1dd1d0.jpg"
 },
 {
  "title": "Lamb Chops with Roasted Potatoes",
  "description": "45 min \u00b7 4 portions \u00b7 ~890 cal, 58 g protein each",
  "servings": 4,
  "notes": "Keeps 3 days covered in the fridge in the same trays. Reheat covered with foil at 350\u00b0F for 12 minutes or microwave 2-3 minutes, splashing in a little water so the lamb stays tender, and add the cold yogurt sauce after reheating.",
  "ingredients": [
   {
    "id": "0001",
    "name": "lean lamb loin chops, about 1 inch thick, fat trimmed off",
    "amount": 600,
    "unit": "g"
   },
   {
    "id": "0002",
    "name": "baby potatoes, halved",
    "amount": 1.8,
    "unit": "kg"
   },
   {
    "id": "0003",
    "name": "chickpeas, drained and patted dry",
    "amount": 1,
    "unit": "can (15 oz)"
   },
   {
    "id": "0004",
    "name": "cherry tomatoes",
    "amount": 300,
    "unit": "g"
   },
   {
    "id": "0005",
    "name": "red onion, cut in wedges",
    "amount": 1,
    "unit": "large"
   },
   {
    "id": "0006",
    "name": "garlic, minced",
    "amount": 6,
    "unit": "cloves"
   },
   {
    "id": "0007",
    "name": "lemons (zest both, juice 1\u00bd)",
    "amount": 2,
    "unit": "whole"
   },
   {
    "id": "0008",
    "name": "dried oregano",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0009",
    "name": "nonfat plain Greek yogurt",
    "amount": 240,
    "unit": "g"
   },
   {
    "id": "0010",
    "name": "fresh parsley, chopped",
    "amount": 1,
    "unit": "small handful"
   },
   {
    "id": "0011",
    "name": "olive oil",
    "amount": 2,
    "unit": "tbsp"
   }
  ],
  "steps": [
   {
    "title": "Heat and season",
    "content": "Heat the oven to 425\u00b0F. Toss the lamb with half the garlic, 1 tbsp oregano, the zest of 1 lemon, 1 tbsp oil, \u00bd tsp salt and plenty of pepper. Leave it on the counter while the oven heats.",
    "timer": 0
   },
   {
    "title": "Start potatoes",
    "content": "In two large foil tin trays, toss the halved potatoes with 1 tbsp oil, the remaining oregano, 1 tsp salt, pepper and the juice of 1 lemon. Spread cut-side down and roast on the middle and lower racks for 25 minutes.",
    "timer": 1500
   },
   {
    "title": "Add the extras",
    "content": "Pull the trays out and stir. Add the chickpeas, onion wedges and tomatoes, and sprinkle on the remaining garlic. Push everything aside to make room for the chops.",
    "timer": 0
   },
   {
    "title": "Add lamb",
    "content": "Nestle the lamb chops on top, splitting them between the trays. Roast 12-15 minutes, until the lamb reads 135\u00b0F in the center and the potatoes are golden and crisp.",
    "timer": 780
   },
   {
    "title": "Rest",
    "content": "Rest the trays 5 minutes so the lamb juices soak into the potatoes. Squeeze the last \u00bd lemon over the top.",
    "timer": 300
   },
   {
    "title": "Make sauce",
    "content": "Stir the Greek yogurt with the zest of the second lemon, a pinch of salt, pepper and a spoonful of the tray juices. Divide this sauce into 4 small lidded cups or spoon it over one side of each portion.",
    "timer": 0
   },
   {
    "title": "Finish and portion",
    "content": "Scatter on the parsley. Divide each tray into 2 portions, with 3 chops' worth of lamb, potatoes and chickpeas per portion. Cool for 20 minutes, then cover and refrigerate.",
    "timer": 0
   }
  ],
  "cal": 890,
  "protein": 58,
  "carbs": 122,
  "fat": 18,
  "source": "ai",
  "image": "/food/r_e809779766b3105b5baa.jpg"
 },
 {
  "title": "Lemon Cod with Roasted Potatoes",
  "description": "45 min \u00b7 4 portions \u00b7 ~910 cal, 57 g protein each",
  "servings": 4,
  "notes": "Cool, cover the trays with foil and refrigerate up to 3 days; reheat a portion covered at 350\u00b0F for 12-15 minutes (or microwave at 70% power, 2-3 minutes) and add a fresh squeeze of lemon.",
  "ingredients": [
   {
    "id": "0001",
    "name": "baby gold potatoes, halved (quartered if large)",
    "amount": 5.75,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "olive oil",
    "amount": 4,
    "unit": "tbsp"
   },
   {
    "id": "0003",
    "name": "skinless cod fillets, cut into 4 even portions",
    "amount": 2,
    "unit": "lb"
   },
   {
    "id": "0004",
    "name": "lemons (zest of all 3, juice of 2, 1 cut into wedges)",
    "amount": 3,
    "unit": "whole"
   },
   {
    "id": "0005",
    "name": "garlic, minced",
    "amount": 6,
    "unit": "cloves"
   },
   {
    "id": "0006",
    "name": "smoked paprika",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0007",
    "name": "dried oregano",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0008",
    "name": "Dijon mustard",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0009",
    "name": "panko breadcrumbs",
    "amount": 1,
    "unit": "cup"
   },
   {
    "id": "0010",
    "name": "fresh parsley, chopped",
    "amount": 1,
    "unit": "bunch"
   }
  ],
  "steps": [
   {
    "title": "Heat oven",
    "content": "Heat the oven to 425\u00b0F. Set out two disposable foil trays (9x13) on a baking sheet so they stay stable.",
    "timer": 0
   },
   {
    "title": "Season potatoes",
    "content": "Toss the potatoes in the trays with 2 tbsp olive oil, the paprika, the oregano, half the garlic, 1 tsp salt and plenty of pepper. Spread in a single layer, cut side down.",
    "timer": 0
   },
   {
    "title": "Roast potatoes",
    "content": "Roast the potatoes at 425\u00b0F until they are golden at the edges and nearly tender.",
    "timer": 1500
   },
   {
    "title": "Make crumb mix",
    "content": "While the potatoes roast, stir the panko with the remaining garlic, all the lemon zest, 1 tbsp olive oil, half the parsley and a pinch of salt. In a separate small bowl, mix the Dijon with the juice of 2 lemons.",
    "timer": 0
   },
   {
    "title": "Dress cod",
    "content": "Pat the cod dry and season with salt and pepper. Nestle it among the potatoes, brush the tops with the Dijon-lemon mix, then press the panko mixture on top. Drizzle with the last 1 tbsp olive oil.",
    "timer": 0
   },
   {
    "title": "Bake cod",
    "content": "Return the trays to the 425\u00b0F oven until the cod is opaque and flakes easily and the crumbs are golden.",
    "timer": 780
   },
   {
    "title": "Finish",
    "content": "Rest the trays for 5 minutes, scatter with the remaining parsley and squeeze lemon wedges over the top. Divide into 4 portions in the trays.",
    "timer": 300
   }
  ],
  "cal": 910,
  "protein": 57,
  "carbs": 135,
  "fat": 19,
  "source": "ai",
  "image": "/food/r_f641847d4221e617284d.jpg"
 },
 {
  "title": "Lamb Chops with Roasted Sweet Potatoes",
  "description": "40 min \u00b7 4 portions \u00b7 ~885 cal, 57 g protein each",
  "servings": 4,
  "notes": "Cover the tray with foil and refrigerate up to 4 days (best within 3), keeping the yogurt sauce in a small cup alongside. Microwave a portion covered with a splash of water for 2 minutes, stopping to rest so the lamb stays tender, then add the sauce.",
  "ingredients": [
   {
    "id": "0001",
    "name": "lean boneless lamb loin chops, fat trimmed, about 1 inch thick",
    "amount": 1.75,
    "unit": "lb (800 g)"
   },
   {
    "id": "0002",
    "name": "sweet potatoes, scrubbed and cut in 3/4 inch cubes",
    "amount": 2.6,
    "unit": "lb (1.2 kg)"
   },
   {
    "id": "0003",
    "name": "red onion, cut in wedges",
    "amount": 1,
    "unit": "large"
   },
   {
    "id": "0004",
    "name": "garlic, minced",
    "amount": 4,
    "unit": "cloves"
   },
   {
    "id": "0005",
    "name": "lemons",
    "amount": 2,
    "unit": "whole"
   },
   {
    "id": "0006",
    "name": "dried oregano",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0007",
    "name": "dried rosemary, crushed",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0008",
    "name": "honey",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0009",
    "name": "microwave rice (plain or garlic)",
    "amount": 4,
    "unit": "pouches (8.5 oz)"
   },
   {
    "id": "0010",
    "name": "nonfat Greek yogurt",
    "amount": 1,
    "unit": "cup"
   }
  ],
  "steps": [
   {
    "title": "Preheat oven",
    "content": "Heat the oven to 425\u00b0F with a rack in the middle.",
    "timer": 0
   },
   {
    "title": "Start the tray",
    "content": "In a large deep foil tray, toss the sweet potatoes and red onion with 1 tbsp oil, the honey, 1 tsp oregano, 1 tsp salt and pepper, then spread out.",
    "timer": 0
   },
   {
    "title": "Roast potatoes",
    "content": "Roast the tray on the middle rack until the sweet potatoes are just starting to soften at the edges.",
    "timer": 1200
   },
   {
    "title": "Marinate lamb",
    "content": "Meanwhile rub the lamb with 1 tbsp oil, half the garlic, the rosemary, the remaining oregano, the zest of 1 lemon, the juice of half a lemon, 1 tsp salt and pepper.",
    "timer": 0
   },
   {
    "title": "Add rice and lamb",
    "content": "Squeeze the rice pouches to break up the grains, stir them into the tray with the juice of half a lemon, then nestle the lamb on top.",
    "timer": 0
   },
   {
    "title": "Finish roasting",
    "content": "Roast at 425\u00b0F until the lamb hits 135\u00b0F inside and the potatoes are caramelized, then rest 5 minutes.",
    "timer": 660
   },
   {
    "title": "Make yogurt sauce",
    "content": "Stir the yogurt with the remaining garlic, the juice of the second lemon, a pinch of salt and pepper, then drizzle over the tray and cool before covering.",
    "timer": 0
   }
  ],
  "cal": 885,
  "protein": 57,
  "carbs": 120,
  "fat": 19,
  "source": "ai",
  "image": "/food/r_36ec6b08234e88d1ca45.jpg"
 },
 {
  "title": "Hot Honey Chicken & Garlic Rice Bowls",
  "description": "45 min \u00b7 4 portions \u00b7 ~880 cal, 58 g protein each",
  "servings": 4,
  "notes": "Keeps 3-4 days covered in the fridge in the foil tray. Splash 1 tbsp water over a portion, cover loosely, and microwave 2-3 minutes, stirring halfway, or reheat at 350\u00b0F for 12 minutes.",
  "ingredients": [
   {
    "id": "0001",
    "name": "boneless skinless chicken breast",
    "amount": 1.75,
    "unit": "lb (800 g)"
   },
   {
    "id": "0002",
    "name": "long-grain white rice, uncooked",
    "amount": 2,
    "unit": "cups"
   },
   {
    "id": "0003",
    "name": "low-sodium chicken broth, hot",
    "amount": 3.5,
    "unit": "cups"
   },
   {
    "id": "0004",
    "name": "garlic, minced",
    "amount": 6,
    "unit": "cloves"
   },
   {
    "id": "0005",
    "name": "smoked paprika",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0006",
    "name": "frozen corn",
    "amount": 2,
    "unit": "cups"
   },
   {
    "id": "0007",
    "name": "broccoli florets",
    "amount": 1,
    "unit": "lb"
   },
   {
    "id": "0008",
    "name": "honey",
    "amount": null,
    "unit": "cup"
   },
   {
    "id": "0009",
    "name": "hot sauce (Frank's or sriracha)",
    "amount": 3,
    "unit": "tbsp"
   },
   {
    "id": "0010",
    "name": "limes",
    "amount": 2,
    "unit": ""
   },
   {
    "id": "0011",
    "name": "olive oil",
    "amount": 3,
    "unit": "tbsp"
   },
   {
    "id": "0012",
    "name": "salt",
    "amount": 1.5,
    "unit": "tsp"
   },
   {
    "id": "0013",
    "name": "black pepper",
    "amount": 1,
    "unit": "tsp"
   }
  ],
  "steps": [
   {
    "title": "Heat oven",
    "content": "Heat the oven to 425\u00b0F. Heat the chicken broth in the microwave or a kettle until steaming hot.",
    "timer": 0
   },
   {
    "title": "Build rice trays",
    "content": "Divide the rice, frozen corn, garlic, 1 tsp paprika, 1 tsp salt and 1 tbsp olive oil between two large foil tin trays. Pour in the hot broth, stir, and seal each tray tightly with foil.",
    "timer": 0
   },
   {
    "title": "Bake rice",
    "content": "Bake the covered trays at 425\u00b0F for 20 minutes while you prep the chicken.",
    "timer": 1200
   },
   {
    "title": "Season chicken",
    "content": "Cut the chicken into 1-inch chunks. Toss with 1 tbsp oil, the remaining paprika, 1/2 tsp salt and the pepper. Toss the broccoli with the last 1 tbsp oil and a pinch of salt.",
    "timer": 0
   },
   {
    "title": "Add toppings",
    "content": "Remove the foil and stir the rice. Top with the chicken and broccoli, split evenly between the trays. Bake uncovered at 425\u00b0F for 15 minutes.",
    "timer": 900
   },
   {
    "title": "Hot honey glaze",
    "content": "Whisk the honey, hot sauce and juice of 1 lime. Drizzle over the chicken and broccoli. Bake 5 more minutes until the chicken hits 165\u00b0F and the glaze bubbles.",
    "timer": 300
   },
   {
    "title": "Rest and finish",
    "content": "Rest 5 minutes. Squeeze the second lime over the trays and fluff the rice around the chicken. Cool, then cover with foil and refrigerate in the trays.",
    "timer": 300
   }
  ],
  "cal": 880,
  "protein": 58,
  "carbs": 123,
  "fat": 15,
  "source": "ai",
  "image": "/food/r_c318b9eb76ce3f8e5fdd.jpg"
 },
 {
  "title": "Gochujang Chicken, Sesame Rice & Smashed Cucumbers",
  "description": "45 min \u00b7 4 portions \u00b7 ~890 cal, 59 g protein each",
  "servings": 4,
  "notes": "Cool, re-cover the tray with foil and refrigerate up to 4 days. Keep the cucumbers in their bag, since they stay crisp 2 days. Microwave a portion in the tray 2 min with a splash of water, or cover and warm at 350\u00b0F for 15 min.",
  "ingredients": [
   {
    "id": "0001",
    "name": "boneless skinless chicken breast, cut into 1-inch cubes",
    "amount": 1.75,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "dry jasmine rice",
    "amount": 3,
    "unit": "cups"
   },
   {
    "id": "0003",
    "name": "boiling water",
    "amount": 4.5,
    "unit": "cups"
   },
   {
    "id": "0004",
    "name": "gochujang",
    "amount": 4,
    "unit": "tbsp"
   },
   {
    "id": "0005",
    "name": "honey",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0006",
    "name": "low-sodium soy sauce",
    "amount": 3,
    "unit": "tbsp"
   },
   {
    "id": "0007",
    "name": "toasted sesame oil",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0008",
    "name": "garlic, minced",
    "amount": 4,
    "unit": "cloves"
   },
   {
    "id": "0009",
    "name": "rice vinegar",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0010",
    "name": "sesame seeds",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0011",
    "name": "English cucumbers",
    "amount": 2,
    "unit": "large"
   }
  ],
  "steps": [
   {
    "title": "Preheat, start rice",
    "content": "Heat oven to 425\u00b0F. In a deep 9x13 foil tray, stir 3 cups jasmine rice, 4.5 cups boiling water, 1 tbsp soy sauce, the sesame oil and 1 tsp salt. Seal tightly with foil and bake 15 min.",
    "timer": 900
   },
   {
    "title": "Mix the glaze",
    "content": "Whisk 4 tbsp gochujang, 2 tbsp honey, 2 tbsp soy sauce, 1 tbsp rice vinegar and 2 cloves garlic in a bowl. Toss the cubed chicken in it with 1/2 tsp salt.",
    "timer": 0
   },
   {
    "title": "Add chicken",
    "content": "Quickly uncover the tray and scatter the glazed chicken over the rice, scraping in all the glaze. Re-seal tightly with foil.",
    "timer": 0
   },
   {
    "title": "Bake covered",
    "content": "Bake at 425\u00b0F so the steam cooks the chicken and finishes the rice.",
    "timer": 1200
   },
   {
    "title": "Caramelize glaze",
    "content": "Remove the foil and bake 5 more min until the glaze tacks up and the chicken reaches 165\u00b0F.",
    "timer": 300
   },
   {
    "title": "Smash cucumbers",
    "content": "While it bakes, put the cucumbers in a zip bag and smash with the heel of your hand or a rolling pin. Add 1 tbsp rice vinegar, 2 cloves garlic, 1 tbsp sesame seeds and a pinch of salt. Shake and chill.",
    "timer": 0
   },
   {
    "title": "Fluff and top",
    "content": "Rest the tray 5 min, then fluff the chicken into the rice with a fork. Sprinkle with 1 tbsp sesame seeds. Serve with the cucumbers on the side.",
    "timer": 300
   }
  ],
  "cal": 890,
  "protein": 59,
  "carbs": 132,
  "fat": 10,
  "source": "ai",
  "image": "/food/r_5dd161385b17f949bc1e.jpg"
 },
 {
  "title": "Steak Frites with Chimichurri",
  "description": "40 min \u00b7 2 portions \u00b7 ~880 cal, 58 g protein each",
  "servings": 2,
  "notes": "The chimichurri keeps a week and lifts anything: eggs, rice, chicken.",
  "ingredients": [
   {
    "id": "0001",
    "name": "sirloin steak (about 1 lb)",
    "amount": 1,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "russet potatoes",
    "amount": 2,
    "unit": "lb"
   },
   {
    "id": "0003",
    "name": "fresh parsley, packed",
    "amount": 1,
    "unit": "cup"
   },
   {
    "id": "0004",
    "name": "garlic cloves",
    "amount": 2,
    "unit": ""
   },
   {
    "id": "0005",
    "name": "red wine vinegar",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0006",
    "name": "olive oil",
    "amount": 3,
    "unit": "tbsp"
   },
   {
    "id": "0007",
    "name": "red pepper flakes",
    "amount": 0.5,
    "unit": "tsp"
   },
   {
    "id": "0008",
    "name": "dried oregano",
    "amount": 1,
    "unit": "tsp"
   }
  ],
  "steps": [
   {
    "title": "Fries in",
    "content": "Oven to 450\u00b0F. Cut {0002} into wedges, toss with 1 tbsp oil and salt, spread on a tray. Roast 30 min, flipping halfway.",
    "timer": 1800
   },
   {
    "title": "Chimichurri",
    "content": "Finely chop {0003} and {0004}. Stir with {0005}, 2 tbsp of the {0006}, {0007}, {0008} and salt.",
    "timer": 0
   },
   {
    "title": "Season the steak",
    "content": "Pat {0001} very dry and salt it generously on both sides.",
    "timer": 0
   },
   {
    "title": "Sear",
    "content": "With 8 min left on the fries, sear the steak in a smoking-hot pan, 4 min per side for medium-rare.",
    "timer": 480
   },
   {
    "title": "Rest",
    "content": "Rest the steak 5 min. Slice against the grain.",
    "timer": 300
   },
   {
    "title": "Plate",
    "content": "Steak over the fries, chimichurri spooned over both, flaky salt.",
    "timer": 0
   }
  ],
  "cal": 880,
  "protein": 58,
  "carbs": 80,
  "fat": 32,
  "source": "chef",
  "image": "/food/r_7c1df88c18962de58d63.jpg"
 },
 {
  "title": "Chicken Shawarma Sheet Pan with Garlic Yogurt & Pita",
  "description": "35 min \u00b7 4 portions \u00b7 ~780 cal, 62 g protein each",
  "servings": 4,
  "notes": "Keeps 4 days. Swap rice for an extra pita any day you want it as a wrap.",
  "ingredients": [
   {
    "id": "0001",
    "name": "boneless chicken breast",
    "amount": 2,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "red onion",
    "amount": 1,
    "unit": ""
   },
   {
    "id": "0003",
    "name": "ground cumin",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0004",
    "name": "smoked paprika",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0005",
    "name": "ground turmeric",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0006",
    "name": "cinnamon",
    "amount": 0.5,
    "unit": "tsp"
   },
   {
    "id": "0007",
    "name": "lemons",
    "amount": 2,
    "unit": ""
   },
   {
    "id": "0008",
    "name": "garlic cloves",
    "amount": 3,
    "unit": ""
   },
   {
    "id": "0009",
    "name": "plain Greek yogurt (2%)",
    "amount": 1.5,
    "unit": "cup"
   },
   {
    "id": "0010",
    "name": "pita breads",
    "amount": 4,
    "unit": ""
   },
   {
    "id": "0011",
    "name": "cherry tomatoes",
    "amount": 1,
    "unit": "pint"
   },
   {
    "id": "0012",
    "name": "basmati rice (dry)",
    "amount": 1,
    "unit": "cup"
   }
  ],
  "steps": [
   {
    "title": "Rice on",
    "content": "Cook {0012} with a pinch of salt.",
    "timer": 900
   },
   {
    "title": "Marinate",
    "content": "Oven to 450\u00b0F. Slice {0001} thin. Toss with 2 tbsp oil, {0003}, {0004}, {0005}, {0006}, juice of one of the {0007}, salt.",
    "timer": 0
   },
   {
    "title": "Roast",
    "content": "Spread the chicken, wedges of {0002} and {0011} on a foil tray. Roast 15 min, then broil 3 min for crispy edges.",
    "timer": 1080
   },
   {
    "title": "Garlic sauce",
    "content": "Grate {0008} into {0009} with lemon juice and salt.",
    "timer": 0
   },
   {
    "title": "Warm pita",
    "content": "Warm {0010} in a dry pan, 30 seconds a side.",
    "timer": 0
   },
   {
    "title": "Build",
    "content": "Rice or pita, chicken and onions, blistered tomatoes, a big spoon of garlic sauce, squeeze of lemon.",
    "timer": 0
   }
  ],
  "cal": 780,
  "protein": 62,
  "carbs": 84,
  "fat": 18,
  "source": "chef",
  "image": "/food/r_b4d7561a7e1132041e9b.jpg"
 },
 {
  "title": "Spicy Vodka Rigatoni with Turkey Sausage",
  "description": "30 min \u00b7 4 portions \u00b7 ~820 cal, 50 g protein each",
  "servings": 4,
  "notes": "Keeps 4 days. Reheat with a splash of water so the sauce turns silky again.",
  "ingredients": [
   {
    "id": "0001",
    "name": "rigatoni",
    "amount": 1,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "lean Italian turkey sausage, casings removed",
    "amount": 1.25,
    "unit": "lb"
   },
   {
    "id": "0003",
    "name": "shallots, minced",
    "amount": 2,
    "unit": ""
   },
   {
    "id": "0004",
    "name": "garlic cloves, minced",
    "amount": 4,
    "unit": ""
   },
   {
    "id": "0005",
    "name": "tomato paste",
    "amount": 4,
    "unit": "tbsp"
   },
   {
    "id": "0006",
    "name": "vodka (optional)",
    "amount": 0.25,
    "unit": "cup"
   },
   {
    "id": "0007",
    "name": "light cream or half-and-half",
    "amount": 0.75,
    "unit": "cup"
   },
   {
    "id": "0008",
    "name": "Calabrian chili paste or red pepper flakes",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0009",
    "name": "parmesan, grated",
    "amount": 0.5,
    "unit": "cup"
   },
   {
    "id": "0010",
    "name": "fresh basil",
    "amount": 1,
    "unit": "handful"
   }
  ],
  "steps": [
   {
    "title": "Water on",
    "content": "Bring a big pot of salted water to a boil. Cook {0001} 1 min less than the box says. Save a cup of pasta water.",
    "timer": 660
   },
   {
    "title": "Brown",
    "content": "Brown {0002} in a large pan, breaking it up, 6 min. Push aside.",
    "timer": 360
   },
   {
    "title": "Build flavor",
    "content": "Add {0003} and {0004}, 1 min. Stir in {0005} and {0008} and cook 2 min until brick red.",
    "timer": 180
   },
   {
    "title": "Sauce",
    "content": "Add {0006} and let it bubble off, 1 min. Stir in {0007}.",
    "timer": 60
   },
   {
    "title": "Toss",
    "content": "Add the pasta, {0009} and splashes of pasta water. Toss until glossy and clinging.",
    "timer": 0
   },
   {
    "title": "Finish",
    "content": "Tear over {0010}, more parm and black pepper.",
    "timer": 0
   }
  ],
  "cal": 820,
  "protein": 50,
  "carbs": 98,
  "fat": 22,
  "source": "chef",
  "image": "/food/r_228fa4812bc4688b32fc.jpg"
 },
 {
  "title": "Miso-Butter Cod with Ginger-Scallion Rice",
  "description": "45 min \u00b7 4 portions \u00b7 ~905 cal, 59 g protein each",
  "servings": 4,
  "notes": "Keeps 3 days in the fridge in the foil trays. Reheat covered in the microwave for 2-3 minutes with a splash of water over the rice, and stop as soon as the cod is hot so it stays tender.",
  "ingredients": [
   {
    "id": "0001",
    "name": "cod fillets (about 9 oz each, thawed and patted dry)",
    "amount": 2.25,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "jasmine rice (dry)",
    "amount": 2.5,
    "unit": "cups"
   },
   {
    "id": "0003",
    "name": "boiling water",
    "amount": 4,
    "unit": "cups"
   },
   {
    "id": "0004",
    "name": "broccoli florets (about 600 g)",
    "amount": 1.3,
    "unit": "lb"
   },
   {
    "id": "0005",
    "name": "butter, softened",
    "amount": 4,
    "unit": "tbsp"
   },
   {
    "id": "0006",
    "name": "white miso",
    "amount": 4,
    "unit": "tbsp"
   },
   {
    "id": "0007",
    "name": "honey",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0008",
    "name": "fresh ginger, finely grated",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0009",
    "name": "scallions, thinly sliced",
    "amount": 6,
    "unit": "whole"
   },
   {
    "id": "0010",
    "name": "soy sauce",
    "amount": 3,
    "unit": "tbsp"
   },
   {
    "id": "0011",
    "name": "toasted sesame oil",
    "amount": 4,
    "unit": "tsp"
   }
  ],
  "steps": [
   {
    "title": "Heat oven",
    "content": "Heat the oven to 425\u00b0F with a rack in the middle.",
    "timer": 0
   },
   {
    "title": "Build rice trays",
    "content": "Divide the jasmine rice between two large foil trays. Add the boiling water, soy sauce, sesame oil, half the ginger, half the scallions and a pinch of salt to the rice. Stir, then cover each tray tightly with foil.",
    "timer": 0
   },
   {
    "title": "Bake rice",
    "content": "Bake the covered trays for 25 minutes, until most of the water is absorbed.",
    "timer": 1500
   },
   {
    "title": "Make miso butter",
    "content": "While the rice bakes, mash the butter, miso, honey and remaining ginger into a paste.",
    "timer": 0
   },
   {
    "title": "Load the trays",
    "content": "Uncover the trays. Season the cod with pepper and nestle it on the rice. Tuck the broccoli around it, then spread the miso butter over the fish and dab a little on the broccoli.",
    "timer": 0
   },
   {
    "title": "Roast cod",
    "content": "Bake uncovered at 425\u00b0F for 12-14 minutes, until the cod flakes and reads 145\u00b0F and the broccoli edges brown.",
    "timer": 780
   },
   {
    "title": "Finish and chill",
    "content": "Fluff the rice around the fish and scatter the remaining scallions on top. Cool 15 minutes, cover the trays with foil and refrigerate.",
    "timer": 0
   }
  ],
  "cal": 905,
  "protein": 59,
  "carbs": 118,
  "fat": 20,
  "source": "ai",
  "image": "/food/r_6af988b7eb8b43205e91.jpg"
 },
 {
  "title": "Chipotle-Lime Chicken Burrito Bowls",
  "description": "35 min \u00b7 4 portions \u00b7 ~790 cal, 62 g protein each",
  "servings": 4,
  "notes": "Keeps 4 days. Hot sauce or a spoon of Greek yogurt in place of sour cream.",
  "ingredients": [
   {
    "id": "0001",
    "name": "boneless chicken breast",
    "amount": 2,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "chipotle peppers in adobo, minced",
    "amount": 2,
    "unit": ""
   },
   {
    "id": "0003",
    "name": "limes",
    "amount": 3,
    "unit": ""
   },
   {
    "id": "0004",
    "name": "ground cumin",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0005",
    "name": "honey",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0006",
    "name": "long-grain rice (dry)",
    "amount": 1.5,
    "unit": "cup"
   },
   {
    "id": "0007",
    "name": "fresh cilantro",
    "amount": 1,
    "unit": "bunch"
   },
   {
    "id": "0008",
    "name": "black beans, rinsed",
    "amount": 2,
    "unit": "cans"
   },
   {
    "id": "0009",
    "name": "frozen fire-roasted corn",
    "amount": 2,
    "unit": "cup"
   },
   {
    "id": "0010",
    "name": "pico de gallo",
    "amount": 1,
    "unit": "cup"
   },
   {
    "id": "0011",
    "name": "shredded Mexican cheese",
    "amount": 0.5,
    "unit": "cup"
   }
  ],
  "steps": [
   {
    "title": "Rice on",
    "content": "Cook {0006} with salt. When done, stir in chopped {0007} and the juice of one of the {0003}.",
    "timer": 900
   },
   {
    "title": "Marinate",
    "content": "Mix {0002} plus a spoon of adobo, juice of one lime, {0004}, {0005}, oil and salt. Coat {0001}.",
    "timer": 0
   },
   {
    "title": "Sear",
    "content": "Sear the chicken in a hot pan 6 min per side until charred and cooked through. Rest 5 min, slice.",
    "timer": 720
   },
   {
    "title": "Beans and corn",
    "content": "Warm {0008} with a pinch of cumin. Char {0009} in the same pan, 4 min.",
    "timer": 240
   },
   {
    "title": "Build",
    "content": "Cilantro-lime rice, beans, corn, chicken, {0010}, a little {0011}, lime wedge.",
    "timer": 0
   }
  ],
  "cal": 790,
  "protein": 62,
  "carbs": 96,
  "fat": 15,
  "source": "chef",
  "image": "/food/r_38b23ae1867064f7e629.jpg"
 },
 {
  "title": "Greek Lemon Chicken, Potatoes & Tzatziki",
  "description": "45 min \u00b7 4 portions \u00b7 ~760 cal, 60 g protein each",
  "servings": 4,
  "notes": "Keeps 4 days. The lemony pan juices are the best part; spoon them over when you reheat.",
  "ingredients": [
   {
    "id": "0001",
    "name": "boneless chicken breast",
    "amount": 2,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "Yukon gold potatoes",
    "amount": 2.5,
    "unit": "lb"
   },
   {
    "id": "0003",
    "name": "lemons",
    "amount": 3,
    "unit": ""
   },
   {
    "id": "0004",
    "name": "garlic cloves",
    "amount": 6,
    "unit": ""
   },
   {
    "id": "0005",
    "name": "dried oregano",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0006",
    "name": "olive oil",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0007",
    "name": "tzatziki (store-bought)",
    "amount": 1.5,
    "unit": "cup"
   },
   {
    "id": "0008",
    "name": "cherry tomatoes",
    "amount": 1,
    "unit": "pint"
   },
   {
    "id": "0009",
    "name": "red onion",
    "amount": 0.5,
    "unit": ""
   },
   {
    "id": "0010",
    "name": "fresh dill or parsley",
    "amount": 1,
    "unit": "handful"
   }
  ],
  "steps": [
   {
    "title": "Potatoes",
    "content": "Oven to 425\u00b0F. Cut {0002} into wedges. Toss with oil, salt, {0005}, juice of one of the {0003}. Roast 20 min.",
    "timer": 1200
   },
   {
    "title": "Chicken",
    "content": "Toss {0001} with smashed {0004}, the rest of the oil, oregano, lemon zest and salt.",
    "timer": 0
   },
   {
    "title": "Roast together",
    "content": "Nestle the chicken among the potatoes. Roast 20 more min until the potatoes are crisp and the chicken hits 160\u00b0F.",
    "timer": 1200
   },
   {
    "title": "Salad",
    "content": "Halve {0008}, slice {0009} thin, dress with lemon juice and salt.",
    "timer": 0
   },
   {
    "title": "Finish",
    "content": "Squeeze lemon over the hot tray, scatter {0010}. Serve with {0007} and the tomato salad.",
    "timer": 0
   }
  ],
  "cal": 760,
  "protein": 60,
  "carbs": 82,
  "fat": 18,
  "source": "chef",
  "image": "/food/r_0e5e907043765cb6cd4f.jpg"
 },
 {
  "title": "Lamb Kofta with Herb Couscous & Mint Yogurt",
  "description": "30 min \u00b7 4 portions \u00b7 ~820 cal, 55 g protein each",
  "servings": 4,
  "notes": "Keeps 4 days. Lamb is richer, so this is the week's one fattier dinner.",
  "ingredients": [
   {
    "id": "0001",
    "name": "lean ground lamb (or half lamb, half 93/7 beef)",
    "amount": 1.5,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "red onion, grated",
    "amount": 0.5,
    "unit": ""
   },
   {
    "id": "0003",
    "name": "garlic cloves, grated",
    "amount": 3,
    "unit": ""
   },
   {
    "id": "0004",
    "name": "ground cumin",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0005",
    "name": "ground coriander",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0006",
    "name": "pearl couscous (dry)",
    "amount": 1.5,
    "unit": "cup"
   },
   {
    "id": "0007",
    "name": "fresh parsley and mint",
    "amount": 1,
    "unit": "bunch each"
   },
   {
    "id": "0008",
    "name": "lemons",
    "amount": 2,
    "unit": ""
   },
   {
    "id": "0009",
    "name": "plain Greek yogurt (2%)",
    "amount": 1,
    "unit": "cup"
   },
   {
    "id": "0010",
    "name": "cucumber",
    "amount": 1,
    "unit": ""
   },
   {
    "id": "0011",
    "name": "pita breads",
    "amount": 2,
    "unit": ""
   }
  ],
  "steps": [
   {
    "title": "Mix",
    "content": "Oven to 450\u00b0F. Mix {0001}, {0002}, {0003}, {0004}, {0005}, a handful of chopped herbs and 1 tsp salt. Shape 12 logs.",
    "timer": 0
   },
   {
    "title": "Roast",
    "content": "Roast the kofta on a foil tray 12 min, then broil 2 min to char.",
    "timer": 840
   },
   {
    "title": "Couscous",
    "content": "Toast {0006} in a little oil 2 min, add 2 cups salted water, simmer covered 10 min. Fold in lots of herbs and lemon zest.",
    "timer": 720
   },
   {
    "title": "Mint yogurt",
    "content": "Stir {0009} with chopped mint, lemon juice, salt and grated {0010}.",
    "timer": 0
   },
   {
    "title": "Plate",
    "content": "Couscous, 3 kofta, mint yogurt, lemon wedge; warm {0011} on the side if you want more.",
    "timer": 0
   }
  ],
  "cal": 820,
  "protein": 55,
  "carbs": 78,
  "fat": 30,
  "source": "chef",
  "image": "/food/r_2a971c6fd20a9a2ae24c.jpg"
 },
 {
  "title": "Teriyaki Salmon Bowls with Chili-Crisp Edamame",
  "description": "45 min \u00b7 4 portions \u00b7 ~900 cal, 50 g protein each",
  "servings": 4,
  "notes": "Cover the trays and refrigerate up to 3 days. To reheat, sprinkle each portion with 1 tbsp water, cover with foil or a damp paper towel, and microwave 2 to 3 minutes, or warm at 350\u00b0F for 12 minutes.",
  "ingredients": [
   {
    "id": "0001",
    "name": "jasmine rice, dry",
    "amount": 2.5,
    "unit": "cups"
   },
   {
    "id": "0002",
    "name": "boiling water",
    "amount": 3.5,
    "unit": "cups"
   },
   {
    "id": "0003",
    "name": "bottled teriyaki sauce",
    "amount": 0.75,
    "unit": "cup"
   },
   {
    "id": "0004",
    "name": "ginger paste",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0005",
    "name": "jarred minced garlic",
    "amount": 2,
    "unit": "tsp"
   },
   {
    "id": "0006",
    "name": "bottled lime juice",
    "amount": 3,
    "unit": "tbsp"
   },
   {
    "id": "0007",
    "name": "skinless salmon fillets (4 pieces, about 4.5 oz each)",
    "amount": 18,
    "unit": "oz"
   },
   {
    "id": "0008",
    "name": "broccoli florets, fresh or frozen",
    "amount": 1,
    "unit": "lb"
   },
   {
    "id": "0009",
    "name": "frozen shelled edamame",
    "amount": 14,
    "unit": "oz"
   },
   {
    "id": "0010",
    "name": "chili crisp",
    "amount": 2,
    "unit": "tbsp"
   }
  ],
  "steps": [
   {
    "title": "Heat oven",
    "content": "Heat the oven to 400\u00b0F. Set two 9x13 foil tin trays on a baking sheet so they are easy to move.",
    "timer": 0
   },
   {
    "title": "Start rice",
    "content": "Put 1\u00bc cups jasmine rice in each tray. Add \u00be cup boiling water, 2 tbsp teriyaki, 1 tsp ginger paste and 1 tsp garlic to each, plus \u00bd tsp salt. Stir, then seal tightly with foil.",
    "timer": 0
   },
   {
    "title": "Bake rice",
    "content": "Bake the covered trays at 400\u00b0F until the rice has absorbed the liquid.",
    "timer": 1500
   },
   {
    "title": "Make glaze",
    "content": "Stir \u00bd cup teriyaki, 2 tbsp lime juice and the remaining 1 tsp ginger paste in a cup. Toss the edamame and broccoli with the chili crisp, the last 1 tbsp lime juice, salt and pepper.",
    "timer": 0
   },
   {
    "title": "Load trays",
    "content": "Uncover the rice and fluff it. Scatter the veg over each tray and nestle 2 salmon fillets on top. Season the salmon with salt and pepper and brush with half the glaze.",
    "timer": 0
   },
   {
    "title": "Roast uncovered",
    "content": "Roast at 400\u00b0F until the salmon flakes and the broccoli edges are browned.",
    "timer": 720
   },
   {
    "title": "Glaze and rest",
    "content": "Brush the salmon with the remaining glaze. Rest 5 minutes, then cool and cover the trays.",
    "timer": 300
   }
  ],
  "cal": 900,
  "protein": 50,
  "carbs": 118,
  "fat": 25,
  "source": "ai",
  "image": "/food/r_65cf814a1487047c9659.jpg"
 },
 {
  "title": "Hibachi Chicken & Shrimp Fried Rice",
  "description": "25 min \u00b7 4 portions \u00b7 ~780 cal, 58 g protein each",
  "servings": 4,
  "notes": "Keeps 4 days. Microwave with a damp paper towel over it.",
  "ingredients": [
   {
    "id": "0001",
    "name": "cooked rice, cold (day-old is best)",
    "amount": 6,
    "unit": "cup"
   },
   {
    "id": "0002",
    "name": "boneless chicken breast, diced",
    "amount": 1.25,
    "unit": "lb"
   },
   {
    "id": "0003",
    "name": "raw shrimp, peeled",
    "amount": 0.5,
    "unit": "lb"
   },
   {
    "id": "0004",
    "name": "eggs",
    "amount": 3,
    "unit": ""
   },
   {
    "id": "0005",
    "name": "frozen peas and carrots",
    "amount": 1.5,
    "unit": "cup"
   },
   {
    "id": "0006",
    "name": "butter",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0007",
    "name": "garlic cloves, minced",
    "amount": 4,
    "unit": ""
   },
   {
    "id": "0008",
    "name": "soy sauce",
    "amount": 4,
    "unit": "tbsp"
   },
   {
    "id": "0009",
    "name": "light mayo",
    "amount": 0.25,
    "unit": "cup"
   },
   {
    "id": "0010",
    "name": "sriracha",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0011",
    "name": "scallions",
    "amount": 4,
    "unit": ""
   }
  ],
  "steps": [
   {
    "title": "Yum yum drizzle",
    "content": "Stir {0009} with {0010}, a squeeze of honey and a splash of water.",
    "timer": 0
   },
   {
    "title": "Sear the protein",
    "content": "High heat, a little oil. Sear {0002} 5 min, add {0003} for 2 min. Set aside.",
    "timer": 420
   },
   {
    "title": "Eggs and veg",
    "content": "Scramble {0004} in the pan, then add {0005}, 2 min.",
    "timer": 120
   },
   {
    "title": "Fry the rice",
    "content": "Add {0006}, {0007} and {0001}. Press it flat and leave it 2 min to crisp, then toss.",
    "timer": 120
   },
   {
    "title": "Season",
    "content": "Add the protein back with {0008}. Toss hard over high heat 2 min.",
    "timer": 120
   },
   {
    "title": "Finish",
    "content": "Top with sliced {0011} and a zigzag of yum yum.",
    "timer": 0
   }
  ],
  "cal": 780,
  "protein": 58,
  "carbs": 92,
  "fat": 18,
  "source": "chef",
  "image": "/food/r_5d5996239b5c1341a516.jpg"
 },
 {
  "title": "Lemon-Basil Salmon Orzo with Blistered Tomatoes",
  "description": "25 min \u00b7 2 portions \u00b7 ~800 cal, 52 g protein each",
  "servings": 2,
  "notes": "Orzo keeps 4 days; salmon is best within 2.",
  "ingredients": [
   {
    "id": "0001",
    "name": "salmon fillets",
    "amount": 1,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "orzo (dry)",
    "amount": 1,
    "unit": "cup"
   },
   {
    "id": "0003",
    "name": "cherry tomatoes",
    "amount": 1,
    "unit": "pint"
   },
   {
    "id": "0004",
    "name": "garlic cloves, sliced",
    "amount": 3,
    "unit": ""
   },
   {
    "id": "0005",
    "name": "lemon",
    "amount": 1,
    "unit": ""
   },
   {
    "id": "0006",
    "name": "fresh basil",
    "amount": 1,
    "unit": "handful"
   },
   {
    "id": "0007",
    "name": "parmesan, grated",
    "amount": 0.25,
    "unit": "cup"
   },
   {
    "id": "0008",
    "name": "baby spinach",
    "amount": 2,
    "unit": "cup"
   },
   {
    "id": "0009",
    "name": "chicken broth",
    "amount": 2,
    "unit": "cup"
   }
  ],
  "steps": [
   {
    "title": "Salmon",
    "content": "Oven to 425\u00b0F. Season {0001} with salt, pepper and lemon zest. Roast with {0003} on a foil tray, 12 min.",
    "timer": 720
   },
   {
    "title": "Orzo",
    "content": "Toast {0002} and {0004} in a little oil, 1 min. Add {0009}; simmer, stirring, 10 min until creamy.",
    "timer": 600
   },
   {
    "title": "Wilt",
    "content": "Stir {0008}, {0007} and the lemon juice into the orzo.",
    "timer": 0
   },
   {
    "title": "Plate",
    "content": "Orzo, flaked salmon, burst tomatoes and their juices, torn {0006}, black pepper.",
    "timer": 0
   }
  ],
  "cal": 800,
  "protein": 52,
  "carbs": 88,
  "fat": 24,
  "source": "chef",
  "image": "/food/r_1b5e61e69a6baeb1c355.jpg"
 },
 {
  "title": "Harissa Chicken Tray-Bake with Lemony Couscous and Yogurt Sauce",
  "description": "40 min \u00b7 3 portions \u00b7 ~880 cal, 60 g protein each",
  "servings": 3,
  "notes": "Harissa brands vary in heat: start with 2 tbsp if yours is spicy.",
  "ingredients": [
   {
    "id": "0001",
    "name": "boneless skinless chicken breast or thighs",
    "amount": 2,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "harissa paste",
    "amount": 3,
    "unit": "tbsp"
   },
   {
    "id": "0003",
    "name": "olive oil",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0004",
    "name": "chickpeas, drained",
    "amount": 1,
    "unit": "can (15 oz)"
   },
   {
    "id": "0005",
    "name": "couscous",
    "amount": 1.5,
    "unit": "cups"
   },
   {
    "id": "0006",
    "name": "boiling chicken broth",
    "amount": 1.75,
    "unit": "cups"
   },
   {
    "id": "0007",
    "name": "bottled lemon juice",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0008",
    "name": "plain 2% Greek yogurt",
    "amount": 1,
    "unit": "cup"
   },
   {
    "id": "0009",
    "name": "jarred minced garlic",
    "amount": 1,
    "unit": "tsp"
   },
   {
    "id": "0010",
    "name": "cucumber, diced",
    "amount": 1,
    "unit": ""
   }
  ],
  "steps": [
   {
    "title": "Heat and coat",
    "content": "Heat the oven to 425\u00b0F. In a foil tin, toss the chicken with the harissa, olive oil and 1 tsp salt.",
    "timer": 0
   },
   {
    "title": "Chickpeas in",
    "content": "Scatter the chickpeas around the chicken so they crisp in the harissa oil.",
    "timer": 0
   },
   {
    "title": "Roast",
    "content": "Roast 25 minutes, until the chicken reaches 165\u00b0F and the chickpeas are crisp at the edges.",
    "timer": 1500
   },
   {
    "title": "Couscous",
    "content": "Meanwhile, in a second foil tin, pour the boiling broth over the couscous with 1 tbsp lemon juice and a pinch of salt. Cover tightly with foil and leave 5 minutes, then fluff.",
    "timer": 300
   },
   {
    "title": "Yogurt sauce",
    "content": "Stir the yogurt with the garlic, the rest of the lemon juice and the cucumber.",
    "timer": 0
   },
   {
    "title": "Serve and store",
    "content": "Slice the chicken over the couscous with the chickpeas and spoon on the sauce. Store the chicken tin and couscous tin covered in the fridge up to 4 days; keep the sauce separate.",
    "timer": 0
   }
  ],
  "cal": 880,
  "protein": 60,
  "carbs": 95,
  "fat": 20,
  "source": "ai",
  "image": "/food/r_326adf781f474b77c9ee.jpg"
 },
 {
  "title": "Tray-Bake Thai Basil Chicken with Jasmine Rice and Crispy Eggs",
  "description": "50 min \u00b7 4 portions \u00b7 ~895 cal, 57 g protein each",
  "servings": 4,
  "notes": "Keeps 3 days covered in the fridge, with the yolks cooked firm. Microwave a portion with 1 tbsp water under a damp paper towel for 2 to 3 minutes, and finish with extra chili or a squeeze of lime if you have it.",
  "ingredients": [
   {
    "id": "0001",
    "name": "boneless skinless chicken breast, cut in 1-inch cubes",
    "amount": 1.5,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "jasmine rice, uncooked, not rinsed",
    "amount": 2.5,
    "unit": "cups"
   },
   {
    "id": "0003",
    "name": "hot water",
    "amount": 3,
    "unit": "cups"
   },
   {
    "id": "0004",
    "name": "low-sodium soy sauce",
    "amount": 0.25,
    "unit": "cup"
   },
   {
    "id": "0005",
    "name": "oyster sauce",
    "amount": 0.25,
    "unit": "cup"
   },
   {
    "id": "0006",
    "name": "brown sugar",
    "amount": 0.25,
    "unit": "cup"
   },
   {
    "id": "0007",
    "name": "garlic, minced",
    "amount": 8,
    "unit": "cloves"
   },
   {
    "id": "0008",
    "name": "red Fresno or Thai chilies, thinly sliced (use fewer for medium heat)",
    "amount": 3,
    "unit": ""
   },
   {
    "id": "0009",
    "name": "green beans, trimmed and cut in 1-inch pieces",
    "amount": 12,
    "unit": "oz"
   },
   {
    "id": "0010",
    "name": "Thai basil leaves, or regular basil, loosely packed",
    "amount": 2,
    "unit": "cups"
   },
   {
    "id": "0011",
    "name": "large eggs",
    "amount": 8,
    "unit": ""
   },
   {
    "id": "0012",
    "name": "neutral oil",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0013",
    "name": "salt and black pepper, to taste",
    "amount": 1,
    "unit": ""
   }
  ],
  "steps": [
   {
    "title": "Heat oven",
    "content": "Heat the oven to 400\u00b0F. Set out two 9x13 foil tin trays and divide everything evenly between them.",
    "timer": 0
   },
   {
    "title": "Build rice base",
    "content": "In a bowl, whisk the hot water, soy sauce, oyster sauce, brown sugar, half the garlic and half the chilies. Put the rice in the trays and pour the sauce over it.",
    "timer": 0
   },
   {
    "title": "Load the trays",
    "content": "Toss the chicken with 1 tbsp oil, the remaining garlic, 0.5 tsp pepper and a pinch of salt. Scatter it over the rice with the green beans.",
    "timer": 0
   },
   {
    "title": "Bake covered",
    "content": "Seal each tray tightly with foil. Bake at 400\u00b0F until the rice is tender and the chicken is cooked through (165\u00b0F).",
    "timer": 1800
   },
   {
    "title": "Stir in basil",
    "content": "Uncover and stir in the basil and remaining chilies. The basil will wilt in the heat. Press the rice flat and make 4 shallow wells per tray.",
    "timer": 120
   },
   {
    "title": "Crisp the eggs",
    "content": "Raise the oven to 425\u00b0F. Brush the wells with the remaining oil, crack in the eggs and season with salt and pepper. Bake uncovered until the whites are set and the edges are crisp.",
    "timer": 540
   },
   {
    "title": "Cool and store",
    "content": "Rest the trays for 10 minutes, then cover with foil and refrigerate. Eat straight from the tray.",
    "timer": 600
   }
  ],
  "cal": 895,
  "protein": 57,
  "carbs": 113,
  "fat": 22,
  "source": "ai",
  "image": ""
 },
 {
  "title": "Beef & Broccoli with Oyster-Ginger Sauce over Sticky Rice",
  "description": "45 min \u00b7 4 portions \u00b7 ~910 cal, 56 g protein each",
  "servings": 4,
  "notes": "Cover the trays with foil and refrigerate up to 4 days; microwave a portion straight from the tray with a splash of water, covered, for 2 to 3 min, stirring halfway.",
  "ingredients": [
   {
    "id": "0001",
    "name": "short-grain sushi rice, dry",
    "amount": 2.5,
    "unit": "cups"
   },
   {
    "id": "0002",
    "name": "hot water, divided (4 for rice, 1/2 for sauce)",
    "amount": 4.5,
    "unit": "cups"
   },
   {
    "id": "0003",
    "name": "flank steak, sliced thin against the grain",
    "amount": 1.75,
    "unit": "lb"
   },
   {
    "id": "0004",
    "name": "broccoli florets, bagged or cut",
    "amount": 1.5,
    "unit": "lb"
   },
   {
    "id": "0005",
    "name": "oyster sauce",
    "amount": 8,
    "unit": "tbsp"
   },
   {
    "id": "0006",
    "name": "low-sodium soy sauce",
    "amount": 4,
    "unit": "tbsp"
   },
   {
    "id": "0007",
    "name": "ginger paste",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0008",
    "name": "jarred minced garlic",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0009",
    "name": "brown sugar",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0010",
    "name": "cornstarch",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0011",
    "name": "toasted sesame oil",
    "amount": 1,
    "unit": "tbsp"
   }
  ],
  "steps": [
   {
    "title": "Heat and load",
    "content": "Heat oven to 400\u00b0F. Divide the rice between two 9x13 foil trays (1\u00bc cups each) and add a pinch of salt.",
    "timer": 0
   },
   {
    "title": "Bake the rice",
    "content": "Pour 2 cups hot water into each tray, stir once, seal tightly with foil, and bake 25 min until the water is absorbed.",
    "timer": 1500
   },
   {
    "title": "Slice the beef",
    "content": "While the rice bakes, slice the flank steak 1/4 inch thin against the grain and pat dry.",
    "timer": 0
   },
   {
    "title": "Mix the sauce",
    "content": "Whisk oyster sauce, soy sauce, ginger paste, garlic, brown sugar, sesame oil, cornstarch and 1/2 cup water until smooth.",
    "timer": 0
   },
   {
    "title": "Toss together",
    "content": "Toss the beef and broccoli in a large bowl with the sauce until fully coated.",
    "timer": 0
   },
   {
    "title": "Top the rice",
    "content": "Raise oven to 425\u00b0F. Uncover the rice, spread the beef, broccoli and all the sauce evenly over both trays.",
    "timer": 0
   },
   {
    "title": "Bake and rest",
    "content": "Bake uncovered 12 min until the beef is cooked and the sauce is glossy. Stir the sauce through the top layer and rest 5 min.",
    "timer": 720
   }
  ],
  "cal": 910,
  "protein": 56,
  "carbs": 128,
  "fat": 19,
  "source": "ai",
  "image": ""
 },
 {
  "title": "Light Chicken Tikka Masala Tray-Bake with Basmati",
  "description": "45 min \u00b7 3 portions \u00b7 ~900 cal, 58 g protein each",
  "servings": 3,
  "notes": "Mild by design: the yogurt at the end keeps it creamy, butter-chicken style. More heat: add 1/2 tsp cayenne to the sauce.",
  "ingredients": [
   {
    "id": "0001",
    "name": "boneless skinless chicken breast, cut in 1.5-inch chunks",
    "amount": 2,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "plain 2% Greek yogurt",
    "amount": 1,
    "unit": "cup"
   },
   {
    "id": "0003",
    "name": "jarred tikka masala paste",
    "amount": 3,
    "unit": "tbsp"
   },
   {
    "id": "0004",
    "name": "jarred minced garlic",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0005",
    "name": "crushed tomatoes",
    "amount": 1,
    "unit": "can (15 oz)"
   },
   {
    "id": "0006",
    "name": "light coconut milk or half-and-half",
    "amount": 0.5,
    "unit": "cup"
   },
   {
    "id": "0007",
    "name": "basmati rice, uncooked",
    "amount": 1.5,
    "unit": "cups"
   },
   {
    "id": "0008",
    "name": "boiling water or chicken broth",
    "amount": 2.25,
    "unit": "cups"
   },
   {
    "id": "0009",
    "name": "onion, diced (or 1 cup frozen diced onion)",
    "amount": 1,
    "unit": ""
   },
   {
    "id": "0010",
    "name": "plain naan",
    "amount": 3,
    "unit": ""
   }
  ],
  "steps": [
   {
    "title": "Heat and marinate",
    "content": "Heat the oven to 425\u00b0F. In a bowl, stir the chicken with half the yogurt, 1 tbsp tikka paste, the garlic and 1 tsp salt.",
    "timer": 0
   },
   {
    "title": "Rice in the tin",
    "content": "In a large foil tin, stir the rice with the onion, a pinch of salt and the boiling water or broth. Cover tightly with foil.",
    "timer": 0
   },
   {
    "title": "Sauce",
    "content": "In the same bowl, whisk the crushed tomatoes, the rest of the tikka paste and the coconut milk.",
    "timer": 0
   },
   {
    "title": "Bake",
    "content": "Spread the chicken over a second foil tin (or on top of a tin of sauce). Bake the covered rice and the chicken together for 20 minutes.",
    "timer": 1200
   },
   {
    "title": "Sauce it",
    "content": "Pour the sauce over the chicken, stir, and bake 10 more minutes until bubbling and the chicken hits 165\u00b0F. Leave the rice covered to rest.",
    "timer": 600
   },
   {
    "title": "Finish",
    "content": "Stir the rest of the yogurt into the sauce off the heat for a mild, creamy masala. Warm the naan on the oven rack for 2 minutes.",
    "timer": 120
   },
   {
    "title": "Store",
    "content": "Fluff the rice. Portion into tins or eat from them; cover with foil and refrigerate up to 4 days. Reheat covered.",
    "timer": 0
   }
  ],
  "cal": 900,
  "protein": 58,
  "carbs": 110,
  "fat": 20,
  "source": "ai",
  "image": ""
 },
 {
  "title": "Turkey Carnitas Tacos with Cilantro-Lime Rice",
  "description": "1 hr \u00b7 4 portions \u00b7 ~870 cal, 56 g protein each",
  "servings": 4,
  "notes": "Keeps 3-4 days covered in the fridge in the tray. Store the tortillas separately, then microwave a portion with a splash of water for 2 minutes, covered, and warm",
  "ingredients": [
   {
    "id": "0001",
    "name": "turkey breast cutlets or tenderloin, cut in 1.5-inch chunks",
    "amount": 1.5,
    "unit": "lb"
   },
   {
    "id": "0002",
    "name": "long-grain white rice, uncooked",
    "amount": 2,
    "unit": "cups"
   },
   {
    "id": "0003",
    "name": "black beans, drained and rinsed",
    "amount": 15,
    "unit": "oz can"
   },
   {
    "id": "0004",
    "name": "orange juice",
    "amount": 1,
    "unit": "cup"
   },
   {
    "id": "0005",
    "name": "bottled lime juice, divided",
    "amount": 3,
    "unit": "tbsp"
   },
   {
    "id": "0006",
    "name": "chopped chipotle in adobo, plus 1 tbsp of its sauce",
    "amount": 3,
    "unit": "tbsp"
   },
   {
    "id": "0007",
    "name": "ground cumin",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0008",
    "name": "garlic powder",
    "amount": 1,
    "unit": "tbsp"
   },
   {
    "id": "0009",
    "name": "cilantro, roughly chopped",
    "amount": 1,
    "unit": "large bunch"
   },
   {
    "id": "0010",
    "name": "small corn tortillas",
    "amount": 12,
    "unit": ""
   },
   {
    "id": "0011",
    "name": "olive oil",
    "amount": 2,
    "unit": "tbsp"
   }
  ],
  "steps": [
   {
    "title": "Heat oven",
    "content": "Heat the oven to 400\u00b0F and set a 9x13 disposable foil tin tray on a baking sheet for stability.",
    "timer": 0
   },
   {
    "title": "Season turkey",
    "content": "Toss the turkey chunks in a bowl with 1 tbsp oil, the cumin, garlic powder, chipotle and its sauce, 1 tbsp lime juice, 1 tsp salt and plenty of pepper.",
    "timer": 0
   },
   {
    "title": "Build rice base",
    "content": "In the tray, stir the rice, black beans, orange juice, 2 cups very hot water, 1 tbsp oil and 1 tsp salt until even.",
    "timer": 0
   },
   {
    "title": "Add turkey",
    "content": "Nestle the seasoned turkey in a single layer on top of the rice, then seal the tray tightly with foil.",
    "timer": 0
   },
   {
    "title": "Bake covered",
    "content": "Bake at 400\u00b0F for 40 minutes, until the rice is tender and the turkey is cooked through.",
    "timer": 2400
   },
   {
    "title": "Shred and crisp",
    "content": "Uncover, shred the turkey with two forks right in the tray, and bake uncovered at 450\u00b0F for 10 minutes. Wrap the tortillas in foil and warm them on the oven rack alongside.",
    "timer": 600
   },
   {
    "title": "Finish rice",
    "content": "Rest the tray 5 minutes, then fold the cilantro and remaining 2 tbsp lime juice through the rice and turkey. Serve 3 tortillas per portion.",
    "timer": 300
   }
  ],
  "cal": 870,
  "protein": 56,
  "carbs": 128,
  "fat": 14,
  "source": "ai",
  "image": ""
 },
 {
  "title": "Cajun Shrimp & Rice Tray-Bake with Sweet Potatoes",
  "description": "45 min \u00b7 4 portions \u00b7 ~900 cal, 57 g protein each",
  "servings": 4,
  "notes": "Keeps 3 days in the fridge in the covered tray; eat straight from it. Sprinkle 1 tbsp water over a portion and microwave 2 minutes, stirring halfway, so the shrimp stay tender.",
  "ingredients": [
   {
    "id": "0001",
    "name": "long-grain white rice, uncooked",
    "amount": 2.5,
    "unit": "cups"
   },
   {
    "id": "0002",
    "name": "low-sodium chicken broth",
    "amount": 4,
    "unit": "cups"
   },
   {
    "id": "0003",
    "name": "sweet potatoes, peeled and cut in \u00bd-inch cubes",
    "amount": 1.5,
    "unit": "lb"
   },
   {
    "id": "0004",
    "name": "bell peppers, diced",
    "amount": 2,
    "unit": "whole"
   },
   {
    "id": "0005",
    "name": "yellow onion, diced",
    "amount": 1,
    "unit": "whole"
   },
   {
    "id": "0006",
    "name": "smoked turkey sausage, sliced in coins",
    "amount": 8,
    "unit": "oz"
   },
   {
    "id": "0007",
    "name": "raw peeled, deveined shrimp, thawed, tails off",
    "amount": 1.75,
    "unit": "lb"
   },
   {
    "id": "0008",
    "name": "Cajun seasoning, divided",
    "amount": 3,
    "unit": "tbsp"
   },
   {
    "id": "0009",
    "name": "tomato paste",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0010",
    "name": "bottled lemon juice",
    "amount": 2,
    "unit": "tbsp"
   },
   {
    "id": "0011",
    "name": "olive oil",
    "amount": 1.5,
    "unit": "tbsp"
   }
  ],
  "steps": [
   {
    "title": "Heat oven",
    "content": "Heat the oven to 400\u00b0F. Microwave the chicken broth in a bowl for 4 minutes until steaming hot.",
    "timer": 240
   },
   {
    "title": "Build the base",
    "content": "In a large foil tin tray (9x13), stir the rice, hot broth, tomato paste, 2 tbsp Cajun seasoning and 1 tbsp olive oil until the paste dissolves.",
    "timer": 0
   },
   {
    "title": "Add the veg",
    "content": "Stir in the sweet potatoes, bell peppers, onion and turkey sausage. Level everything so the rice stays submerged.",
    "timer": 0
   },
   {
    "title": "Cover and bake",
    "content": "Seal the tray tightly with foil and bake at 400\u00b0F until the rice is nearly tender and the sweet potatoes are soft.",
    "timer": 1800
   },
   {
    "title": "Season shrimp",
    "content": "While it bakes, toss the shrimp with the remaining 1 tbsp Cajun seasoning, the lemon juice and the remaining \u00bd tbsp olive oil.",
    "timer": 0
   },
   {
    "title": "Add shrimp",
    "content": "Uncover the tray and fluff the rice gently. Nestle the shrimp on top in a single layer, then bake uncovered at 400\u00b0F until pink and firm.",
    "timer": 480
   },
   {
    "title": "Rest and cool",
    "content": "Rest the tray 5 minutes so the rice absorbs the last of the liquid. Stir the shrimp through and cool before covering the tray with foil for the fridge.",
    "timer": 300
   }
  ],
  "cal": 900,
  "protein": 57,
  "carbs": 140,
  "fat": 12,
  "source": "ai",
  "image": ""
 }
];
