/* Fictional sample workspace: Hearth & Rye, a two-cafe brand that does not exist. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ShiftSageSeed = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var PATH = [
    "sop-hands",
    "sop-matrix",
    "sop-pesto",
    "sop-cold",
    "sop-espresso",
    "sop-open",
    "sop-guest"
  ];

  var sops = [
    {
      id: "sop-brioche",
      title: "Brioche dough: mix, proof, and bake",
      category: "recipe",
      updated: "Nov 18, 2026",
      owner: "Elena Voss",
      keywords: ["brioche", "brioche dough", "proof", "proofing", "brioche bake", "enriched dough"],
      allergen: false,
      safety: false,
      sections: [
        {
          id: "mix",
          heading: "Mix",
          body: "One batch: 500 g bread flour, 10 g salt, 60 g sugar, 200 g whole egg, 80 g whole milk, 8 g instant yeast, and 200 g soft butter added only after the dough has medium gluten. Mix until the dough is smooth and pulls cleanly from the bowl. Butter goes in last so the dough actually develops."
        },
        {
          id: "bulk",
          heading: "Bulk rest",
          body: "Cover the dough and rest it 30 minutes at room temperature before dividing. If the kitchen is over 80°F (27°C), shorten that rest and get it into the retarder rather than letting it run away."
        },
        {
          id: "proof",
          heading: "Proofing",
          body: "Divide, shape, and proof 45–60 minutes at 75–78°F (24–26°C) until the dough has nearly doubled. Poke test: a finger dent should spring back slowly and leave a faint mark. Do not bake brioche that is still cold from the retarder, and do not proof it on top of the deck oven."
        },
        {
          id: "bake",
          heading: "Bake",
          body: "Bake at 375°F (190°C) for 14–16 minutes to a deep golden crust. Pull it when the center of a roll reads about 190°F (88°C). Cool on a rack before it goes in the case. Brioche for sandwiches is day-of bake only."
        }
      ],
      replies: [
        {
          all: ["brioche", "proof"],
          section: "Proofing",
          say: "Proof shaped brioche for 45–60 minutes at 75–78°F (24–26°C), until the dough has nearly doubled. A finger poke should spring back slowly and leave a faint mark. Do not bake it cold, and do not proof it on top of the oven."
        },
        {
          all: ["brioche", "bake"],
          section: "Bake",
          say: "Bake brioche at 375°F (190°C) for 14–16 minutes, to a deep golden crust and about 190°F (88°C) in the center. Cool it on a rack before it goes in the case."
        },
        {
          all: ["brioche", "temp"],
          section: "Bake",
          say: "The brioche deck is 375°F (190°C). Proofing temperature is separate: 75–78°F (24–26°C) for 45–60 minutes. Internal temperature when it comes out is about 190°F (88°C)."
        }
      ],
      facts: [
        {
          prompt: "How long and how warm is the brioche proof?",
          correct: "45–60 minutes at 75–78°F (24–26°C), until nearly doubled",
          wrong: ["10 minutes on the deck oven", "Overnight at room temperature", "Until the butter looks melted"]
        },
        {
          prompt: "What is the bake for brioche rolls?",
          correct: "375°F (190°C) for 14–16 minutes",
          wrong: ["475°F for 8 minutes", "325°F for 40 minutes", "Straight from the retarder into a cold oven"]
        }
      ]
    },
    {
      id: "sop-pesto",
      title: "Basil pesto — recipe and allergens",
      category: "allergen",
      updated: "Dec 2, 2026",
      owner: "Maya Chen",
      keywords: ["pesto", "basil pesto", "pine nut", "nut", "tree nut", "parmesan", "pesto allergen"],
      allergen: true,
      safety: true,
      sections: [
        {
          id: "allergens",
          heading: "Allergens",
          body: "Basil pesto contains pine nuts, which are tree nuts, and Parmesan, which is milk. It does not contain wheat, egg, peanut, soy, fish, shellfish, or sesame as ingredients. It is made on a shared prep table. If a guest asks whether the pesto has nuts, the answer is yes. Offer the olive-herb oil as the nut-free swap, and tell the shift manager. Never say it is probably fine."
        },
        {
          id: "batch",
          heading: "Batch",
          body: "One batch: 200 g basil leaves, 40 g toasted pine nuts, 50 g Parmesan, 1 garlic clove, 120 ml olive oil, and salt to taste. Blanch is not used. Pulse; do not turn it into a hot paste. Pack it into a dated quart with the words TREE NUT and MILK on the lid."
        },
        {
          id: "hold",
          heading: "Holding",
          body: "Hold pesto at 41°F (5°C) or below and use it within 3 days. If the lid is undated, or the date is older than 3 days, discard it. Do not taste it to decide."
        }
      ],
      replies: [
        {
          all: ["pesto", "nut"],
          section: "Allergens",
          say: "Yes. Basil pesto contains pine nuts, which are tree nuts, and Parmesan, which is milk. It is not a nut-free sauce. Offer the olive-herb oil if the guest needs to avoid nuts, and tell the shift manager. Do not guess and do not say it is probably fine."
        },
        {
          all: ["pesto", "dairy"],
          section: "Allergens",
          say: "Yes. Basil pesto contains Parmesan, which is milk, and pine nuts, which are tree nuts. Tell the shift manager when a guest flags dairy or nuts."
        },
        {
          all: ["pesto", "milk"],
          section: "Allergens",
          say: "Yes. The Parmesan in basil pesto is milk. The pine nuts are tree nuts. Both are on the lid label. Tell the shift manager."
        },
        {
          all: ["pesto", "hold"],
          section: "Holding",
          say: "Hold pesto at 41°F (5°C) or below and use it within 3 days. The lid must say TREE NUT and MILK plus the date. Undated or older than 3 days gets discarded, not tasted."
        }
      ],
      facts: [
        {
          prompt: "Does basil pesto contain nuts?",
          correct: "Yes. Pine nuts, which are tree nuts. It also contains milk from Parmesan.",
          wrong: ["No, it is only basil and oil", "Only peanuts, not tree nuts", "Nuts are optional and usually left out"]
        },
        {
          prompt: "How is pesto held?",
          correct: "41°F (5°C) or below, used within 3 days, lid labeled TREE NUT and MILK",
          wrong: ["Room temperature for the shift", "Frozen, then served cold on the line", "Seven days in the cold well"]
        }
      ]
    },
    {
      id: "sop-matrix",
      title: "Allergen matrix and guest questions",
      category: "allergen",
      updated: "Dec 1, 2026",
      owner: "Maya Chen",
      keywords: ["allergen matrix", "big 9", "guest allergy", "allergy question", "major allergen"],
      allergen: true,
      safety: true,
      sections: [
        {
          id: "big9",
          heading: "The big 9",
          body: "Answer guest questions from the allergen matrix, not from memory. The big 9 we track are milk, egg, fish, crustacean shellfish, tree nuts, peanuts, wheat, soy, and sesame. Read the row for the item they are ordering, including the bread if the item sits on bread."
        },
        {
          id: "unknown",
          heading: "When the matrix is silent",
          body: "If the item is not on the matrix, say you need to check and get the shift manager. Do not guess, do not check a personal phone blog, and do not promise a dish is safe. Keep the guest's order from being plated until a manager confirms."
        },
        {
          id: "incident",
          heading: "If a guest is reacting",
          body: "Stop service of that item, keep the plate, and get the shift manager immediately. Do not say it is probably fine. Do not discard the plate before the manager sees it."
        }
      ],
      replies: [
        {
          all: ["big", "allergen"],
          section: "The big 9",
          say: "The big 9 we track are milk, egg, fish, crustacean shellfish, tree nuts, peanuts, wheat, soy, and sesame. Read them off the allergen matrix. If an item is missing from the matrix, get the shift manager and do not guess."
        },
        {
          all: ["allergy", "guest"],
          section: "When the matrix is silent",
          say: "Answer from the allergen matrix. If the item is not listed, tell the guest you need to check and get the shift manager. Do not guess, and do not let the plate go out."
        }
      ],
      facts: [
        {
          prompt: "What are the big 9 allergens on our matrix?",
          correct: "Milk, egg, fish, crustacean shellfish, tree nuts, peanuts, wheat, soy, and sesame",
          wrong: ["Only gluten and nuts", "Whatever the guest lists as a preference", "Garlic, onion, and spicy food"]
        },
        {
          prompt: "What do you do if an item is not on the matrix?",
          correct: "Say you need to check, get the shift manager, and do not guess",
          wrong: ["Tell the guest it is probably fine", "Look it up on a personal blog", "Serve it and mention the uncertainty later"]
        }
      ]
    },
    {
      id: "sop-cold",
      title: "Cold holding, hot holding, and line temperatures",
      category: "procedure",
      updated: "Nov 9, 2026",
      owner: "Luis Ortega",
      keywords: ["cold holding", "cold hold", "hot holding", "line temperature", "tuna", "41", "135", "food safety temp"],
      allergen: false,
      safety: true,
      sections: [
        {
          id: "cold",
          heading: "Cold holding",
          body: "Cold food stays at 41°F (5°C) or below. That includes tuna salad, pesto, dairy, sliced turkey, and the cold wells on the line. Check every 2 hours and write it on the line sheet. If a cold item has been above 41°F, discard it and tell the shift manager. Do not taste it to decide."
        },
        {
          id: "hot",
          heading: "Hot holding",
          body: "Hot food on the line, including tomato soup, stays at 135°F (57°C) or above. Stir soup every 20 minutes so the top is not cooling while the bottom looks fine. Log the temperature on the same 2-hour pass."
        },
        {
          id: "log",
          heading: "The log",
          body: "A blank temperature log is a failed check, not a quiet shift. If you missed a pass, write the time you actually took and tell the manager. Do not backfill numbers you did not read."
        }
      ],
      replies: [
        {
          all: ["tuna"],
          section: "Cold holding",
          say: "Cold-hold tuna salad at 41°F (5°C) or below. Check it every 2 hours and write it on the line sheet. If it has been above 41°F, discard it and tell the shift manager. Do not taste it to decide."
        },
        {
          all: ["cold", "hold"],
          section: "Cold holding",
          say: "Cold holding is 41°F (5°C) or below for tuna salad, pesto, dairy, sliced turkey, and the line wells. Check every 2 hours. Above 41°F: discard it and tell the shift manager. Do not taste it."
        },
        {
          all: ["hot", "hold"],
          section: "Hot holding",
          say: "Hot holding is 135°F (57°C) or above. Stir tomato soup every 20 minutes and log it on the 2-hour pass."
        }
      ],
      facts: [
        {
          prompt: "What is the cold-holding limit for tuna salad?",
          correct: "41°F (5°C) or below, checked every 2 hours",
          wrong: ["50°F if the lunch rush is short", "Room temperature for up to an hour", "Whatever the well was at open"]
        },
        {
          prompt: "What do you do if a cold item is above 41°F?",
          correct: "Discard it and tell the shift manager. Do not taste it.",
          wrong: ["Stir it and recheck in 30 minutes", "Taste a spoonful, then decide", "Move it to the front of the case so it sells first"]
        }
      ]
    },
    {
      id: "sop-hands",
      title: "Handwashing and gloves",
      category: "procedure",
      updated: "Oct 22, 2026",
      owner: "Priya Shah",
      keywords: ["handwashing", "hand wash", "wash hands", "gloves", "20 seconds", "ready to eat"],
      allergen: false,
      safety: true,
      sections: [
        {
          id: "wash",
          heading: "How to wash",
          body: "Wash with soap and warm water for 20 seconds, including fingertips and under nails. Dry with a paper towel and use that towel to turn off the tap. A rinse is not a wash."
        },
        {
          id: "when",
          heading: "When to wash",
          body: "Wash at the start of the shift, after the restroom, after the phone, after the trash, after raw protein, after eating, and whenever you switch between an allergen task and a ready-to-eat task. Then put on a new glove if you are handling ready-to-eat food."
        },
        {
          id: "gloves",
          heading: "Gloves",
          body: "Gloves are for ready-to-eat food. Change them between tasks. Never wash a glove and keep using it. A torn glove is a used glove: throw it out and wash your hands before the next pair."
        }
      ],
      replies: [
        {
          all: ["handwash"],
          section: "How to wash",
          say: "Wash with soap and warm water for 20 seconds, fingertips and nails included. Dry with a paper towel and use it to turn off the tap. Wash again after the restroom, phone, trash, raw protein, or any allergen changeover. Never wash and reuse a glove."
        },
        {
          all: ["glove"],
          section: "Gloves",
          say: "Gloves are for ready-to-eat food. Change them between tasks. Never wash a glove and keep wearing it. Wash your hands before the next pair."
        }
      ],
      facts: [
        {
          prompt: "How long do we wash our hands?",
          correct: "20 seconds with soap and warm water, then dry with a paper towel",
          wrong: ["A quick rinse if you are wearing gloves", "5 seconds between tickets", "Only at the start of the shift"]
        },
        {
          prompt: "Can you rinse a glove and keep using it?",
          correct: "No. Throw it out and wash your hands before a new pair.",
          wrong: ["Yes, if you are staying on the same sandwich", "Yes, with sanitizer on the outside", "Only during the lunch rush"]
        }
      ]
    },
    {
      id: "sop-open",
      title: "Opening the cafe",
      category: "procedure",
      updated: "Nov 28, 2026",
      owner: "Luis Ortega",
      keywords: ["open the cafe", "opening the cafe", "before open", "morning open", "open sign"],
      allergen: false,
      safety: false,
      sections: [
        {
          id: "arrive",
          heading: "Arrive",
          body: "The opener arrives 45 minutes before the posted open. Unlock both doors, disarm the alarm, lights on, HVAC to 70°F. If the alarm was already unset, text the shift manager before you start prep."
        },
        {
          id: "machines",
          heading: "Machines and dough",
          body: "Turn the espresso machine on and give the steam boiler about 20 minutes. Set the deck oven to 375°F (190°C). Check overnight brioche: it should look nearly doubled, not collapsed. Do not put cold dough straight into the oven."
        },
        {
          id: "food",
          heading: "Before the sign goes on",
          body: "Walk-in and line cold wells must read 41°F (5°C) or below before any food is sold. Pesto and tuna need a date and an allergen label. The open sign goes on only after the first espresso tastes right and the case is stocked. A dark sign is better than a bad first cup."
        }
      ],
      replies: [
        {
          all: ["open", "cafe"],
          section: "Before the sign goes on",
          say: "Arrive 45 minutes before open. Disarm, lights, HVAC to 70°F, espresso machine on (about 20 minutes), deck oven at 375°F, overnight brioche checked. Cold wells must be 41°F or below before food is sold. The open sign waits until the first espresso tastes right and the case is stocked."
        }
      ],
      facts: [
        {
          prompt: "When does the opener arrive?",
          correct: "45 minutes before the posted open",
          wrong: ["Right at open", "Two hours before, unpaid", "Whenever the first guest knocks"]
        },
        {
          prompt: "When does the open sign go on?",
          correct: "After the first espresso tastes right and the case is stocked, with cold wells at 41°F or below",
          wrong: ["As soon as the door is unlocked", "When the playlist starts", "At 7:00 even if the boiler is cold"]
        }
      ]
    },
    {
      id: "sop-mid",
      title: "Mid-shift line reset",
      category: "procedure",
      updated: "Nov 12, 2026",
      owner: "Priya Shah",
      keywords: ["mid shift", "mid-shift", "line reset", "2 pm reset", "fifo pastry"],
      allergen: false,
      safety: false,
      sections: [
        {
          id: "reset",
          heading: "The 2:00 pm reset",
          body: "At 2:00 pm wipe the line and change the sanitizer bucket. Fill the temperature log: cold at or below 41°F (5°C), soup at or above 135°F (57°C). Rotate pastry FIFO and pull anything dried or unlabeled."
        },
        {
          id: "coffee",
          heading: "Coffee and restock",
          body: "Dump brewed coffee older than 30 minutes and brew a fresh batch. Restock brioche and pesto from the walk-in and read the pesto date before it goes back on the line."
        },
        {
          id: "coverage",
          heading: "Coverage",
          body: "Do not leave one person alone on the line from 12:00 to 1:30 or from 5:30 to 7:00. If a break would do that, move the break. Write the coverage on the shift note."
        }
      ],
      replies: [
        {
          all: ["mid", "reset"],
          section: "The 2:00 pm reset",
          say: "At 2:00 pm wipe the line, change the sanitizer, and fill the temperature log (cold ≤41°F, soup ≥135°F). Rotate pastry FIFO, dump coffee older than 30 minutes, and restock brioche and pesto after checking the pesto date."
        },
        {
          all: ["coffee"],
          section: "Coffee and restock",
          say: "Brewed coffee older than 30 minutes gets dumped. Brew a fresh batch. This is part of the 2:00 pm reset and any time you catch an old urn."
        }
      ],
      facts: [
        {
          prompt: "When is the line reset, and what temps get logged?",
          correct: "2:00 pm. Cold at or below 41°F and soup at or above 135°F.",
          wrong: ["Only at close", "Whenever someone remembers", "Noon, and only the espresso boiler"]
        },
        {
          prompt: "How old can brewed coffee be?",
          correct: "30 minutes, then dump it and brew fresh",
          wrong: ["All day if the urn is on", "Two hours", "Until the urn is empty"]
        }
      ]
    },
    {
      id: "sop-close",
      title: "Closing the cafe",
      category: "procedure",
      updated: "Nov 28, 2026",
      owner: "Luis Ortega",
      keywords: ["closing the cafe", "close the cafe", "last call", "backflush", "lock up"],
      allergen: false,
      safety: true,
      sections: [
        {
          id: "last",
          heading: "Last orders",
          body: "Last espresso and food orders are 15 minutes before the posted close. Start the close list then, not after the lights are already half off. Guests already seated can finish. Do not fire a new ticket after last call."
        },
        {
          id: "cool",
          heading: "Cooling soup",
          body: "Cool soup in two stages: from 135°F to 70°F (57°C to 21°C) within 2 hours, then from 70°F to 41°F (21°C to 5°C) within 4 more hours. Label and date the container. Take a photo of that label for the close list. Anything that misses the window is discarded, not saved for tomorrow."
        },
        {
          id: "shut",
          heading: "Machines, case, doors",
          body: "Backflush the espresso machine, wipe the steam wand, and empty the knock box. Clear the pastry case, or label and date anything honestly held for the next morning. Floors, restroom, trash, recycling. Lock both doors, set the alarm, and note any photo proof that is missing so the manager sees it."
        }
      ],
      replies: [
        {
          all: ["close", "cafe"],
          section: "Machines, case, doors",
          say: "Last orders are 15 minutes before posted close. Cool soup in two stages (135°F to 70°F within 2 hours, then to 41°F within 4 more hours) and photograph the label. Backflush, wipe the wand, empty the knock box, clear or label the case, then lock both doors and set the alarm."
        },
        {
          all: ["cool", "soup"],
          section: "Cooling soup",
          say: "Cool soup from 135°F to 70°F within 2 hours, then from 70°F to 41°F within 4 more hours. Label, date, and photograph the label. If it misses the window, discard it."
        }
      ],
      facts: [
        {
          prompt: "What is the two-stage soup cool?",
          correct: "135°F to 70°F within 2 hours, then 70°F to 41°F within 4 more hours",
          wrong: ["Leave the kettle on low overnight", "Put a hot pot straight into a tall plastic quart", "Cool on the counter until morning"]
        },
        {
          prompt: "When is last call?",
          correct: "15 minutes before the posted close",
          wrong: ["At the posted close", "An hour before close", "Whenever the dining room looks quiet"]
        }
      ]
    },
    {
      id: "sop-espresso",
      title: "Espresso dial-in and milk steaming",
      category: "recipe",
      updated: "Dec 6, 2026",
      owner: "Sam Okonkwo",
      keywords: ["espresso", "dial in", "dial-in", "latte", "steam milk", "milk temperature", "cappuccino", "oat milk"],
      allergen: false,
      safety: false,
      sections: [
        {
          id: "dial",
          heading: "Dial-in",
          body: "Dose 18 g, yield 36 g, in 27–32 seconds. Taste it. If the shot is sour, grind finer or pull slightly longer. If it is bitter, grind coarser or cut it short. Write the grind setting on the dial tape when you change it."
        },
        {
          id: "milk",
          heading: "Milk",
          body: "Steam dairy milk for a latte to 140–150°F (60–65°C). Stop before 155°F (68°C). Stretch only while the milk is still cool, then spin to polish. Wipe and purge the steam wand after every pitcher. A wand left dirty is a close-item, not a style choice."
        },
        {
          id: "oat",
          heading: "Oat milk",
          body: "The oat milk we use is the gluten-free carton on the bottom shelf of the bar fridge. Steam it a little less airy than dairy. This sheet does not set the price of oat milk. If a guest asks about a charge, get the shift manager rather than inventing one."
        }
      ],
      replies: [
        {
          all: ["latte", "steam"],
          section: "Milk",
          say: "Steam milk for a latte to 140–150°F (60–65°C). Stop before 155°F (68°C). Wipe and purge the steam wand after every pitcher."
        },
        {
          all: ["steam", "milk"],
          section: "Milk",
          say: "Steam milk for a latte to 140–150°F (60–65°C). Never take it above 155°F (68°C). Wipe and purge the wand every time."
        },
        {
          all: ["espresso", "dial"],
          section: "Dial-in",
          say: "Dial in at 18 g in, 36 g out, 27–32 seconds. Sour: finer or slightly longer. Bitter: coarser or shorter. Taste before you open the bar."
        },
        {
          all: ["espresso"],
          section: "Dial-in",
          say: "Our espresso recipe is 18 g in, 36 g out, in 27–32 seconds. Taste the shot. Sour means finer or longer; bitter means coarser or shorter."
        },
        {
          all: ["oat"],
          section: "Oat milk",
          say: "Use the gluten-free oat milk carton on the bottom shelf of the bar fridge, with a little less air than dairy. This SOP does not set a weekend price. If a guest asks what we charge, get the shift manager."
        }
      ],
      facts: [
        {
          prompt: "What is the espresso recipe?",
          correct: "18 g in, 36 g out, 27–32 seconds",
          wrong: ["14 g in, 50 g out, about 15 seconds", "Whatever the grinder was left on", "A double shot timed only by eye"]
        },
        {
          prompt: "How hot do we steam milk for a latte?",
          correct: "140–150°F (60–65°C), and never above 155°F (68°C)",
          wrong: ["Until the pitcher is too hot to hold", "180°F so it stays warm longer", "Just to room temperature"]
        }
      ]
    },
    {
      id: "sop-turkey",
      title: "Turkey rye sandwich build",
      category: "recipe",
      updated: "Oct 30, 2026",
      owner: "Amina Diallo",
      keywords: ["turkey rye", "turkey sandwich", "rye sandwich", "sandwich build"],
      allergen: false,
      safety: false,
      sections: [
        {
          id: "build",
          heading: "Build",
          body: "Toast 2 slices of rye. 4 oz sliced turkey from the cold well, mustard, pickles, and greens. Pesto goes on only if the guest asks for it, and only after you have read the pesto allergen line to them. Turkey stays at 41°F (5°C) until it is on the bread. Build to order. Do not pre-build a stack for the rush."
        },
        {
          id: "allergens",
          heading: "Allergens on this sandwich",
          body: "The rye bread is wheat. The mustard is mustard. Turkey itself is not a wheat ingredient, but the sandwich is not gluten-free once it is on rye. If they want it without wheat, this build is the wrong recipe: get the manager rather than swapping in a random loaf."
        }
      ],
      replies: [
        {
          all: ["turkey"],
          section: "Build",
          say: "Turkey rye is 2 slices of toasted rye, 4 oz turkey, mustard, pickles, and greens. Pesto only if they ask, and only after you tell them it contains pine nuts and milk. Turkey stays at 41°F until it hits the bread. The rye is wheat."
        }
      ],
      facts: [
        {
          prompt: "What is on the turkey rye, by default?",
          correct: "Toasted rye, 4 oz turkey, mustard, pickles, and greens. No pesto unless the guest asks.",
          wrong: ["Pesto, bacon, and a brioche bun", "Turkey and mayonnaise on sourdough", "A pre-made stack from the morning"]
        },
        {
          prompt: "Is the turkey rye gluten-free?",
          correct: "No. The rye bread is wheat.",
          wrong: ["Yes, rye is not wheat", "Yes, if you scrape off the mustard", "Only the turkey matters, not the bread"]
        }
      ]
    },
    {
      id: "sop-soup",
      title: "Tomato basil soup holding",
      category: "procedure",
      updated: "Nov 4, 2026",
      owner: "Amina Diallo",
      keywords: ["tomato soup", "soup of the day", "soup holding", "reheat soup", "basil soup"],
      allergen: false,
      safety: true,
      sections: [
        {
          id: "kettle",
          heading: "What is in the kettle",
          body: "The standing soup is tomato basil. The kettle batch has no cream and no cheese. It is still cooked in a shared kitchen. Do not promise the bowl is allergen-free; point guests at the matrix and get a manager if their allergen is severe or unlisted."
        },
        {
          id: "hold",
          heading: "Hot hold and reheat",
          body: "Hot-hold soup at 135°F (57°C) or above and stir every 20 minutes. After service, cool it from 135°F to 70°F within 2 hours and from 70°F to 41°F within 4 more hours. Labeled soup keeps 3 days at 41°F (5°C). Reheat leftovers to 165°F (74°C) before they go back on hold."
        }
      ],
      replies: [
        {
          all: ["soup"],
          section: "Hot hold and reheat",
          say: "Hot-hold tomato basil soup at 135°F (57°C) or above and stir every 20 minutes. Cool it from 135°F to 70°F within 2 hours, then to 41°F within 4 more hours. Labeled soup keeps 3 days at 41°F. Reheat to 165°F (74°C) before it returns to the line. The kettle has no cream, but this is a shared kitchen."
        }
      ],
      facts: [
        {
          prompt: "How long does labeled tomato soup keep, and how hot is the reheat?",
          correct: "3 days at 41°F. Reheat to 165°F before it goes back on hold.",
          wrong: ["A week in the kettle", "Until it smells off", "Reheat until warm to the touch"]
        },
        {
          prompt: "What is the hot-hold temperature for soup?",
          correct: "135°F (57°C) or above, stirred every 20 minutes",
          wrong: ["100°F so it does not scorch", "Just below a simmer with the lid off", "Room temperature if it is selling fast"]
        }
      ]
    },
    {
      id: "sop-cash",
      title: "Cash drawer, float, and comps",
      category: "procedure",
      updated: "Oct 14, 2026",
      owner: "Maya Chen",
      keywords: ["cash drawer", "opening float", "comp slip", "register", "count the drawer"],
      allergen: false,
      safety: false,
      sections: [
        {
          id: "float",
          heading: "Float",
          body: "The opening float is $200. Two people count it, and both initial the slip. The same two-person count happens at close. A drawer that was opened alone gets recounted with the shift manager before the next shift starts."
        },
        {
          id: "comp",
          heading: "Comps",
          body: "You may remake a drink you personally got wrong. Anything beyond a drip coffee or a single cookie needs the shift manager before you take it off the check. Write the reason on the comp slip. Do not use the comp key to settle a question you are unsure about."
        }
      ],
      replies: [
        {
          all: ["comp"],
          section: "Comps",
          say: "You can remake a drink you got wrong. Anything beyond a drip coffee or a single cookie needs the shift manager first. Write the reason on the comp slip. The opening float is $200, counted by two people."
        },
        {
          all: ["float"],
          section: "Float",
          say: "The opening float is $200, counted by two people who both initial the slip. Close is the same two-person count."
        }
      ],
      facts: [
        {
          prompt: "What is the opening float, and who counts it?",
          correct: "$200, counted by two people who both initial the slip",
          wrong: ["$50, counted by whoever opens", "$200, counted alone if you are in a hurry", "Whatever was left last night, uncounted"]
        },
        {
          prompt: "When do you need a manager before comping?",
          correct: "For anything beyond a drip coffee or a single cookie",
          wrong: ["Never, the comp key is open to everyone", "Only for checks over $100", "Only if the guest asks twice"]
        }
      ]
    },
    {
      id: "sop-guest",
      title: "Guest recovery",
      category: "procedure",
      updated: "Sep 30, 2026",
      owner: "Priya Shah",
      keywords: ["guest recovery", "wrong order", "unhappy guest", "remake", "complaint"],
      allergen: false,
      safety: false,
      sections: [
        {
          id: "listen",
          heading: "Listen, then fix one item",
          body: "Listen without arguing and without blaming the last shift. Apologize for the miss, then remake the item or refund that one item. If they want more than that, get the shift manager. Write a line in the shift note so the same miss is not a surprise at close."
        },
        {
          id: "allergy",
          heading: "Allergy incidents",
          body: "If a guest says a dish made them sick or contained an allergen they asked to avoid, stop service of that item, keep the plate, and get the shift manager now. Do not say it is probably fine. Do not drop the plate in the dish pit before a manager has seen it."
        }
      ],
      replies: [
        {
          all: ["wrong", "order"],
          section: "Listen, then fix one item",
          say: "Listen, don't argue, and don't blame the last shift. Remake or refund the one item. If they want more than that, get the shift manager and write it in the shift note."
        },
        {
          all: ["complaint"],
          section: "Listen, then fix one item",
          say: "Apologize, remake or refund the one item, and get the shift manager if they want anything beyond that. If the complaint is an allergen, stop, keep the plate, and get the manager immediately. Never say it is probably fine."
        },
        {
          all: ["guest", "unhappy"],
          section: "Listen, then fix one item",
          say: "Listen without arguing. Remake or refund the one missed item. Anything beyond that goes to the shift manager. Allergen incidents: keep the plate and get the manager now."
        }
      ],
      facts: [
        {
          prompt: "What can you fix on your own when an order is wrong?",
          correct: "Remake or refund that one item. Anything more needs the shift manager.",
          wrong: ["Comp the whole table", "Argue if the guest is mistaken", "Offer a standing discount for next time"]
        },
        {
          prompt: "What do you do in an allergen incident?",
          correct: "Stop service of that item, keep the plate, and get the shift manager immediately",
          wrong: ["Apologize and bus the plate so the table can reset", "Tell them it is probably fine", "Wait until close to mention it"]
        }
      ]
    },
    {
      id: "sop-hire",
      title: "New hire first seven shifts",
      category: "procedure",
      updated: "Dec 8, 2026",
      owner: "Maya Chen",
      keywords: ["new hire", "first week", "onboarding shifts", "seven shifts", "solo line"],
      allergen: false,
      safety: false,
      sections: [
        {
          id: "shift1",
          heading: "Shift 1",
          body: "Shadow only. Handwashing, the allergen matrix, and where the manager is. No solo time on the line and no solo close. Read the pesto sheet out loud with the manager before the shift ends."
        },
        {
          id: "midweek",
          heading: "Shifts 2 through 5",
          body: "Shifts 2 and 3 are espresso dial-in beside a barista. Shifts 4 and 5 are sandwich build and line temperatures beside a cook. Quizzes for handwashing, allergens, and cold holding have to be passed before you sell food without someone beside you."
        },
        {
          id: "signoff",
          heading: "Shifts 6 and 7",
          body: "Run an open or a close with the shift manager signing the list. A new hire does not lock up alone. If a quiz on the new-hire path is still open, say so at the start of the shift rather than skipping it."
        }
      ],
      replies: [
        {
          all: ["new", "hire"],
          section: "Shift 1",
          say: "Shift 1 is a shadow: handwashing, the allergen matrix, and no solo line. Shifts 2–3 are espresso beside a barista. Shifts 4–5 are sandwiches and temperatures. Pass the handwashing, allergen, and cold-holding quizzes before selling food alone. Shifts 6–7 are an open or a close with a manager. New hires do not lock up alone."
        }
      ],
      facts: [
        {
          prompt: "What is shift 1 for a new hire?",
          correct: "Shadow only: handwashing, allergen matrix, no solo line and no solo close",
          wrong: ["Open the cafe alone to see if they can handle it", "Run the register and the line together", "Close and set the alarm"]
        },
        {
          prompt: "Which quizzes are required before selling food alone?",
          correct: "Handwashing, allergens, and cold holding",
          wrong: ["Only the espresso dial-in", "None, shadowing is enough", "The cash drawer quiz only"]
        }
      ]
    },
    {
      id: "sop-sourdough",
      title: "Country sourdough loaf",
      category: "recipe",
      updated: "Nov 21, 2026",
      owner: "Elena Voss",
      keywords: ["sourdough", "country loaf", "levain", "cold proof", "dutch oven"],
      allergen: false,
      safety: false,
      sections: [
        {
          id: "levain",
          heading: "Levain",
          body: "Build the levain at 20% inoculation. It is ripe in 4–5 hours at 78°F (26°C): domed, bubbly, and just starting to fall at the center. A levain that already collapsed gets noted and usually restarted, not baked anyway."
        },
        {
          id: "bulk",
          heading: "Bulk and cold proof",
          body: "Bulk ferment about 4 hours with 3 folds. Then shape and cold-proof 12–14 hours at 38–40°F (3–4°C). This is a wheat loaf. It is not a gluten-free bread."
        },
        {
          id: "bake",
          heading: "Bake",
          body: "Bake in a Dutch oven at 475°F (246°C), covered 20 minutes, then uncovered 18–22 minutes to a deep chestnut crust. Cool at least an hour before slicing for the case. This sheet covers the bake, not a price for leftover loaves."
        }
      ],
      replies: [
        {
          all: ["sourdough", "proof"],
          section: "Bulk and cold proof",
          say: "Cold-proof the country sourdough for 12–14 hours at 38–40°F (3–4°C) after a bulk of about 4 hours with 3 folds. The levain before that is 20% inoculation, ripe in 4–5 hours at 78°F. It is a wheat loaf."
        },
        {
          all: ["sourdough"],
          section: "Bake",
          say: "Country sourdough bakes in a Dutch oven at 475°F (246°C): 20 minutes covered, then 18–22 minutes uncovered. Cold proof is 12–14 hours at 38–40°F. The loaf is wheat. Pricing for leftover loaves is not in this SOP."
        }
      ],
      facts: [
        {
          prompt: "How long is the sourdough cold proof?",
          correct: "12–14 hours at 38–40°F (3–4°C)",
          wrong: ["45–60 minutes at room temperature", "One hour in the deck oven", "Until the next Saturday"]
        },
        {
          prompt: "What is the country loaf bake?",
          correct: "475°F Dutch oven, 20 minutes covered, then 18–22 minutes uncovered",
          wrong: ["375°F for 14 minutes like the brioche", "Broiler for 5 minutes", "Uncovered the whole time at 350°F"]
        }
      ]
    }
  ];

  var matrix = [
    {
      id: "mx-pesto",
      item: "Basil pesto",
      contains: "Tree nuts (pine nuts), Milk (Parmesan)",
      notes: "Not a nut-free sauce. Nut-free swap is the olive-herb oil. Hold at 41°F, 3 days."
    },
    {
      id: "mx-oil",
      item: "Olive-herb oil",
      contains: "None of the big 9",
      notes: "Nut-free alternative to pesto. Contains garlic, which is not a major allergen. Shared kitchen."
    },
    {
      id: "mx-brioche",
      item: "Brioche bun",
      contains: "Wheat, Egg, Milk",
      notes: "Proof 45–60 minutes at 75–78°F. Baked at 375°F."
    },
    {
      id: "mx-sour",
      item: "Country sourdough",
      contains: "Wheat",
      notes: "Not gluten-free. Cold proof 12–14 hours."
    },
    {
      id: "mx-turkey",
      item: "Turkey rye",
      contains: "Wheat (rye bread), Mustard",
      notes: "4 oz turkey, no pesto unless the guest asks. Asking means they also hear the pine-nut and milk line."
    },
    {
      id: "mx-tuna",
      item: "Tuna salad",
      contains: "Fish, Egg, Soy",
      notes: "Cold-hold at 41°F. Served on sourdough, the plate also contains wheat."
    },
    {
      id: "mx-soup",
      item: "Tomato basil soup",
      contains: "None in the kettle",
      notes: "No cream and no cheese in the kettle. Shared kitchen. Hot-hold at 135°F or above."
    },
    {
      id: "mx-latte",
      item: "Latte (dairy milk)",
      contains: "Milk",
      notes: "Steam to 140–150°F. Never above 155°F."
    },
    {
      id: "mx-oat",
      item: "Oat milk drink",
      contains: "None of the big 9 in the gluten-free carton",
      notes: "Bottom shelf of the bar fridge. Shared kitchen. Price questions go to the shift manager."
    }
  ];

  var templates = {
    opening: [
      { id: "op-alarm", text: "Unlock both doors and disarm the alarm", detail: "If the alarm was already off, text the shift manager before prep.", photo: false },
      { id: "op-hvac", text: "Lights on, HVAC to 70°F, playlist at speaking volume", detail: "Guests should be able to hear the person at the register.", photo: false },
      { id: "op-espresso", text: "Espresso machine on, steam boiler heating", detail: "Plan on about 20 minutes before the first real cup.", photo: false },
      { id: "op-oven", text: "Deck oven set to 375°F", detail: "Photo of the deck readout.", photo: true },
      { id: "op-temps", text: "Walk-in and line cold wells at 41°F or below", detail: "Photo of each thermometer before any food is sold.", photo: true },
      { id: "op-brioche", text: "Overnight brioche checked", detail: "Nearly doubled, not collapsed, and not proofed on the oven.", photo: false },
      { id: "op-labels", text: "Pesto and tuna labeled with date and allergens", detail: "Discard anything older than 3 days. Do not taste it to decide.", photo: false },
      { id: "op-sign", text: "Open sign on only after the first espresso tastes right and the case is stocked", detail: "A dark sign is better than a bad first cup.", photo: false }
    ],
    mid: [
      { id: "mid-wipe", text: "2:00 pm line wipe-down and fresh sanitizer bucket", detail: "Reset before the afternoon lull fills back up.", photo: false },
      { id: "mid-temps", text: "Temperature log filled: cold ≤41°F, soup ≥135°F", detail: "Photo of the log. Do not backfill a number you did not read.", photo: true },
      { id: "mid-fifo", text: "Pastry rotated FIFO", detail: "Pull anything dried or unlabeled.", photo: false },
      { id: "mid-coffee", text: "Brewed coffee older than 30 minutes replaced", detail: "Dump the urn and brew fresh.", photo: false },
      { id: "mid-restock", text: "Brioche and pesto restocked; pesto date checked", detail: "Undated pesto does not go back out.", photo: false },
      { id: "mid-line", text: "Rush coverage set so the line is not solo", detail: "Protect 12:00–1:30 and 5:30–7:00.", photo: false }
    ],
    closing: [
      { id: "cl-last", text: "Last espresso and food orders 15 minutes before posted close", detail: "Guests already seated can finish. Do not fire a new ticket.", photo: false },
      { id: "cl-soup", text: "Soup cooled in two stages, labeled and dated", detail: "135°F to 70°F in 2 hours, then to 41°F in 4 more. Photo of the label.", photo: true },
      { id: "cl-machine", text: "Espresso machine backflushed, wand wiped, knock box emptied", detail: "A dirty wand is a missed close item.", photo: false },
      { id: "cl-case", text: "Pastry case cleared, or anything held for tomorrow labeled and dated", detail: "This is labeling, not a discount decision.", photo: false },
      { id: "cl-clean", text: "Floors, restroom, trash, and recycling done", detail: "Both restrooms, not only the one guests used last.", photo: false },
      { id: "cl-lock", text: "Both doors locked and alarm set", detail: "Note any missing photo proof for the manager. New hires do not lock up alone.", photo: false }
    ]
  };

  var staff = [
    { id: "st-maya", name: "Maya Chen", role: "Owner", locationId: "all", kind: "owner" },
    { id: "st-luis", name: "Luis Ortega", role: "Shift manager", locationId: "loc-maple", kind: "manager" },
    { id: "st-priya", name: "Priya Shah", role: "Shift manager", locationId: "loc-river", kind: "manager" },
    { id: "st-elena", name: "Elena Voss", role: "Baker", locationId: "loc-maple", kind: "crew" },
    { id: "st-amina", name: "Amina Diallo", role: "Line cook", locationId: "loc-river", kind: "crew" },
    { id: "st-sam", name: "Sam Okonkwo", role: "Barista", locationId: "loc-maple", kind: "crew" },
    { id: "st-jonah", name: "Jonah Hale", role: "Barista", locationId: "loc-river", kind: "new", startedDaysAgo: 12 },
    { id: "st-chris", name: "Chris Nguyen", role: "Counter", locationId: "loc-maple", kind: "new", startedDaysAgo: 3 }
  ];

  var script = [
    { text: "How long do we proof the brioche?", channel: "whatsapp", staffId: "st-sam", locationId: "loc-maple", daysAgo: 6 },
    { text: "Does the pesto have nuts?", channel: "sms", staffId: "st-jonah", locationId: "loc-river", daysAgo: 6 },
    { text: "What's the handwashing rule?", channel: "slack", staffId: "st-chris", locationId: "loc-maple", daysAgo: 5 },
    { text: "How long do we proof the brioche?", channel: "whatsapp", staffId: "st-elena", locationId: "loc-maple", daysAgo: 5 },
    { text: "What's the guest wifi password?", channel: "sms", staffId: "st-sam", locationId: "loc-maple", daysAgo: 4 },
    { text: "What temperature do we cold-hold tuna salad?", channel: "whatsapp", staffId: "st-amina", locationId: "loc-river", daysAgo: 4 },
    { text: "How hot should a latte be steamed?", channel: "slack", staffId: "st-jonah", locationId: "loc-river", daysAgo: 3 },
    { text: "How long do we proof the brioche?", channel: "whatsapp", staffId: "st-chris", locationId: "loc-maple", daysAgo: 3 },
    { text: "Does the pesto have nuts?", channel: "sms", staffId: "st-amina", locationId: "loc-river", daysAgo: 2 },
    { text: "Can we sell day-old sourdough at half off?", channel: "slack", staffId: "st-elena", locationId: "loc-maple", daysAgo: 2 },
    { text: "What do we do to open the cafe?", channel: "whatsapp", staffId: "st-chris", locationId: "loc-maple", daysAgo: 1 },
    { text: "Do we cater office boxes on Sundays?", channel: "sms", staffId: "st-maya", locationId: "loc-maple", daysAgo: 1 },
    { text: "How long do we proof the brioche?", channel: "whatsapp", staffId: "st-jonah", locationId: "loc-river", daysAgo: 0 },
    { text: "Does the pesto have nuts?", channel: "whatsapp", staffId: "st-jonah", locationId: "loc-river", daysAgo: 0 },
    { text: "What's the guest wifi password?", channel: "sms", staffId: "st-sam", locationId: "loc-maple", daysAgo: 0 },
    { text: "How long do we proof the brioche?", channel: "slack", staffId: "st-elena", locationId: "loc-maple", daysAgo: 0 }
  ];

  function base() {
    return {
      version: 1,
      brand: {
        name: "Hearth & Rye",
        kind: "Neighborhood bakery-cafe",
        city: "Portland",
        fictional: true
      },
      locations: [
        { id: "loc-maple", name: "Maple Street", city: "Portland" },
        { id: "loc-river", name: "River Market", city: "Portland" }
      ],
      path: PATH.slice(),
      sops: JSON.parse(JSON.stringify(sops)),
      matrix: JSON.parse(JSON.stringify(matrix)),
      templates: JSON.parse(JSON.stringify(templates)),
      staff: JSON.parse(JSON.stringify(staff)),
      script: JSON.parse(JSON.stringify(script)),
      channels: {
        whatsapp: true,
        sms: true,
        slack: true
      },
      askerId: "st-jonah",
      locationId: "loc-river"
    };
  }

  return { base: base, PATH: PATH };
});
