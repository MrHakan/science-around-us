import { clamp, fmt, label, fontFamily, TAU } from '../kit.js';

// Lab model: an equirectangular world map (longitude and latitude drawn as a square grid).
// - Ship position in degrees; distance to Istanbul along a great circle (haversine on a sphere),
//   where one minute of arc is one nautical mile (1852 m).
// - "Sun and clock" mode: the reader enters what a navigator measures at local noon.
//   Latitude = 90° − noon Sun height + declination (Sun to the south) or height + declination − 90°
//   (Sun to the north); longitude = 15° × (12 h − Greenwich time of local noon), west negative.
//   Declination δ ≈ −23.44° cos(360° (day + 10) / 365); local noon is taken as 12:00 local mean time
//   (no equation of time). Dragging the ship fills in the values it would measure.
// - Coastlines are rough hand-made outlines (a few degrees accurate), only for orientation.

const ISTANBUL = { lat: 41.01, lon: 28.98 };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const parse = (s) => s.trim().split(/\s+/).map((p) => p.split(',').map(Number));

// Rough outlines, "lon,lat" pairs.
const LAND = [
  // North America
  `-168,65.6 -163,70 -156,71.3 -141,69.7 -128,70.2 -115,68.5 -97,68 -90,68.5 -94,61 -94,58.8 -88,56.8 -82,55 -80,51.5 -79,55.5 -77,60.5 -78,62.4 -72,61.8 -65,60.3 -61,56 -56,52 -60,47.5 -64,48.5 -66,45 -64,44.5 -66,44 -70,41.7
   -74,40.6 -75.5,35.2 -81,31.5 -80.1,26.5 -80.4,25.2 -82.7,27.8 -84,30 -89,30.2 -94,29.6 -97.2,27.8 -97.6,22 -96,19 -91,18.6 -90.5,21 -87,21.5 -88.2,15.8 -83.2,15 -83.6,11 -79.5,9.4 -77.4,8.6 -78.5,7.6 -80.5,7.4 -83,8.2 -85.8,10.8
   -87.5,13.2 -91.5,14 -94.5,16 -97,15.8 -101.5,17.5 -105.6,20.4 -105.5,23 -109,25.8 -112.5,29.5 -114.7,31.7 -112.8,28.5 -110,24 -109.9,22.9 -112.1,24.8 -114,28 -117.1,32.5 -120.6,34.6 -122.5,37.8 -124.2,40.4 -124,46.2 -124.7,48.4
   -127.5,50.5 -131,54 -135,57.5 -140,59.8 -146,60.8 -152,59 -158,57 -164,54.8 -158,58.5 -162,59.9 -165,62.5 -164.5,64.5`,
  // Greenland
  `-73,78 -60,82 -35,83.6 -20,82 -18,77 -22,70.5 -32,68 -40,65 -43,60 -49,61.5 -53,66 -55,70.5 -58,75.5 -68,77`,
  // Arctic Canada: Baffin, Ellesmere, Victoria and Banks islands; Newfoundland
  `-80,73.7 -72,71.5 -66,68 -61.8,66.6 -64,64.5 -65,62.8 -68,62.5 -72.5,63.5 -77.5,64.3 -74,66.5 -80,69 -85,70 -88,73.5`,
  `-90,76.5 -75,78.5 -62,82 -70,83 -90,81.5 -95,79`,
  `-118,71 -105,69 -101,70 -104,73 -115,73.5 -125,72 -122,74.5 -118,73.5`,
  `-59.4,47.6 -55.6,51.6 -53.5,49.5 -52.7,47.6 -53.6,46.6 -56,47 -58.5,47.6`,
  // Cuba, Hispaniola
  `-84.9,21.9 -82.4,23.1 -77,22 -74.1,20.2 -77.7,19.9 -80.5,21.7`,
  `-74.4,18.4 -72.8,19.9 -68.4,18.6 -71.4,17.6`,
  // South America
  `-77.4,8.6 -75.6,10.5 -71.6,12.4 -68,10.6 -62,10.7 -60,8.5 -57,6 -52,5 -50,1.5 -48,-1 -44,-2.5 -38.5,-3.7 -35.2,-5.5 -35,-9 -38.5,-13 -39,-17.5 -40.5,-21.5 -43.2,-22.9 -48.5,-26 -48.7,-28.5 -51,-31 -53.4,-33.7 -56,-34.9 -57.5,-36.3
   -57.5,-38 -62,-39 -62.5,-41 -65,-42.5 -67.5,-46 -65.8,-47.8 -69,-51 -68.4,-52.4 -67.3,-56 -72,-53.5 -75,-50 -74,-46 -73.5,-41.5 -73.2,-37 -71.6,-33 -71.4,-30 -70.3,-23.6 -70.3,-18.5 -76.2,-13.6 -79,-8 -81.3,-5.1 -80,-2.5
   -80.1,-0.5 -78.8,1.8 -77.3,4 -77.5,7`,
  // Africa
  `-5.9,35.8 -1,35.4 3,36.8 10.2,37.2 11,35.5 10.2,33.8 13.2,32.9 15.5,32.4 19.5,30.3 20,32.1 23,32.6 25,31.6 29.9,31.2 32.3,31.3 32.5,29.9 33.8,27.2 35.5,23.9 37.2,19.6 39.5,15.6 43.3,12.4 44,10.4 45,10.4 51.3,11.8 51,10.4 49,6 48,5
   45.3,2 42.5,-0.4 39.7,-4 39.3,-6.8 40.5,-10.5 40.6,-15 36.9,-17.9 35,-20 35.5,-24 32.6,-25.9 31,-29.8 27.9,-33 25.6,-33.9 20,-34.8 18.4,-34.3 18,-32.8 16.5,-28.6 15.2,-27 14.5,-22.9 11.8,-17.2 12.3,-13.5 13.2,-8.8 12.2,-6
   11.8,-4.8 9.4,0.4 9.7,3.9 8,4.5 6,4.3 3.4,6.4 -0.2,5.5 -4,5.3 -7.5,4.4 -10.8,6.3 -13.2,8.5 -15,11 -16.8,13.4 -17.5,14.7 -16.1,18 -17,21 -15,24 -14.5,26.1 -9.6,30.4 -9.3,32.3 -6.8,34`,
  `49.3,-12 50.5,-15.5 49.6,-17 47,-25 45,-25.5 43.7,-23.5 44,-20 44.5,-16.2 47,-15.5`,
  // Eurasia: from Gibraltar east along the Mediterranean, around Arabia, India and East Asia,
  // west along the Arctic coast, then around Scandinavia and western Europe.
  `-5.6,36 -2,36.8 -0.4,39.5 2.2,41.4 3.2,42.4 4.8,43.4 7.3,43.7 8.9,44.4 10.3,43.5 11.1,42.4 12.3,41.7 13.6,41.2 14.2,40.8 15.3,40 15.6,39 15.65,38 16.1,37.9 16.6,38.4 17.1,39.1 16.6,39.8 17.2,40.45 18.4,39.8 18.5,40.15 16.9,41.1
   16.2,41.9 14.2,42.5 13.6,43.6 12.3,44.4 12.3,45.4 13.7,45.65 13.6,44.8 14.3,45.3 15.2,44.1 16.4,43.5 18.1,42.65 19.4,41.85 19.4,40.45 20,39.7 20.7,38.8 21.7,38.25 21.7,36.9 22.5,36.4 23,36.5 22.8,37.6 24,37.65 23.6,38.3
   22.95,39.36 22.6,40 22.9,40.6 23.9,40.2 24,40.7 25.9,40.85 26.2,40.6 26.2,40.05 26.4,40 26.06,39.48 26.7,39.3 26.8,38.6 27.1,38.4 26.3,38.3 27.3,37 28,36.7 29.1,36.6 29.6,36.2 30.6,36.85 32,36.55 32.8,36 34.6,36.8 36.2,36.6
   35.9,36.1 35.8,35.5 35.8,34.4 35.5,33.9 35,32.8 34.5,31.5 32.3,31.25 32.55,29.95 33.6,28.2 34.25,27.75 34.6,28.6 34.95,29.5 35,28 36.5,26 38,24.1 39.2,21.5 41,19 42.6,16.9 43.4,12.7 45,12.8 49.1,14.5 52.2,15.6 55,17 57,18.9
   58.8,20.5 59.8,22.5 58.6,23.6 56.3,26.4 55.3,25.3 52,24 51.6,25.3 51.2,26.2 50.1,26.4 48.5,28.5 47.9,29.4 48.5,29.9 50.8,28.9 52.5,27.4 56.3,27.2 57.3,25.6 62.3,25.1 66.6,25.4 67,24.85 68.5,23.5 69.1,22.5 70.4,20.9 72.8,21.2
   72.8,19 73.8,15.5 74.8,12.9 76.3,9.9 77.5,8.1 79.85,10.3 80.3,13.1 80.2,15.5 82.2,16.9 83.3,17.7 85.8,19.8 87,21.4 88.3,21.6 90,22 91.8,22.3 92.3,20.8 94.3,18.2 94.4,16 96.2,16.8 97.6,16.5 98.6,12 98.4,7.9 100.3,5.4 101.4,2.9
   103.5,1.3 104.2,1.4 103.3,3.8 102.3,6.1 100.6,7.2 99.2,10.5 100,12.6 100.5,13.5 101,12.7 102.3,12.2 103.5,10.6 104.5,10.4 104.8,8.6 106.7,10.4 107.1,10.35 109.2,11.6 109.3,13.8 108.2,16.1 105.7,18.7 106.7,20.8 108,21.5 110.2,20.3
   111,21.5 113.3,22.2 114.2,22.3 116.7,23.3 118.1,24.5 119.3,26.1 121.5,28.5 121.9,30.9 120.5,32.5 119.4,34.7 120.4,36.1 122.5,37.4 121.4,37.5 119,37.2 117.7,39 119.6,39.9 121.6,38.9 124.4,40.1 125.4,38.7 126.6,37.5 126.7,36
   126.3,34.6 127.7,34.7 129,35.1 129.4,36 128.6,38.2 127.5,39.9 129.2,40.7 129.8,41.8 130.7,42.3 131.9,43.1 135.1,43.5 138,46.5 140.4,48.9 140.8,51.5 141,52.9 137.8,54 138.2,56.45 140.6,57.7 143.2,59.4 148,59.3 150.8,59.6 154.5,59.2
   158.5,61.6 163.5,62.3 159.9,59.1 156.3,57.2 156.7,50.9 158.6,52.9 160,54.2 162.5,56.2 163.3,57.8 165.8,60.3 170.3,60 174,62 177.5,62.6 179.2,63.2 180,65 180,69 170.3,69.9 161.5,69.6 152.5,70.9 140,72.5 129.5,72.9 126.5,73.4
   113,73.7 104.3,77.7 96,76.2 87,74.9 80.5,73.5 72,72.8 69.7,73.5 66.5,70.5 60,69.8 57,68.6 53.6,68.6 43.3,68.6 41,66.6 40,67.8 35,69.2 28,70.9 25.8,71.1 18.9,69.8 14.5,68.2 12.4,66 10.4,63.6 5.1,62.2 5.3,60.4 5.6,58.9 7,58 10,59.05
   10.7,59.9 11,59 11.9,57.7 12.9,55.6 13.8,55.4 16.4,56.7 16.6,57.8 18.1,59.3 17.15,60.7 18,62.6 20.3,63.8 22.2,65.6 25.4,65 23.1,63.8 21.6,63.1 21.4,61.5 22.3,60.4 25,60.2 26.9,60.5 30.2,59.9 28,59.47 24.7,59.4 23.5,59.2 24.5,58.4
   24.1,57 22.6,57.7 21,56.5 21.1,55.7 20,54.9 18.7,54.4 16.2,54.2 14.2,53.9 12.1,54.2 10.9,54 10.1,54.4 10.5,55 10.6,57.7 9.9,57.1 8.6,57.1 8.1,56.5 8.1,55.5 8.6,54.9 8.7,53.9 7,53.5 6,53.45 4.8,52.95 4.1,52 3.4,51.4 2.5,51.1
   1.6,50.9 1.6,50.2 0.1,49.5 -1.3,49.4 -1.6,49.65 -1.9,48.7 -3.5,48.8 -4.8,48.4 -4.2,47.8 -2.2,47.3 -1.2,46.2 -1.2,44.6 -1.8,43.4 -3.8,43.5 -8.3,43.5 -9.3,42.9 -8.9,41.9 -8.6,41.15 -9.5,38.75 -8.8,38 -9,37 -7.4,37.2 -6.3,36.5`,
  `-180,65 -180,68.9 -175,67.6 -171.7,66.9 -169.7,66.1 -171,65.5 -173,64.3 -175.5,65.5 -178.5,65.6`,
  // Islands of Europe and the Arctic
  `-5.7,50.1 -3.5,50.4 -1.5,50.7 1.3,51.1 1.75,52.5 0.3,53 -0.1,54.1 -1.6,55.6 -2.1,57.1 -1.8,57.6 -3.1,58.6 -5,58.6 -5.8,57.3 -6.2,56.3 -5.1,55.4 -4.9,54.6 -3.4,54.9 -3,53.4 -4.6,53.3 -4.2,52.7 -5.3,51.9 -3.2,51.4 -4.2,51.2`,
  `-6.3,53.35 -6.2,54.1 -5.5,54.6 -6.3,55.2 -7.3,55.4 -8.5,54.8 -10,54.2 -9.9,53.4 -10.5,52.1 -9.8,51.45 -8.3,51.8 -6.4,52.2`,
  `-22.7,63.8 -24.5,65.5 -22,66.4 -16,66.5 -13.5,65.1 -15,64.3 -19,63.4 -21,63.8`,
  `12.5,38 13.4,38.1 15.6,38.25 15.1,37.5 15.1,36.7 14.2,37 12.4,37.8`,
  `8.2,41 9.2,41.2 9.4,43 9.55,42.1 9.8,40.5 9.6,39.1 8.5,38.9 8.4,39.8`,
  `23.5,35.3 24,35.5 26.3,35.3 26.1,35 24.7,34.9`,
  `32.4,34.7 32.3,35 33,35.4 34.6,35.7 34,35 33,34.6`,
  `11,78.5 16,80 27,80 22,78 16,76.5`,
  `52,71.5 55,70.6 57.5,70.7 60,72.5 66,75.5 69,76.9 66,77 59,76 55,74.5 52.5,72.5`,
  // Asia's islands
  `79.8,8 80.2,9.8 81.2,8.5 81.9,7.3 80.6,5.9 79.9,6.8`,
  `129.8,33.3 130.5,31.2 131.5,31.6 132,33 132.5,33 134.2,33.3 135.8,33.5 137,34.6 138.8,34.6 140.9,35.7 141,38.27 142,39.5 141.5,41.4 140,40.8 140.1,39.7 139,37.9 137.2,37.4 136,36 135.5,35.6 133,35.5 131,34`,
  `140.1,41.4 139.8,42.6 141.7,45.4 145.3,44.35 145.6,43.3 143.25,41.9 141,42.4`,
  `142,46 142.8,46.6 143.6,49.3 143,51 143,54 142.7,54.4 142,53 142,51.5 141.8,48 141.9,46`,
  `120.1,23 121,25.3 122,25 121.5,23 120.9,21.9 120.2,22.6`,
  `108.6,19.2 110,20.1 111,19.6 109.5,18.2`,
  `119.8,16.3 120.5,18.5 122.2,18.5 122.5,17 121.6,15.8 122.2,14.2 124.2,13 123,13.4 121,13.8 120.6,14.4 120,15`,
  `122,7 123.5,7.9 125.4,9.8 126.6,7.3 126,6.2 125.4,5.6 124,7.1 122.1,6.9`,
  `109.6,2 111,1.6 113,3.2 114,4.6 115.4,5.2 116,6 117.2,7 119.2,5.4 118,4.4 117.8,1 119,0.9 117.5,0.5 116.8,-1.25 116.3,-3.9 114.6,-3.3 111.8,-3.4 110.2,-2.9 110.1,-1.7 109.1,-0.3 109,1.5`,
  `95.3,5.6 97.5,5.2 98.7,3.8 100.4,2.2 101.5,1.7 103.3,0.5 104.4,-1 105.9,-3 105.8,-5.9 104.5,-5.8 102.3,-4 100.4,-1 98.8,1.7 96.1,4.2`,
  `105.2,-6.8 106.8,-6.1 108.56,-6.7 110.4,-6.9 112.7,-7.2 114.4,-7.8 114.4,-8.4 112,-8.3 110,-8.1 108,-7.7 105.6,-6.9`,
  `119.5,-5.5 118.8,-2.6 119.8,0 120.5,0.9 122.5,1 125.1,1.6 124.3,0.4 121.2,0.4 121.6,-1 123.4,-0.9 122.4,-1.8 121.3,-2 122,-3.5 122.6,-5.4 120.5,-5.5`,
  `131,-1.2 134,-0.8 135.5,-3.3 137.8,-1.5 140.7,-2.6 144,-3.8 145.8,-5.2 147.6,-6.7 150,-10.3 150.6,-10.6 147.2,-9.5 144,-7.7 143,-9.2 142.6,-9.3 141,-9.1 138,-8.3 137.6,-5.2 134.2,-4 133.7,-3.7 132,-2.9`,
  // Australia and New Zealand
  `114.1,-21.8 113.6,-26 114.6,-28.8 115.75,-32 115.1,-34.4 117.9,-35 121.9,-33.9 124,-33 126,-32.3 129,-31.6 131.2,-31.5 134.2,-32.7 135.9,-34.8 137.8,-32.5 138.5,-34.9 139.5,-35.8 140.5,-38 143.5,-38.8 144.9,-37.8 146.4,-39.1
   148.2,-37.8 150,-37.5 151.2,-33.9 153,-31 153.6,-28.6 153.1,-27.5 153.1,-25 150.5,-22.5 149.2,-21.1 146.8,-19.3 145.8,-16.9 145.3,-15 143.5,-14 142.5,-10.7 141.9,-12.6 141.5,-15.5 140.8,-17.5 139.5,-17.4 137,-15.9 135.9,-15
   136.8,-12.2 132.6,-11.3 130.8,-12.4 129.5,-14.9 128.1,-15.5 126,-14.2 123.5,-16.5 122.2,-17.95 119,-20 118.6,-20.3 116.8,-20.6`,
  `144.6,-40.7 148.3,-40.9 148.3,-42.2 147.3,-43.3 146,-43.6 145.2,-42.2`,
  `172.7,-34.4 174.3,-35.6 175.5,-36.5 178.5,-37.7 177.9,-39.3 176.9,-39.5 175.2,-41.6 174.8,-41.3 175,-40 173.8,-39.3 174.6,-37.2 173,-35.2`,
  `172.7,-40.5 174.3,-41.7 173,-43 172.7,-43.8 171.2,-44.4 170.6,-45.9 168.4,-46.6 166.5,-45.8 168.2,-44 170.2,-43 171.2,-42.4 172.1,-40.9`,
  // Antarctica
  `-180,-90 -180,-78 -158,-77.8 -150,-77 -130,-74.5 -110,-74 -90,-72.5 -75,-71.5 -68,-68 -65,-66 -57,-63.3 -60,-73 -60,-75 -40,-78 -30,-77.5 -20,-73 -8.3,-70.6 0,-70.5 20,-70 39.6,-69 62.9,-67.6 70,-69.3 77.9,-68.6 90,-66.5 110,-66.2
   140,-66.7 160,-69.5 170.3,-71.3 180,-78 180,-90`,
].map(parse);
// Seas inside the land outline.
const INLAND_SEAS = [
  // Black Sea
  `29.1,41.2 28,41.8 27.9,42.5 27.9,43.2 28.7,44.2 29.7,45.2 30.7,46.5 32,46.5 33.6,46 32.5,45.4 33.4,45.2 33.5,44.5 34.2,44.5 35.4,45.03 36.6,45.4 37.8,44.7 39.7,43.6 41.6,41.6 39.7,41 36.3,41.3 35.15,42.03 32.4,41.75 30.2,41.18`,
  // Caspian Sea
  `47.5,43 49.6,40.4 50.4,40.4 48.85,38.75 49.5,37.47 51.6,36.7 54,36.9 53.9,37.3 53,39.5 52.97,40 53.5,41.2 52.7,41.5 51,42 51.2,43.65 50.3,44.5 53,46.5 51.9,47.1 49.5,46.5 48,46 47,44.5`,
].map(parse);

const declination = (day) => -23.44 * Math.cos((TAU * (day + 10)) / 365);
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;

function dateText(day) {
  let d = Math.round(day);
  let m = 0;
  while (m < 11 && d > MONTH_DAYS[m]) { d -= MONTH_DAYS[m]; m += 1; }
  return `${d} ${MONTHS[m]}`;
}
/** 41.5, 'N', 'S' → "41° 30′ N". */
function dm(value, pos, neg) {
  let total = Math.round(Math.abs(value) * 60);
  const d = Math.floor(total / 60);
  total -= d * 60;
  const hemi = total === 0 && d === 0 ? '' : value >= 0 ? ` ${pos}` : ` ${neg}`;
  return `${d}° ${String(total).padStart(2, '0')}′${hemi}`;
}
function hhmm(hours) {
  const mins = Math.round(clamp(hours, 0, 24) * 60);
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
}
/** Great-circle angle between two points, in degrees (haversine). */
function arcDeg(a, b) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return deg(2 * Math.asin(Math.min(1, Math.sqrt(h))));
}
function greatCircle(a, b, n = 72) {
  const v = (p) => [Math.cos(rad(p.lat)) * Math.cos(rad(p.lon)), Math.cos(rad(p.lat)) * Math.sin(rad(p.lon)), Math.sin(rad(p.lat))];
  const [p, q] = [v(a), v(b)];
  const omega = rad(arcDeg(a, b));
  if (omega < 1e-6) return [a];
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const s1 = Math.sin((1 - t) * omega) / Math.sin(omega);
    const s2 = Math.sin(t * omega) / Math.sin(omega);
    const [x, y, z] = [0, 1, 2].map((k) => s1 * p[k] + s2 * q[k]);
    return { lat: deg(Math.asin(clamp(z, -1, 1))), lon: deg(Math.atan2(y, x)) };
  });
}

export default {
  id: 'navigation',
  title: 'Finding your way: latitude, longitude and GPS',
  field: 'earth',
  simple: [
    'Latitude says how far north or south of the equator you are, and longitude how far east or west of Greenwich.',
    'At sea, one nautical mile is one minute of latitude, and a knot is one nautical mile per hour.',
    'The noon Sun gives your latitude, a clock gives your longitude, and today GPS works both out from satellite time signals.',
  ],
  sections: [
    {
      title: 'An address for every place on Earth',
      body: `<p>Imagine lines drawn on a globe. Some circle it from east to west, like the equator. Others run from pole to pole, like the segments of an orange. Together they make a grid, so every place on Earth has its own address.</p>
      <p>Your <span class="term" data-def="How far north or south of the equator a place is, as an angle from 0° at the equator to 90° at each pole.">latitude</span> says how far north or south of the equator you are. It runs from 0° at the equator to 90° at each pole. Your <span class="term" data-def="How far east or west of Greenwich a place is, as an angle from 0° up to 180° east or west.">longitude</span> says how far east or west you are. It is counted from the <span class="term" data-def="The north–south line through Greenwich in London from which longitude is counted. It is 0° longitude.">prime meridian</span>, a line through Greenwich in London. Longitude goes up to 180° east or west, on the far side of the world.</p>
      <p>Istanbul lies at about 41° north and 29° east. So it is a little less than halfway from the equator to the North Pole.</p>`,
    },
    {
      title: 'Nautical miles and knots',
      body: `<p>Each degree is split into 60 minutes, like an hour. Sailors made one minute of latitude their unit of distance, the <span class="term" data-def="A unit of distance at sea: 1852 metres, about one minute of latitude.">nautical mile</span>. It is 1852 metres, about 15 percent longer than a mile on land. A ship’s speed is given in <span class="term" data-def="A speed of one nautical mile per hour, about 1.85 kilometres per hour.">knots</span>, or nautical miles per hour. A ship at 12 knots covers 12 nautical miles each hour, about 22 kilometres.</p>
      <p>This makes charts easy to use. The latitude scale on the side of a chart is also a distance scale. A navigator measures a distance with a pair of dividers and reads it off that scale in nautical miles. On a globe, the shortest path between two ports is part of a <span class="term" data-def="A circle around a globe whose centre is Earth’s centre. The shortest route between two places follows one.">great circle</span>. On a flat map it often looks curved.</p>`,
    },
    {
      title: 'Position from the sky and a clock',
      body: `<p>The sky gives you latitude. North of the equator, the Pole Star stands above the horizon at about the same angle as your latitude. Near Istanbul it is about 41° high. The Sun works too. It is highest at local noon, and its height then depends on your latitude and the date. Sailors measure these angles with a <span class="term" data-def="A navigator’s instrument that measures the angle between the Sun or a star and the horizon.">sextant</span>.</p>
      <p>A clock gives you longitude. Earth turns once a day, which is 15° every hour. So noon comes later the farther west you are. Say your ship’s clock keeps Greenwich time. If the Sun is highest when it reads two in the afternoon, noon reached you two hours after Greenwich. You are 30° west. This only works with a clock that keeps exact time on a rolling ship, a <span class="term" data-def="A very accurate clock built to keep time at sea, used to find longitude.">chronometer</span>.</p>`,
    },
    {
      title: 'Compass and GPS',
      body: `<p>A compass needle points to magnetic north, not to the North Pole. The angle between the two is called <span class="term" data-def="The angle between magnetic north and true north. It changes from place to place and slowly from year to year.">variation</span>. It changes from place to place and slowly from year to year, so charts print it. The ship’s own steel also pulls the needle a little, and navigators correct for that too.</p>
      <p>GPS satellites circle about 20 200 kilometres up, more than one and a half times the width of Earth. Each one sends out its position and the exact time. Your receiver notes how long each signal took to arrive. The signals travel at the speed of light, so each delay gives a distance. Only one point fits all the distances. A receiver needs at least four satellites, because the fourth one corrects the error of its own clock. Your phone only listens, so the satellites never learn where you are.</p>`,
    },
    {
      title: 'The maths',
      deeper: true,
      body: `<p>At local noon, with the Sun to the south, latitude = 90° − <i>h</i> + <i>δ</i>, where <i>h</i> is the Sun’s height and <i>δ</i> its declination: the latitude where the Sun is overhead that day, north positive. With the Sun to the north, latitude = <i>h</i> + <i>δ</i> − 90°. The lab estimates <i>δ</i> ≈ −23.44° × cos(360° × (day + 10) / 365).</p>
      <p>Longitude difference = 15° × time difference in hours: west if your noon comes later than Greenwich noon. One minute of time is 15′ of longitude, which is 15 nautical miles at the equator.</p>
      <p>For distance, the lab finds the angle <i>d</i> between two places seen from Earth’s centre: cos <i>d</i> = sin <i>φ</i><sub>1</sub> sin <i>φ</i><sub>2</sub> + cos <i>φ</i><sub>1</sub> cos <i>φ</i><sub>2</sub> cos Δ<i>λ</i>, with latitudes <i>φ</i> and longitude difference Δ<i>λ</i>. Each minute of <i>d</i> is one nautical mile. GPS turns travel time into distance with the speed of light, so a clock error of one millionth of a second means about 300 metres.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Navigators found latitude from the Sun and the Pole Star for centuries. Longitude was much harder, because it needs the time at a home port. In 1714 the British Parliament offered a large reward for a practical method. John Harrison, a carpenter who taught himself clockmaking, spent decades building sea clocks. His fourth, H4, looks like a large pocket watch. On a voyage to Jamaica in 1761–62 it kept time well enough to find longitude, and a trial to Barbados in 1764 confirmed it. In 1765 Parliament voted him 10 000 pounds.</p>
      <p>In 1884 a conference in Washington, D.C., chose the meridian through Greenwich as 0° longitude for the world. The first GPS satellite was launched in 1978. Today the GPS zero line runs about 102 metres east of the line marked at Greenwich, because the two were set up in different ways.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The map is a rough outline of the coasts on a square grid, which stretches lands near the poles sideways. The lab treats Earth as a perfect ball. The real Earth bulges a little at the equator, so a minute of latitude is one nautical mile only on average.</p>
      <p>A real noon sight needs corrections for the height of your eye above the sea, the bending of light in the air and the size of the Sun’s disc. Noon by the Sun also drifts during the year, up to about a quarter of an hour before or after noon by the clock. Nautical tables give the exact times, and the lab’s simple declination rule can be off by up to about 1.3°. Real GPS works in three dimensions, corrects its clocks for relativity and needs at least four satellites.</p>`,
    },
  ],
  everyday: [
    'A phone map gives your position as two numbers, such as 41.01, 28.98 for Istanbul: latitude and longitude.',
    'Ship and aircraft speeds are given in knots, and distances at sea in nautical miles.',
    'Flights from Europe to North America curve up toward Greenland on a flat map: they follow a great circle.',
    'Hiking maps print the angle between magnetic north and true north, so you can correct your compass.',
  ],
  misconception: {
    wrong: 'GPS satellites track your phone and know where you are.',
    right: 'The satellites only send out their position and the time. Your phone listens and works out its own position. The satellites never hear from it.',
  },
  relation: {
    formula: '<i>φ</i> = 90° − <i>h</i> + <i>δ</i> &nbsp;·&nbsp; Δ<i>λ</i> = 15° × Δ<i>t</i>',
    meaning: 'Latitude φ from the noon Sun’s height h and its declination δ (Sun to the south, north counted positive). Longitude difference Δλ from the time difference Δt, in hours, between your noon and Greenwich noon.',
  },
  tryThis: [
    'Look at the ship near the Azores: the readouts give its latitude and longitude in degrees and minutes.',
    'Drag the ship toward Istanbul: the great-circle route shortens, and the distance readout falls in nautical miles.',
    'Drag the ship east by a few degrees: Noon, Greenwich time comes 4 minutes earlier for every degree.',
    'Choose Sun and clock and move Noon by Greenwich clock one hour later: the fix jumps 15° to the west.',
    'In Sun and clock, drag Date from March to June but keep the Sun height: the fix moves about 24° north.',
  ],
  predict: {
    question: 'Your ship’s clock keeps Greenwich time. It reads 15:00 when the Sun is highest in the sky. Where is your ship?',
    options: [
      '45° west of Greenwich',
      '45° east of Greenwich',
      '15° west of Greenwich',
    ],
    answer: 0,
    check: 'Choose Sun and clock, then set Noon by Greenwich clock to 15:00.',
    explain: 'Earth turns 15° every hour, from west to east. Noon reached Greenwich three hours before it reached you, so you are 3 × 15° = 45° west.',
  },
  quiz: [
    {
      q: 'A ship steams due north at 12 knots for 5 hours. About how much does its latitude change?',
      options: [
        '1 degree, because 60 nautical miles is 60 minutes',
        '12 degrees, because it makes one for each knot',
        '5 degrees, because it makes one for each hour',
      ],
      answer: 0,
      why: 'At 12 knots for 5 hours the ship covers 60 nautical miles. One nautical mile is one minute of latitude, so 60 nautical miles is 60 minutes, or 1 degree.',
    },
    {
      q: 'Far out at sea you have no mobile signal, yet your phone’s map still shows your position. How?',
      options: [
        'Satellites track the phone and send its position back',
        'The phone listens to satellite time signals and works it out',
        'The phone remembers where it last had a mobile signal',
      ],
      answer: 1,
      why: 'GPS satellites only broadcast their position and the exact time. Your phone measures how long the signals took and works out where it must be. It sends nothing to the satellites.',
    },
    {
      q: 'Your chart shows true north straight up, but your compass needle points a few degrees to one side. Why?',
      options: [
        'The ship’s speed swings the needle aside',
        'The needle is pulled toward the nearest coast',
        'Magnetic north and true north are not the same',
      ],
      answer: 2,
      why: 'A compass points to magnetic north, which is not true north. The difference, called variation, depends on where you are and slowly changes. The ship’s own steel can add a little more.',
    },
  ],
  sources: [
    { title: 'NOAA Ocean Service — What is the difference between a nautical mile and a knot?', url: 'https://oceanservice.noaa.gov/facts/nautical-mile-knot.html' },
    { title: 'NOAA Ocean Service — What is longitude?', url: 'https://oceanservice.noaa.gov/facts/longitude.html' },
    { title: 'Royal Museums Greenwich — Harrison’s clocks and the longitude problem', url: 'https://www.rmg.co.uk/stories/topics/harrisons-clocks-longitude-problem' },
    { title: 'NOAA NCEI — Magnetic declination', url: 'https://www.ncei.noaa.gov/products/magnetic-declination' },
    { title: 'GPS.gov — GPS space segment', url: 'https://gps.gov/space-segment' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 320,
      maxHeight: 600,
      label: 'World map with a latitude and longitude grid, a ship you can drag, Istanbul, and the shortest route between them',
    });

    const ship = { lat: 38, lon: -30 };
    let mode = 'map';
    let day = 80;
    let sunHeight = 0;
    let sunSide = 'south';
    let noonAt = 12;
    let polarNight = false;
    let box = { x: 0, y: 0, w: 1, h: 1 };

    const X = (lon) => box.x + ((lon + 180) / 360) * box.w;
    const Y = (lat) => box.y + ((90 - lat) / 180) * box.h;

    lab.choice({
      label: 'Find the position',
      options: [{ value: 'map', label: 'Ship on the map' }, { value: 'sun', label: 'Sun and clock' }],
      value: mode,
      onChange: (v) => { mode = v; if (mode === 'sun') measure(); showControls(); draw(); },
    });
    const dateCtl = lab.slider({
      label: 'Date', min: 1, max: 365, step: 1, value: day, format: dateText,
      onInput: (v) => { day = v; draw(); },
    });
    const heightCtl = lab.slider({
      label: 'Noon Sun height', min: 0, max: 90, step: 0.1, value: 50, format: (v) => `${v.toFixed(1)}°`,
      onInput: (v) => { sunHeight = v; polarNight = false; draw(); },
    });
    const sideCtl = lab.choice({
      label: 'Noon Sun was to the',
      options: [{ value: 'south', label: 'South' }, { value: 'north', label: 'North' }],
      value: sunSide,
      onChange: (v) => { sunSide = v; draw(); },
    });
    const clockCtl = lab.slider({
      label: 'Noon by Greenwich clock', min: 0, max: 24, step: 1 / 30, value: 12, format: hhmm,
      onInput: (v) => { noonAt = v; draw(); },
    });
    const out = lab.readouts([
      { key: 'lat', label: 'Latitude' },
      { key: 'lon', label: 'Longitude' },
      { key: 'dist', label: 'To Istanbul' },
      { key: 'noon', label: 'Noon, Greenwich time' },
    ]);
    const caption = lab.caption('');

    function showControls() {
      for (const ctl of [dateCtl, heightCtl, sideCtl, clockCtl]) ctl.el.style.display = mode === 'sun' ? '' : 'none';
    }

    /** Fill in what a navigator on the ship would measure at local noon on the chosen date. */
    function measure() {
      const dec = declination(day);
      const zenith = ship.lat - dec;
      polarNight = 90 - Math.abs(zenith) < 0;
      sunHeight = clamp(90 - Math.abs(zenith), 0, 90);
      sunSide = zenith >= 0 ? 'south' : 'north';
      noonAt = clamp(12 - ship.lon / 15, 0, 24);
      heightCtl.value = sunHeight; sideCtl.value = sunSide; clockCtl.value = noonAt;
      sunHeight = heightCtl.value; noonAt = clockCtl.value;  // snap to the slider steps
    }

    /** Position worked out from the noon sight and the clock. */
    function fix() {
      const dec = declination(day);
      const lat = sunSide === 'south' ? 90 - sunHeight + dec : sunHeight + dec - 90;
      return { lat, lon: (12 - noonAt) * 15, dec, ok: lat >= -90 && lat <= 90 };
    }

    lab.drag(view, {
      hit: (x, y) => (x >= box.x - 4 && x <= box.x + box.w + 4 && y >= box.y - 4 && y <= box.y + box.h + 4 ? 'ship' : null),
      move: (item, x, y) => {
        ship.lon = clamp(((x - box.x) / box.w) * 360 - 180, -180, 180);
        ship.lat = clamp(90 - ((y - box.y) / box.h) * 180, -89, 89);
        if (mode === 'sun') measure();
        draw();
      },
      keys: () => [{ item: 'ship', x: X(ship.lon), y: Y(ship.lat), label: 'ship' }],
      cursor: 'crosshair',
    });

    function wrapText(ctx, text, x, y, maxW, opts) {
      ctx.save();
      ctx.font = `${opts.weight || 500} ${opts.size}px ${fontFamily('ui')}`;
      const words = text.split(' ');
      let line = '';
      let yy = y;
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxW && line) {
          label(ctx, line, x, yy, opts);
          line = word;
          yy += opts.size + 4;
        } else line = test;
      }
      if (line) label(ctx, line, x, yy, opts);
      ctx.restore();
      return yy + opts.size + 6;
    }

    function shipIcon(ctx, c, x, y, faint) {
      ctx.save();
      ctx.globalAlpha = faint ? 0.45 : 1;
      Object.assign(ctx, { fillStyle: c.accent, strokeStyle: c.paper, lineWidth: 1.5 });
      ctx.beginPath();
      ctx.moveTo(x - 11, y - 2); ctx.lineTo(x + 11, y - 2); ctx.lineTo(x + 6, y + 5); ctx.lineTo(x - 7, y + 5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillRect(x - 1, y - 12, 2, 10);
      ctx.beginPath();
      ctx.moveTo(x + 1, y - 12); ctx.lineTo(x + 8, y - 4); ctx.lineTo(x + 1, y - 4);
      ctx.fill();
      ctx.restore();
    }

    function drawMap(ctx, c, narrow) {
      const sea = c.dark ? 'rgba(116, 173, 232, 0.16)' : 'rgba(47, 111, 179, 0.12)';
      ctx.fillStyle = sea;
      ctx.fillRect(box.x, box.y, box.w, box.h);
      ctx.save();
      ctx.beginPath();
      ctx.rect(box.x, box.y, box.w, box.h);
      ctx.clip();
      const fillPoly = (pts) => {
        ctx.beginPath();
        pts.forEach(([lon, lat], i) => (i ? ctx.lineTo(X(lon), Y(lat)) : ctx.moveTo(X(lon), Y(lat))));
        ctx.closePath();
      };
      ctx.fillStyle = c.dark ? '#4a4652' : '#e4ddcc';
      ctx.strokeStyle = c.dark ? '#6b6676' : '#bdb29a';
      ctx.lineWidth = 0.8;
      for (const pts of LAND) { fillPoly(pts); ctx.fill(); ctx.stroke(); }
      for (const pts of INLAND_SEAS) {
        fillPoly(pts);
        ctx.fillStyle = c.paper;
        ctx.fill();
        ctx.fillStyle = sea;
        ctx.fill();
        ctx.stroke();
      }
      // Grid every 30°.
      ctx.lineWidth = 1;
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.strokeStyle = lat === 0 ? c.muted : c.rule;
        ctx.beginPath(); ctx.moveTo(box.x, Y(lat)); ctx.lineTo(box.x + box.w, Y(lat)); ctx.stroke();
      }
      for (let lon = -150; lon <= 150; lon += 30) {
        ctx.strokeStyle = lon === 0 ? c.muted : c.rule;
        ctx.beginPath(); ctx.moveTo(X(lon), box.y); ctx.lineTo(X(lon), box.y + box.h); ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = c.muted;
      ctx.strokeRect(box.x, box.y, box.w, box.h);

      for (let lat = -60; lat <= 60; lat += 30) {
        const text = lat === 0 ? '0°' : `${Math.abs(lat)}° ${lat > 0 ? 'N' : 'S'}`;
        label(ctx, text, box.x - 5, Y(lat) + 4, { color: c.muted, size: 11, align: 'right' });
      }
      for (let lon = narrow ? -120 : -150; lon <= 150; lon += narrow ? 60 : 30) {
        const text = lon === 0 ? '0°' : `${Math.abs(lon)}° ${lon > 0 ? 'E' : 'W'}`;
        label(ctx, text, X(lon), box.y + box.h + 13, { color: c.muted, size: 11, align: 'center' });
      }
      label(ctx, 'Equator', box.x + box.w - 4, Y(0) - 4, { color: c.muted, size: 11, align: 'right' });
      label(ctx, 'Greenwich', X(0) + 4, box.y + 13, { color: c.muted, size: 11 });

      ctx.fillStyle = c.hot;
      ctx.beginPath(); ctx.arc(X(ISTANBUL.lon), Y(ISTANBUL.lat), 4, 0, TAU); ctx.fill();
      label(ctx, 'Istanbul', X(ISTANBUL.lon) + 6, Y(ISTANBUL.lat) - 6, { color: c.ink, size: 11, weight: 700 });
    }

    function drawRoute(ctx, c, from) {
      const path = greatCircle(from, ISTANBUL);
      ctx.save();
      Object.assign(ctx, { strokeStyle: c.accent, lineWidth: 2 });
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      path.forEach((p, i) => {
        if (i && Math.abs(p.lon - path[i - 1].lon) > 180) ctx.moveTo(X(p.lon), Y(p.lat));
        else if (i) ctx.lineTo(X(p.lon), Y(p.lat));
        else ctx.moveTo(X(p.lon), Y(p.lat));
      });
      ctx.stroke();
      ctx.restore();
    }

    function drawSextant(ctx, c, x, y, w, h) {
      const gx = x + 16;
      const gy = y + h - 22;
      Object.assign(ctx, { strokeStyle: c.muted, lineWidth: 1.5 });
      ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke();
      label(ctx, `horizon, looking ${sunSide}`, x + w, gy + 15, { color: c.muted, size: 11, align: 'right' });
      const r = Math.min(w - 60, h - 50); // leaves a row on top for the height label
      const a = rad(sunHeight);
      const sx = gx + Math.cos(a) * r;
      const sy = gy - Math.sin(a) * r;
      ctx.strokeStyle = c.warn; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(sx, sy); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(gx, gy, 30, -a, 0); ctx.stroke();
      ctx.fillStyle = c.warn;
      ctx.beginPath(); ctx.arc(sx, sy, 8, 0, TAU); ctx.fill();
      ctx.fillStyle = c.ink;
      ctx.beginPath(); ctx.arc(gx, gy, 3, 0, TAU); ctx.fill();
      label(ctx, `Sun height ${sunHeight.toFixed(1)}°`, x + w, y + 14, { color: c.ink, size: 12, weight: 700, align: 'right' });
      label(ctx, 'Noon Sun', sx + 12, sy + 4, { color: c.ink, size: 11 });
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const narrow = w < 560;
      const stripH = narrow ? 100 : 112;
      const gutter = 40;
      const availW = w - 12 - gutter - 12;
      const availH = h - 10 - 30 - stripH;
      const mw = Math.min(availW, 2 * availH);
      box = { x: gutter + 6 + (availW - mw) / 2, y: 10, w: mw, h: mw / 2 };
      drawMap(ctx, c, narrow);

      const sy = box.y + box.h + 38;
      const textX = 12;
      const fs = narrow ? 11 : 12;
      let where;
      if (mode === 'map') {
        // Guides from the ship to the scales.
        ctx.save();
        Object.assign(ctx, { strokeStyle: c.accent, globalAlpha: 0.6 });
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(box.x, Y(ship.lat)); ctx.lineTo(X(ship.lon), Y(ship.lat)); ctx.lineTo(X(ship.lon), box.y + box.h);
        ctx.stroke();
        ctx.restore();
        drawRoute(ctx, c, ship);
        shipIcon(ctx, c, X(ship.lon), Y(ship.lat), false);
        where = ship;
        const nm = arcDeg(ship, ISTANBUL) * 60;
        let y = sy;
        if (nm < 1) {
          y = wrapText(ctx, 'The ship is in Istanbul. Drag it anywhere on the map.', textX, y, w - 24, { color: c.ink, size: fs + 1, weight: 700 });
        } else {
          y = wrapText(ctx, `Shortest route to Istanbul (great circle, dashed): ${fmt(nm, 0)} nautical miles = ${fmt(nm * 1.852, 0)} km.`, textX, y, w - 24, { color: c.ink, size: fs + 1, weight: 700 });
          y = wrapText(ctx, `A ship at 12 knots would need about ${fmt(nm / 12 / 24, 1)} days to sail that far.`, textX, y, w - 24, { color: c.ink, size: fs });
        }
        wrapText(ctx, '1 nautical mile = 1852 m = 1 minute of latitude. 1 knot = 1 nautical mile per hour.', textX, y, w - 24, { color: c.muted, size: fs });
        caption.set('Drag the ship, or click anywhere on the map. Dotted lines lead to its latitude (left scale) and longitude (bottom scale). The map outlines are rough.');
      } else {
        const f = fix();
        const dec = f.dec;
        // Where the Sun is overhead at noon today.
        ctx.save(); ctx.strokeStyle = c.warn; ctx.setLineDash([2, 4]);
        ctx.beginPath(); ctx.moveTo(box.x, Y(dec)); ctx.lineTo(box.x + box.w, Y(dec)); ctx.stroke();
        ctx.restore();
        label(ctx, 'Sun overhead at noon', box.x + 4, Y(dec) - 4, { color: c.warn, size: 11, weight: 600 });
        shipIcon(ctx, c, X(ship.lon), Y(ship.lat), true);
        if (f.ok) {
          ctx.save(); ctx.lineWidth = 1.6; ctx.setLineDash([6, 4]); ctx.strokeStyle = c.hot;
          ctx.beginPath(); ctx.moveTo(box.x, Y(f.lat)); ctx.lineTo(box.x + box.w, Y(f.lat)); ctx.stroke();
          ctx.strokeStyle = c.cold;
          ctx.beginPath(); ctx.moveTo(X(f.lon), box.y); ctx.lineTo(X(f.lon), box.y + box.h); ctx.stroke();
          ctx.restore();
          const fx = X(f.lon);
          const fy = Y(f.lat);
          ctx.strokeStyle = c.ink;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(fx, fy, 8, 0, TAU); ctx.moveTo(fx - 12, fy); ctx.lineTo(fx + 12, fy); ctx.moveTo(fx, fy - 12); ctx.lineTo(fx, fy + 12);
          ctx.stroke();
          const right = fx < box.x + box.w - 150;
          label(ctx, 'Fix', fx + (right ? 14 : -14), fy - 10, { color: c.ink, size: 12, weight: 700, align: right ? 'left' : 'right' });
          where = f;
        }
        // Instruments and working.
        let tx = textX;
        if (!narrow) {
          drawSextant(ctx, c, 12, sy - 14, 170, stripH - 4);
          tx = 200;
        }
        const tw = w - tx - 12;
        const sign = dec >= 0 ? '+' : '−';
        const decText = `${Math.abs(dec).toFixed(1)}°`;
        let y = sy;
        y = wrapText(ctx, `${dateText(day)}: the Sun is overhead at noon at ${dm(dec, 'N', 'S')} (its declination).`, tx, y, tw, { color: c.ink, size: fs });
        let latLine;
        if (polarNight) latLine = 'The Sun stays below the horizon at noon here on this date: no noon sight.';
        else if (!f.ok) latLine = 'No place on Earth sees the noon Sun like this on this date.';
        else if (sunSide === 'south') latLine = `Latitude = 90° − ${sunHeight.toFixed(1)}° ${sign} ${decText} = ${dm(f.lat, 'N', 'S')}`;
        else latLine = `Latitude = ${sunHeight.toFixed(1)}° ${sign} ${decText} − 90° = ${dm(f.lat, 'N', 'S')}`;
        y = wrapText(ctx, latLine, tx, y, tw, { color: c.hot, size: fs, weight: 700 });
        const diff = noonAt - 12;
        const mins = Math.round(Math.abs(diff) * 60);
        const span = `${Math.floor(mins / 60)} h ${String(mins % 60).padStart(2, '0')} min`;
        const lonLine = mins === 0
          ? 'Noon came at the same time as at Greenwich: longitude 0°.'
          : `Noon came ${span} ${diff > 0 ? 'after' : 'before'} Greenwich: ${(mins / 60).toFixed(2)} h × 15° = ${dm(f.lon, 'E', 'W')}`;
        y = wrapText(ctx, lonLine, tx, y, tw, { color: c.cold, size: fs, weight: 700 });
        if (f.ok) {
          const off = arcDeg(f, ship) * 60;
          wrapText(ctx, off < 1 ? 'The fix sits on the ship.' : `The fix is ${fmt(off, 0)} nautical miles from the ship.`, tx, y, tw, { color: c.muted, size: fs });
        }
        caption.set('Red dashed line: latitude from the noon Sun. Blue dashed line: longitude from the clock. They cross at the fix. The faint ship is the true position; drag it to take new readings.');
      }

      if (where) {
        out.set('lat', dm(where.lat, 'N', 'S'));
        out.set('lon', dm(where.lon, 'E', 'W'));
        const nm = arcDeg(where, ISTANBUL) * 60;
        out.set('dist', `${fmt(nm, 0)} nm · ${fmt(nm * 1.852, 0)} km`);
        out.set('noon', mode === 'map' ? hhmm(12 - where.lon / 15) : hhmm(noonAt));
      } else {
        ['lat', 'lon', 'dist'].forEach((k) => out.set(k, '—'));
        out.set('noon', hhmm(noonAt));
      }
    }

    measure();
    showControls();
    view.onResize = () => draw();
    draw();
  },
};
