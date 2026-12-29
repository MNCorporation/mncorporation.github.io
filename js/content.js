// Everything editable lives here. The page is built from this file.
// The voice: say it the way you would across a table. Short, plain, a little local. No slogans in the small print.
export const sections = [
  { id: 'home', label: 'Home' }, { id: 'about', label: 'About' }, { id: 'services', label: 'Services' }, { id: 'work', label: 'Catalogue' }, { id: 'process', label: 'Process' }, { id: 'sold', label: 'Clients' }, { id: 'contact', label: 'Contact' },
  // { id: 'team', label: 'Our team' }   joins when genuine team details are supplied
];

/** Section 2 is a film. `lead` stays on screen while each `word` gathers in gold on the lake; `line` appears beneath it. */
export const film = {
  lead: 'Your brand deserves to be',
  frames: [
    { word: 'Seen', line: 'A website that looks like you. Not like the template the shop next door is using.' },
    { word: 'Found', line: 'Someone nearby is searching for exactly what you do. It should be you they find.' },
    { word: 'Chosen', line: 'People make up their mind in a few seconds. We fuss over those few seconds.' },
    { word: 'Remembered', line: 'The kind of thing people turn their phone around to show a friend.' },
  ],
  /** The last frame writes whatever the visitor types. Nothing they type is sent or stored. */
  yours: { lead: 'Now imagine the world reading', word: 'Your name', ask: 'Type your brand name', act: 'Let’s build your brand' },
};

/** Section 3 opens with a heading the hummingbird writes in gold, then the wheel. */
export const craft = { title: 'What we do for you', line: 'Nine things we do. Ask us for one, or for all of them.', image: 'intro.webp' };
/** The golden wheel. [name, one line in italics, a short description, picture in assets/services/, an optional pen note on the picture] */
export const services = [
  ['Premium websites', 'Most people meet your website before they meet you.', 'So we sit with you first and ask a lot of questions. Then we start from a blank page, for your business and nobody else’s.', 'websites.webp'],
  ['Custom software', 'Tell us what wastes your day.', 'The register nobody updates, the Excel sheet only one person understands. We turn it into a small tool your whole team can use.', 'software.webp'],
  ['Ad campaigns', 'A hundred right people beat a lakh wrong ones.', 'We plan the ads, design them and run them. Then we sit down and tell you plainly what worked and what didn’t.', 'ads.webp'],
  ['Video editing', 'Send us the messy footage.', 'The shaky walkthrough, the four hours of wedding video. We cut it, colour it and set it to sound until it feels like being there.', 'video.webp'],
  ['Scan menus', 'No more pen marks over the old price.', 'Guests scan, and your menu opens with photographs. When paneer goes up by ten rupees, you change it once and every table has it.', 'menu.webp'],
  ['Search & SEO', 'Your next customer is typing right now.', '“Hotel near me.” “Caterer in Gwalior.” We build your pages so Google understands them, and so people like what they land on.', 'search.webp'],
  ['Social media', 'Post like a person, not a poster.', 'We plan the month with you, so nobody is standing in the shop at 9 p.m. wondering what to put up today.', 'social.webp'],
  ['WhatsApp automation', 'It replies at 2 a.m. so you can sleep.', 'Prices, timings, bookings, directions. The same ten questions get answered, and the real ones still come to you.', 'chat.webp'],
  ['Branding & creative', 'The signboard, the card, the bill book.', 'One logo, one set of colours and the same care on everything your name gets printed on.', 'branding.webp'],
];

/** The catalogue's heading: the letters rise in the dark and the gallery lamps come on one by one. */
export const gallery = { title: 'The catalogue', line: 'Pick a word, and watch what comes up out of the water.' };

/**
 * THE CATALOGUE. One entry is one word on the rail at the top; its `pieces` stand in a ring on the lake.
 * title     what it is, in the visitor's words          name    whose it is, if it has a name
 * line      one or two plain sentences                  tag     'Sample' for a piece made to show an idea. Never leave it out on one.
 * and one of
 *   clip + url    a website: a short silent film from assets/clips/ and the link it opens
 *   film          a video from assets/clips/, which can also be watched big
 *   demo          a small working thing from js/samples.js
 *   photo         a picture from assets/
 */
/** Who made it, under each piece: first what is ours, in gold, then the one thing inside it that is not. */
const SITE = 'Website made by MN Corporation.', CUT = 'Edited by MN Corporation.';
export const shelf = [
  { id: 'websites', label: 'Websites', pieces: [
    { title: 'Hotel website', name: 'Aura', clip: 'aura', by: [SITE, 'Only the villa and lounge clips inside it are © their owners.'], url: 'https://mncorporation0805-a11y.github.io/hotel-website/', line: 'Have a hotel or a villa? Guests come down through the clouds and walk around before they book.' },
    { title: 'Wedding website', name: 'Radha & Krishna', clip: 'wedding', by: [SITE, 'Only the Vrindavan video inside it is © its owner.'], url: 'https://mncorporation.github.io/Weddinginvitationsample_MNCorp/', line: 'Getting married? Send one link instead of a PDF. The venue, the timings and the countdown are all in it.' },
    { title: 'Restaurant website', name: 'Big Burger', clip: 'burger', by: [SITE, 'Only the restaurant video inside it is © its owner.'], url: 'https://mncorporation-burger-site.surge.sh/', line: 'Your best dish opens up in front of them, and the menu is right below. Do not open this one hungry.' },
    { title: 'Café website', name: 'Coffee Shop', clip: 'coffee', by: [SITE], url: 'https://mnc-premium-coffee.surge.sh/', line: 'For a café. The cold coffee floats past, and the whole menu is one scroll away.' },
    { title: 'Club website', name: 'Eclipse', clip: 'eclipse', by: [SITE, 'Only the club video inside it is © its owner.'], url: 'https://mncorporation.github.io/eclipse-club/', line: 'For a bar or a club. The glass spills over as they scroll, and then comes the menu.' },
    { title: 'Training website', name: 'Chitra Electronics', clip: 'chitra', by: [SITE, 'Only the workshop video behind the headline is © its owner.'], url: 'https://mncorporation0805-a11y.github.io/School-website/', line: 'You teach something? The courses, the fees, the dates and the free demo class, all in one place.' },
  ] },
  { id: 'videos', label: 'Videos', pieces: [
    { title: 'A reel for a hotel', film: 'v-reel', by: [CUT, 'Only the shots are © their owners.'], shape: 'reel', tag: 'Sample', line: 'Eight shots, seven seconds. Made to be watched on a phone, standing up.' },
    { title: 'A film for your shop', film: 'v-bench', by: [CUT, 'Only the shots are © their owners.'], shape: 'wide', tag: 'Sample', line: 'Show the hands that do the work. People trust a shop they have seen from the inside.' },
    { title: 'A save-the-date film', film: 'v-invite', by: [CUT, 'Only the shots are © their owners.'], shape: 'wide', tag: 'Sample', line: 'The kind that gets forwarded in the family group before you have even finished sending it.' },
    { title: 'Your logo, coming alive', film: 'v-lake', by: ['Made by MN Corporation.'], shape: 'wide', tag: 'Ours', line: 'This is our own opening. Yours could come out of a lake, or a kitchen, or a cement mixer.' },
  ] },
  { id: 'whatsapp', label: 'WhatsApp', pieces: [
    { title: 'For a hotel', demo: 'chat-hotel', shape: 'phone', tag: 'Sample', line: 'It answers at 2 a.m., so you can sleep. Tap a question and try it.' },
    { title: 'For a cake shop', demo: 'chat-cake', shape: 'phone', tag: 'Sample', line: 'Flavour, weight, the name on top, the time. The order reaches you complete.' },
    { title: 'For coaching classes', demo: 'chat-class', shape: 'phone', tag: 'Sample', line: 'Parents ask the same ten questions. It answers those, and the real ones come to you.' },
  ] },
  { id: 'software', label: 'Software', pieces: [
    { title: 'A room board', demo: 'rooms', shape: 'screen', tag: 'Sample', line: 'Which room is free, which one is being cleaned. Tap a room and it changes for everybody.' },
    { title: 'A stock register', demo: 'stock', shape: 'screen', tag: 'Sample', line: 'It tells you the paneer is running out before the kitchen does.' },
    { title: 'An enquiry book', demo: 'leads', shape: 'screen', tag: 'Sample', line: 'Who called, who is waiting, who said yes. Nobody gets forgotten on the back of a bill.' },
  ] },
  { id: 'ads', label: 'Ads', pieces: [
    { title: 'An ad for a hotel', demo: 'ad-villa', shape: 'poster', tag: 'Sample', line: 'One picture and three words. That is all anybody reads on a Sunday night.' },
    { title: 'An ad for a café', demo: 'ad-coffee', shape: 'poster', tag: 'Sample', line: 'It goes out only when it is hot, and only to people nearby.' },
    { title: 'An ad for a restaurant', demo: 'ad-burger', shape: 'poster', tag: 'Sample', line: 'Shown a little before dinner, to people who are already thinking about it.' },
  ] },
  { id: 'menus', label: 'Scan menus', pieces: [
    { title: 'A menu that updates', demo: 'menu-price', shape: 'phone', tag: 'Sample', line: 'Paneer went up by ten rupees? Change it once, and every table has it.' },
    { title: 'In two languages', demo: 'menu-two', shape: 'phone', tag: 'Sample', line: 'The same menu in English and हिंदी. Your guests pick, not you.' },
    { title: 'The stand on the table', photo: 'services/menu.webp', shape: 'square', tag: 'Sample', line: 'They scan it and the menu opens. Nobody has to download anything.' },
  ] },
  { id: 'social', label: 'Social media', pieces: [
    { title: 'Nine posts, one look', demo: 'nine', shape: 'square', tag: 'Sample', line: 'Somebody opens your page and knows in one second what kind of place it is.' },
    { title: 'A month, planned', demo: 'month', shape: 'screen', tag: 'Sample', line: 'You see January before January starts. Change what you like, and we post the rest.' },
    { title: 'A story they answer', demo: 'story', shape: 'phone', tag: 'Sample', line: 'Ask them something small. Go on, tap one.' },
  ] },
  { id: 'search', label: 'Search', pieces: [
    { title: '“Hotel near me”', demo: 'search-near', shape: 'phone', tag: 'Sample', line: 'What the work is for: your name moving up to where people actually look.' },
    { title: 'When they search your name', demo: 'search-name', shape: 'phone', tag: 'Sample', line: 'Open or closed, the way there and the number to call, right on the first screen.' },
  ] },
  { id: 'branding', label: 'Branding', pieces: [
    { title: 'Your name on a signboard', demo: 'sign', shape: 'screen', tag: 'Sample', line: 'Type your name on the board and see how it looks at night.' },
    { title: 'Our own card', demo: 'card', shape: 'visit', tag: 'Ours', line: 'Tap it and it turns over. The number on the back is real.' },
    { title: 'A box of fresh cards', photo: 'services/branding.webp', shape: 'square', tag: 'Ours', line: 'One logo, one gold, the same care on everything your name gets printed on.' },
  ] },
];
/** Words on the buttons under a piece. */
export const shelfWords = { open: 'Open the website', watch: 'Watch it big', want: 'I want one like this', next: 'Next', before: 'Previous' };

/** How an idea takes flight: six steps, told in the night sky. [name, one line in italics, a short description] */
export const flightTitle = 'How an idea takes flight';
export const process = [
  ['Discovery', 'It begins as a spark.', 'We talk first, over chai if you like. You tell us about the business, and we mostly listen.'],
  ['Strategy', 'The stars line up.', 'Then we tell you what we would do, and also what we would not spend your money on.'],
  ['Creative design', 'It takes shape.', 'You see rough versions early, while it is still easy to change your mind.'],
  ['Development', 'It grows wings.', 'We build it properly, and we check it on small phones too, because that is where most people will open it.'],
  ['Launch', 'It flies.', 'It goes live, and we stay close in case anything needs a hand.'],
  ['Growth', 'One becomes many.', 'We look at what people actually do on it, and keep making it better.'],
];

/** SOLD. Websites that already belong to somebody. Each lands on the pile as a print and gets its stamp. Newest last. */
export const sold = {
  title: 'Websites we have sold so far', line: 'Somebody said yes to each of these. Open one and see why.',
  prints: [
    { title: 'The Haveli Resort', kind: 'Resort', line: 'The gate opens as you scroll, the way it does when you arrive in the evening.', url: 'https://claude.ai/artifact/8ri8s4TWT2K1ebpwhtM3s6', image: 'haveli-1.webp' },
    { title: 'Hotel RMG & Garden', kind: 'Hotel, Shivpuri', line: 'Guests walk through the house and the garden, room by room, before they book.', url: 'https://claude.ai/artifact/PAopRcU5UQBZuhtL6a5m1m', image: 'rmg-1.webp' },
    { title: 'The Bake House', kind: 'Bakery, Gwalior', line: 'A little street outside the shop, where everybody is already thinking about cake.', url: 'https://mncorporation0805-a11y.github.io/mn-corporation-website/', image: 'bake-1.webp' },
  ],
};

/**
 * CUSTOMER REVIEWS. Only what a customer has really said or written goes in `words`; `who` is the person's name.
 * While `words` is empty the slip stays blank and says plainly that it is waiting.
 */
export const reviews = {
  title: 'Customer reviews', line: 'In their words, not ours.',
  slips: [
    { from: 'The Haveli Resort', who: '', words: '' },
    { from: 'Hotel RMG & Garden', who: '', words: '' },
    { from: 'The Bake House', who: '', words: '' },
  ],
};

/** The letter before Contact. ~~Words between tildes~~ are written and then crossed out. */
export const letter = {
  lines: [
    'Namaste,',
    'Thank you for coming this far down.',
    'You may have noticed the drops that keep falling off our logo, and that the bird turns her head when you move. Nobody needs those. We put them in because we like things that ~~are perfect~~ make you smile.',
    'If you run something with your own name on it, we would like to hear about it. One line is enough.',
    'चाय पर मिलते हैं।',
  ],
  sign: 'MN Corporation, Gwalior',
  ps: 'P.S. you can change the bird. press the little one in the corner.',
};
/** A few words in pen beside the bird's button, while the first headline is on screen. */
export const birdNote = 'she follows you';

/** The contact buttons. phone and whatsapp: digits only, with country code. An empty one simply does not appear. */
export const contact = { phone: '919179123802', email: 'mncorporation0805@gmail.com', whatsapp: '919179123802' };


/** The way in. A browser stays silent until somebody presses something, so this is where the sound begins. */
export const gate = { line: 'There is a lake in this one. And birds.', yes: 'Step in with sound', no: 'Without sound' };

/**
 * THE HELPER at the side. Ready answers only, and it says so. `keys` are the words that lead to an answer, in English, Hindi and Hinglish.
 * go: a word on the catalogue's rail to open     people: true shows the phone, WhatsApp and email buttons
 */
export const helper = {
  title: ['Ask us', 'हमसे पूछिए'], hello: ['Namaste! I am a small helper with ready answers. If I don’t know something, I’ll pass you to a person.', 'नमस्ते! मैं छोटा सा सहायक हूँ, मेरे पास तैयार जवाब हैं। जो मुझे नहीं पता, उसके लिए इंसान से मिलवा दूँगा।'],
  box: ['Type your question', 'अपना सवाल लिखिए'], send: ['Send', 'भेजिए'],
  lost: ['I don’t have a ready answer for that one. Ask the people directly, your question is already typed in for you.', 'इसका तैयार जवाब मेरे पास नहीं है। सीधे हमसे पूछ लीजिए, आपका सवाल पहले से लिखा हुआ है।'],
  answers: [
    { ask: ['What do you make?', 'आप क्या-क्या बनाते हैं?'], keys: 'service services make banate karte kaam offer provide सेवा काम बनाते', say: ['Websites, videos, WhatsApp automation, software, ads, scan menus, social media, search and branding. Tap one and I’ll show you.', 'वेबसाइट, वीडियो, WhatsApp ऑटोमेशन, सॉफ़्टवेयर, विज्ञापन, स्कैन मेन्यू, सोशल मीडिया, सर्च और ब्रांडिंग। किसी एक को दबाइए, मैं दिखाता हूँ।'], go: 'all' },
    { ask: ['How much will it cost?', 'कितना खर्च आएगा?'], keys: 'price cost much charge charges rate rates budget fee fees paisa paise kitna kitne kharcha daam expensive cheap quote quotation कितना कितने पैसे दाम खर्च कीमत रेट', say: ['We tell you after we have seen the work. A wedding page and a hotel website are not the same job. Call or write to us, and you’ll get a plain number.', 'काम देखकर बताएँगे। शादी का पेज और होटल की वेबसाइट एक जैसा काम नहीं है। कॉल कीजिए या लिखिए, सीधा दाम बता देंगे।'], people: true },
    { ask: ['How long does it take?', 'कितना समय लगेगा?'], keys: 'time long days day week weeks when ready deadline urgent jaldi kitne din kab tak samay समय दिन कब तक जल्दी', say: ['That also depends on the work. Tell us what you need and by when, and we’ll tell you honestly if it can be done.', 'यह भी काम देखकर बताएँगे। क्या चाहिए और कब तक चाहिए, बता दीजिए। हो पाएगा या नहीं, सच-सच बता देंगे।'], people: true },
    { ask: ['How do we start?', 'शुरू कैसे करें?'], keys: 'start begin process order steps shuru procedure शुरू', say: ['Send one line on WhatsApp: what you do, and what you need. Then we talk, and you see a rough version early, while it is still easy to change your mind.', 'WhatsApp पर एक लाइन भेज दीजिए: आप क्या करते हैं और क्या चाहिए। फिर बात करेंगे, और कच्चा रूप जल्दी दिखा देंगे, ताकि बदलना आसान रहे।'], people: true },
    { ask: ['Can you make a wedding website?', 'शादी की वेबसाइट बनाते हैं?'], keys: 'wedding marriage invitation invite shaadi shadi card शादी विवाह निमंत्रण कार्ड', say: ['Yes. One link with the venue, the timings and a countdown, instead of a PDF. Have a look at one.', 'हाँ। PDF की जगह एक लिंक, जिसमें जगह, समय और उलटी गिनती सब है। एक देख लीजिए।'], go: 'websites', piece: 1 },
    { ask: ['Will it work on phones?', 'फ़ोन पर चलेगी?'], keys: 'phone phones mobile android iphone screen फोन फ़ोन मोबाइल', say: ['Yes. We check it on small phones too, because that is where most people will open it.', 'हाँ। छोटे फ़ोन पर भी जाँचते हैं, क्योंकि ज़्यादातर लोग वहीं खोलेंगे।'] },
    { ask: ['What if I need changes later?', 'बाद में बदलाव चाहिए तो?'], keys: 'change changes edit update support later after maintenance help badlav बदलाव बदल बाद', say: ['We stay close after it goes live. Call or write, and we’ll look at it together.', 'लाइव होने के बाद भी हम साथ हैं। कॉल कीजिए या लिखिए, मिलकर देख लेंगे।'], people: true },
    { ask: ['Where are you?', 'आप कहाँ हैं?'], keys: 'where address location office city gwalior kahan kaha pata कहाँ पता ऑफिस ग्वालियर located based', say: ['In Gwalior, Madhya Pradesh. Somewhere else? Call us anyway.', 'ग्वालियर, मध्य प्रदेश में। कहीं और हैं? फिर भी कॉल कीजिए।'], people: true },
    { ask: ['I want to talk to a person', 'मुझे किसी इंसान से बात करनी है'], keys: 'call talk person human contact number email mail whatsapp baat insaan phone number बात इंसान नंबर कॉल संपर्क', say: ['Of course. Here they are.', 'ज़रूर। ये लीजिए।'], people: true },
  ],
  /** Words that lead straight to a part of the catalogue. */
  show: { videos: 'video videos reel reels film editing edit वीडियो रील', whatsapp: 'whatsapp automation bot chatbot auto reply व्हाट्सएप ऑटोमेशन', software: 'software app billing stock inventory tool सॉफ्टवेयर सॉफ़्टवेयर ऐप', ads: 'ad ads advert advertising campaign marketing poster विज्ञापन एड', menus: 'menu menus qr scan मेन्यू', social: 'social instagram facebook post posts सोशल इंस्टाग्राम', search: 'seo google search rank सर्च गूगल', branding: 'logo brand branding card visiting signboard लोगो ब्रांड', websites: 'website websites site web page hotel restaurant cafe वेबसाइट साइट' },
  shown: ['Yes, we do that. Here, have a look.', 'हाँ, यह हम करते हैं। देख लीजिए।'], hi: ['Namaste! What would you like to know?', 'नमस्ते! क्या जानना चाहेंगे?'], thanks: ['Anytime. The bird says bye too.', 'कभी भी। चिड़िया भी नमस्ते कह रही है।'], who: ['No, I only have ready answers. The people are one tap away.', 'नहीं, मेरे पास बस तैयार जवाब हैं। इंसान एक टैप दूर हैं।'],
};

/** The cord at the side that turns day into night. [what it says by day, what it says by night] */
export const theme = { label: ['Dark', 'Light'], say: ['View the website in the dark theme', 'View the website in the light theme'] };

/** Copyright. The first line stands in the footer; the rest opens from the word beside it. [email] becomes the contact address. */
export const rights = {
  line: 'MN Corporation. All rights reserved.', open: 'Copyright and credits', close: 'Close',
  say: [
    'Our name, our logo, our words and the design of this website belong to MN Corporation. Please ask us before you use any of it.',
    'Every website and every film in our catalogue was designed and made by MN Corporation. A few video clips inside them were not shot by us. They come from Pinterest, Instagram and other sources, and only those clips belong to their owners: the villa and lounge clips in Aura, the Vrindavan video in Radha & Krishna, the restaurant video in Big Burger, the club video in Eclipse and the workshop video in Chitra Electronics. Our sample films, and a few of the sample pictures, use shots from them too.',
    'If something here is yours, write to [email]. We’ll add your name or take it down.',
    'The birds, the stream, the wind and the night you hear were recorded by kvgarlic, gluckose, felix.blume and Lisa Redfern, who gave them to everybody.',
  ],
};
