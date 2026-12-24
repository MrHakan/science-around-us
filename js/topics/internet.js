export default {
  id: 'internet',
  title: 'How the internet carries a message',
  field: 'physics',
  simple: [
    'Every message is cut into small numbered pieces, and each piece is passed on from router to router until it arrives.',
    'Between continents almost everything runs as flashes of light through cables on the sea floor, not through satellites.',
    'A film plays from a small store of seconds that arrived early, and it stops when that store is empty.',
  ],
  sections: [
    {
      title: 'Small pieces with an address',
      body: [
        '<p>Send a picture, and your phone cuts it into pieces of about 1,500 bytes. Each piece is a <span class="term" data-def="A small piece of data with the address of the goal and a number, sent through the network on its own.">packet</span>: it carries the address of the goal, the address of the sender and a number. A photo of three million bytes makes about two thousand of them.</p>',
        '<p>The pieces run from one <span class="term" data-def="A computer that reads the address on a packet and sends it on along the best next cable.">router</span> to the next. A router does not know the whole way. It has a table that says which cable is best for which address, and it does this again for every piece. Neighbouring routers keep telling each other which cables work and how long they are.</p>',
        '<p>This looks like a lot of trouble, but it has two great advantages. Many people can share one cable, because their pieces are mixed. And if a cable breaks, the tables change and the pieces take another way.</p>',
      ].join(''),
    },
    {
      title: 'Nobody promises that a piece arrives',
      body: [
        '<p>Routers do their best, but they promise nothing. If too much arrives at once, a router throws pieces away. On a weak radio link some are damaged. Others arrive in the wrong order.</p>',
        '<p>The two ends put this right. The receiver reports which numbers have come. If a piece is missing for too long, the sender sends it again. The program that does this is called <span class="term" data-def="The rules by which two computers number their packets, confirm them and repeat lost ones.">TCP</span>, and it runs on your phone, not inside the network.</p>',
        '<p>In a video call there is no time for that. A piece that comes too late is useless, so the program leaves it out. That is why a bad call has gaps and blocks, while a photo is either complete or not there yet.</p>',
      ].join(''),
    },
    {
      title: 'Glass on the sea floor',
      body: [
        '<p>Between the continents lie more than 1.5 million kilometres of cable. In the deep sea such a cable is about 20 millimetres thick. Inside are a few pairs of glass <span class="term" data-def="A thread of very clear glass that keeps light inside, so that flashes can travel through it for a long way.">fibres</span>. A laser at one end flashes many thousand million times a second, and the light stays inside the glass.</p>',
        '<p>Even clear glass swallows light. So about every 70 kilometres an amplifier makes the flashes strong again. It gets its power through a copper tube in the cable itself.</p>',
        '<p>Light in glass covers 200,000 kilometres a second. From London to New York and back it takes about seven hundredths of a second. No better computer will ever make that much shorter, because the distance stays the same.</p>',
        '<p>A satellite that stands still over one place must be 36,000 kilometres up. There and back again, the signal needs half a second. Low satellites, at 550 kilometres, do not have this problem. But each one is overhead only for minutes, so it takes thousands of them.</p>',
      ].join(''),
    },
    {
      title: 'Why a film waits',
      body: [
        '<p>How much a line brings per second is one thing, and how long a single piece needs is another. Engineers call them <span class="term" data-def="How many bits a line can deliver in one second.">bandwidth</span> and <span class="term" data-def="The time a signal needs from one end to the other, or there and back.">latency</span>. A film needs bandwidth. A game or a talk needs low latency.</p>',
        '<p>Films are sent ahead. The player keeps some seconds or even a few minutes in store and plays from there. A break of some seconds is then invisible. Only when the store is empty does the picture stop.</p>',
        '<p>Most services keep every film in several qualities, cut into short parts. The player chooses anew for each part. When its store sinks, it takes a smaller one. You see a soft picture for a moment instead of a turning wheel.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: [
        '<p><strong>The web of routers</strong> has nine boxes; a real way across a continent often passes ten to twenty. One unit on the ground stands for 400 kilometres, and everything runs 200 times slower than in life. In the lab the routers find the new way after a hundredth of a second. Real ones may need seconds, sometimes minutes. We chose the number of lost pieces; a good line loses far fewer than one in a hundred.</p>',
        '<p>Each router follows the rule of the shortest way, worked out with the delays of the cables. Between companies the choice also depends on contracts and prices.</p>',
        '<p><strong>The ways to other continents</strong> are drawn to scale, only the satellite and the cable are far too large. The cable follows a line of points at sea, plus twelve per cent for slack. The times are for light alone, there and back. In life the routers and the land lines at both ends add some more. Signals over low satellites are at present mostly brought down again after a short way and travel on by cable.</p>',
        '<p><strong>The film</strong> runs three times faster than in life. The store holds 30 seconds and playing starts at four, which is our choice. The rule of the clever player follows the idea of Huang and others: look at the store, not at the speed.</p>',
      ].join(''),
    },
    {
      title: 'From one idea to a net',
      body: [
        '<p>In 1964 Paul Baran in the United States asked how a telephone network could survive an attack. His answer was a net with many ways and messages cut into blocks. Donald Davies in Britain worked on the same idea without knowing of him, and the word packet comes from his group. The first four computers of the ARPANET were connected in 1969.</p>',
        '<p>In 1974 Vinton Cerf and Robert Kahn described how quite different networks can be joined: every network carries the same kind of packet and promises little. This plan still holds. The first glass cable across the Atlantic was laid in 1988. A new one carries as much data as sixty million films at once.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A web page often appears bit by bit because its texts and pictures arrive as separate packets.',
    'If a film looks blurred for the first seconds, the player began with a small version to fill its store quickly.',
    'In online games a distant server feels sluggish, however fast your line is, because the signal needs its time.',
    'Reporters by satellite pause before they answer: the question needs a quarter of a second to reach them.',
    'When an anchor cuts a sea cable, a whole region can become slow, although hardly anything stops completely.',
  ],
  misconception: {
    wrong: 'The internet comes from satellites in space.',
    right: 'More than 99 per cent of the data between continents runs through glass fibres on the sea floor. Satellites help where no cable goes.',
  },
  relation: {
    formula: '<i>t</i> = 2<i>L</i> / <i>v</i>',
    meaning: 'The shortest possible waiting time t is the way there and back, twice the length L, divided by the speed of light in the glass, v = 200,000 kilometres a second.',
  },
  tryThis: [
    'Set “Cables cut” to “One” and press “Send the picture”. Watch where pieces are lost, and how the later ones turn off.',
    'Pull “Pieces lost on the way” to 30 and send again. In the chart the long lines are pieces that had to be sent twice.',
    'Choose “To another continent” and switch “By” between “Sea cable” and “High satellite”. Compare the time there and back.',
    'Choose “A film on your phone”, pick “4K” and pull “Your line delivers” up from 8 until the film no longer stops.',
  ],
  predict: {
    question: 'The film needs 15 million bits a second, but the line brings only 8. The player waits until four seconds are in store and starts. What happens?',
    options: ['It runs, only slower', 'It stops again and again', 'It stops once, then runs on'],
    answer: 1,
    check: 'Choose “A film on your phone”, then “4K”, leave the line at 8 and press “Start the film”.',
    explain: 'Each second of film needs almost two seconds to arrive. The store empties within seconds, fills up to four, and empties again. Only a faster line or a smaller picture helps.',
  },
  quiz: [
    {
      q: 'Piece 7 of a photo gets lost on the way. What happens?',
      options: ['The whole photo is sent once more', 'The last router draws the missing part', 'The sender sends piece 7 again'],
      answer: 2,
      why: 'The pieces carry numbers, so the receiver knows which one is missing. The sender repeats just that one, and it drops into its empty place.',
    },
    {
      q: 'You talk with someone in New York from London. Which way gives the longest pauses?',
      options: ['A satellite 36,000 kilometres up', 'A cable on the sea floor', 'Satellites 550 kilometres up'],
      answer: 0,
      why: 'Up and down twice makes about 156,000 kilometres. Even light needs half a second for that. The cable and the low satellites take less than a tenth.',
    },
    {
      q: 'Your line has a gap of ten seconds, but the film runs on. Why?',
      options: ['The router invents the missing pictures', 'The player lives on seconds that arrived earlier', 'Films are sent through a separate cable'],
      answer: 1,
      why: 'The player keeps a store. During the gap it shows what has already arrived. If the gap is longer than the store, the picture stops.',
    },
  ],
  sources: [
    { title: 'Computer Networks: A Systems Approach, section 1.5: Performance', by: 'L. Peterson, B. Davie', url: 'https://book.systemsapproach.org/foundation/performance.html' },
    { title: 'Computer Networks: A Systems Approach, section 3.4: Routing', by: 'L. Peterson, B. Davie', url: 'https://book.systemsapproach.org/internetworking/routing.html' },
    { title: 'RFC 791: Internet Protocol', by: 'J. Postel', year: 1981, url: 'https://www.rfc-editor.org/rfc/rfc791' },
    { title: 'RFC 9293: Transmission Control Protocol (TCP)', by: 'W. Eddy', year: 2022, url: 'https://www.rfc-editor.org/rfc/rfc9293' },
    { title: 'On Distributed Communications: I. Introduction to Distributed Communications Networks', by: 'P. Baran', year: 1964, url: 'https://www.rand.org/pubs/research_memoranda/RM3420.html' },
    { title: 'A Brief History of the Internet', by: 'B. M. Leiner et al.', url: 'https://www.internetsociety.org/internet/history-internet/brief-history-internet/' },
    { title: 'Submarine cables and the oceans: connecting the world', by: 'L. Carter et al.', year: 2009, url: 'https://www.iscpc.org/documents/?id=132' },
    { title: 'Volcanic eruptions and the global subsea telecommunications network', by: 'M. A. Clare et al.', year: 2025, url: 'https://doi.org/10.1007/s00445-025-01832-1' },
    { title: 'Using the Buffer to Avoid Rebuffers: Evidence from a Large Video Streaming Service', by: 'T.-Y. Huang et al.', year: 2014, url: 'https://arxiv.org/abs/1401.2209' },
  ],
};
