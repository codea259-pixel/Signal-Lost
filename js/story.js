'use strict';
// All written material. Documents, tapes, traffic, conversations.
// House rule: nothing in here may settle which explanation is true.

const DOCS = {
  form: { t: 'Engagement form', k: 'type', b: () => `<h3>Northern Maritime Authority</h3><p>Form 11: Engagement of temporary staff</p>
<p>Post: Communications technician (temporary)<br>Station: Kittiwake Chain, Relay Alpha<br>Term: until relieved</p>
<p>Previous holder of post: <u>&nbsp;see attached&nbsp;</u><br><small>(nothing is attached)</small></p>
<p>Signature of technician:</p><p class="hand big">${esc(S.name)}</p>` },
  packet: { t: 'Cover letter', k: 'type', b: () => `<p>To the technician,</p><p>The Kittiwake relays were automated in 1997 and have been unattended since. The Authority wishes the four stations returned to service before the winter.</p>
<p>The workboat LANTERN is at your disposal. Fuel is held at Alpha and at Breakwater Cay. Mainland Coast Guard keeps a listening watch on 156.80.</p>
<p>You should have no visitors. Kindly do not leave the stations open.</p><p>For the Authority,<br>(signature illegible)</p>` },
  schedule: { t: 'Maintenance schedule', k: 'type', b: () => `<h3>Kittiwake Chain: relay equipment</h3><table><tr><th>Station</th><th>Unit</th><th>Serial</th></tr>
<tr><td>Alpha</td><td>Relay 1</td><td>KW-0411</td></tr><tr><td>Breakwater Cay</td><td>Relay 2</td><td>KW-0412</td></tr><tr><td>Skerry North</td><td>Relay 3</td><td>KW-0413</td></tr><tr><td>The Dredge</td><td>Relay 4</td><td>KW-0414</td></tr><tr><td class="strike">KW-0415</td><td></td><td></td></tr></table>
<p>Line supply is rated for three relays. Close breakers in any order convenient. Station lamps, receiver and order wire are fed from the relay side. The order wire (handset, beside each breaker) rings any station that is lit.</p><p><small>The last row has been struck out with a ruler, by typewriter, on the original.</small></p>` },
  freqs: { t: 'Frequency card', k: 'type', b: () => `<h3>Working frequencies</h3><p>VHF 156.80 &nbsp; Coast Guard<br>VHF 157.10 &nbsp; fishing<br>MF 0.518 &nbsp; weather<br>MF 2.182 &nbsp; distress, keep clear<br>HF 5.000 &nbsp; time<br>HF 8.291 &nbsp; amateur<br>UHF 433.5 &nbsp; Skerry instruments</p><p class="hand">there's a fifth position on the band switch. it isn't connected to anything.</p>` },
  opnote: { t: 'Note from the previous operator', k: 'hand', b: () => `<p>Generator first. Then the radio. Kettle if you're sensible.</p><p>Go round the chain in whatever order suits the weather. Forecast's no use, look out the window.</p><p>The aerial turns. Turn it. If you hear the same thing from two different islands, get a pencil out.</p><p>I left the place tidy. If it isn't tidy that wasn't me.</p><p>The chart is short by one.</p>` },
  ledger: { t: 'Breakwater fuel ledger', k: 'type', b: () => `<h3>Fuel issued, Oct. 1996</h3><table><tr><th>Date</th><th>Issued to</th><th>Litres</th></tr><tr><td>2 Oct</td><td>PELAGIC</td><td>400</td></tr><tr><td>7 Oct</td><td>PELAGIC</td><td>380</td></tr><tr><td>11 Oct</td><td>PELAGIC</td><td>400</td></tr><tr><td>18 Oct</td><td>PELAGIC</td><td>390</td></tr><tr><td>25 Oct</td><td>PELAGIC</td><td>400</td></tr><tr><td>1 Nov</td><td>PELAGIC</td><td>385</td></tr></table>
<p class="hand">Stopped asking who signs for it. A.B.</p>` },
  cutting: { t: 'Newspaper cutting', k: 'type', b: () => `<h3>Search for research ship called off</h3><p><i>24 October 1996</i></p><p>The search for the RV Pelagic, last seen off the Kittiwake Chain on the 17th, ended on Tuesday. No distress call was received and no wreckage has been found.</p><p>The vessel was engaged in a study of radio propagation. Five persons were aboard.</p><p class="hand">six, by the stores list</p>` },
  bell: { t: "Bell's notebook", k: 'hand', b: () => `<p>8 Oct. Aerial no. 2, Breakwater. Feeder corroded through. Disconnected 0915. Capped both ends.</p><p>8 Oct. Aerial no. 2 receiving, 1420. Checked caps. Caps on.</p><p>9 Oct. Removed aerial no. 2 from mast. Laid it on the shed floor.</p><p>9 Oct. Still receiving.</p><p>11 Oct. Reed says I never took it down and it's up there now. Went and looked. It is up there now. It is also on the floor.</p>` },
  inventory: { t: 'Cage inventory', k: 'type', b: () => `<h3>Locked store, Breakwater</h3><table><tr><th>Item</th><th>1996</th><th>Now</th></tr><tr><td>Receivers, spare</td><td>4</td><td>5</td></tr><tr><td>Tape, blank</td><td>60</td><td>11</td></tr><tr><td>Bunks, folding</td><td>5</td><td>6</td></tr><tr><td>Clocks, station</td><td>5</td><td>9</td></tr>${S.tin ? `<tr><td>Tobacco tin, 1 (${S.tin === 'dredge' ? 'to Dredge' : 'to Alpha'}, T.R.)</td><td>1</td><td>0</td></tr>` : ''}</table>
<p>The "Now" column is in fresh ink. There is no date beside it.</p><p class="hand">Bus tie: carries a fourth relay if closed. We agreed not to. A.B.</p>` },
  baro: { t: 'Skerry North weather sheet', k: 'type', b: () => `<h3>Instrument comparison</h3><table><tr><th>Hour</th><th>Baro. A</th><th>Baro. B</th></tr><tr><td>0100</td><td>1009</td><td>1009</td></tr><tr><td>0200</td><td>1008</td><td>1004</td></tr><tr><td>0300</td><td>1008</td><td>0991</td></tr><tr><td>0400</td><td>1007</td><td>0962</td></tr><tr><td>0410</td><td>1007</td><td>1313</td></tr><tr><td>0420</td><td>1007</td><td>1007</td></tr></table><p>Baro. B returned for calibration three times. Certificate: no fault found.</p>` },
  mlog: { t: 'Skerry North maintenance log', k: 'hand', b: () => `<p class="muted">Most of the book is damp and stuck together. The last page isn't.</p>` + S.mlog.map(e => `<p>${esc(e)}</p>`).join('') },
  freqwall: { t: 'Copied from the wall at the Dredge', k: 'hand', b: () => `<p>6.210 6.210 6.210 6.210</p><p>only after three are lit</p><p>19.96: hears itself</p><p>41.0: not a voice. where is it?? from Alpha it's NNW. from Skerry it's nearly due west</p><p>he answers if you let him finish</p>` },
  crewlist: { t: 'Crew list, RV Pelagic', k: 'type', b: () => `<h3>RV PELAGIC, October 1996</h3><p>Capt. E. Ward, Master<br>Dr E. Voss, Chief researcher<br>A. Bell, Chief engineer<br>M. Chen, Hydrophones<br>T. Reed, Radio</p><p>1 berth, reserved. <span class="hand">for the technician</span></p>` },
  photo: { t: 'Photograph, found in the sluice', k: 'photo', b: () => `<div class="photo"><i></i><i></i><i></i><i></i><i></i><b></b></div><p class="hand">Relay Alpha, Oct 96. Me taking it, obviously. T.R.</p><p class="muted">Five people stand on the dock. A sixth is in the radio room window, too blurred to make out.</p>` },
  tin: { t: 'What was in the tobacco tin', k: 'hand', b: () => `<p>Well, here it is. If you're reading this then one of us owes the other a drink and I can't work out which.</p><p>Bell says the tin will rust. I said that's rather the point.</p><p>T.R.</p><p class="muted">The tin has rusted shut around the rim. The paper smells of the sea and, faintly, of tobacco.</p>` },
  handover: { t: 'Handover sheet', k: 'type', b: () => `<h3>Station 5: operators</h3><table><tr><th>On</th><th>Off</th><th>Signed</th></tr><tr><td>Oct 1996</td><td>Oct 1996</td><td class="hand">E. Ward</td></tr><tr><td>Mar 2003</td><td>Oct 2003</td><td class="hand">(water damage)</td></tr><tr><td>Mar 2011</td><td>Oct 2011</td><td class="hand">(water damage)</td></tr><tr><td>Mar</td><td>Oct</td><td class="hand">(torn)</td></tr></table><p>Four hands. Three of them make their capitals the same way, but it's a common way to be taught.</p>` },
  ward: { t: 'Letter, unsent', k: 'hand', b: () => `<p>Eleanor,</p><p>You asked whether I had read the brief before I signed for the ship. I had. I had read it twice, some years apart, and it was the second copy that was older.</p><p>I would have told you. It said that I did not.</p><p>E. Ward</p>` },
  blindlog: { t: 'Station 5 log', k: 'type', b: () => blindLog() }
};

function blindLog() {
  const seen = {}, rows = [];
  for (const e of S.log) { const k = e.a + e.p; if (LOGTEXT[e.a] && !seen[k]) { seen[k] = 1; rows.push(e); } }
  const list = rows.map(e => ({ t: e.t - 4, x: LOGTEXT[e.a](e) })).concat(S.typed).sort((a, b) => a.t - b.t).slice(-13).map(e => `<tr><td>${hhmm(e.t)}</td><td>${esc(e.x)}</td></tr>`).join('');
  return `<h3>Station 5: observations</h3><p>The first ninety pages are weather. Then:</p><table>${list}<tr><td>${hhmm(S.t)}</td><td>Technician reads this page.</td></tr></table>
<p>The type is even and the ribbon is dry. ${S.docs.includes('opnote') ? 'One entry is corrected by hand: <span class="hand">not "technician". ' + esc(S.name) + '.</span>' : ''}</p>`;
}
const LOGTEXT = {
  generator: () => 'Lights at Alpha.', radio: e => `Receiver on, ${PLACE[e.p]}.`, kettle: () => 'Kettle. (Again.)',
  relay: e => `Relay closed, ${PLACE[e.p]}.`, visit: e => `Landed, ${PLACE[e.p]}. One person.`, sleep: () => 'Technician asleep. Lamp left as found.',
  idle: e => `Stood still a while, ${PLACE[e.p]}. Listening, or tired.`, drawer: () => 'Looked in the drawer. Put it back.',
  mic: () => 'Spoke. Was answered.', tape: () => 'Played a tape. Played part of it twice.', cage: () => 'Cage opened. Took nothing, or said so.',
  tie: () => 'Bus tie moved.', wall: () => 'Rearranged the wall.', refuel: () => 'Drew fuel.', door: e => `Door left open, ${PLACE[e.p]}.`, chart: () => 'Drew on the chart.'
};

// ---- Tapes. lines: [second, voice, text]. slow: extra lines only at half speed.
const TAPES = {
  startup: { label: 'START-UP, first morning', cond: 'Clean. The label is in the hand you know from the note.', get lines() {
    const L = [[1, 'mach', '...sea area Kittiwake, northerly four or five, occasionally six...'], [7, 'mach', '...visibility good, becoming moderate...']];
    let t = 13; const st = S.startup || [];
    const T = { generator: 'Generator.', radio: 'Set on. Valves. There we are.', kettle: 'Kettle.', drawer: 'Drawer. And back.', door: 'Door. Wants oil.', lamp: 'Lamp.', papers: 'Reads the papers. Reads the note twice.', relay: 'Closes the breaker.', fuse: 'Fuse. Leaves me one.', sheet: 'Signs the sheet. Neat.', kit: 'Bag.', unpack: 'Jumpers.', fault: 'Looks at it. Sighs.', visit: 'Off out.', idle: 'Stands there.' };
    for (const a of st.slice(0, 9)) if (T[a]) { L.push([t, 'reed', T[a]]); t += 5; }
    L.push([t + 3, 'reed', 'Same as yesterday.']); return L;
  } },
  vw1: { label: 'VOSS / WARD, 12 OCT, copy', cond: 'Worn. Found on a shelf at Breakwater.', lines: [
    [1, 'voss', 'I would like this on the record, Captain.'], [6, 'ward', 'Then speak plainly.'], [10, 'voss', 'We received ourselves this morning. A conversation about the fuel. We have not had it yet.'],
    [19, 'ward', 'Who else has heard it?'], [23, 'voss', 'Mr Reed. He made a joke, so I believe he is frightened.'], [31, 'ward', 'We continue.'], [35, 'voss', 'I was going to ask you to stop.'], [40, 'ward', 'I know you were.']] },
  vw2: { label: 'VOSS / WARD, 12 OCT, original', cond: 'Good. Found at the Dredge, in a dry bag.', lines: [
    [1, 'voss', 'I would like this on the record, Captain.'], [6, 'ward', 'Then speak plainly.'], [10, 'voss', 'We received someone this morning. A technician. They were describing this ship in the past tense.'],
    [19, 'ward', 'Who else has heard it?'], [23, 'voss', 'Mr Reed. He answered them.'], [31, 'ward', 'We stop. Tonight.'], [35, 'voss', 'I was going to ask you to continue.'], [40, 'ward', 'I know you were.']] },
  chen: { label: 'HYDROPHONE 3, 13 OCT, M. CHEN', cond: 'Good. Marked in pencil: "half speed, please, somebody".', lines: [
    [1, 'chen', 'Hydrophone three. Ninety metres. That long scrape is ice, or it would be if there was ice.'], [10, 'chen', 'There. Under it. Two, three... it breathes in before it talks.'], [19, 'chen', 'Arthur says it is the pump. The pump does not breathe in.'], [27, 'chen', 'I am going to stop describing it now. Just listen.'], [36, 'noise', '(a low scrape, rising and falling)']],
    slow: [[42, 'you', 'hello? is this... there is a drawer. I put it back.'], [52, 'you', 'I can see five islands from here.']] },
  reedA: { label: 'T. REED, 14 OCT, my side only', cond: 'Good. The gaps are long and even.', lines: [
    [2, 'reed', "You're late. Or I'm early. I've stopped keeping score."], [10, 'reed', 'Go on, then. What does the big clock say?'], [20, 'reed', 'Ours too, and ours is wrong. Try ten past four.'], [31, 'reed', 'And?'], [42, 'reed', "Then what's behind it?"], [54, 'reed', 'Right. How many of them?'], [65, 'reed', "I'd rather you hadn't told me that."]] },
  opB: { label: 'UNLABELLED, half used', cond: 'Clean. A quiet voice, close to the microphone.', lines: [
    [6, 'you', "I'm at the console. I've been here a while."], [15, 'you', 'It says what it always says.'], [26, 'you', "All right. It's moved. It's stopped ticking."], [35, 'you', "The back door's come off the latch. I thought it was painted on."], [47, 'you', "Water. Then lights. It's Alpha, I think. It's all of it."], [59, 'you', 'I stopped counting at five. One of them waved.']] },
  last: { label: '17 OCT 96, LAST', cond: 'Brittle. The leader has been spliced several times.', get lines() {
    const L = [[1, 'reed', 'Pelagic radio room, seventeenth of October. This is everything we took down from Alpha, read back in order. Somebody ought to.']];
    let t = 12; for (const s of (S.said.length ? S.said.slice(-7) : ['(the carrier, and nobody on it)'])) { L.push([t, 'reed', '"' + s + '"']); t += 7; }
    L.push([t, 'reed', "That's the lot. Dr Voss thinks it's a warning. Bell thinks it's a fault."], [t + 9, 'reed', 'I think you were just being polite.'], [t + 16, 'ward', 'Mr Reed. Put that down, please, and come up on deck.'], [t + 23, 'chen', 'Oh. Oh, it is so quiet.'], [t + 30, 'noise', '(forty seconds of room. A chair. A door. No water.)']);
    return L;
  } }
};

// ---- Echo Engine lines. type: true / bent / false / early. need: condition for use.
const ECHOES = [
  { v: 'reed', on: 'generator', k: 'true', t: "Lights are back. Nobody thank me, I didn't touch it." },
  { v: 'bell', on: 'generator', k: 'bent', t: 'Generator, 0410. Not my start. Clean start, though.' },
  { v: 'ward', on: 'radio', k: 'true', t: "Someone's at the console. Leave them be." },
  { v: 'chen', on: 'kettle', k: 'true', t: 'There is a kettle. Why is there a kettle at ninety metres?' },
  { v: 'voss', on: 'drawer', k: 'true', t: 'They looked. They put it back. Please note that they put it back.' },
  { v: 'chen', on: 'idle', k: 'true', t: "Under the hull noise. Someone's just... standing." },
  { v: 'reed', on: 'idle', k: 'bent', t: 'Two of them now. Not talking. Same coat.' },
  { v: 'bell', on: 'relay', k: 'true', t: 'Load on the line. One relay. Logged it. Reed says two. It is one.' },
  { v: 'voss', on: 'relay:skerry', k: 'true', t: 'The northern mast is active. That is ahead of schedule. I do not know whose.' },
  { v: 'bell', on: 'relay:break', k: 'bent', t: 'Breakwater came up. Pump two, seal replaced. Good work. Not mine.' },
  { v: 'ward', on: 'relay:dredge', k: 'true', t: 'The Dredge is lit. Nobody is to go across.' },
  { v: 'reed', on: 'visit:break', k: 'true', t: "They've gone to Breakwater. I'd have waited for the tide." },
  { v: 'chen', on: 'visit:skerry', k: 'true', t: 'Footsteps. On the north one. I can hear them through the rock.' },
  { v: 'voss', on: 'visit:dredge', k: 'true', t: 'Someone has been in my bunk room. Nothing is missing. That is what concerns me.' },
  { v: 'reed', on: 'sleep', k: 'true', t: "He's off. She's off? They're off. Keep it down." },
  { v: 'voss', on: 'sleep', k: 'bent', t: 'Subject slept nine hours. Strike "subject".' },
  { v: 'reed', on: 'door', k: 'true', t: 'Were you born in a lighthouse? Shut the door.' },
  { v: 'bell', on: 'refuel', k: 'true', t: 'Fuel drawn. Signature matches. Signature always matches.' },
  { v: 'chen', on: 'tape', k: 'true', t: 'They are listening to me listening. Hello.' },
  { v: 'voss', on: 'wall', k: 'true', t: 'They have put it all on a wall. We should have thought of a wall.' },
  { v: 'ward', on: 'cage', k: 'true', t: 'They found the maintenance records. Then we are past that point.' },
  { v: 'reed', on: 'mic', k: 'true', t: 'Did you hear that? It said "over". Good manners, for a fault.' },
  { v: 'voss', on: 'chart', k: 'true', t: 'Two lines, one crossing. They have it. Or they have a pencil.' },
  { v: 'ward', k: 'false', t: "Log the second boat. No. Don't log it." },
  { v: 'bell', k: 'false', t: 'Window at Alpha, broken from inside. Replaced 0600.' },
  { v: 'chen', k: 'false', t: 'It is singing now. It has never sung before.' },
  { v: 'voss', k: 'false', t: 'They have burned the logbook. I am almost relieved.' },
  { v: 'reed', k: 'false', t: 'Someone tell Alpha the dog got out again.' },
  { v: 'reed', k: 'early', un: 'visit:dredge', t: 'Whoever you are, leave the chair how you found it.' },
  { v: 'bell', k: 'early', un: 'cage', t: 'Key is where Voss put it. By the music.' },
  { v: 'chen', k: 'early', un: 'visit:skerry', t: 'Play mine slowly. Please. Nobody has the patience.' },
  { v: 'ward', k: 'early', un: 'visit:blind', t: 'They will find the fifth one. The brief is quite clear on that.' },
  { v: 'voss', k: 'early', un: 'mic', t: 'When they speak, do not tell them the date.' }
];

// ---- Ordinary traffic
const WX_TEXT = { clear: 'fair, visibility good', haze: 'cloudy, visibility moderate', fog: 'fog banks, visibility poor', rain: 'rain, visibility moderate or poor' };
const TRAFFIC = {
  fishing: () => [['man1', 'Marigold, Marigold, you want to come west a bit, there is nothing here but crab.'], ['man2', 'Nothing here either. Not even crab.'], ['man1', 'You see the light on Kittiwake last night?'], ['man2', S.day > 1 ? "They've a technician out there again." : 'Nobody on Kittiwake.'], ['man1', S.day > 2 ? 'Another one?' : 'Must have been a star.'], ['man2', 'Hauling now. Out.']],
  weather: () => { const n = S.forecastWrong ? pick(['clear', 'fog', 'rain'].filter(x => x !== S.wxNext)) : S.wxNext; return [['mach', 'Sea area Kittiwake.'], ['mach', `At present ${WX_TEXT[S.wx]}.`], ['mach', `Later, ${WX_TEXT[n]}.`], ['mach', `High water ${hhmm(tideNext(1))}. Low water ${hhmm(tideNext(-1))}.`], ['mach', 'Skerry North pressure: not available. Not available. One three one three.']]; },
  distress: () => [['noise', '(nothing. A channel kept clear.)'], ['noise', S.day > 2 ? '(someone breathes in, as if to speak)' : '(nothing)'], ['noise', '(nothing)']],
  time: () => [['mach', `At the tone, ${pad2(S.t / 60)} hours, ${pad2(S.t % 60)} minutes.`], ['mach', S.relays.length >= 3 ? 'At the tone, zero four hours, ten minutes.' : 'At the tone.']],
  ham: () => [['man2', 'And the tomatoes are finished for this year, so that is that.'], ['man1', 'Antenna here is forty metres of wire and a tree.'], ['man2', S.day > 1 ? 'You were very loud from Kittiwake last week. Who was that?' : 'Seventy-three, old man.'], ['man1', 'Say again? There was some other fellow on top of you. Reading out numbers.']],
  skerry: () => [['mach', 'Skerry North. Wind three three zero. Fourteen knots.'], ['mach', 'Depth of instrument: minus ninety metres.'], ['mach', 'Wind, nil. Temperature four. Pressure rising.']]
};

// ---- Conversations. say: [voice, text]. o: [reply, next, effect]
const MARA = [
  { when: () => true, n: {
    0: { say: [['mara', "Kittiwake technician, Mainland Coast Guard. Ellis. You're the first voice on this channel since I started, so forgive me if I'm chatty. Radio check?"]], o: [['Loud and clear, Ellis.', 1], ['Reading you. Is anyone else out here?', 2]] },
    1: { say: [['mara', 'And you. Call in when you feel like it. Nobody does, but the offer is on the form.']], o: [] },
    2: { say: [['mara', 'Just you. Four relays, some gulls. Why, have you got company?'], ['mara', 'That was a joke. Coast Guard standing by.']], o: [] } } },
  { when: () => S.relays.length > 0 && S.day > 1, n: {
    0: { say: [['mara', 'I have your relay on my board. Lovely. Only, it says it came up yesterday.']], o: [['I closed it today.', 1], ['Your clock must be out.', 1]] },
    1: { say: [['mara', "That's what I put in the log. Funny thing is, somebody had already written it in. My initials and everything."], ['mara', 'I need more sleep. Standing by.']], o: [] } } },
  { when: () => S.day > 1 && S.relays.length > 1 && phase() > 1 && S.echo.count > 0, n: {
    0: { say: [['mara', "About your call at oh three forty. I've looked into it and no, there's no vessel overdue."]], o: [["I didn't call you.", 1], ['What did I say, exactly?', 2]] },
    1: { say: [['mara', "I've got it on tape. It's your voice. You asked me what year it was, and then you laughed."]], o: [['Play it to me.', 3]] },
    2: { say: [['mara', 'You asked what year it was. I told you. You said, "Still?"']], o: [['Play it to me.', 3]] },
    3: { say: [['mara', "I'd rather not, if it's the same to you. I've put it in a drawer."]], o: [] } } },
  { when: () => S.relays.length > 2 && S.day > 1 && (S.reed > 0 || phase() > 2), n: {
    0: { say: [['mara', 'I pulled the file on your posting. I shouldn\'t tell you this. It was never advertised.'], ['mara', "There's been a technician on Kittiwake since March. I've been chatting to them all summer. I thought it was you."]], o: [['What did they sound like?', 1], ['Who signs my contract?', 2]] },
    1: { say: [['mara', 'Tired. Kind. They always asked after my mother.'], ['mara', "You haven't asked after my mother."]], o: [['How is she?', 3]] },
    2: { say: [['mara', "It's just a stamp. The same stamp as 1996. I expect nobody ever ordered a new one."]], o: [] },
    3: { say: [['mara', "...That's exactly how they said it."]], o: [] } } },
  { when: () => flag('blind') || phase() > 3, n: {
    0: { say: [['mara', "Please don't tell me what you've found. When you do, someone rings here. They don't say anything. They just check I'm in."]], o: [["Then I'll just say I'm all right.", 1], ['Ellis, is there a fifth island?', 2]] },
    1: { say: [['mara', "Good. Say that every time. Even if it isn't you."]], o: [] },
    2: { say: [['mara', 'There are five lights on my board. There were always five. I only ever wondered why you said four.']], o: [] } } }
];

const REED = [
  { when: () => S.relays.length >= 3, n: {
    0: { say: [['reed', 'Pelagic, Pelagic, this is the radio room, testing. If you can hear me, buy a better hobby.']], o: [['Pelagic, this is Relay Station Alpha.', 1], ['Who is this?', 2]] },
    1: { say: [['reed', "Alpha isn't staffed. Alpha's a shed. I helped carry the table into it."]], o: [["I'm in that shed. The table is still here.", 3], ['What date do you have?', 4]] },
    2: { say: [['reed', "Tom Reed, radio, RV Pelagic. That's the wrong way round, by the way. You're the one on my frequency."]], o: [["I'm the technician at Alpha.", 1], ['What date do you have?', 4]] },
    3: { say: [['reed', "Still. That's a word."], ['reed', "...Fourteenth of October, here. It's a Monday. It feels like one."]], o: [['It has been a long time since then.', 5], ['Same here.', 6]] },
    4: { say: [['reed', "Fourteenth. Monday. Ninety-six, if you're the sort who needs telling."]], o: [['The Pelagic was lost in 1996.', 7], ['Same here.', 6], ['It has been a long time since then.', 5]] },
    5: { say: [['reed', "Ha. No. ...You're not laughing."], ['reed', "All right, clever. Prove it. I'll leave something for you. Where?"]], o: [['The Dredge. Under the chair.', 8, () => leaveTin('dredge')], ['Alpha. Behind the generator.', 8, () => leaveTin('alpha')], ["Don't leave anything.", 9]] },
    6: { say: [['reed', 'You took a second to say that.'], ['reed', "Tell you what. I'll leave something out for you, and you tell me if it's still warm. Where?"]], o: [['The Dredge. Under the chair.', 8, () => leaveTin('dredge')], ['Alpha. Behind the generator.', 8, () => leaveTin('alpha')], ["Don't leave anything.", 9]] },
    7: { say: [['reed', '...'], ['reed', "I'm going to write that down and then I'm going to decide you're Bell doing a voice."], ['reed', 'If you\'re not Bell, tell me where to leave something. Somewhere it\'d keep.']], o: [['The Dredge. Under the chair.', 8, () => leaveTin('dredge')], ['Alpha. Behind the generator.', 8, () => leaveTin('alpha')], ["Don't leave anything.", 9]] },
    8: { say: [['reed', 'Right you are. Go and look. I expect I put it there ages ago.']], o: [] },
    9: { say: [['reed', "No. That's what you said last time, too."]], o: [] } } },
  { when: () => S.day * 1440 + S.t - (S.flags.reed1 || 1e9) > 240, n: {
    0: { say: [['reed', 'You again. Good. Voss has stopped writing things down and Ward has started.']], o: [['Your tin was there.', 1, null, () => flag('tin')], ['What is Ward writing?', 2], ['Are you all right?', 3]] },
    1: { say: [['reed', "I haven't left it yet. I was going to do it after this."], ['reed', "Well. Now I've got to, haven't I."]], o: [['You could leave it empty.', 4], ['What if you didn\'t?', 4]] },
    2: { say: [['reed', 'Names. Ours, and one that isn\'t. He asked me how you spell yours.']], o: [[() => `It's ${S.name}.`, 5], ["Don't give him one.", 5]] },
    3: { say: [['reed', "Nobody asks the radio operator that. I'm the one who asks."], ['reed', 'Chen says the sea went quiet at ten past four. She cried. She said it was lovely.']], o: [['What happens on the seventeenth?', 5], ['Keep away from the fifth station.', 6]] },
    4: { say: [['reed', "Funny. I thought about that. Then I thought, I've already told you what's in it."]], o: [['What happens on the seventeenth?', 5], ['Keep away from the fifth station.', 6]] },
    5: { say: [['reed', "Seventeenth's the last night. We all go across to the fifth one and read it back. Everything you've said. Voss wants to see if it stops."]], o: [['Does it?', 7], ["Don't go.", 6]] },
    6: { say: [['reed', "That's down here already. In pencil. Your line, my writing."], ['reed', 'Come and find us, will you. You\'ll have the bearing by now.']], o: [] },
    7: { say: [['reed', "You'd know. You've got the tape."]], o: [] } } }
];

// ---- Endings
const ENDINGS = {
  silence: { t: 'The Silence', p: () => ['The breaker is stiff. It goes over with the sound of a book being shut.', 'One by one, the receivers stop hissing. You had stopped noticing the hiss. It is like the sea going out.', `On the mainland a board with ${S.relays.length + 1} lights on it goes dark, and Mara Ellis writes down the time. It is already written down.`, 'You are halfway back to Alpha when you see that the lamp there is lit.'] },
  response: { t: 'The Response', p: () => ["You say it plainly. Don't cross on the seventeenth. Stay aboard. Stay on the air. Then you say it again, slower.", 'There is a long gap, about the length of a man writing something down.', `"${S.said.length ? S.said[0] : 'Hello?'}" says the speaker, in your voice, from very far down.`, 'In the morning the boat radio is playing dance music. The newspaper cutting is still in your satchel. You read it on the dock, all the way to the end, and find you cannot remember whether it always said four aboard.'] },
  loop: { t: 'The Loop', p: () => ['You sign on the empty line. The pen is where you would have left it.', 'There is a season\'s work here: clocks to wind, tapes to label. You put the stations in order. You leave Alpha tidy.', 'On the last day you write a note for whoever comes next. Generator first. Then the radio. You try to think of something more useful to say, and what comes is about the kettle.', `It is only when you read it back that you wonder about the handwriting. It looks like yours. It would.`] },
  archive: { t: 'The Archive', p: () => [`You put ${S.tapes.length} tapes in the crate, in the order you found them, which may not be the order they happened.`, S.wall.strings.length ? 'You draw a copy of the wall, with every string. You do not say which ones you still believe.' : 'You think about adding an explanation. You write three, and leave them all in.', 'The crate has a label already. FOR THE TECHNICIAN. You had taken it for an old one.', 'In March the lamp at Alpha comes on. Somebody reads the note twice.'] },
  unknown: { t: 'The Unknown', p: () => ['The clock stops at ten past four. Behind you, a latch lifts.', 'Outside there is water, and it is perfectly flat. There are lights on it. There is Alpha, and beyond it Alpha, and beyond that a lamp in a window you know.', `Boats, too. You count the LANTERN ${3 + S.tapes.length % 4} times and then you stop counting. On some of the docks there is a person. On one there are six.`, 'The nearest of them is carrying a satchel. You find that you have raised your hand.', 'One of them waves back.'] }
};
