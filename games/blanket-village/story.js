const STORY = [
  { id: 'wind', title: 'The Night the Wind Blew', when: () => true, lines: [
    ['win', 'There was once a small village on top of a fluffy blanket.'],
    ['win', 'One night a great wind burst in. The startled friends turned to stone and scattered into pieces.'],
    ['dan', 'Yaaawn… who’s there? Oh, you must be new.', 'ok'],
    ['dan', 'If you help our guests, you’ll find our friends’ pieces one by one.', 'worry'],
    ['dan', 'You know how to merge things, right? Then I’ll just rest my eyes a little… zzz.', 'ok']] },
  { id: 'piece', title: 'The First Piece', when: s => s.stage >= 2, lines: [
    ['dan', 'You found a piece already? It must belong to one of our friends!', 'happy'],
    ['dan', 'Linty scares easily, and Solo was always looking for someone.', 'worry'],
    ['dan', 'Take your time choosing who to wake first. They’ll both wait for you.', 'ok']] },
  { id: 'dust', title: 'Dust with Nowhere to Sleep', when: s => s.stage >= 2, lines: [
    ['dust', 'Zzz… zzz…', 'sleep'],
    ['dan', 'A dust bunny. They keep rolling in ever since that wind.', 'worry'],
    ['dust', 'Oh! Sorry… I had nowhere to sleep.', 'awake'],
    ['dan', 'They’re not bad at all. Tinker next to one and it’ll hop out of the way.', 'ok']] },
  { id: 'awake', title: 'Mr. Button Can’t Sleep', when: s => s.stage >= 5, lines: [
    ['dan', 'Today I’m the guest. The truth is, I haven’t been sleeping lately.', 'worry'],
    ['win', 'Mr. Button, who was always dozing, just kept staring at the window.'],
    ['dan', 'If you make me something cozy, I think I could say what I’ve been putting off.', 'worry']] },
  { id: 'window', title: 'The Open Window', when: s => s.stage >= 6, lines: [
    ['dan', 'It was my turn to close the window that night. And I nodded off.', 'worry'],
    ['dan', 'I couldn’t face our friends, so since then I’ve only pretended to sleep.', 'worry'],
    ['win', 'Mr. Button held out the Face piece he had been hiding.'],
    ['dan', 'My heart feels fluffy again now that I’ve told you. Thank you.', 'happy']] },
  { id: 'snack', title: 'Midnight Snacks', when: s => s.stage >= 2, lines: [
    ['dan', 'Say… aren’t you a little hungry?', 'happy'],
    ['dan', 'The dust bunnies’ tummies were rumbling, so I set up a snack cupboard!', 'ok'],
    ['dust', 'Snacks?! Where, where?', 'awake'],
    ['dan', 'Merge two Milks to make a Pudding. Check the orders and pick where to draw from.', 'wow']] },
  { id: 'ring', title: 'Round and Round', when: s => s.stage >= 7, lines: [
    ['dan', 'I was tidying the shed and found more of our friends in pieces!', 'happy'],
    ['dan', 'I put them on a turntable so you can see each one. Give it a spin with your finger.', 'ok'],
    ['dust', 'Wow, I want a ride too!', 'awake'],
    ['dan', 'The ones under covers are still fast asleep. You’ll meet them as you clear stages.', 'ok']] },
  { id: 'bopu', title: 'Linty Opens Its Eyes', when: (s, done) => done('bopu'), lines: [
    ['bopu', 'Eek! …Huh? I’m not stiff anymore!', 'wow'],
    ['bopu', 'I kept my eyes shut because I was scared, but someone kept bringing my pieces. It was you.', 'happy'],
    ['bopu', 'I saw it that night. A single sock flying out the window.', 'worry']] },
  { id: 'jjak', title: 'Solo Opens Its Eyes', when: (s, done) => done('jjak'), lines: [
    ['jjak', 'I’m home! Oh, I’ve been here the whole time, haven’t I?', 'happy'],
    ['jjak', 'The wind carried off my other half. I froze while I was reaching for it.', 'worry'],
    ['jjak', 'But it’s okay. You found all my pieces, so why not my other half?', 'happy']] },
  { id: 'shut', title: 'The Night We Closed the Window', when: (s, done) => done('bopu') && done('jjak'), lines: [
    ['dan', 'I have something to tell everyone. I’m the one who left the window open.', 'worry'],
    ['bopu', 'We knew. You kept saying sorry in your sleep, Mr. Button.', 'happy'],
    ['jjak', 'Then let’s all close it together tonight!', 'happy'],
    ['shut', 'Click. For the first time in a long while, a quiet night came to Blanket Village.'],
    ['dust', 'Um… can we sleep here too?', 'awake'],
    ['dan', 'Of course. It’s a big blanket. Yaaawn… I’ll really sleep this time.', 'ok'],
    ['shut', 'A little letter was stuck in the window frame. “It’s warm in the drawer. See you soon. Your other half.”']] },
  { id: 'kkul', title: 'Snoozy Opens Its Eyes', when: (s, done) => done('kkul'), lines: [
    ['kkul', 'Zzz… huh? Is it morning already?', 'sleep'],
    ['kkul', 'In my dream everyone was calling my name. So I wasn’t scared at all.', 'happy'],
    ['dan', 'Nice to meet you! Shall we be nap buddies?', 'happy']] },
  { id: 'dal', title: 'Maca Opens Its Eyes', when: (s, done) => done('dal'), lines: [
    ['dal', 'Hi! I know we just met, but do you want half of this?', 'happy'],
    ['dal', 'What I missed most while I was stone was having someone to share with.', 'worry'],
    ['dal', 'From now on it’s half and half every day. Promise!', 'happy']] },
  { id: 'hoho', title: 'Hoho Opens Its Eyes', when: (s, done) => done('hoho'), lines: [
    ['hoho', 'Hoho, you must all have been so cold.', 'happy'],
    ['hoho', 'The night the wind blew, I was pouring tea for the shivering dust bunnies when I froze.', 'ok'],
    ['dust', 'That warm thing back then… it was you!', 'awake']] },
  { id: 'byul', title: 'Wishy Opens Its Eyes', when: (s, done) => done('byul'), lines: [
    ['byul', 'I’m a star who gathers wishes every night.', 'ok'],
    ['byul', 'Every wish I gathered that night was the same. “Please let us all be together again.”', 'worry'],
    ['byul', 'Look, it’s really coming true!', 'happy']] },
  { id: 'case1', title: 'Case 1: The Missing Half', when: s => s.stage >= 7, lines: [
    ['jjak', 'I found an old bag in the storeroom. It’s a detective bag!', 'wow'],
    ['dan', 'There may still be clues left from that windy night.', 'worry'],
    ['jjak', 'Let’s find out where my other half went.', 'happy'],
    ['dan', 'Start by merging the scraps. Tell me as soon as you find a key!', 'ok']] },
  { id: 'case2', title: 'Case 2: A Key to Nothing', when: s => s.meta?.items?.includes(63), lines: [
    ['dan', 'This key doesn’t fit a single door in our village.', 'worry'],
    ['dust', 'Sniff sniff… I know that smell. It’s a drawer!', 'awake'],
    ['jjak', 'A drawer? The letter from my other half said it’s warm in the drawer!', 'wow'],
    ['dan', 'There’s a tiny mark on the key. Could a magnifier tell us what it is?', 'ok']] },
  { id: 'case3', title: 'Case 3: Yarn Footprints', when: s => s.meta?.items?.includes(64), lines: [
    ['bopu', 'Eek, footprints! But… they’re fluffy?', 'wow'],
    ['dan', 'Under the magnifier, they’re red yarn prints, all the way from the window to the wardrobe.', 'worry'],
    ['jjak', 'My other half has red yarn around its ankle!', 'wow'],
    ['dan', 'Then it wasn’t blown away. It walked to the wardrobe on its own.', 'ok']] },
  { id: 'case4', title: 'Case 4: The Hat’s Deduction', when: s => s.meta?.items?.includes(66), lines: [
    ['dan', 'This hat makes my mind sparkle. The culprit is… not the wind!', 'happy'],
    ['dust', 'Actually… we saw it. We were shivering, and a sock hid us in the wardrobe.', 'awake'],
    ['bopu', 'So your other half stayed behind to look after them.', 'happy'],
    ['jjak', 'That’s my other half, all right. Now we just need to open that drawer.', 'happy']] },
  { id: 'case5', title: 'Case 5: The Secret Box', when: s => s.meta?.items?.includes(67), lines: [
    ['win', 'The secret box opened, and a little drawer slid out.'],
    ['jjak', '…Found you! You really were here!', 'wow'],
    ['dust', 'This sock kept us all warm. Thank you.', 'awake'],
    ['dan', 'Case closed! Tonight will be the coziest night Blanket Village has ever had.', 'happy'],
    ['shut', 'A pair at last, the socks fell asleep side by side that night.']] },
];
const UNLOCK = {
  bag: { at: 2, name: 'Piece bag', text: 'Keep the pieces you find, then place or stack them on statues' },
  attend: { at: 2, name: 'Daily gift', text: 'Get a gift once a day' },
  tale: { at: 2, name: 'Stories', text: 'Read past stories again' },
  mission: { at: 3, name: 'Today’s tasks', text: 'Three small tasks a day for gold' },
  shop: { at: 4, name: 'Mr. Button’s shop', text: 'Buy helpers with gold. You already have one of each' },
  gacha: { at: 4, name: 'Capsule machine', text: 'Spend gold on statue pieces. Spares let you upgrade' },
  decor: { at: 5, name: 'Decorate', text: 'Build new decorations with gold' },
  snack: { at: 2, name: 'Snack Cupboard', text: 'Sweet items, from milk to a tiered cake', pic: 211 },
  garden: { at: 3, name: 'Flower Pot', text: 'Grow a seed all the way to a flower cart', pic: 221 },
  boost: { at: 6, name: 'Double energy', text: 'Spend 2 energy to draw items one level higher', pic: 82 },
  teatime: { at: 4, name: 'Tea time items', text: 'The Snack Cupboard now gives tea leaves too', pic: 35 },
  crate: { at: 5, name: 'Tinker Crate', text: 'Tinkering items, from screws to a robot', pic: 231 },
  jewel: { at: 6, name: 'Jewels', text: 'The Tinker Crate now gives pebbles too. Polish them into a crown!', pic: 57 },
  clue: { at: 7, name: 'Detective Bag', text: 'Merge clues to solve the mystery of the missing sock', pic: 241 },
  night: { at: 8, name: 'Night sky items', text: 'The Detective Bag now gives stardust too', pic: 77 },
  album: { at: 6, name: 'Album', text: 'Collect the items and guests you meet' },
  goals: { at: 7, name: 'Achievements', text: 'Big gifts for keeping at it' },
};
