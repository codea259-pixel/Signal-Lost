'use strict';
// Later material. Append only: saves refer to echoes, REED and MARA stages by position.
const picked = k => (S.choice || {})[k];
const choose = (k, v) => () => { S.choice[k] = v; save(); };

Object.assign(TAPES, {
  op03: { label: 'KITTIWAKE, AUG 2003', cond: 'Found in a tin box by the mast at Alpha. It was still turning.', lines: [
    [1, 'op1', 'August. I have stopped putting the day.'], [7, 'op1', 'They told me nobody had held the post before. There was a coat on the hook. It fits.'], [16, 'op1', 'I bury these where I can hear them. If I can hear them they are still there.'], [25, 'op1', 'Next one is on Breakwater. Seaward. Listen for dripping where there is nothing to drip.'], [35, 'op1', 'The girl on the mainland says hello. She says it before I have called.']] },
  op11: { label: 'KITTIWAKE, SEPT 2011', cond: 'Found at Breakwater. Damp has got into the first minute.', lines: [
    [1, 'noise', '(water damage)'], [6, 'op2', '...found his box by the mast. He says there was a coat. There is no coat. There are two hooks.'], [16, 'op2', 'He got four islands. I have been round and round it and I only ever get five.'], [26, 'op2', 'Mrs Ellis is not well, the girl says. I said give her my best. She said I always do.'], [37, 'op2', 'Skerry North, below the wall of rock. It knocks. Do not knock back.']] },
  op19: { label: 'KITTIWAKE, no date', cond: 'Found at Skerry North. The case is warm from the sun, or from something.', lines: [
    [1, 'you', 'Right. Generator, radio, kettle.'], [7, 'you', 'I have listened to the other two. They both think they were first.'], [15, 'you', 'I am not going to say that. I am going to say what I had for breakfast.'], [24, 'you', 'The last box is at the Dredge. You can hear it from the path. It is humming the thing my mother used to hum.'], [36, 'you', 'I left you the good pencil.']] },
  opEnd: { label: 'FOR WHOEVER', cond: 'Found at the Dredge. Three different hands have written on the label.', lines: [
    [1, 'op1', 'Is it on?'], [5, 'op2', 'It is on.'], [9, 'op1', 'We ought to say something useful.'], [15, 'op2', 'Go home, if the boat will let you.'], [22, 'op1', 'That is not useful.'], [27, 'you', 'Wind the clocks. It likes that. Or I do.'], [36, 'noise', '(three people not quite laughing)']] },
  launch: { label: "SHIP'S LAUNCH, 17 OCT", cond: 'From the overturned launch. Dry, though the locker was not.', lines: [
    [1, 'ward', 'Launch away, twenty-three forty. Count off, please.'], [8, 'reed', 'One.'], [11, 'bell', 'Two.'], [14, 'chen', 'Three.'], [17, 'voss', 'Four.'], [20, 'ward', 'Five. And?'], [25, 'noise', '(a pause, about as long as a word)'], [29, 'ward', 'Thank you. Six.']] },
  deckT: { label: 'DECK RECORDER, 17 OCT', cond: 'Lashed to the drowned mast. Sealed with pitch.', lines: [
    [1, 'bell', 'Deck recorder. Twenty-three forty. Nobody has left the ship.'], [8, 'bell', 'Reed is in the radio room.'], [11, 'bell', 'I am here.'], [14, 'bell', 'Chen is asleep.'], [17, 'bell', 'Dr Voss is writing.'], [20, 'bell', 'The Captain is watching a boat go.'], [29, 'bell', 'I have counted the boats. They are all here.']] }
});
// Heard only when both tapes run together.
const PAIRS = [
  { a: 'reedA', b: 'opB', lines: [], flag: 'pair' },
  { a: 'launch', b: 'deckT', flag: 'pairLaunch', lines: [[33, 'chen', 'That is me, counting. I am not in either of them.']] },
  { a: 'vw1', b: 'vw2', flag: 'pairVW', lines: [[45, 'ward', 'One of these is the one we agreed to keep.']] },
  { a: 'op03', b: 'op11', flag: 'pairOp', lines: [[42, 'noise', '(on both tapes, at the same second, the same door)']] }
];

Object.assign(DOCS, {
  launchlog: { t: 'Launch locker card', k: 'type', b: () => `<h3>RV PELAGIC: ship's launch</h3><p>Stores for five persons, six days.</p><p>Blankets, 6. Water, 6. Cups, 6.</p><p>Inspected 14 Oct 1996, A. Bell.<br>Inspected 14 Oct, A. Bell.<br>Inspected 14 Oct, A. Bell.</p><p class="hand">I only did it the once. A.B.</p>` },
  raft: { t: 'Instrument raft printout', k: 'type', b: () => `<h3>Raft 3, automatic</h3><table><tr><th>Hour</th><th>Depth</th><th>Voices</th></tr><tr><td>0100</td><td>91</td><td>0</td></tr><tr><td>0200</td><td>91</td><td>0</td></tr><tr><td>0300</td><td>90</td><td>2</td></tr><tr><td>0400</td><td>74</td><td>5</td></tr><tr><td>0410</td><td>0</td><td>6</td></tr><tr><td>0420</td><td>91</td><td>0</td></tr><tr><td>${hhmm(S.t)}</td><td>91</td><td>1</td></tr></table><p>The paper is the sort they stopped making. The last line is still wet.</p>` },
  crate: { t: 'Packing note, floating crate', k: 'type', b: () => `<h3>Consignment</h3><p>To: Station 5, Kittiwake<br>From: (stamp only)</p><p>Lamps, 12. Tape, blank, 60. Clock, station, 1. Tea.</p><p>Packed 3 March, this year.</p><p>Signed for:</p><p class="hand big">${esc(S.name)}</p><p>It is a fair copy. It is not quite how you do the first letter.</p>` },
  otherlog: { t: "Lantern's log, the other one", k: 'hand', b: () => `<p>Day ${S.day + 1}. Fog. Saw another boat lying off, same as ours. Nobody at the wheel.</p><p>Went alongside. Kettle in the wheelhouse, still hot. Took nothing.</p><p>Read their log. It said this.</p><p>Going back to look for the others.</p>` },
  coat: { t: 'What was in the coat pocket', k: 'hand', b: () => `<p>Fuel, matches, tea.</p><p>Ask M. about her mother.</p><p>Do not count the clocks.</p><p>${S.day > 4 ? 'You were going to write something else here.' : 'Do not count the clocks.'}</p>` },
  wardbrief: { t: 'The brief, page 2 of 2', k: 'type', b: () => `<p>...five persons to be engaged for the ship and one for the station. The one for the station is not to be told.</p><p>Should the two parties make contact they are to be allowed to continue.</p><p>In the event that they ask who wrote this, the Master may say that he does not know. It will be true.</p><p><small>Typed on the same machine as your cover letter, or on one with the same bent "e".</small></p>` }
});

// Additions to existing papers, depending on what was said to 1996.
const extend = (id, f) => { const b = DOCS[id].b; DOCS[id].b = () => b() + f(); };
extend('bell', () => picked('bell') === 'up' ? '<p>16 Oct. Technician says leave it up. Left it up. It has gone quiet, like a dog that has been let in.</p>' : picked('bell') === 'down' ? '<p>16 Oct. Technician says take it down. Asked which. No answer. Took them both down. There is one up.</p>' : '');
extend('cutting', () => picked('last') === 'home' ? '<p class="hand">One of them rang home first. That was good of whoever thought of it.</p>' : '');
extend('crewlist', () => picked('ward') ? `<p class="hand">Technician: ${picked('ward') === 'name' ? esc(S.name) : 'would not say'}. E.W.</p>` : '');
extend('baro', () => picked('chen') ? `<p class="hand">Technician reports ${{ rain: 'rain', wind: 'wind', breath: 'breathing' }[picked('chen')]}. So do I. M.C.</p>` : '');
{ const g = Object.getOwnPropertyDescriptor(TAPES.last, 'lines').get; Object.defineProperty(TAPES.last, 'lines', { get() { const L = g(), t = L[L.length - 1][0] + 9; if (picked('last') === 'home') L.push([t, 'reed', 'I rang my sister. She said I sounded like I was in the next room.']); if (picked('last') === 'stay') L.push([t, 'reed', "They've gone up. I said I'd follow. I've put the kettle on instead."]); if (picked('last') === 'thanks') L.push([t, 'reed', 'You said thank you. Nobody writes that down, so I have.']); return L; } }); }

const after = (n, mins) => !!S.flags['reed' + n] && now() - S.flags['reed' + n] > mins;
REED.push(
  { when: () => after(2, 200), n: {
    0: { say: [['voss', 'Mr Reed has stepped out. This is Dr Voss. Please do not be alarmed by how pleased I am.'], ['voss', 'I have four questions and I expect the third to be difficult. First. Are you alone?']], o: [['Yes.', 1], ["I'm not sure any more.", 2], ['Are you?', 2]] },
    1: { say: [['voss', 'You said yes. You have also said no, on the ninth. I am not trying to catch you out.']], o: [['What did I say on the ninth?', 3], ["Then don't ask me.", 3]] },
    2: { say: [['voss', 'Thank you. That is the first answer that has matched.']], o: [['Matched what?', 3], ["What's the second question?", 3]] },
    3: { say: [['voss', 'Second. When you hear us, is it as if we are far off, or as if we are being quiet?']], o: [['Far off.', 4, choose('voss', 'far')], ['Being quiet.', 5, choose('voss', 'quiet')]] },
    4: { say: [['voss', 'Distance I could measure. I had rather hoped you would say the other.'], ['voss', 'I shall keep the last two. If I ask them, you will have been asked.']], o: [] },
    5: { say: [['voss', '...Yes. So do we. All of us, now, all the time.'], ['voss', 'I shall keep the last two. Someone is coming down the passage.']], o: [] } } },
  { when: () => after(3, 160), n: {
    0: { say: [['bell', 'Bell. Engineer. 1604 hours. I am told you are standing next to my aerial.']], o: [["It's on the floor at Breakwater.", 1], ["It's up on the mast.", 2]] },
    1: { say: [['bell', 'Correct. I put it there. And if you go outside and look up?']], o: [["It's there as well.", 3], ["I'd rather not look.", 3]] },
    2: { say: [['bell', 'Correct. And on the floor?']], o: [["It's there as well.", 3], ["I'd rather not look.", 3]] },
    3: { say: [['bell', 'Logged. That is two witnesses. I can take one down. I would like somebody else to decide which.']], o: [['Take it down.', 4, choose('bell', 'down')], ['Leave it up.', 5, choose('bell', 'up')]] },
    4: { say: [['bell', 'Down. 1606. If you hear a bang, it was one of us.']], o: [] },
    5: { say: [['bell', 'Up. 1606. I will write that you said so. I have written that you said so.']], o: [] } } },
  { when: () => after(4, 160), n: {
    0: { say: [['chen', "It's Maya. Don't talk yet. Turn your set down and tell me what is left."]], o: [[() => S.wx === 'rain' ? 'Rain on the roof.' : 'The wind.', 1, () => choose('chen', S.wx === 'rain' ? 'rain' : 'wind')()], ['Someone breathing.', 2, choose('chen', 'breath')]] },
    1: { say: [['chen', 'Yes. I had that on Tuesday. I had it with the hydrophone in ninety metres of water, and it was weather.'], ['chen', 'I like yours. You leave gaps.']], o: [['What is down there?', 3], ['Do you sleep?', 4]] },
    2: { say: [['chen', "Good. That's you. I wanted to be sure one of us was."]], o: [['What is down there?', 3], ['Do you sleep?', 4]] },
    3: { say: [['chen', "Nothing. I've listened to all of it. It's just the bottom of a room."]], o: [] },
    4: { say: [['chen', "In the afternoons. There's a bunk at the station on the mud. Somebody keeps folding the blanket."]], o: [] } } },
  { when: () => after(5, 160) && phase() > 3, n: {
    0: { say: [['ward', 'This is the Master. I will be brief. Who engaged you?']], o: [['The Northern Maritime Authority.', 1], ["I couldn't read the signature.", 2], ['Who engaged you, Captain?', 2]] },
    1: { say: [['ward', 'As they did me. Did you meet one of them?']], o: [['No.', 3], ['It was a letter.', 3]] },
    2: { say: [['ward', 'No. I held it to the light as well.']], o: [['Did you ever meet one of them?', 3]] },
    3: { say: [['ward', 'A letter, a chart and a stamp. I had assumed there was an office.'], ['ward', 'I am obliged to enter your name. You may decline.']], o: [[() => S.name + '.', 4, choose('ward', 'name')], ['I decline.', 5, choose('ward', 'decline')]] },
    4: { say: [['ward', 'Thank you. It is as I have it.'], ['ward', 'There is a second page to the brief. I am going to leave it with the first. I would like it found by somebody I have spoken to.']], o: [] },
    5: { say: [['ward', 'Very proper. I shall leave the line as I found it, then. With something on it.'], ['ward', 'There is a second page to the brief. I would like it found by somebody I have spoken to.']], o: [] } } },
  { when: () => after(6, 160) && phase() > 4, n: {
    0: { say: [['reed', "Only me. It's the seventeenth. They're putting coats on."], ['reed', "I've got about as long as a kettle. Anything you want me to do with it?"]], o: [['Ring someone you love.', 1, choose('last', 'home')], ['Stay by the radio.', 2, choose('last', 'stay')], ['Just: thank you.', 3, choose('last', 'thanks')]] },
    1: { say: [['reed', "She'll think someone's died."], ['reed', '...All right. All right, I will.']], o: [["Goodnight, Tom.", 4]] },
    2: { say: [['reed', "And miss the boat? Ha. You don't half pick them."], ['reed', "I'll see how it goes."]], o: [["Goodnight, Tom.", 4]] },
    3: { say: [['reed', 'Oh.'], ['reed', "Well, that's a rotten thing to say to a man with his boots on."]], o: [["Goodnight, Tom.", 4]] },
    4: { say: [['reed', 'Morning, more like. Mind how you go. Shut the door after you.']], o: [] } } }
);

MARA.push(
  { when: () => S.day > 3 && now() - S.maraDay > 300, n: {
    0: { say: [['mara', "I'm on nights this week. It's only you and the shipping forecast. Tell me something ordinary."]], o: [['The kettle takes ages.', 1], ['There are more clocks than there should be.', 2]] },
    1: { say: [['mara', "Ha. It would. That's the 1996 kettle, I bet nobody's ever..."], ['mara', "How do I know that?"]], o: [] },
    2: { say: [['mara', "I said ordinary. ...How many?"], ['mara', "No. Don't. I've just looked at mine."]], o: [] } } },
  { when: () => S.day > 4 && now() - S.maraDay > 300, n: {
    0: { say: [['mara', "I asked to come out on the supply boat. They said there isn't one. I said, who fills the drums? And they looked at me."]], o: [["Don't come out here.", 1], ["I'd like the company.", 2]] },
    1: { say: [['mara', "No. You said that before, and I didn't, and I think that's how I've still got this job."]], o: [] },
    2: { say: [['mara', "I stood on the front last night with my dad's binoculars. I could see your lamp. I waved. Isn't that daft?"], ['mara', 'You waved back.']], o: [] } } },
  { when: () => S.day > 5 && phase() > 4 && now() - S.maraDay > 300, n: {
    0: { say: [['mara', "Kittiwake, I'm handing over at midnight. New operator. I've written them a note."]], o: [['What does it say?', 1], ['Where are you going?', 2]] },
    1: { say: [['mara', "Kettle first. Then the board. Be kind to whoever's out there, they're usually nice."], ['mara', 'It looked better before I read it aloud.']], o: [] },
    2: { say: [['mara', 'Home. Mum\'s asking for me.'], ['mara', "Funny. I keep thinking I should ask you how to get there."]], o: [] } } }
);

ECHOES.push(
  { v: 'chen', on: 'dig', k: 'true', t: 'They went by ear. Good. That is how it should be done.' }, { v: 'bell', on: 'site', k: 'true', t: 'Something hauled aboard. Entered as flotsam. Entered it twice.' },
  { v: 'reed', on: 'night', k: 'true', t: "Go back to bed. That's what I'd do. That's what I did." }, { v: 'voss', on: 'record', k: 'true', t: 'They are making a recording of this. Hello again.' },
  { v: 'ward', on: 'visit:blind', k: 'true', t: 'Then they are at the fifth. Note the time. Note that it is the same time.' }, { v: 'reed', on: 'visit:blind', k: 'bent', t: 'All six of them went in. Seven came out? No. Put six.' },
  { v: 'bell', on: 'tie', k: 'true', t: 'The tie is closed. We agreed. I have the paper here where we agreed.' }, { v: 'chen', on: 'visit:alpha', k: 'true', t: 'Home. You can hear it in how they put their feet.' },
  { v: 'reed', on: 'genoff', k: 'true', t: 'Dark again. I was reading.' }, { v: 'voss', on: 'relayoff', k: 'bent', t: 'One relay lost. The other six are steady.' },
  { v: 'bell', on: 'cage', k: 'bent', t: 'Cage opened at 0410. Lock not forced. Key returned. Key is not here.' }, { v: 'chen', on: 'drawer', k: 'bent', t: 'Wood on wood. Someone is looking for a pencil. It is behind the clock.' },
  { v: 'ward', on: 'mic', k: 'bent', t: 'The technician asked for help. We are not to answer that one.' }, { v: 'reed', on: 'papers', k: 'true', t: "They read my note. Not my note. The note." },
  { v: 'voss', k: 'false', t: 'Alpha was dark all winter. I want that written down, because I saw a light.' }, { v: 'reed', k: 'false', t: 'Three knocks on the hull. Polite ones.' },
  { v: 'bell', k: 'false', t: 'Repaired the north window. There is no north window. Repaired it anyway.' }, { v: 'chen', k: 'false', t: 'The gulls are saying the forecast.' },
  { v: 'ward', k: 'early', un: 'site', t: 'They will find the launch. It is not ours. Ours is here.' }, { v: 'reed', k: 'early', un: 'dig', t: "Can you hear ticking? By the mast? No? Give it a day." }
);
Object.assign(LOGTEXT, { dig: e => `Dug, ${PLACE[e.p]}. By ear.`, site: () => 'Stopped the boat. Took something aboard.', night: () => 'Up at ten past four. Touched the receiver.', record: () => 'Made a recording of this.' });

// ---- Second places on each island
Object.assign(TAPES, {
  vossP: { label: 'E. VOSS, private', cond: 'From the drowned locker at Breakwater. She has scratched out the date.', lines: [
    [1, 'voss', 'This one is not for the archive.'], [6, 'voss', 'I have been asking whether they can hear us. I have not asked whether they mind.'], [15, 'voss', 'There is a person at Alpha who makes tea and opens a drawer and closes it. I have forty minutes of it. I play it when I cannot sleep.'], [28, 'voss', 'I find I say goodnight.'], [34, 'voss', 'Tonight they stopped, and turned round.']] },
  wardP: { label: 'E. WARD, Master, own use', cond: 'From berth six in the hold. The case is dry. Nothing else is.', lines: [
    [1, 'ward', 'For the record I shall dictate standing up.'], [7, 'ward', 'I have taken this ship out of this harbour once. I remember it twice.'], [15, 'ward', 'The first time there were four of them, and I was not asked to wait for anybody.'], [24, 'ward', 'I have had the sixth berth made up. It is a courtesy.'], [31, 'ward', 'I am aware that somebody has been sleeping in it.']] }
});
PAIRS.push({ a: 'vossP', b: 'wardP', flag: 'pairPriv', lines: [[39, 'noise', '(a kettle, on both. The same kettle.)']] });
Object.assign(DOCS, {
  tally: { t: 'Copy of the tally in the store', k: 'hand', b: () => { const five = n => Array.from({ length: Math.ceil(n / 5) }, (_, i) => '||||/'.slice(0, Math.min(5, n - i * 5))).join('  '); return `<p>Four pencils. Each starts again from one.</p><p>First: 214 strokes. Second: 214. Third: 214.</p><p>Fourth, lighter:</p><p class="big">${five(S.day)}</p><p>${S.day > 1 ? 'Today is on it.' : 'One.'}</p>`; } },
  pumplog: { t: 'Pump house tide book', k: 'type', b: () => `<h3>Breakwater: high water, observed</h3><table><tr><th>Date</th><th>Predicted</th><th>Observed</th></tr><tr><td>14 Oct</td><td>0122</td><td>0410</td></tr><tr><td>15 Oct</td><td>0214</td><td>0410</td></tr><tr><td>16 Oct</td><td>0307</td><td>0410</td></tr><tr><td>17 Oct</td><td>0410</td><td>none</td></tr></table><p class="hand">Winch: anything we did not want to argue about went over the end in the locker. 11 metres. A.B.</p>` },
  summit: { t: 'Summit hut: sighting book', k: 'type', b: () => `<h3>Bearings from Skerry North summit</h3><table><tr><td>Alpha</td><td>186</td></tr><tr><td>Breakwater</td><td>142</td></tr><tr><td>Dredge</td><td>232</td></tr><tr><td class="hand">lamp</td><td class="hand">282, some nights</td></tr></table><p class="hand">Looked at Alpha through the glass. T. on the green rise, waving. Went down and rang him. He was in bed.</p><p class="hand">I have not told him who it looked like. M.C.</p>` },
  depths: { t: 'Hydrophone depth card', k: 'hand', b: () => `<p>10 m. Boats, us, rain.</p><p>30 m. Rain. There shouldn't be.</p><p>60 m. A room with a clock in it.</p><p>90 m. Do this one last and not alone.</p><p>M.C.</p>` },
  berth: { t: 'Berth cards from the hold', k: 'type', b: () => `<h3>Berths, forward hold</h3><p>1. E. Ward<br>2. E. Voss<br>3. A. Bell<br>4. M. Chen<br>5. T. Reed<br>6. <span class="hand">${picked('ward') === 'name' || S.day > 3 ? esc(S.name) : '(a name, rubbed out with a thumb)'}</span></p><p>The hold has been under water since the winter of 1996. The cards are typed on ordinary paper.</p>` },
  obs: { t: 'Observation sheet', k: 'type', b: () => `<h3>Station 5: observation, sheet ${S.day}</h3><p>Subject at Alpha: normal.<br>Subject at sea: normal.<br>Subject in this room: normal.</p><p>Observer: <span class="hand">same</span></p><p>Remarks: Lens on camera 5 replaced. There is no record of a camera 5 being fitted. Its cable runs into the floor and has been followed for as far as it goes, which is down.</p>` }
});
ECHOES.push(
  { v: 'chen', on: 'tele', k: 'true', t: "They have the glass on Alpha. Tom, don't wave. Oh, he's waved." }, { v: 'bell', on: 'winch', k: 'true', t: 'Winch run. Locker up. I dropped that so nobody would have to do this.' },
  { v: 'voss', on: 'pump', k: 'true', t: 'The hold is dry. It ought not to matter to me. I left a cardigan there.' }, { v: 'chen', on: 'hydro', k: 'true', t: "That's my winch. Slowly past sixty, please. It startles." },
  { v: 'reed', on: 'store', k: 'bent', t: "Two hundred and fourteen. I'd have gone home at two hundred." }, { v: 'ward', on: 'obs', k: 'true', t: 'They have found the room with the pictures. They will want to sit down.' },
  { v: 'bell', k: 'early', un: 'winch', t: 'Whatever is in the locker, it is not a locker any more.' }, { v: 'ward', k: 'early', un: 'pump', t: 'Berth six is to be aired. They will be wet when they come.' }
);
Object.assign(LOGTEXT, { tele: () => 'Looked at Alpha through the glass. Was seen.', winch: () => 'Raised the locker.', pump: () => 'Pumped the hold.', hydro: () => 'Lowered the hydrophone. Did not stop at sixty.', store: () => 'Read the tally. Counted it again.', obs: () => 'Watched themselves on camera 5.' });
