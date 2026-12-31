// All the words. The three quotes are real, word for word. Everything else is written for this site.
const TEXT = {
  start: { cloth: ['hi rishika!!', 'i dressed this', 'website', 'myself'], h: 'I’m so sorry you had to see this.', p: 'You can touch the cloth. I wouldn’t.', go: 'What happened here?' },
  proof: { cloth: ['plz', 'send', 'help'], h: 'I did warn you.', quotes: [['me', 'mera fashion sense bhi kharab hai', '24 June'], ['me', 'Itne saare kapde hote hain🥀 Mujhe to naam tak nhi pata aadho ke', '25 June'], ['you', 'pata nhi phir bhi kam hi lagte hai mujhe toh', '25 June']], go: 'Move. Let me fix it.' },
  colour: { cloth: ['colour', 'first?'], h: 'Start with the colour.', p: 'Anything but this.' },
  print: { cloth: ['now the', 'print'], h: 'Now a print.', p: 'I thought purple waves were a safe choice.' },
  font: { cloth: ['Rishika', 'was here'], h: 'Give it better handwriting.', p: 'It’s all stitched, so choose something worth the thread.' },
  fit: { cloth: ['almost', 'there'], h: 'Last thing. It’s crooked.', p: 'Slide until it hangs straight. I honestly thought it was straight.' },
  done: { cloth: ['look what', 'you did'], h: s => `You fixed it in ${s}.`, p: 'I’ve been dressing myself for 18 years and it has never looked this good.', go: 'There’s more, sadly' },
  care: { h: 'Before you agree to anything, read the label.', name: 'SHASHWAT', made: '100% cotton brain. Made in Prayagraj.', rules: [
    ['hand', 'Handle with honesty. If it looks bad, say it looks bad.'], ['iron', 'Will wear whatever you pick. No complaints, no edits.'], ['bag', 'Carries every bag without being asked.'], ['sun', 'Daytime only. Back home by whatever time you say.'], ['no', 'Do not leave alone near a sale.'],
  ], go: 'Okay, take me to billing' },
  ask: { cloth: ['Rishika,', 'come on a', 'shopping date', 'with me?'], h: 'A real date. I’m asking properly.', p: 'You choose the place and dress me however you like. Then I get to find one thing for you, and you’re allowed to laugh at it.', yes: 'Yes, you need help', no: 'Not this time' },
  tag: { cloth: ['it’s', 'a date!'], h: 'You just made my whole year.', p: 'Where, when and what we eat, we’ll decide together. For now, here’s your official tag.', save: 'Save the tag', small: 'Valid whenever you’re ready' },
  no: { cloth: ['that’s', 'okay :)'], h: 'That’s completely okay.', p: 'Nothing changes between us. And you still made something beautiful, so keep it.', save: 'Save my cloth', back: 'Read the question again' },
};
// The bill. Quotes and dates are real. The first letters must spell DATE ME.
const BILL = { shop: 'Shashwat & Sons', lines: ['(there are no sons, it’s just me)', 'Cashier: Shashwat, very nervous'], first: 'Slide it, or tap here', skip: 'Skip to the total', total: ['TOTAL', '1 SHOPPING DATE'], h: 'Now read the first letters.', p: 'It’s on the bill, so it’s official. But I’d still like to ask you properly.', go: 'Then ask me',
  items: [
    ['DANCE VIDEO, LMUN 2025', '1 MEMORY', 'You were dancing. I was the one holding the camera.'],
    ['ALARM CLOCK, STUCK AT 2 AM', 'NO SLEEP', 'For every “good night” that was not the end of the chat.'],
    ['TINY SCOLDINGS, FAMILY PACK', 'DESERVED', '“tum kabhi toh positive socha Karo Bhai apne bare mein” You, 25 June'],
    ['ENERGY DRINK, COLD', 'NOTED', '“I luv red bull instead” You, 22 May'],
    ['MOMOS, FULL PLATE', 'OVERDUE', 'I said they’d be on me next time. That was 13 March.'],
    ['EMPTY SHOPPING BAG', 'ROOM FOR 2', 'This one is for us to fill.'],
  ] };
// What she's signing up for: [words on the cloth, title, small print, if she accepts, if she negotiates, what the cloth does]
const TERMS = [
  [['mood', 'swings'], 'Mood swings. A lot of them.', 'Mine. Sometimes three before lunch.', 'Brave. I’m so happy. Wait, no. Yes, happy.', 'Okay, I’ll send a weather report every morning.', 'mood'],
  [['seen', '10:42 pm'], 'No seen zone. No sent zonesss either.', 'If it says seen and nothing comes, I start writing sad poetry.', 'Thank you. The poetry was really bad.', 'Fine. You’re excused during boards. Only boards.', ''],
  [['daily', 'selfies'], 'Dailyyy selfiesssssss.', 'Yours when you feel like it. Mine whether you like it or not.', 'Deal. Bad hair days count double.', 'Okay, send your lunch instead. I’ll compliment the lunch.', ''],
  [['care:', 'unlimited'], 'Will care about you a lottt.', 'Includes “did you eat”, “did you sleep” and “text me when you reach”.', 'Good. Did you eat?', 'Can’t be reduced. It’s a factory setting.', ''],
  [['baccha', 'mode on'], 'Is a bit of a lovey-dovey baccha.', 'Don’t get surprised. That side isn’t public for everyone, duh.', 'Access granted. Total members: you.', 'I can hide it for about four minutes.', ''],
  [['knock', 'knock'], 'Might try to joke all the time.', 'Even now. Especially now.', 'You’re now legally required to laugh at one in five.', 'Final offer: only four jokes an hour.', 'flip'],
  [['smile', 'please :)'], 'Will try very, veryyy hard just to see you smile.', 'Evidence: this entire website.', 'It worked just now, didn’t it?', 'Sorry, this one isn’t negotiable. It’s the whole point.', ''],
  [['one more', 'rep'], 'Has started working out. Extensively.', 'You’re in a different league, so I’m taking the stairs.', 'My arms say thank you. They can’t lift anything else today.', 'My knees agree with you completely.', 'gym'],
];
const SIGN = { cloth: ['sign', 'here'], h: 'All eight, and you’re still here.', count: (a, n) => n === 0 ? 'You accepted everything. No questions. I’m a little worried about you.' : a === 0 ? 'You negotiated all eight. You should be the one doing commerce. Oh wait.' : `Accepted: ${a}. Negotiated: ${n}. Tough but fair.`, yours: 'And your one condition for me: you can change your mind whenever you want.', go: 'Sign it', skip: 'Skip the signature' };
const COLOURS = [ // name, cloth, print, stitching, room, what he says
  ['Maroon', '#7c1632', '#d9566b', '#ffe9d6', '#f2bcc0', 'Oh. That’s already an outfit.'],
  ['Bottle green', '#0e4a3a', '#3f9a72', '#ffe39a', '#a9dbc0', 'I would have called this “dark green” and been wrong.'],
  ['Haldi', '#f0a500', '#c8461b', '#4d1030', '#ffe28f', 'Suddenly it looks like someone’s getting married.'],
  ['Indigo', '#25307f', '#6f8cf0', '#fff3d1', '#bccbff', 'Blue. I own four of these. None look like this.'],
  ['Blush', '#f3a9b5', '#c93763', '#5d0d35', '#ffd9df', 'I’d never have dared. It’s perfect.'],
  ['Black', '#1b181f', '#75697f', '#ffffff', '#cbc4d6', 'Classic. You didn’t even hesitate, did you?'],
];
const PRINTS = [['Buti', 'Tiny flowers. The website is blushing.'], ['Bandhani', 'Every dot tied by hand. Well, by code.'], ['Checks', 'So checks can look good. I’ve been wearing them wrong.'], ['Stripes', 'It looks taller. Do I get stripes too?'], ['Plain', 'Confident. Only people with taste leave it plain.']];
const FONTS = [['Royal', 'rozha', 'It looks expensive now. It was free.'], ['Filmy', 'yatra', 'Interval ke baad, the hero gets better clothes.'], ['By hand', 'caveat', 'This one feels like a note in class.'], ['Loud', 'bowlby', 'Good. Now it can be heard from Prayagraj.']];
// Terrible outfits: [top, top print, bottom, bottom print, title, if she says wear it, if she bans it]
const OUTFITS = [
  { top: ['shirt', 'checks', '#d8342b', '#ffd23f'], low: ['trousers', 'checks', '#1f7a4d', '#c6f36b'], t: 'Checks with checks', wear: 'Really? You’re testing me.', ban: 'But they match. They’re both checks.' },
  { top: ['kurta', 'plain', '#f4e6c8', '#b98a3c'], low: ['shorts', 'stripes', '#1746d1', '#ffffff'], t: 'Kurta with football shorts', wear: 'Finally, someone with vision.', ban: 'Festive on top, ready to run below. Your loss.' },
  { top: ['hoodie', 'plain', '#8b8f98', '#6c7079'], low: ['trousers', 'plain', '#777b84', '#5c6068'], t: 'The same grey hoodie, day six', wear: 'You’re too kind. Day seven, then.', ban: 'It’s not dirty. It’s experienced.' },
  { top: ['shirt', 'plain', '#ffffff', '#1b1b1b'], low: ['trousers', 'plain', '#17181c', '#000000'], t: 'Full formals, to eat momos', wear: 'I’ll bring a file and everything.', ban: 'The chutney would have won anyway.' },
];
const VERDICT = n => n === 4 ? ['You banned all four.', 'That’s my whole wardrobe. I have nothing left to wear. You see the problem.'] : n === 0 ? ['You approved all four.', 'You’re just being nice. This is exactly why I need you there in person.'] : [`You banned ${n} out of 4.`, 'So I need new clothes, and someone with eyes. You see where this is going.'];
