export default [
  {
    slug: 'how-can-a-photo-be-made-of-numbers',
    q: 'How can a photo be made of nothing but numbers?',
    path: ['digital-images', 'vision', 'photons'],
    answer: 'The camera divides the picture into a grid of points. For each point it writes down three numbers: how much red, how much green and how much blue. A phone photo has about twelve million points, so it is a list of thirty-six million numbers. The screen turns them back into light.',
    steps: [
      { title: 'A picture you can touch', text: 'This is a photo of a lighthouse, lying on a table. Each point has become a column. Bright points stand high, dark ones low. The picture has 72 by 48 points, much less than any phone.', view: 'pixels', set: { mode: 'pixels', fine: '72', shades: '256', split: 0 }, hold: 12, memos: [{ at: 'tower', title: 'White stands high', text: 'The white bands of the tower, 255 at the brightest.' }] },
      { title: 'Go close', text: 'From close by there is no lighthouse any more, only columns of one colour each. A point has no shape and no detail inside. If you zoom into a photo as far as you can, you see the same.', view: 'near', hold: 11, memos: [{ at: 'column', title: 'A pixel', text: 'The word is short for picture element.' }] },
      { title: 'Fewer points', text: 'Now the same photo with only 18 points across. The tower is still there if you half close your eyes, but the lamp and the clouds are gone. What was never written down cannot be brought back later.', view: 'pixels', set: { fine: '18' }, hold: 12, memos: [{ at: 'tower', title: 'Two points wide', text: 'Too few for a lamp and a balcony.' }] },
      { title: 'Three pictures in one', text: 'Pull the colours apart: every photo is a red, a green and a blue picture on top of each other. The white bands of the tower are bright in all three. The red bands are bright only in the red one.', view: 'layers', set: { fine: '36', split: 1 }, ease: 3, hold: 14, memos: [{ at: 'red', title: 'No bands here', text: 'In red light, white and red look alike. Three colours are enough, because your eye has three kinds of cones.' }] },
      { title: 'How many steps?', text: 'Each number can have 256 steps. With only 4 steps the sky breaks into bands, because the soft change from blue to white falls between the steps. 256 are just enough that you hardly see an edge.', view: 'pixels', set: { fine: '72', split: 0, shades: '4' }, ease: 1, hold: 13, memos: [{ at: 'sky', title: 'Bands in the sky', text: 'Two bits for each number instead of eight.' }] },
      { title: 'A very long list', text: 'Our small photo already needs ten thousand numbers. A phone takes twelve million points, thirty-six million numbers, for a single picture. Yet the file on your phone is about ten times smaller. That is the work of the next question.', view: 'pixels', set: { shades: '256' }, hold: 13, memos: [{ at: 'sky', title: 'Almost the same', text: 'Neighbours in the sky hardly differ. That can be used.' }] },
    ],
    sources: [
      { title: 'Computer Networks: A Systems Approach, section 7.2: Multimedia Data', by: 'L. Peterson, B. Davie', url: 'https://book.systemsapproach.org/data/multimedia.html' },
      { title: 'Fiftieth Anniversary of First Digital Image Marked', by: 'National Institute of Standards and Technology', year: 2007, url: 'https://www.nist.gov/news-events/news/2007/05/fiftieth-anniversary-first-digital-image-marked' },
    ],
  },
  {
    slug: 'why-does-a-squeezed-photo-get-blocky',
    q: 'Why does a strongly squeezed photo break into little squares?',
    path: ['digital-images', 'waves'],
    answer: 'A JPEG file cuts the photo into squares of eight by eight points and describes each one as a mix of 64 wave patterns. To save room it rounds the weak ones to nothing. If too much is rounded, each square keeps only a rough shade, and the edges between the squares no longer fit.',
    steps: [
      { title: 'One photo, many squares', text: 'The photo is cut into squares of eight by eight points. The yellow frame marks one on the edge of the tower. Each square is worked on alone and knows nothing of its neighbours.', view: 'squeeze', set: { mode: 'squeeze', quality: 90, block: 'edge' }, hold: 12, memos: [{ at: 'frame', title: 'One block', text: 'You see it enlarged on the right.' }] },
      { title: 'Sixty-four patterns', text: 'Any such square can be mixed from 64 fixed patterns, from plain grey to a fine chequer. The bars say how much of each is needed: blue adds a pattern, red takes it away. The coarse ones, at the back left, matter most.', view: 'waves', hold: 14, memos: [{ at: 'wave', title: 'A recipe', text: 'The eye sees coarse shapes well and fine ripples badly.' }] },
      { title: 'Rounding to nothing', text: 'Now the trick: every bar is rounded to a rough step, and the steps are widest for the fine patterns. Most of the bars become zero, and zeros cost almost no room. The file has shrunk to about a thirteenth, and you can hardly tell.', view: 'squeeze', set: { quality: 75 }, ease: 3, hold: 15, memos: [{ at: 'low', title: 'What stays', text: 'On average 17 or 18 of 64 bars are left.' }] },
      { title: 'Smooth sky, rough grass', text: 'A square in the sky needs only a few bars. The grass needs many, because nothing in it repeats. That is why a photo of a meadow makes a larger file than one of the sky, although both have the same number of points.', view: 'squeeze', set: { block: 'grass' }, ease: 1, hold: 13, memos: [{ at: 'frame', title: 'Grass', text: 'Its bars are spread far over the table.' }] },
      { title: 'Too much', text: 'Quality 10. Only four or five bars remain in each square. Many squares are now one flat shade with a slope in it, and at the seams the shades do not meet. That is the blocky look.', view: 'photo', set: { quality: 10, block: 'edge' }, ease: 4, hold: 14, memos: [{ at: 'corner', title: 'Seams', text: 'You see the grid of the squares, not of the points.' }] },
      { title: 'Gone for good', text: 'What was rounded away does not come back. If a picture is saved again and again by different programs, it loses a little each time. Keep the original, and squeeze only the copy you send.', view: 'squeeze', set: { quality: 5 }, ease: 2, hold: 13, memos: [{ at: 'enlarged', title: 'The tower?', text: 'A hundredth of the room, and it shows.' }] },
    ],
    sources: [
      { title: 'Computer Networks: A Systems Approach, section 7.2: Multimedia Data', by: 'L. Peterson, B. Davie', url: 'https://book.systemsapproach.org/data/multimedia.html' },
      { title: 'Digital Compression and Coding of Continuous-Tone Still Images (Recommendation T.81)', by: 'International Telecommunication Union', year: 1992, url: 'https://www.w3.org/Graphics/JPEG/itu-t81.pdf' },
    ],
  },
  {
    slug: 'how-can-a-file-shrink-without-losing-anything',
    q: 'How can a file shrink without losing anything?',
    path: ['digital-images', 'error-codes', 'entropy'],
    answer: 'By saying the same thing in fewer words. Instead of “blue, blue, blue” forty times, the file says “40 times blue”. Colours that come often get short signs, rare ones long signs. After unpacking every point is back. It works only if something repeats: pure chance cannot be packed.',
    steps: [
      { title: 'A simple drawing', text: 'A drawing of the lighthouse in a few plain colours. Neighbours of the same colour are tied into one rod. The whole sky row is a single rod: one colour and one length instead of 36 points.', view: 'runs', set: { mode: 'runs', pic: 'drawing', loose: 0.5 }, hold: 13, memos: [{ at: 'rod', title: 'Say it once', text: '“36 times light blue.”' }] },
      { title: 'And back again', text: 'Push the rods together, and there is the drawing, every point exactly as before. Nothing was rounded. Screenshots, logos and texts are packed in this way, and so are the files in a ZIP folder.', view: 'runs', set: { loose: 0 }, ease: 3, hold: 12, memos: [{ at: 'rod', title: 'No loss', text: 'In a bank statement not a single digit may change.' }] },
      { title: 'A photo resists', text: 'Now the photo. Its colours change from point to point, if only a little, so there are hardly two equal neighbours. The rods are almost all one point long, and the packing saves very little.', view: 'runs', set: { pic: 'photo', loose: 0.5 }, hold: 13, memos: [{ at: 'busy', title: 'Nearly the same', text: 'Nearly is not enough here. It must be exactly the same.' }] },
      { title: 'Chance cannot be packed', text: 'Here every point is drawn by lot. Nothing repeats, there is nothing to say more briefly, and the packed file is even larger than the plain one. No program can shrink pictures like this one, except by rare luck.', view: 'runs', set: { pic: 'noise' }, hold: 13, memos: [{ at: 'busy', title: 'All news', text: 'Packing means leaving out what one could have guessed.' }] },
      { title: 'Which one for what?', text: 'So drawings, texts and screenshots are best packed without loss, for example as PNG. Photos go into a JPEG, which leaves out what the eye does not miss. Text in a JPEG gets grey smudges around the letters.', view: 'runs', set: { pic: 'drawing', loose: 0.3 }, hold: 13, memos: [{ at: 'rod', title: 'Compare the bars', text: 'The drawing needs a fraction of the room of the photo.' }] },
    ],
    sources: [
      { title: 'Portable Network Graphics (PNG) Specification (Third Edition)', by: 'World Wide Web Consortium', year: 2025, url: 'https://www.w3.org/TR/png-3/' },
      { title: 'RFC 1951: DEFLATE Compressed Data Format Specification', by: 'P. Deutsch', year: 1996, url: 'https://www.rfc-editor.org/rfc/rfc1951' },
      { title: 'A Mathematical Theory of Communication', by: 'C. E. Shannon', year: 1948, url: 'https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf' },
    ],
  },
];
