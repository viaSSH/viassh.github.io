/* Card, perk and rule texts in English. Numbers live in ../engine.js; "{}" is filled with the card's own bonus, in tens of dollars. */
"use strict";
{
  const put = (to, text) => Object.entries(text).forEach(([k, [n, d]]) => Object.assign(to[k], d ? { n, d } : { n }));
  put(CARDS, {
    coffee: ["Cup of coffee"], halfday: ["Half day off"],
    mate: ["Work bestie", "+${}0 for each work bestie already flipped today"],
    passion: ["On fire", "+${}0 for each stress you have right now"],
    deadline: ["Deadline power", "+${}0 for each card flipped today"],
    praise: ["Surprise compliment", "Your next card pays triple"],
    backup: ["Safety net", "Blocks the next stress once"],
    focus: ["Locked in", "+${}0 if your stress is half full or more"],
    grow: ["Leveling up", "Pays ${}0 more every time it shows up"],
    calm: ["Quiet afternoon", "+${}0 if the card before it gave no stress"],
    bonus: ["Surprise bonus", "+30% of what you've made today"],
    tidy: ["Inbox cleanup", "Removes the worst task left today"],
    solid: ["Solid gig"]
  });
  put(PERKS, {
    iron: ["Nerves of steel", "+1 stress slot"],
    early: ["Morning person", "First card of the day pays triple"],
    edge: ["Living on the edge", "Clock out with 1 stress slot left for +30%"],
    insure: ["Bounce back", "Keep 60% of the day's pay when you burn out"],
    tumble: ["Built different", "Once a day, 50% chance to survive a burnout"],
    fans: ["Well connected", "Choose from 4 cards instead of 3"],
    raise: ["Salary talk", "+$120 every time you clock out"],
    steady: ["Slow and steady", "Tasks with 1 stress pay double"]
  });
  put(DAYS, {
    payday: ["Payday", "every card pays $30 more"],
    monday: ["Monday", "start with 2 stress, but earn 1.4x"],
    quiet: ["The boss is away", "+2 stress slots"],
    rush: ["Rush day", "stressful tasks pay double"],
    friday: ["Friday", "+25% if you clock out without burning out"]
  });
  ["A meeting about meetings", "Fixing the new hire's mistake", "A \"quick favor\" from upstairs", "The task nobody wants"].forEach((n, i) => { DUTIES[i].n = n; });
  Object.assign(SAY, {
    easy: "Easy task", hard: "Hard task", boom: "Disaster", walk: "A breather",
    praise: "Tripled by the compliment!", shield: "Blocked by your safety net", tidy: "Removed: {}", tumble: "Built different. You held on!",
    clear: "Inbox zero! +25%", edge: "Living on the edge! +30%",
    styles: {
      clear: ["The Finisher", "Can't sleep until the to-do list hits zero"], burn: ["The Human Torch", "Has never once resisted \"one more\""],
      leave: ["The 5:00 Exit", "Leaves before the applause even starts"], cliff: ["The Cliff Dancer", "Stops with exactly one slot to spare"],
      safe: ["The Safe Driver", "Knows that nothing going wrong is the hard part"], even: ["The Realist", "Gets singed sometimes, mostly leaves on time"]
    }
  });
}
