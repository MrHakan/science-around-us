export default {
  id: 'motion-graphs',
  title: 'Speed, acceleration and their graphs',
  field: 'physics',
  simple: [
    'Speed tells you how far something gets in each second. Acceleration tells you how much the speed changes in each second.',
    'Draw the distance against the time and you get a line. The steeper the line, the faster the journey.',
    'You meet these ideas in running apps, train timetables, speed limits and the stopping distance of a car.',
  ],
  sections: [
    {
      title: 'Speed: how far in each second',
      body: [
        '<p>You walk to school. After ten seconds you are about 14 metres farther on. So you cover about 1.4 metres in every second. That is your <span class="term" data-def="How far something moves in a certain time, for example 10 metres in each second.">speed</span>.</p>',
        '<p>A car in town does about 14 metres per second. That is the same as 50 kilometres per hour. To get from the first number to the second, multiply by 3.6.</p>',
        '<p>Few journeys have one speed all the way. The <span class="term" data-def="The whole distance divided by the whole time, including slow parts and stops.">average speed</span> is the whole distance divided by the whole time. A bus that rushes from stop to stop may still have a lower average speed than a cyclist who never stops.</p>',
      ].join(''),
    },
    {
      title: 'Acceleration: how fast the speed changes',
      body: [
        '<p>Press the pedal and the car gets faster. <span class="term" data-def="How much the speed changes in each second. Braking counts as a negative acceleration.">Acceleration</span> says how much. If the speed grows by 2 metres per second in each second, the acceleration is 2 metres per second, per second.</p>',
        '<p>Braking is the same thing with a minus sign. A family car in an emergency stop loses about 7 metres per second of its speed in each second. You feel that change as a push from the seat belt. You do not feel a steady speed at all, even in a plane.</p>',
      ].join(''),
    },
    {
      title: 'Reading a journey from a line',
      body: [
        '<p>The lab draws two graphs while the car drives. In the first one, the line shows how far the car has come. A flat piece means that time goes by but the distance does not change: the car is standing. A steep piece means a fast car. If the line bends upwards, the car is getting faster.</p>',
        '<p>The <span class="term" data-def="How steep a line is: how much it climbs for each step to the right.">slope</span> of this line is the speed. The dashed green line in the lab shows the slope at this very moment.</p>',
        '<p>The second graph shows the speed itself. Here the slope is the acceleration. And something surprising is hidden in it: the area under the line is the distance. Ten metres per second for five seconds is a rectangle of ten times five, and the car has moved 50 metres.</p>',
      ].join(''),
    },
    {
      title: 'Why braking takes so much road',
      body: [
        '<p>Brakes take away the same amount of speed every second. A car at 60 needs twice as many seconds to stop as a car at 30. During those seconds it also moves twice as fast on average. Twice the time at twice the speed gives four times the distance.</p>',
        '<p>Before the brakes even grip, the driver has to react. That takes about a second, one and a half if something surprises you, and more for someone who looks at a phone. All this time the car rolls on at full speed.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>For a steady acceleration <i>a</i>, the speed is <i>v</i> = <i>v</i><sub>0</sub> + <i>at</i>. The distance is the area under that sloping line: <i>x</i> = <i>v</i><sub>0</sub><i>t</i> + ½<i>at</i><sup>2</sup>. Remove the time from both and you get <i>v</i><sup>2</sup> = <i>v</i><sub>0</sub><sup>2</sup> + 2<i>ax</i>.</p>',
        '<p>A braking car ends with <i>v</i> = 0, so its braking distance is <i>v</i><sub>0</sub><sup>2</sup>/(2<i>a</i>). At 30 km/h (8.3 m/s) and 7 m/s² this is 5.0 m, at 60 km/h it is 19.8 m. Add <i>v</i><sub>0</sub> times a reaction time of one second for the whole stopping distance: 13 m and 37 m.</p>',
        '<p>In the language of calculus, speed is the derivative of the position, acceleration is the derivative of the speed, and the areas are integrals.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the 14th century scholars at Merton College in Oxford worked out that a body that speeds up evenly covers as much ground as one that moves at the average of its first and last speed. Around 1350 Nicole Oresme in Paris drew this as a picture: time along the base, speed upwards, and the area as the distance.</p>',
        '<p>Around 1604 Galileo Galilei let balls roll down a gentle ramp, slow enough to measure with a water clock. The distances grew with the square of the time. A free fall was too fast for his clocks, but he argued that it follows the same rule.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Drive and draw” the pedals set the acceleration directly. In a real car, air resistance and the engine make it shrink as you go faster. “Emergency stop” assumes a steady 7 m/s² on a dry road and 4.5 m/s² on a wet one. Real values depend on tyres, road and brakes.</p>',
        '<p>In “Two cameras” the cars are drawn about 60 times too large for the two kilometres of road, and the time runs nine times too fast. Real systems also subtract a small tolerance before anybody gets a letter.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A running app divides distance by time every few seconds and draws your speed as a line.',
    'The skid marks of a car tell the police how fast it was, because braking distance grows with the square of the speed.',
    'In a lift you feel the start and the stop, but nothing in between, when the speed is steady.',
    'A train that stops at every village can have a top speed of 160 and an average of 60 kilometres per hour.',
  ],
  misconception: {
    wrong: 'If a car brakes hard, it has no acceleration, because it gets slower.',
    right: 'Every change of speed is an acceleration. Braking is one that points backwards, and in an emergency stop it is far stronger than the start of a family car.',
  },
  relation: {
    formula: '<i>x</i> = <i>v</i><sub>0</sub><i>t</i> + ½<i>at</i><sup>2</sup> &nbsp; and &nbsp; <i>x</i><sub>brake</sub> = <i>v</i><sub>0</sub><sup>2</sup> ⁄ 2<i>a</i>',
    meaning: 'Distance x after the time t for a starting speed v<sub>0</sub> and a steady acceleration a. The distance needed to brake grows with the square of the speed.',
  },
  tryThis: [
    'Watch one trip. While the car stands still, the distance line runs flat. While it speeds up, the line bends upwards.',
    'Drag “Pedals” to 2 and let the car go. The dots on the road move apart, and the speed line climbs like a straight ramp.',
    'Now drag “Pedals” to −4 and keep it there. The speed falls to zero, and the distance line levels off.',
    'Choose “Emergency stop”, set the blue car to 25 and the red one to 50. Four pieces of orange tape again.',
    'Set “Time to react” to 2 seconds, as if the drivers were reading a message. Now even the slow car hits the ball.',
    'Choose “Two cameras” and find the highest speed between them that still gives a legal average with the braking trick.',
  ],
  predict: {
    question: 'A car needs 5 metres to brake from 30 kilometres per hour. How many metres does it need from 60, on the same road?',
    options: ['About 10 metres', 'About 15 metres', 'About 20 metres'],
    answer: 2,
    check: 'Choose “Emergency stop” with 30 and 60, press “Start again” and compare the orange tapes.',
    explain: 'The fast car needs twice as many seconds to stop and is twice as fast on average during that time. Two times two makes four times the distance.',
  },
  quiz: [
    {
      q: 'In a graph of distance against time, one part of the line is perfectly flat. What was the cyclist doing?',
      options: ['Riding at a steady speed', 'Riding along a flat road', 'Standing still'],
      answer: 2,
      why: 'Time goes on but the distance does not grow, so the cyclist is not moving. A steady speed would be a straight line that climbs.',
    },
    {
      q: 'You drive 100 kilometres in two hours, including a half-hour break. What was your average speed?',
      options: ['50 km/h', '67 km/h', '40 km/h'],
      answer: 0,
      why: 'Average speed is the whole distance divided by the whole time, breaks included: 100 kilometres in two hours. The 67 would be the average of the driving time alone.',
    },
    {
      q: 'Two cars start side by side. In the speed graph, both lines are straight, but line A is steeper than line B. What does that mean?',
      options: ['Car A has a higher top speed', 'Car A gains speed more quickly', 'Car A has driven uphill'],
      answer: 1,
      why: 'In a speed graph the steepness is the acceleration. A steep line means more speed gained in each second. It says nothing about the top speed.',
    },
  ],
  sources: [
    { title: 'Physics, section 2.3: Position vs. Time Graphs', by: 'OpenStax', url: 'https://openstax.org/books/physics/pages/2-3-position-vs-time-graphs' },
    { title: 'Physics, section 2.4: Velocity vs. Time Graphs', by: 'OpenStax', url: 'https://openstax.org/books/physics/pages/2-4-velocity-vs-time-graphs' },
    { title: 'College Physics 2e, section 2.5: Motion Equations for Constant Acceleration in One Dimension', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/2-5-motion-equations-for-constant-acceleration-in-one-dimension' },
    { title: '“How Long Does It Take to Stop?” Methodological Analysis of Driver Perception-Brake Times', by: 'M. Green', year: 2000, url: 'https://doi.org/10.1207/sthf0203_1' },
    { title: 'Effects of average speed enforcement on speed compliance and crashes: A review of the literature', by: 'D. W. Soole et al.', year: 2013, url: 'https://doi.org/10.1016/j.aap.2013.01.018' },
  ],
};
