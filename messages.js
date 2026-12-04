// Edit freely. Add or remove lines; keep the commas and quotes.
window.MESSAGES = {
  startupGreeting: "bubble",  // "bubble" or "splash" (the old screen with jokes and picture questions)
  bubbleSeconds: 4,
  definitionCat: "img/win/8.jpg", // the picture of the cat "speaking" each definition
  hintCat: "img/win/10.jpg",       // picture on the hint button and in hint bubbles
  maxHints: 2,                     // hints allowed per puzzle
  definitionSeconds: 5,            // how long a definition stays up
  winImages: 17,   // how many JPEGs are in img/win (named 1.jpg, 2.jpg, ...)
  lossImages: 17,  // how many JPEGs are in img/loss (named 1.jpg, 2.jpg, ...)
  quickWinMax: 3,          // wins in this many guesses or fewer get a bubble from quick.txt
  winStreakMax: 2,         // slower wins also get a bubble (from win.txt) while your win streak is 1 to this number
  greetings: {
    morning:   ["Good morning! Five letters stand between you and coffee.", "Rise and guess."],
    afternoon: ["Good afternoon! Time for a brain stretch.", "Lunch break? Perfect timing."],
    evening:   ["Good evening! Let's wind down with some words.", "Evening puzzler, welcome back."],
    night:     ["Still up? Just one more word.", "Late-night letters. Let's go."]
  },
  jokes: [
    "Why did the word go to therapy? It had too many unresolved letters.",
    "I told my vowels a joke. They said it was just A, E, I, O, 'U'.",
    "What's a wordle player's favorite snack? Grape... no, GRAPE. Green, obviously."
  ],
  // Question prompts: each option shows a small JPEG (put files in /img) and a reply.
  prompts: [
    { q: "What's fueling today's puzzle?",
      options: [
        { img: "img/coffee.jpg", label: "Coffee", reply: "Strong choice. Guess boldly." },
        { img: "img/tea.jpg",    label: "Tea",    reply: "Calm and collected. Nice." }
      ] },
    { q: "Pick a lucky companion.",
      options: [
        { img: "img/cat.jpg", label: "Cat", reply: "Cats always land on their feet. So will you." },
        { img: "img/dog.jpg", label: "Dog", reply: "Loyal and eager. Let's fetch that word." }
      ] }
  ],
  // {n} is replaced with the streak count.
  streak: ["{n} wins in a row. Keep it going!", "A {n}-game streak. Impressive."],
  win:  ["Nailed it!", "Brilliant.", "Look at you go."],
  lose: ["So close. The next one's yours.", "Tough word. On to the next."]
};
