// Moving plates. Four scenes: the real earthquakes of 35 years on a globe, a stuck fault that bends and snaps back,
// a volcano over a sinking plate, and Africa and South America drifting apart.
import { fmt, clamp, plot, label } from '../kit.js';
import { globe, latLon, landRings, drawLand, house, tree, ship, cow } from '../sim/props.js';
import { dress, dressLand } from '../sim/surfaces.js';

// Earthquakes of magnitude 6.6 and more, 1990–2025, newest first: latitude, longitude, depth in tens of km (USGS catalogue, thinned to one per degree).
const QUAKES = [25,122,6,41,143,2,41,142,4,60,-140,1,39,143,2,-60,-62,1,7,127,5,-7,147,10,11,124,1,53,161,3,53,160,6,51,158,3,52,160,4,-23,179,55,-58,157,3,-15,-176,31,55,-160,4,-6,131,7,-61,-39,1,-57,-68,1,-54,156,2,-48,100,1,-6,152,1,52,-32,1,-20,-174,3,1,-30,1,22,96,1,-47,166,2,18,-82,1,32,132,4,29,87,1,47,151,15,-18,168,5,40,-125,1,-5,153,6,20,-77,1,-19,-173,1,-20,-175,10,8,127,3,-23,-68,13,6,123,64,-53,25,0,-16,-74,2,-19,-175,14,19,145,22,24,122,4,-4,143,4,-59,159,2,41,79,1,-7,-71,61,5,126,6,37,137,1,-21,169,5,9,127,2,9,126,4,20,146,2,-15,168,1,6,125,5,-6,130,1,-29,-72,3,-5,146,5,-6,146,6,31,-8,2,-33,-179,8,-7,117,50,-38,-70,19,54,-161,2,20,-61,1,-18,-175,23,-23,-177,18,-43,39,3,-23,171,3,-16,-174,21,-25,178,56,-1,99,3,-30,-178,5,-22,179,58,-6,112,60,-4,143,7,-3,-80,7,-30,-176,1,-30,-179,21,-5,150,60,38,73,1,38,37,1,37,37,1,-27,-63,60,3,127,3,-7,130,10,-15,167,3,-15,-173,4,-10,160,1,-5,101,2,-20,-178,58,-19,-172,4,-26,178,62,-26,178,66,8,-82,2,18,-103,2,23,121,1,-21,170,14,-6,147,12,30,102,1,-1,-22,1,-33,-179,3,18,121,3,-23,-114,1,-23,172,2,-15,-70,24,-54,159,1,-23,-67,22,12,-87,3,-23,170,1,23,122,2,11,-43,1,38,142,4,-24,180,54,-7,105,3,53,-168,2,52,-168,2,35,32,2,38,101,1,-8,128,17,-8,122,1,-61,154,1,-4,-77,13,24,126,1,56,-157,5,-21,175,54,17,-100,2,-60,-25,1,-60,-24,1,-15,167,9,-58,-23,2,18,-73,1,55,-158,2,-60,-26,4,-58,-25,2,6,127,6,14,121,11,7,-83,1,35,98,1,-33,-109,1,0,97,1,-17,66,1,-58,-8,1,55,163,1,-30,-177,3,-37,179,1,-36,-98,1,-62,-56,2,5,128,8,51,100,1,-39,-75,1,38,27,2,1,-27,1,8,-37,1,-28,-71,2,-7,123,62,-4,101,3,12,124,1,55,-159,3,-8,148,7,-6,111,53,16,-96,2,-33,-178,1,29,128,16,-12,167,11,27,140,45,49,158,6,46,149,14,19,-79,1,38,39,1,7,125,2,2,126,3,-19,-175,1,-35,-73,1,-20,-179,59,-60,-27,2,-34,-72,2,-16,168,18,-1,128,2,-18,120,1,1,126,4,36,-118,1,-6,129,21,-31,-178,5,13,-89,6,-6,-75,12,-4,153,1,-7,146,15,-2,123,2,-2,-77,14,15,-92,7,-43,42,1,-30,-71,6,-13,167,4,2,127,4,-8,-72,57,55,165,2,-59,-26,13,-22,170,1,-22,169,1,61,-150,5,-18,-179,54,72,-11,1,38,21,1,49,-129,1,53,153,46,-6,151,4,-18,-178,55,0,120,2,-32,-179,12,-18,179,67,43,142,4,-11,-71,63,11,-63,15,-8,117,2,-18,-178,60,-8,116,3,19,-155,1,-21,-63,56,-6,143,2,16,-98,2,-53,10,1,56,-149,1,-16,-75,4,17,-84,2,35,46,2,-7,123,55,-54,9,1,19,-98,5,15,-94,5,-1,-14,4,37,27,1,54,169,1,-49,164,1,14,-91,4,54,171,0,-1,120,1,-15,167,17,-33,-72,3,57,163,2,-23,-179,41,-6,155,14,4,123,63,-19,176,1,-43,-74,4,-5,154,9,-11,161,2,40,-126,1,39,74,2,12,-89,1,37,141,1,-43,173,2,43,13,1,-5,108,61,-6,149,4,-4,153,48,0,-18,1,21,95,8,-55,-32,1,-22,173,2,19,146,20,-2,101,5,-56,-27,8,-22,-178,41,0,-80,3,10,-104,1,-16,167,2,33,131,1,23,95,14,36,71,21,-14,167,3,-5,94,2,54,159,18,60,-153,13,19,-107,1,42,143,5,25,94,6,16,-94,8,-4,130,2,-48,85,4,-9,-71,60,-10,-71,62,-11,-71,61,-9,158,1,31,129,1,-30,-72,1,7,95,1,-31,-71,5,37,70,23,-1,131,2,-32,-71,4,-32,-72,2,25,-110,1,-3,139,5,52,-169,3,-10,165,1,-35,-17,1,28,140,66,57,-156,7,-11,163,1,-11,164,1,-54,-132,1,39,142,4,28,86,2,-7,155,1,-5,152,6,28,85,1,40,143,2,53,-32,2,-17,169,22,8,-83,2,-7,154,2,6,123,61,-38,180,2,-6,148,5,-20,-178,43,13,-88,4,-32,-111,1,14,144,13,-15,-74,10,1,146,1,15,-92,5,-15,-176,2,-55,-28,1,52,179,11,40,25,1,-25,179,53,-21,170,11,17,-101,2,-53,9,1,-11,162,1,12,-86,14,-21,-70,2,-20,-71,3,41,-125,2,36,83,1,-54,-55,1,-60,-46,1,-60,-47,1,37,145,4,-58,-13,2,26,-110,1,-6,155,4,10,124,2,36,23,4,53,153,57,27,66,1,52,-175,3,6,-78,1,-61,-25,1,-6,150,6,-4,154,39,-10,107,1,52,151,62,55,153,60,19,145,60,30,103,1,46,151,11,-3,143,1,28,62,8,-4,138,7,51,157,4,68,143,1,-11,166,2,1,-77,14,-10,166,1,-11,165,1,43,143,11,55,-135,1,-14,167,20,-7,130,16,38,144,3,23,96,1,14,-92,2,53,-132,1,-5,134,1,-60,154,1,2,-76,17,10,-85,4,11,127,3,71,-11,1,2,127,9,50,145,58,-18,66,2,-28,-63,59,-19,-175,13,-2,134,2,-5,147,20,-33,-71,3,29,-113,1,1,92,3,2,93,2,-35,-72,4,-6,146,12,41,145,1,-19,170,2,52,96,1,10,123,1,-18,167,2,-61,-56,1,31,138,37,-8,147,14,-15,-65,55,27,126,22,-14,-76,2,39,44,2,-29,-176,3,28,88,5,-22,-180,64,3,98,9,52,-172,3,-6,127,47,-8,-75,15,-4,145,1,38,143,2,40,142,3,-20,168,1,-10,161,8,-34,180,9,37,140,1,17,-94,17,-10,108,1,21,100,1,38,145,2,36,142,2,36,141,4,-36,-73,3,4,123,52,29,64,7,-21,168,1,-38,-73,2,27,144,1,28,59,1,28,139,47,-3,100,2,25,-109,1,-44,172,1,12,141,1,-1,-77,21,7,123,62,6,124,55,7,123,64,53,-170,1,-2,136,1,-2,137,2,8,92,4,4,96,4,33,97,2,2,97,3,32,-115,1,14,93,3,-3,152,41,-37,-73,2,-38,-75,4,26,128,2,43,131,58,-58,-15,1,-9,157,1,-21,-174,2,52,-131,2,-17,178,60,-8,119,2,29,130,3,-6,130,13,-13,166,4,-12,166,2,4,122,57,-2,102,1,-1,100,8,-15,-172,2,-8,107,5,-7,123,64,24,123,2,33,140,5,33,138,29,-46,167,1,-5,154,6,17,-86,2,46,151,4,46,152,3,-23,-175,3,-27,-176,2,4,126,2,47,155,4,-22,171,3,-1,133,2,36,71,20,0,133,2,-31,-177,2,54,154,49,1,122,3,-22,-174,3,40,74,3,42,144,2,8,-39,1,-14,167,11,31,84,1,40,141,11,54,153,63,-58,-22,1,11,92,2,39,141,1,31,103,2,13,143,8,52,-178,1,52,-179,1,-56,158,2,-20,169,3,35,81,1,13,126,2,-2,100,2,-57,-23,1,3,96,3,37,22,3,-61,-26,1,11,-42,1,51,-131,2,-39,178,2,51,-180,3,-23,-70,4,-26,-178,15,15,-61,16,-6,147,5,-2,-78,12,-22,-70,4,-52,161,1,-26,180,51,-45,168,2,10,146,1,22,143,26,-3,101,4,3,-78,2,-13,-77,4,-6,107,28,-16,168,12,37,135,35,38,138,1,-8,155,2,-7,156,1,-8,157,2,-1,127,1,21,145,2,-55,146,1,46,155,1,13,51,2,22,120,1,22,121,1,47,153,1,-26,-63,57,20,-156,4,46,153,1,-17,-172,3,-24,-67,18,-61,-34,1,-9,107,2,51,-179,2,61,166,2,-32,-179,15,-27,-71,1,60,168,1,61,167,2,-4,127,3,-21,34,1,-5,128,40,36,23,7,28,-112,1,-61,-22,1,-15,-179,1,-7,152,2,-6,30,2,-22,-68,15,35,74,3,-6,-76,12,-5,153,9,11,-86,3,41,-127,1,41,-126,2,51,179,2,-20,-69,12,1,98,3,-22,171,7,-3,146,1,-25,-63,58,34,130,1,-36,-17,1,-14,167,21,5,123,52,16,146,14,34,141,3,11,141,2,-1,-21,1,5,92,1,9,92,2,7,93,4,-49,161,1,19,-81,1,43,145,4,-27,-114,1,-4,135,1,-47,165,1,5,-78,2,-8,125,1,37,139,2,25,123,9,11,-87,4,33,137,1,-55,-29,1,-2,104,58,-18,-179,57,56,160,19,-9,123,7,37,71,19,-4,136,2,-3,127,2,-17,-174,13,29,58,1,56,166,1,-1,-20,1,-19,169,11,50,88,1,20,96,1,-45,167,3,-61,-43,1,47,139,47,-21,-177,21,-3,68,1,51,177,2,-31,-72,3,55,160,17,7,124,57,2,129,3,39,142,7,37,4,1,18,-59,4,51,178,3,54,-165,2,19,-104,2,-10,161,3,48,146,46,-56,-36,1,64,-147,0,64,-148,0,-8,-72,53,-24,178,68,-22,-180,58,44,131,57,13,145,9,6,124,3,-5,151,4,-3,142,1,-43,125,1,36,91,1,-4,124,3,13,145,4,-37,-180,3,-56,-123,1,59,-155,13,-18,-72,3,-30,-179,18,44,148,3,-18,-177,35,-33,-73,1,34,133,5,47,-123,5,-5,103,4,14,-89,1,23,70,2,-4,102,3,57,-153,4,-9,154,3,-21,-179,63,40,55,3,40,50,5,-4,152,3,-56,-30,1,-7,106,4,35,133,1,-32,180,36,29,140,39,49,142,1,-8,151,1,-14,97,1,-51,140,1,-5,102,3,-24,-66,22,-1,124,3,22,144,13,-7,144,1,-20,174,3,43,147,6,-17,-174,18,16,120,3,57,-154,4,-19,-69,13,-16,168,3,-1,89,1,41,31,1,35,-116,1,16,-97,6,24,121,3,9,-84,2,41,30,2,16,-88,1,18,-97,7,-5,152,7,-5,151,14,-21,-176,16,44,130,57,-6,150,15,-17,-73,9,31,79,2,5,122,3,28,57,3,-13,167,9,53,-169,7,-22,-176,14,-2,125,3,-7,129,3,-8,112,15,5,127,5,12,-88,5,29,139,44,-1,-80,3,-11,166,11,-30,-179,13,37,70,3,-18,-65,2,22,125,3,-8,-74,16,-40,-75,1,-63,150,1,-50,163,1,30,58,1,53,-34,1,-24,-70,4,-16,-179,3,-5,148,18,55,162,3,-14,-69,59,1,123,2,35,87,3,-22,-177,17,-29,-178,3,-27,178,62,4,-76,20,-4,144,2,11,-63,2,-32,180,33,34,60,1,-43,43,1,11,-61,0,51,180,3,8,128,1,30,68,3,-22,-66,28,32,131,5,35,78,3,-15,-76,3,28,144,1,-31,180,37,31,131,1,-22,-113,1,-21,-178,55,1,120,3,18,-101,2,52,159,2,13,125,3,51,-177,3,-13,167,20,-5,155,50,-24,-177,11,-10,-80,1,-1,137,3,37,142,4,-1,-15,1,45,150,4,27,100,1,54,160,3,-7,129,14,45,149,3,29,35,1,2,95,3,-29,-71,2,17,-93,16,28,130,2,-3,-78,2,17,-99,2,5,-76,12,-6,154,3,22,99,1,-20,169,14,-62,155,1,53,143,1,-56,-3,1,40,22,1,12,125,2,12,126,3,6,127,9,-15,-174,2,-38,179,2,-4,134,2,35,135,2,14,121,3,-26,179,52,46,149,12,44,147,1,-6,110,64,23,119,1,42,133,47,-17,167,3,-17,168,3,-43,172,1,-14,-68,63,3,-76,1,-10,113,3,-29,-63,60,16,-92,16,-1,-24,1,-5,104,2,-11,-129,2,-19,169,21,1,128,2,-3,136,2,34,-119,2,-13,-69,60,-20,170,3,0,126,2,32,138,35,-6,129,1,-54,-52,3,15,-93,3,43,139,2,-25,-70,5,-21,173,1,-29,-177,1,51,158,7,20,122,17,4,128,2,-27,-177,2,38,137,1,39,133,45,43,144,10,-59,-26,6,-1,-19,3,-57,-26,2,-16,-180,1,7,-77,1,51,-178,3,1,129,3,42,73,2,42,74,3,58,-143,1,-7,122,49,79,6,1,34,-116,0,20,-78,2,40,-124,1,51,-130,2,40,40,3,10,-84,8,-16,166,1,28,139,50,-56,-25,1,45,151,3,5,-77,2,8,126,4,-21,-179,57,42,-126,0,-13,-72,10,-58,-24,5,-20,-176,27,55,-162,3,-17,-71,13,-8,127,2,28,140,43,42,44,2,10,-83,1,-6,-77,2,58,-175,2,-10,159,1,36,70,14,24,96,2,4,97,5,53,170,2,28,55,1,-2,92,3,-20,-67,27,-19,169,14,16,121,3,0,-17,1,5,32,1,37,49,2,48,85,6,12,122,2,46,27,9,-7,120,59,49,142,61,59,-157,25,15,148,1,-31,-179,14,-22,174,3,-22,175,3,-15,166,1,10,125,3];
// Edges of the plates as [lon, lat, lon, lat, …] (Bird 2003, simplified from the version of H. Ahlenius, Nordpil, ODC-By).
const EDGES = [[0,-55,3,-54,8,-54],[8,-54,13,-52,25,-53],[32,-47,28,-53,25,-53],[32,-47,38,-45],[38,-45,42,-44,43,-41,46,-40,46,-39,52,-37,54,-35,57,-34,57,-32,61,-31,61,-29,70,-26],[58,13,56,15],[68,-7,66,-12,67,-17,65,-18,69,-21,70,-26],[-30,39,-24,37,-10,37,-5,34,-3,36,7,37],[7,37,10,39],[10,39,15,39],[15,39,15,37],[15,37,17,38,18,39],[18,39,20,38],[58,13,57,10,63,4,66,3,69,-4,68,-7],[-47,15,-45,24,-46,24,-43,30,-39,34,-35,35,-30,39],[-47,15,-45,15,-44,11,-41,11,-40,8,-34,7,-30,1,-26,1,-25,-1,-16,0,-15,-1,-12,-2,-11,-7,-14,-7,-13,-11,-15,-12,-13,-16,-14,-18,-13,-18,-12,-20,-12,-22,-14,-23,-13,-29],[-13,-29,-14,-29,-13,-32,-15,-32,-15,-35,-18,-36,-16,-39,-16,-43],[-16,-43,-13,-48,-10,-47,-10,-49,-5,-50,-2,-54,0,-55],[70,-26,74,-28,78,-33,79,-37,78,-40,80,-42,81,-41,83,-43,86,-41,97,-45,96,-47,99,-48,109,-50],[109,-50,114,-50,117,-49,120,-50,121,-49,126,-50,126,-49,127,-50,131,-51,140,-50,141,-54,147,-55],[147,-55,150,-60,154,-60,156,-63,161,-61],[-76,-46,-78,-46,-78,-44,-82,-45,-84,-41,-91,-41,-92,-39,-94,-38,-94,-37,-109,-35],[-180,-66,-170,-65,-167,-62,-157,-63,-145,-56,-140,-57,-138,-54,-122,-56,-121,-54,-119,-55,-118,-53,-119,-53,-116,-49,-114,-50,-111,-42,-111,-35],[161,-61,180,-66],[-180,-66,-170,-65,-167,-62,-157,-63,-145,-56,-140,-57,-138,-54,-122,-56,-121,-54,-119,-55,-118,-53,-119,-53,-116,-49,-114,-50,-111,-42,-111,-35],[0,-55,-5,-56,-7,-58,-16,-58,-20,-61,-26,-60],[-76,-52,-76,-46],[65,24,58,24,57,27,54,27,45,35],[105,-8,109,-10,121,-11],[121,-11,131,-8],[131,-8,133,-7],[160,-60,161,-61],[167,-45,169,-44],[169,-44,176,-42],[-180,-37,-176,-29,-175,-24],[176,-42,178,-41,180,-37],[-180,-37,-176,-29,-175,-24],[-175,-24,-172,-17,-173,-15],[-177,-24,-180,-32],[180,-32,175,-41,176,-42],[-177,-24,-180,-32],[-176,-15,-174,-15],[-174,-15,-173,-15],[139,-2,141,-5],[141,-5,147,-9],[149,-7,154,-6],[154,-6,155,-7],[155,-7,156,-8],[149,-7,153,-9],[152,-10,147,-9],[156,-8,161,-11,165,-11,166,-14],[166,-14,169,-21,172,-23],[-62,19,-72,20,-82,19,-82,18,-89,16,-91,13],[-91,13,-87,10],[-64,11,-58,10],[-58,10,-58,15,-62,19],[-91,13,-105,19],[-106,18,-102,3],[-100,2,-85,1,-84,3,-83,3,-83,7],[65,24,67,25,67,30,70,29,70,32,72,35],[72,35,79,29,86,27,97,28],[126,78,130,74,145,65],[-16,70,-11,72,-4,71,9,74,8,76,8,78,-2,80,-5,82,-4,82,-7,83,19,86,62,87,99,85,116,83,126,78],[-30,39,-28,49,-30,52,-35,53,-35,54,-29,60],[144,41,142,34],[-125,40,-128,40,-127,43,-130,45,-129,49,-131,49,-131,52],[-125,40,-126,47,-131,52],[144,41,154,46,164,55],[-180,51,-156,55,-146,59],[164,55,180,51],[-180,51,-156,55,-146,59],[-146,59,-139,60,-131,52],[-125,40,-119,35,-116,33],[-116,33,-108,23],[-62,19,-57,19,-47,15],[-102,0,-103,-4,-106,-4,-108,-9,-110,-9,-111,-13,-112,-13,-114,-22],[-76,-46,-71,-22],[-71,-22,-72,-19,-76,-16],[-76,-16,-81,-8,-82,-3],[-82,-3,-78,6],[128,25,133,31],[133,31,139,35],[139,35,142,34],[135,7,138,9],[138,9,139,11,143,12],[143,12,147,13,148,17,147,21,144,24],[144,24,142,34],[-175,-24,-177,-24],[-176,-15,-177,-16],[-177,-16,-176,-19],[-174,-15,-176,-19],[-176,-19,-177,-24],[-76,-52,-73,-56,-65,-58],[-65,-58,-57,-61],[-57,-61,-64,-62],[-64,-62,-62,-63,-54,-62],[-57,-61,-54,-62],[-54,-62,-51,-60,-44,-60],[30,35,25,40],[25,40,20,38],[36,36,35,30],[36,36,37,37,41,39],[41,39,44,37,45,35],[41,39,35,41,25,40],[164,55,163,56,165,59,171,62],[171,62,154,62,145,65],[145,65,147,62,142,60,142,54],[142,54,143,49,139,44,139,35],[142,54,120,57,111,56,104,51,107,44,112,41,114,41,118,40,123,42,125,40,126,34],[96,14,99,14,103,18,114,18],[114,18,118,22,120,22],[96,14,96,15],[96,15,96,23,97,28],[92,7,95,2],[95,2,96,1],[96,1,101,-6,105,-8],[114,18,112,22,106,25,105,29,111,31,114,35,119,31,123,31],[-71,-22,-64,-21,-64,-17,-72,-12,-76,-16],[-109,22,-108,23],[-109,22,-109,20,-106,18],[-109,22,-107,22],[-107,22,-105,19],[-106,18,-105,19],[122,25,121,25],[121,25,120,22],[120,22,119,17],[119,17,125,15],[125,15,129,1],[127,2,129,1],[127,2,126,2],[126,2,126,0],[123,2,120,2,119,0],[119,0,124,-3,123,-5,127,-4],[127,-4,128,-2],[126,0,126,2],[119,0,119,-4],[119,-4,120,-5,121,-8],[133,-7,134,-5],[128,-2,126,0],[128,-2,133,-4],[133,-4,134,-5],[121,-11,121,-8],[121,-8,133,-7],[139,-1,133,0],[133,0,129,1],[141,-5,135,-4],[135,-4,134,-5],[139,-2,135,-4],[96,14,94,9,97,5,96,1],[92,7,92,14],[92,14,94,16,96,15],[126,0,125,0],[125,0,123,2],[-16,70,-19,67,-17,66,-17,65,-23,64,-29,60],[68,-7,73,-7,74,-4,79,-5,84,-3,87,-4,90,-1,95,2],[167,-45,163,-50],[163,-50,159,-54,158,-57,160,-60],[122,25,126,23],[126,23,128,25],[122,25,126,26,129,28,129,32],[129,32,133,31],[123,31,126,34],[123,31,129,32],[135,7,133,0],[138,9,146,6,149,3,149,-1],[142,-3,145,-1,149,-1],[149,-1,154,-3,155,-7],[139,-1,142,-3],[139,-1,139,-2],[144,-3,150,-4],[142,-3,144,-3],[150,-4,151,-4],[150,-4,151,-4],[151,-4,154,-6],[144,-3,149,-7],[155,-7,153,-9],[152,-10,154,-10,156,-8],[143,12,145,18,142,23],[142,23,144,24],[173,-13,166,-14],[174,-17,174,-22],[172,-23,174,-22],[173,-13,174,-17],[174,-17,176,-17],[176,-17,176,-20],[176,-20,176,-21,174,-22],[176,-17,179,-16],[179,-16,180,-16],[173,-13,177,-14],[-180,-15,-180,-16],[177,-14,180,-15],[-180,-15,-180,-16],[-180,-16,-179,-16],[-179,-16,-177,-16],[-176,-15,-179,-14,-179,-16],[-114,-22,-116,-25,-113,-27],[-113,-27,-112,-23,-114,-22],[-112,-32,-113,-34,-111,-35],[-111,-35,-109,-35],[-109,-35,-109,-32,-112,-32],[-113,-27,-112,-32],[-102,3,-102,1],[-102,1,-102,2],[-102,2,-102,3],[-102,1,-102,0],[-102,2,-100,2],[-29,-55,-34,-54,-33,-55,-36,-56,-49,-53,-69,-54,-76,-52],[-29,-55,-31,-57,-30,-60,-28,-61],[-28,-61,-26,-60],[-44,-60,-36,-61,-32,-60],[-32,-60,-28,-61],[-26,-60,-24,-59,-24,-57,-29,-55],[60,18,65,24],[60,18,59,15,56,15],[56,15,52,15,51,13,42,12],[39,19,34,28,35,30],[39,19,40,13,42,12],[20,38,25,34,30,35],[30,35,34,34,36,36],[42,12,36,5,32,6,30,4,32,2,29,-4,30,-7,34,-9,35,-11,35,-18,33,-21,27,-24,27,-28,28,-30],[32,-47,35,-42],[35,-42,38,-37,28,-30],[-77,9,-78,11,-81,10],[-81,10,-87,10],[-79,7,-80,7],[-80,7,-82,7],[-82,7,-83,7],[-83,7,-87,10],[-79,7,-78,6],[-79,7,-77,9],[-77,9,-74,13,-71,13],[-71,13,-68,10],[-82,-3,-79,-2,-78,0],[-78,0,-72,5,-72,8,-68,10],[-68,10,-64,11]];
const rad = Math.PI / 180, D0 = { side: 'pacific', edges: false, grip: 0.6, speed: 2.5, gas: 4, magma: 'thick', ago: 0, marks: true };

export default {
  id: 'plate-tectonics',
  label: 'A globe with real earthquakes, a fault that sticks and slips, a cut-open volcano over a sinking plate, and a growing ocean',
  mood: 'paper',
  shadow: 8,
  views: {
    home: { from: [0, 2.7, 9.9], at: [0, -0.12, 0] },
    quakes: { from: [0, 2.7, 9.9], at: [0, -0.12, 0] },
    fault: { from: [2.2, 6.6, 8.6], at: [0, 0.7, 0.15] },
    fence: { from: [0.4, 6.4, 4.6], at: [0, 1.2, 0.05] },
    volcano: { from: [0.6, 3, 13.6], at: [0.1, 1.45, 0] },
    pipe: { from: [2, 2.6, 6.6], at: [1.35, 1.75, 1] },
    sinking: { from: [0.1, 0.6, 7.4], at: [0, -0.75, 0] },
    drift: { from: [0, 0.6, 9], at: [0, -0.15, 0] },
    floor: { from: [-0.1, -0.6, 6.4], at: [0, -0.55, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'quakes', options: [{ value: 'quakes', label: 'Earthquakes', view: 'quakes' }, { value: 'fault', label: 'Stuck fault', view: 'fault' }, { value: 'volcano', label: 'Volcano', view: 'volcano' }, { value: 'drift', label: 'Drifting continents', view: 'drift' }] },
    side: { label: 'Look at', value: 'pacific', options: [{ value: 'pacific', label: 'Pacific' }, { value: 'atlantic', label: 'Atlantic' }, { value: 'asia', label: 'Europe and Asia' }], when: (p) => p.mode === 'quakes' },
    edges: { label: 'Show the edges of the plates', value: false, when: (p) => p.mode === 'quakes' },
    grip: { label: 'Rock friction', min: 0.2, max: 0.9, step: 0.05, value: 0.6, digits: 2, when: (p) => p.mode === 'fault' },
    speed: { label: 'Plate speed', min: 1, max: 10, step: 0.5, value: 2.5, unit: 'cm/year', digits: 1, when: (p) => p.mode === 'fault' },
    gas: { label: 'Water in the magma', min: 0.2, max: 6, step: 0.1, value: 4, unit: '%', digits: 1, when: (p) => p.mode === 'volcano' },
    magma: { label: 'The magma is', value: 'thick', options: [{ value: 'thick', label: 'Thick and sticky' }, { value: 'runny', label: 'Runny' }], when: (p) => p.mode === 'volcano' },
    ago: { label: 'Million years ago', min: 0, max: 140, step: 1, value: 0, digits: 0, when: (p) => p.mode === 'drift' },
    marks: { label: 'Show matching rocks and fossils', value: true, when: (p) => p.mode === 'drift' },
  },
  actions: { replay: 'Replay 35 years of earthquakes', erupt: { label: 'Erupt', primary: true }, slip: 'Let the rock slip', open: 'Open the Atlantic', reset: 'Reset' },
  readouts: { a: { quakes: 'Down to 70 km', fault: 'Pull', volcano: 'First bubbles', drift: 'Time' }, b: { quakes: '70 to 300 km', fault: 'Last earthquake', volcano: '100 m under the top', drift: 'Ocean off Namibia' }, c: { quakes: 'Deeper than 300 km', fault: 'How often', volcano: 'Eruption', drift: 'Growing' } },
  notes: {
    ringfire: { title: 'Ring of Fire', text: 'Four out of five strong earthquakes strike round the Pacific, where ocean floor sinks under its neighbours.' },
    locked: { title: 'The fault', text: 'Here the two plates touch. The rock is rough and hooked together, although both plates keep moving.' },
    vent: { title: 'Crater', text: 'Up here the pressure is gone. What the gas does in the last few hundred metres decides about the eruption.' },
    room: { title: 'Magma chamber', text: 'Molten rock collects here, a few kilometres down. It is more like a hot sponge than a lake.' },
    ridge: { title: 'Mid-Atlantic Ridge', text: 'A chain of mountains under water. Here the plates part, and hot rock rises and fills the gap.' },
  },
  anchors: ['andes', 'japan', 'deep', 'iceland', 'himalaya', 'fencing', 'epicentre', 'house', 'slab', 'wet', 'bubbles', 'ash', 'lava', 'brazil', 'africa', 'reptile', 'oldfloor'],
  chart: { height: 130, label: 'Depth of the earthquakes, the pull on the fault, the gas in the magma, or the width of the ocean' },

  build(s) {
    const { p } = s, scenes = { quakes: world(s), fault: fault(s), volcano: volcano(s), drift: drift(s) }, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, edges: () => scenes.quakes.lines(), ago: () => scenes.drift.draw(), marks: () => scenes.drift.draw(), magma: () => scenes.volcano.start() },
      act: { replay() { go('quakes'); scenes.quakes.play(); }, erupt() { go('volcano'); scenes.volcano.erupt(); }, slip() { go('fault'); scenes.fault.slip(); }, open() { go('drift'); scenes.drift.play(); }, reset() { scenes.drift.stop(); for (const [k, v] of Object.entries(D0)) s.set(k, v); scenes[p.mode].start?.(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- the earthquakes of the world ----------

function world(s) {
  const { p, THREE } = s, root = s.add(s.group()), R = 2.6, earth = globe(s, { r: R, real: true, clouds: false, paint: (...a) => brightSea(...a) }), turn = s.group(earth), N = QUAKES.length / 3, dots = s.many('ball', N, 'orange', { r: 0.045, cast: false }), tone = [s.tone('orange'), s.tone('red'), s.tone('violet')], P = Array.from({ length: N }, (_, i) => latLon(QUAKES[i * 3], QUAKES[i * 3 + 1], R * 1.004)); turn.add(dots.mesh); root.add(turn);
  const kind = (i) => { const d = QUAKES[i * 3 + 2] * 10; return d < 70 ? 0 : d < 300 ? 1 : 2; }, rim = [], wide = (a) => ((a + 540) % 360) - 180;
  for (const e of EDGES) for (let i = 2; i < e.length; i += 2) { const da = e[i + 1] - e[i - 1], dl = wide(e[i] - e[i - 2]), n = Math.max(1, Math.ceil(Math.hypot(da, dl * Math.cos(e[i + 1] * rad)) / 7)); for (let k = 0; k < n; k++) rim.push([latLon(e[i - 1] + (da * k) / n, e[i - 2] + (dl * k) / n, R * 1.008), latLon(e[i - 1] + (da * (k + 1)) / n, e[i - 2] + (dl * (k + 1)) / n, R * 1.008)]); }
  const net = lines(s, rim.length, 'black', 0.017); turn.add(net); rim.forEach(([a, b], i) => net.line(i, a.toArray(), b.toArray())); net.done();
  const LON = { pacific: -168, atlantic: -38, asia: 78 }, face = (lon) => (-90 - lon) * rad; let angle = face(LON.pacific), shown = N; turn.rotation.y = angle; const v = new THREE.Vector3(), n = new THREE.Vector3(), eye = new THREE.Vector3(0, 2.6, 9.4);
  const spot = (la, lo, h = 0.03) => () => { if (!root.visible) return false; v.copy(latLon(la, lo, R + h)); turn.localToWorld(v); n.copy(v).normalize(); return n.dot(eye.clone().sub(v).normalize()) > 0.12 && v.clone(); };
  s.anchor('ringfire', spot(-20, -174)); s.anchor('andes', spot(-20, -70)); s.anchor('japan', spot(38, 142)); s.anchor('deep', spot(-19, -178)); s.anchor('iceland', spot(3, -31)); s.anchor('himalaya', spot(29, 84)); s.label('one dot = one strong earthquake', () => root.visible && [0, -R - 0.1, 0.4], { side: 'bottom', plain: true });
  const put = () => { for (let i = 0; i < N; i++) { const old = i - (N - shown); if (old < 0) dots.hide(i); else dots.at(i, P[i].x, P[i].y, P[i].z, shown < N && old < 16 ? 2.4 - old * 0.09 : 1).tint(i, tone[kind(i)]); } dots.done(); };
  put();
  return {
    root, lines() { net.visible = Boolean(p.edges); }, start() { shown = N; put(); }, play() { shown = 0; put(); },
    update(dt) {
      const goal = face(LON[p.side]), d = Math.atan2(Math.sin(goal - angle), Math.cos(goal - angle)); angle += d * Math.min(1, dt * (s.calm ? 30 : 2.6)); turn.rotation.y = angle; if (shown < N) { shown = Math.min(N, shown + dt * 75); put(); }
      const deep = (k) => { let c = 0; for (let i = Math.ceil(N - shown); i < N; i++) if (kind(i) === k) c++; return c; }; s.read('a', `${deep(0)} earthquakes`); s.read('b', `${deep(1)} earthquakes`); s.read('c', `${deep(2)} earthquakes`);
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 190, h: h - 36, xmin: -180, xmax: 180, ymin: -700, ymax: 0, c, series: [] }), col = tone.map((k) => `#${k.getHexString()}`);
      for (let i = Math.ceil(N - shown); i < N; i++) { ctx.fillStyle = col[kind(i)]; ctx.globalAlpha = 0.65; ctx.beginPath(); ctx.arc(mx(QUAKES[i * 3 + 1]), my(-QUAKES[i * 3 + 2] * 10), 1.9, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
      for (const k of [0, 300, 600]) label(ctx, `${k} km`, 52, my(-k) + 4, { color: c.muted, size: 11, align: 'right' }); for (const [l, a] of [['Andes', -70], ['Japan', 140], ['Tonga', -172]]) label(ctx, l, mx(a), h - 9, { color: c.muted, size: 11, align: a < -160 ? 'left' : 'center' }); label(ctx, 'depth of', mx(180) + 6, my(-300) + 4, { color: c.ink, size: 11 }); label(ctx, 'the earthquakes', mx(180) + 6, my(-300) + 18, { color: c.ink, size: 11 });
    },
  };
}

// ---------- a stuck fault ----------
// The surface is drawn to scale along the fault only in the pattern: 1 metre of slip = 0.3 units.

const strength = (g) => 6 * g, size = (d) => (Math.log10(3e10 * (d * 33000) * 15000 * d) - 9.05) / 1.5; // slip in metres, magnitude (rupture about 33 km long for each metre)

function fault(s) {
  const { p, THREE } = s, root = s.add(s.group()), TOP = 1.4, rand = s.rng(6), W = 1.05, K = 0.3;
  // Two plates, side by side: meadows of a different green on beds of rock that do not match across the fault.
  const hill = noise(s.rng(23)); for (const k of [-1, 1]) {
    const up = (x, z) => TOP - 0.02 + 0.035 * (hill(x * 0.9, z * 1.2 + k * 5, 3) - 0.4), bed = (d) => (x, z) => d + 0.07 * (hill(x * 0.5 + k * 9 + d * 3, z * 0.4, 2) - 0.5) + (k < 0 ? 0.1 : 0);
    const g = landscape(s, { w: 9, d: 2.93, nx: s.low ? 60 : 130, nz: s.low ? 20 : 44, base: 0, size: 1.4, grounds: [['grass', 0.8, 0.9, k < 0 ? 'grass' : '#5c8a4c'], ['soil', 0.7, 0.9, '#86694c'], ['grass', 0.5, 0.7, k < 0 ? '#a9ab58' : '#8d9a4a']], layers: [[0.05, '#54402e'], [bed(0.2), '#8a6b4c'], [bed(0.42), '#b39b78'], [bed(0.62), '#8f8579'], [bed(0.85), '#a98f72'], [9, '#7d756c']] });
    g.set((x, z) => up(x, z), (x, z) => { const Z = z + k * 1.475, a = Math.floor((x + 9 + Z * 0.15) / 1.3), n = Math.abs(Math.sin(a * 12.9 + k * 3 + Math.floor(Math.abs(Z) / 1.5) * 7.7) * 43758.5) % 1, trace = clamp((0.09 + 0.05 * hill(x * 4, k * 3) - Math.abs(Z)) * 30, 0, 1), corn = n > 0.72 ? 1 - trace : 0; return [1 - trace - corn, trace, corn]; }); g.position.z = k * 1.475; root.add(g);
  }
  const heat = s.box(9, TOP + 0.01, 0.05, 'red', { at: [0, TOP / 2 + 0.012, 0], plain: true, cast: false }); heat.material = heat.material.clone(); heat.material.transparent = true; root.add(heat);
  const XS = [-3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9], NZ = 22, rails = lines(s, XS.length * NZ, 'white', 0.028), posts = s.many(new THREE.BoxGeometry(0.06, 0.24, 0.06), XS.length * (NZ + 2), 'wood'); root.add(rails, posts.mesh);
  const place = [[-3.2, -1.8, 'h'], [2, -1.5, 'h'], [0.7, 1.5, 'h'], [-2, 1.9, 't'], [3.3, 1.7, 't'], [-0.6, -2.2, 't'], [3.4, -2.2, 't'], [-3.4, 1.2, 't'], [0.6, -0.75, 't'], [-1.9, -0.8, 't'], [-0.7, 2.3, 't'], [1.9, 2.4, 't'], [-3.3, 2.5, 't'], [2.4, 0.9, 'c'], [1.75, 1.15, 'c'], [-0.5, -1.35, 'c'], [-3.2, -0.7, 'c']].map(([x, z, k], i) => { const o = k === 'c' ? cow(s, { h: 0.24 }) : k === 'h' ? house(s, { w: 0.62, h: 0.4, d: 0.5 }) : tree(s, { h: 0.75, seed: i + 2, kind: i % 2 ? 'round' : 'pine' }); o.position.set(x, TOP - 0.01, z); if (k === 'c') o.rotation.y = x * 2.1; root.add(o); return { o, x, z }; });
  const waves = [0, 1, 2].map(() => { const r = s.ring(1, 0.025, 'red', { rot: [Math.PI / 2, 0, 0], plain: true, cast: false }); r.material = r.material.clone(); r.material.transparent = true; root.add(r); return r; });
  for (const [x, z, k] of [[-3.1, -2.35, 1], [3.1, 2.35, -1]]) { const a = s.arrow('physics', { r: 0.055 }); root.add(a); a.set([x - k * 0.75, TOP + 0.35, z], [x + k * 0.75, TOP + 0.35, z]); }
  // def: how far the plates have moved since the last earthquake (m), built: the same when the present fences were put up.
  let def = 0.9, built = 0, gone = 0, limitK = 1, late = false, year = 0, last = null, shake = -1, hist = [], marks = [], clock = 1; const on = (f) => () => root.visible && f();
  // Movement of a point at distance z from the fault since the fences were built.
  const u = (z) => { const k = z < 0 ? 1 : -1, bend = 1 - Math.exp(-Math.abs(z) / W); return k * 0.5 * K * (gone * snap() + (def - built) * bend); }, snap = () => (shake < 0 ? 1 : clamp(shake / 0.5, 0, 1)); let before = 0;
  const shiftAt = (z) => { const k = z < 0 ? 1 : -1, bend = 1 - Math.exp(-Math.abs(z) / W); if (shake < 0) return u(z); const q = snap(), a = before * bend, b = before; return k * 0.5 * K * (a + (b - a) * q); };
  s.anchor('locked', on(() => [-2, TOP + 0.03, 0])); s.anchor('fencing', on(() => [0 + shiftAt(0.6), TOP + 0.17, 0.6])); s.anchor('epicentre', on(() => [1.3, TOP + 0.05, 0])); s.anchor('house', on(() => [2, TOP + 0.65, -1.5]));
  const lab = s.label('', on(() => [0, TOP + 0.1, -2.9]), { side: 'top', tone: 'warn', priority: 3 });
  const quake = () => { before = def - built; last = { d: def, m: size(def) }; marks.push([year, last.m]); shake = 0; s.announce(`Earthquake of magnitude ${fmt(last.m, 1)}`); };
  return {
    root, slip() { if (shake >= 0) return; limitK = 1; if (gone) { gone = 0; built = 0; } def = Math.max(def, strength(p.grip) * 0.985); if (def - built < 1) built = 0; late = true; },
    start() { def = 0.9; late = false; built = 0; gone = 0; year = 0; last = null; shake = -1; hist = []; marks = []; limitK = 1; },
    update(dt, t) {
      if (shake < 0) {
        const dy = dt * 8; year += dy; def += (p.speed / 100) * dy; const cap = strength(p.grip) * limitK; if (def >= cap) quake(); if (gone && def > (late ? 0.86 : 0.3) * cap) { gone = 0; built = def; late = false; }
      } else { shake += dt; if (shake > 2.8) { gone = before; def = 0; built = 0; shake = -1; limitK = rand.range(0.82, 1.14); } }
      const jolt = shake >= 0 && !s.calm ? 0.05 * Math.exp(-shake / 0.8) : 0;
      let i = 0, j = 0; XS.forEach((x) => { for (let k = 0; k < NZ; k++) { const z0 = -2.8 + (5.6 * k) / NZ, z1 = -2.8 + (5.6 * (k + 1)) / NZ, a = k === NZ / 2 ? 1e-3 : z0, b = k === NZ / 2 - 1 ? -1e-3 : z1; rails.line(i++, [x + shiftAt(a), TOP + 0.17, z0], [x + shiftAt(b), TOP + 0.17, z1]); } for (let k = 0; k < NZ + 2; k++) { const z = -2.72 + (5.44 * k) / (NZ + 1); posts.at(j++, x + shiftAt(z), TOP + 0.1, z, 1); } }); rails.done(); posts.done();
      place.forEach(({ o, x, z }, k) => { o.position.x = x + shiftAt(z) + jolt * Math.sin(t * 34 + k); o.rotation.z = jolt * 1.4 * Math.sin(t * 29 + k * 2); });
      const f = clamp(def / strength(p.grip), 0, 1.1); heat.material.opacity = shake < 0 ? 0.12 + 0.75 * f : 0.85 * Math.exp(-shake); waves.forEach((r, k) => { const q = shake < 0 ? -1 : shake - k * 0.4; r.visible = q > 0; if (q > 0) { r.position.set(1.3, TOP + 0.03, 0); r.scale.set(0.2 + q * 1.35, 0.2 + q * 1.35, 1); r.material.opacity = clamp(1 - q / 2, 0, 1) * 0.9; } });
      lab.set(shake < 0 ? '' : `magnitude ${fmt(last.m, 1)}`); if ((clock += dt) > 0.1) { clock = 0; hist.push([year, shake < 0 ? def : def * Math.exp(-shake * 9)]); while (hist.length && hist[0][0] < year - 420) hist.shift(); while (marks.length && marks[0][0] < year - 420) marks.shift(); }
      s.read('a', shake < 0 ? `Stored for ${fmt(def, 1)} m of slip` : 'The rock jumps in seconds'); s.read('b', last ? `Magnitude ${fmt(last.m, 1)}` : 'Long ago'); s.read('c', `About every ${fmt(Math.round((strength(p.grip) / (p.speed / 100)) / 5) * 5)} years`);
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 48, y: 14, w: w - 160, h: h - 38, xmin: year - 400, xmax: year, ymax: 7, c, xlabel: 'years', series: [{ data: [[year - 400, strength(p.grip)], [year, strength(p.grip)]], color: c.muted, dash: [4, 4] }, { data: hist.filter((k) => k[0] > year - 400), color: c.warn }] });
      for (const [y, m] of marks) if (y > year - 392) label(ctx, fmt(m, 1), mx(y), my(6.4), { color: c.accent, size: 11, align: 'center' }); for (const k of [0, 2, 4, 6]) label(ctx, `${k} m`, 42, my(k) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'friction gives way', mx(year) + 6, my(strength(p.grip)) + 4, { color: c.muted, size: 11 }); label(ctx, 'stored slip', mx(year) + 6, my(Math.min(strength(p.grip) - 1.1, def)) + 4, { color: c.warn, size: 11 });
    },
  };
}

// ---------- a volcano over a sinking plate ----------
// Not to scale: the plate melts nothing above 100 km depth, the chamber lies a few km down.

const RHO = 2600, SOL = 4.1e-6; // density of magma (kg/m³); dissolved water = SOL · √pressure
/** Share of the volume that is gas at a depth (km) for magma with `n` percent of water. */
export function gasShare(n, km) { const P = RHO * 9.81 * km * 1000 + 1e5, free = Math.max(0, n / 100 - SOL * Math.sqrt(P)); if (!free) return 0; const g = P / (462 * 1150); return 1 / (1 + (g / RHO) * ((1 - free) / free)); }
export const firstBubble = (n) => Math.max(0, ((n / 100 / SOL) ** 2 - 1e5) / (RHO * 9.81)) / 1000;

function volcano(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(19), D = 2.4, F = D / 2, X = 1.35, TOPV = 2.25, FOOT = 0; root.position.y = 0.5;
  const slab = [[-5.2, -0.75], [-2.7, -0.8], [-1.7, -1.05], [-0.7, -1.75], [0.68, -3.1], [-0.4, -3.1], [-1.35, -2.1], [-2.1, -1.5], [-3, -1.3], [-5.2, -1.28]];
  const rocky = { bevel: 0, tex: 'rock', texSize: 2 }; root.add(s.extrude([[-5.2, -1.28], [-3, -1.3], [-2.1, -1.5], [-1.35, -2.1], [-0.4, -3.1], [-5.2, -3.1]], D, '#c07f55', rocky), s.extrude([[-1.7, -1.05], [5.2, -1.05], [5.2, -3.1], [0.68, -3.1], [-0.7, -1.75]], D, '#cb8250', rocky), s.extrude(slab, D, '#565b63', { ...rocky, texSize: 1.3 }));
  const sea = s.extrude([[-5.2, -0.75], [-2.7, -0.8], [-2.2, -0.34], [-1.95, -0.16], [-5.2, -0.16]], D, 'water', { bevel: 0, opacity: 0.6 }); root.add(sea); const boat = ship(s, { l: 0.9 }); boat.position.set(-4, -0.2, 0.2); root.add(boat);
  // Sea floor, coast and the back half of a cone of many old layers of lava and ash, cut through its middle.
  const hill = noise(s.rng(5)), prof = (y) => 2.05 * (1 - y / 2.45) ** 1.35 + 0.16, shore = (x) => mixIn([[-5.2, -0.76], [-2.7, -0.8], [-2.2, -0.34], [-1.75, 0], [5.2, 0]], x), rise = (r) => (r < 0.2 ? TOPV - 0.12 : clamp(2.45 * (1 - Math.max(0, (r - 0.16) / 2.05) ** 0.74), 0, TOPV));
  const relief = (x, z) => { const r = Math.hypot(x - X, z - F), h = rise(r), a = Math.atan2(z - F, x - X), away = clamp((F - z) * 2.5, 0, 1), y = shore(x); return y + Math.max(0, h * (1 + 0.09 * away * (Math.sin(a * 13 + 3 * hill(x, z)) * Math.min(1, r) + (hill(x * 3, z * 3, 3, true) - 0.6)))) + (x > -1.8 ? 0.09 * away * clamp((r - 1.9) * 2, 0, 1) * (hill(x * 1.5, z * 1.5, 3) - 0.4) : 0); };
  const cone = (k) => (x, z) => { const h = Math.max(0, relief(x, z) - 0.02); return h * (k / 9) + (h < 0.05 ? 0.03 * Math.min(1, k) * clamp((x + 1.7) * 3, 0, 1) : 0); };
  const block = landscape(s, { w: 10.4, d: D, nx: s.low ? 120 : 260, nz: s.low ? 30 : 60, base: (x) => (x < -2.7 ? shore(x) : mixIn([[-2.7, -0.8], [-1.7, -1.05], [5.2, -1.05]], x)), size: 1.6, grounds: [['grass', 0.7, 0.8, 'grass'], ['rock', 1.1, 1.3, '#756a60'], ['snow', 0.8, 0.5, 'white'], ['sand', 0.8, 0.6, 'sand']], layers: [...Array.from({ length: 8 }, (_, i) => [cone(i + 1), i % 2 ? '#8d7c6d' : '#5f544c']), [(x, z) => Math.max(relief(x, z) + 0.3 + 0.1 * hill(x * 0.8, 3, 2), 0), '#c2ab84'], [(x, z) => relief(x, z) + 0.66 + 0.1 * hill(x * 0.6 + 7, 2, 2), '#a8947a'], [9, '#b89a78']] });
  block.set(relief, (x, z, y) => { const n = hill(x * 3, z * 3, 3) - 0.5, b = clamp((-1.4 - x) * 4 + n, 0, 1), w = clamp((y - 1.75 - 0.9 * n) * 3, 0, 1), r = (1 - w) * (1 - b) * clamp((y - 0.32 - 0.5 * n) * 3, 0, 1); return [(1 - w) * (1 - b) - r, r, w * (1 - b), b]; }); root.add(block);
  for (let i = 0; i < 26; i++) { const x = i < 7 ? rand.range(-1.4, -0.7) : i < 12 ? rand.range(-0.6, 0.2) : rand.range(2.9, 5), z = rand.range(-1.1, i < 12 && i > 6 ? -0.6 : 1); if (relief(x, z) > 0.5) continue; const o = tree(s, { h: rand.range(0.22, 0.38), seed: i, kind: 'pine' }); o.position.set(x, relief(x, z) - 0.02, z); root.add(o); }
  const glowing = (m) => { m.material = m.material.clone(); m.material.emissive = new THREE.Color('#d2401a'); m.material.emissiveIntensity = 0.55; return m; }, pipe = glowing(s.box(0.2, TOPV + 0.85, 0.05, 'lava', { at: [X, (TOPV - 0.85) / 2, F + 0.03], cast: false })), room = glowing(s.blob(0.62, 'lava', { squash: [1.35, 0.62, 0.35], bump: 0.08, seed: 4 })); room.position.set(X, -0.98, F + 0.02); root.add(pipe, room);
  const NB = 70, bub = s.many('ball', NB, 'bone', { r: 0.05, cast: false }), BU = Array.from({ length: NB }, (_, i) => ({ u: i / NB, x: rand.range(-1, 1), z: rand() })), wet = s.many('ball', 26, 'physics', { r: 0.045, cast: false }), WE = Array.from({ length: 26 }, () => [rand(), rand()]), melt = s.many('ball', 16, 'lava', { r: 0.085, cast: false }), ME = Array.from({ length: 16 }, () => [rand(), rand.range(-1, 1)]); root.add(bub.mesh, wet.mesh, melt.mesh);
  const NA = s.low ? 240 : 420, ash = mist(s, NA, '#b9b0a7', '#3a3532'), AS = Array.from({ length: NA }, (_, i) => ({ d: i / NA, a: rand() * 6.283, r: rand(), k: rand.range(0.7, 1.3) })), blast = s.many('ball', 90, 'lava', { r: 0.05, cast: false, plain: true }), BL = Array.from({ length: 90 }, () => ({ t0: rand() * 1.4, vx: rand.gauss() * 0.75, vz: rand.gauss() * 0.4 - 0.1, vy: rand.range(2.1, 3.4) })); root.add(ash.mesh, blast.mesh);
  const flow = (k, reach) => { const pts = Array.from({ length: 26 }, (_, i) => { const y = Math.max(0.05, TOPV * (1 - (i / 25) * reach)), r = y > 0.06 ? prof(y) + 0.02 : prof(0) + ((i / 25) * reach - 1) * TOPV * 1.4; const x = X + k * r; return [x, relief(x, F - 0.1) + 0.03, F - 0.1]; }), g = s.rope(25, 'lava', { r: 0.1 }); glowing(g.bodies.mesh); glowing(g.joints.mesh); root.add(g.bodies.mesh, g.joints.mesh); return { g, pts }; }, flows = [flow(1, 1.32), flow(-1, 1.2)], dome = glowing(s.blob(0.3, 'lava', { squash: [1, 0.8, 0.8], bump: 0.25, seed: 9 })); dome.position.set(X, TOPV, F - 0.1); root.add(dome); const fire = s.glow('orange', 1.8, { opacity: 0 }); fire.position.set(X, TOPV + 0.1, F); root.add(fire);
  let E = -1, reach = 0, big = 0; const on = (f) => () => root.visible && f(), W = (x, y, z = F) => [x, y + 0.5, z], kind = () => (p.magma === 'thick' ? (p.gas >= 1.5 ? 'blast' : 'dome') : p.gas >= 0.8 ? 'fountain' : 'flow'), NAMES = { blast: 'Explosive: ash and pumice', dome: 'Quiet: a thick plug of lava', fountain: 'Lava fountain and long flows', flow: 'Quiet: lava runs down the slope' };
  s.anchor('vent', on(() => W(X, TOPV + 0.03))); s.anchor('room', on(() => W(X + 0.4, -0.95, F + 0.2))); s.anchor('slab', on(() => W(-1.55, -1.6))); s.anchor('wet', on(() => W(0.35, -2.15, F + 0.05))); s.anchor('bubbles', on(() => W(X + 0.06, 1.35, F + 0.08))); s.anchor('ash', on(() => (E > 2 || big > 0.2 ? W(X + 0.25, 3.7) : W(X, TOPV + 0.2)))); s.anchor('lava', on(() => W(X + prof(1) + 0.02, 1, F - 0.05)));
  s.label('sinking ocean plate', on(() => W(-0.75, -2.6)), { side: 'left', plain: true }); s.label('hot, solid rock', on(() => W(3.2, -2)), { side: 'center', plain: true });
  const strength1 = () => (E < 0 ? 0 : clamp((E - 1.2) / 1.5, 0, 1) * clamp((17 - E) / 4, 0, 1));
  return {
    root, start() { E = -1; reach = 0; big = 0; }, erupt() { E = 0; reach = 0; big = 0; },
    update(dt, t) {
      if (E >= 0) { E += dt; if (E > 18) E = -1; } const k = kind(), f = strength1(), up = 0.16 + 0.9 * f; big = f;
      if (E > 1.2 && k !== 'blast') reach = Math.min(1, reach + (dt * f) / (k === 'dome' ? 9 : 7));
      const span = TOPV + 0.45; BU.forEach((b, i) => { b.u += dt * up * 0.32 * (0.6 + 0.4 * b.u); if (b.u > 1) { b.u -= 1; b.x = rand.range(-1, 1); } const y = -0.45 + b.u * span, km = Math.max(0, (1 - b.u) * 6), q = gasShare(p.gas, km); if (q < 0.01) { bub.hide(i); return; } bub.at(i, X + b.x * 0.06, y, F + 0.06 + b.z * 0.02, clamp(0.3 + 1.05 * q, 0.2, 1.35)); }); bub.done();
      WE.forEach((w, i) => { w[0] += dt * 0.13; if (w[0] > 1) { w[0] -= 1; w[1] = rand(); } const a = -0.35 + w[1] * 0.85, y0 = -2.05 - w[1] * 0.85; wet.at(i, a + w[0] * 0.35, y0 + 0.08 + w[0] * 0.62, F + 0.04, w[0] > 0.8 ? (1 - w[0]) * 5 : 1); }); wet.done(); ME.forEach((m, i) => { m[0] += dt * (0.07 + 0.05 * f); if (m[0] > 1) { m[0] -= 1; m[1] = rand.range(-1, 1); } const u = m[0]; melt.at(i, 0.75 + m[1] * 0.45 * (1 - u) + (X - 0.75) * u, -2.15 + u * 1.1 + m[1] * 0.2 * (1 - u), F + 0.05, 0.6 + 0.5 * u); }); melt.done();
      const show = k === 'blast' ? f : 0; AS.forEach((a, i) => { a.d = (a.d + dt * 0.16) % 1; const alive = show > 0 && a.d < clamp((E - 1.4) / 5, 0, 1); if (!alive) { ash.hide(i); return; } const h = Math.min(1, a.d / 0.6), y = TOPV + 0.1 + 2.3 * h ** 0.8, wide = 0.12 + 0.55 * h, out = Math.max(0, a.d - 0.55) * 5; ash.at(i, X + Math.cos(a.a) * a.r * wide + Math.cos(a.a) * out * 1.05 + out * 0.45, y + (a.d > 0.6 ? 0.25 * Math.sin(a.a * 3) : 0), F - 0.3 + Math.sin(a.a) * a.r * wide + Math.sin(a.a) * out * 0.5, 0.62 * a.k * (0.45 + 0.8 * h) * Math.sqrt(show), 0.18 + 0.5 * h + 0.12 * Math.sin(a.a), 0.85 * Math.min(1, (1 - a.d) * 6)); }); ash.done();
      const jets = k === 'fountain' ? f : k === 'blast' ? f * 0.5 : 0; BL.forEach((b, i) => { b.t0 += dt; if (b.t0 > 1.45) b.t0 = 0; const y = TOPV + b.vy * b.t0 * (0.5 + 0.12 * p.gas) - 2 * b.t0 * b.t0; if (i >= jets * 90 || y < TOPV - 0.9) { blast.hide(i); return; } blast.at(i, X + b.vx * b.t0, y, F - 0.05 + b.vz * b.t0, 1 - b.t0 * 0.35); }); blast.done();
      flows.forEach(({ g, pts }, j) => { const len = k === 'fountain' || k === 'flow' ? reach * 25 - j * 3 : 0; const n = Math.min(24, Math.floor(len)), u = clamp(len - n, 0, 1); g.show(len > 0.05); if (len > 0.05) g.set([...pts.slice(0, n + 1), pts[n].map((q, k) => q + (pts[n + 1][k] - q) * u)], 0.095 + 0.008 * Math.sin(t * 1.3 + j)); }); dome.visible = k === 'dome' && reach > 0.02; dome.scale.setScalar(0.3 + 1.1 * reach); fire.material.opacity = 0.75 * f; room.scale.y = 1 - 0.12 * f;
      s.read('a', p.gas < 0.35 ? 'Hardly any' : `About ${fmt(firstBubble(p.gas), 1)} km down`); s.read('b', `${fmt(100 * gasShare(p.gas, 0.1))} % gas`); s.read('c', NAMES[k]);
    },
    chart(ctx, w, h, c) {
      const data = Array.from({ length: 121 }, (_, i) => [-(6 * (1 - i / 120) ** 1.5), 100 * gasShare(p.gas, 6 * (1 - i / 120) ** 1.5)]), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 170, h: h - 36, xmin: -6, xmax: 0, ymax: 105, c, xlabel: 'depth under the crater', series: [{ data: [[-6, 75], [0, 75]], color: c.muted, dash: [4, 4] }, { data, color: c.warn }] });
      for (const k of [0, 50, 100]) label(ctx, `${k} %`, 42, my(k) + 4, { color: c.muted, size: 11, align: 'right' }); for (const k of [6, 4]) label(ctx, `${k} km`, mx(-k), h - 9, { color: c.muted, size: 11, align: k === 6 ? 'left' : 'center' }); label(ctx, 'thick magma', mx(0) + 6, my(68) + 0, { color: c.muted, size: 11 }); label(ctx, 'bursts to ash', mx(0) + 6, my(68) + 14, { color: c.muted, size: 11 }); label(ctx, 'share of gas', mx(0) + 6, my(98) + 4, { color: c.warn, size: 11 });
    },
  };
}

// ---------- Africa and South America ----------
// Africa is held still. South America turns about a pole; angles after Nürnberg & Müller (1991), rounded.
// Slower since 7 to 6 million years ago (DeMets & Merkouriev 2019): now about 0.29° per million years (DeMets et al. 2010).

const TURN = [[0, 0], [6, 1.75], [10, 3.2], [20, 7.2], [33, 13.4], [56, 22.3], [84, 33.5], [120, 52], [132, 55.1]], open = (t) => { let i = 1; while (i < TURN.length - 1 && t > TURN[i][0]) i++; const a = TURN[i - 1], b = TURN[i]; return a[1] + (b[1] - a[1]) * clamp((t - a[0]) / (b[0] - a[0]), 0, 1); };
// The edge of Africa's continental block from Liberia to the Cape (lat, lon).
const MARGIN = [[4.3, -8.5], [3.9, -5], [4.6, -1], [5.7, 2.5], [4, 5.5], [3.2, 8.6], [-0.8, 8.2], [-5.5, 11], [-10.5, 12.9], [-15.5, 11.4], [-20, 12.2], [-25, 13.8], [-30, 15.4], [-34.5, 17.4], [-37, 20.5]];

function drift(s) {
  const { p, THREE } = s, root = s.add(s.group()), R = 2.7, tex = s.paint(2048, 1024, () => {}), ball = s.textured(new THREE.SphereGeometry(R, 72, 48), tex, { rough: 0.85 }), turn = s.group(ball); turn.rotation.y = (-90 + 21) * rad; turn.rotation.x = -0.26; root.add(turn);
  const axis = new THREE.Vector3(), spin = (t) => { const a = open(t), k = clamp(a / 55.1, 0, 1); axis.copy(latLon(60 - 10 * k, -33.5 + k)); return new THREE.Quaternion().setFromAxisAngle(axis, a * rad); }, back = (v) => [Math.asin(clamp(v.y, -1, 1)) / rad, Math.atan2(-v.z, v.x) / rad], fit = spin(132), undo = fit.clone().invert(), M = MARGIN.map(([a, o]) => latLon(a, o)), other = M.map((v) => v.clone().applyQuaternion(undo));
  const ridge = (a) => { const r = spin(a); return M.map((v, i) => other[i].clone().applyQuaternion(r).add(v).normalize()); }, AGES = Array.from({ length: 28 }, (_, i) => i * 5), RID = AGES.map((a) => ridge(Math.min(a, 132))), css = (n) => `#${s.tone(n).getHexString()}`, ramp = ['#c9412f', '#e07b39', '#ecb24a', '#d9cf72', '#8fbf83', '#4f9f9d', '#3d78a8', '#3a5488']; let rings = null, going = 0, T1 = 0, drawn = -1, ridgeNow = null, sam = spin(0);
  const FOSSIL = { s: [[-24, -51], [-31.5, -55]], a: [[-26.5, 18.5], [-31.5, 21]] }, OLD = { s: [[[-1, -48], [-3.5, -41.5], [-6, -45]], [[-9.5, -37.5], [-14, -39.5], [-19, -43], [-13, -44], [-9.5, -42]]], a: [[[9, -8], [10, 0], [6, 0.5], [5, -7]], [[2, 10.5], [-1.5, 10], [-5, 14], [-1, 16], [3, 14]]] };
  const xy = (la, lo) => [((lo + 180) / 360) * 2048, ((90 - la) / 180) * 1024];
  const draw = () => {
    drawn = p.ago; const ctx = tex.image.getContext('2d'), w = 2048, h = 1024, t = Math.min(132, p.ago); sam = spin(t); ridgeNow = ridge(t); ctx.fillStyle = css('water'); ctx.fillRect(0, 0, w, h); if (!rings) { tex.needsUpdate = true; return; }
    const line = (P, first) => P.forEach((v, i) => { const [x, y] = xy(...back(v)); if (i || !first) ctx.lineTo(x, y); else ctx.moveTo(x, y); }), band = (A, B, col) => { ctx.beginPath(); line(A, true); line([...B].reverse(), false); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.stroke(); };
    // Sea floor: every band was made at the ridge between two ages and then carried off to both sides.
    const seq = [[t, ridgeNow], ...AGES.map((a, i) => [a, RID[i]]).filter(([a]) => a > t && a < 132), [132, RID.at(-1)]], west = (P, a) => { const r = sam.clone().multiply(spin(a).invert()); return P.map((v) => v.clone().applyQuaternion(r)); }; for (let i = seq.length - 1; i > 0; i--) { const [a, A] = seq[i - 1], [b, B] = seq[i], col = ramp[Math.min(7, Math.floor(((a + b) / 2 - t) / 17))]; if (b - a < 0.01) continue; band(A, B, col); band(west(A, a), west(B, b), col); }
    const america = () => { ctx.beginPath(); for (const r of rings) { const pts = []; for (let i = 0; i < r.length; i += 2) { const lo = r[i] / 10, la = r[i + 1] / 10; if (la < 12.7 && la > -56 && lo > -82 && lo < -34 && !(la > 7.1 && lo < -77.3)) pts.push(latLon(la, lo).applyQuaternion(sam)); } if (pts.length > 9) { line(pts, true); ctx.closePath(); } } }, africa = () => { const C = [[36, -20], [35.9, -6], [37.6, 0], [38, 11], [34, 12], [33, 25], [31.3, 32.3], [29.9, 32.6], [27, 35], [20, 38], [12.5, 43.3], [12.5, 53], [-37, 53], [-37, -20]]; ctx.beginPath(); C.forEach(([a, o], i) => { const [x, y] = xy(a, o); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.closePath(); };
    const land = (col, edge) => { ctx.fillStyle = col; ctx.fill('evenodd'); if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fill('evenodd'); } }; ctx.save(); africa(); ctx.clip(); drawLand(ctx, w, h, rings); land(css('sand'), '#c9b98c'); ctx.restore(); america(); land(css('grass'), '#a9c487');
    if (p.marks) { const patch = (P, r) => { ctx.beginPath(); P.forEach(([a, o], i) => { const v = latLon(a, o); if (r) v.applyQuaternion(r); const [x, y] = xy(...back(v)); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#7a4b34'; ctx.fillStyle = '#7a4b34'; ctx.stroke(); ctx.fill(); }; OLD.s.forEach((P) => patch(P, sam)); OLD.a.forEach((P) => patch(P)); }
    ctx.beginPath(); line(ridgeNow, true); ctx.strokeStyle = t >= 131 ? 'rgba(0,0,0,0)' : '#7d1f16'; ctx.lineWidth = 6; ctx.stroke(); tex.needsUpdate = true;
  };
  landRings().then((r) => { rings = r; draw(); s.lab.redraw(); });
  const beasts = [...FOSSIL.s.map((k) => [...k, 1]), ...FOSSIL.a.map((k) => [...k, 0])].map(([a, o, m]) => { const g = reptile(s); turn.add(g); return { g, a, o, m }; }), v = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), spot = (la, lo, m, k = 0.04) => { v.copy(latLon(la, lo, R + k)); if (m) v.applyQuaternion(sam); return turn.localToWorld(v.clone()); }, on = (f) => () => root.visible && f();
  s.anchor('ridge', on(() => ridgeNow && turn.localToWorld(ridgeNow[9].clone().multiplyScalar(R + 0.02)))); s.anchor('brazil', on(() => spot(-8, -36, 1))); s.anchor('africa', on(() => spot(2, 8, 0))); s.anchor('reptile', on(() => spot(-31.5, -55, 1, 0.1))); s.anchor('oldfloor', on(() => spot(-26, 10.5, 0))); s.label('South America', on(() => spot(-9, -58, 1)), { side: 'center', plain: true }); s.label('Africa', on(() => spot(8, 20, 0)), { side: 'center', plain: true });
  const width = (t) => { const a = latLon(-23, 14), b = latLon(-23, 14).applyQuaternion(undo).applyQuaternion(spin(t)); return a.angleTo(b) * 6371; };
  return {
    root, draw, stop() { going = 0; }, play() { going = 1; T1 = 140; s.set('ago', 140); },
    update(dt) {
      if (going) { T1 = Math.max(0, T1 - dt * 11); if (Math.abs(p.ago - T1) > 14) going = 0; else { s.set('ago', Math.round(T1)); if (T1 <= 0) going = 0; } } if (drawn !== p.ago) draw();
      beasts.forEach(({ g, a, o, m }) => { g.visible = Boolean(p.marks); v.copy(latLon(a, o)); if (m) v.applyQuaternion(sam); g.position.copy(v).multiplyScalar(R + 0.02); g.quaternion.setFromUnitVectors(UP, v); });
      const t = p.ago; s.read('a', t ? `${fmt(t)} million years ago` : 'Today'); s.read('b', t >= 131 ? 'None yet' : `${fmt(Math.round(width(t) / 50) * 50)} km wide`); s.read('c', t >= 131 ? 'Not yet: one continent' : `By ${fmt((width(Math.max(0, t - 3)) - width(Math.max(0, t - 3) + 6)) / 60, 1)} cm a year`);
    },
    chart(ctx, w, h, c) {
      const data = Array.from({ length: 71 }, (_, i) => [-140 + i * 2, width(Math.min(132, 140 - i * 2)) / 1000]), { mx, my } = plot(ctx, { x: 62, y: 12, w: w - 175, h: h - 36, xmin: -140, xmax: 0, ymax: 7, c, xlabel: 'million years ago', series: [{ data, color: c.cold }] }); for (const k of [0, 2, 4, 6]) label(ctx, k ? `${k},000 km` : '0', 56, my(k) + 4, { color: c.muted, size: 11, align: 'right' }); for (const k of [120, 80, 40]) label(ctx, String(k), mx(-k), h - 9, { color: c.muted, size: 11, align: 'center' });
      ctx.fillStyle = c.cold; ctx.beginPath(); ctx.arc(mx(-p.ago), my(width(Math.min(132, p.ago)) / 1000), 4.5, 0, 7); ctx.fill(); label(ctx, 'width of the ocean', mx(0) + 6, my(width(0) / 1000) + 4, { color: c.cold, size: 11 });
    },
  };
}
/** Mesosaurus: a small swimming reptile with a long tail, lying on the ground (drawn hugely too large). */
function reptile(s) {
  return s.sculpt([{ limb: [[-0.24, 0.02, 0.06], [-0.17, 0.024, 0.01], [-0.09, 0.03, -0.018], [0, 0.034, 0], [0.09, 0.034, 0.018], [0.14, 0.034, 0.014]], r: [0.006, 0.014, 0.024, 0.036, 0.024, 0.017] }, { ball: [0.155, 0.036, 0.012], r: [0.032, 0.017, 0.019] }, { limb: [[0.165, 0.034, 0.011], [0.25, 0.031, 0.004]], r: [0.013, 0.005] }, ...[[0.05, 1, 0.045], [0.05, -1, 0.05], [-0.055, 1, 0.055], [-0.055, -1, 0.05]].map(([x, k, l]) => ({ limb: [[x, 0.028, k * 0.02], [x - 0.018, 0.02, k * (0.03 + l * 0.6)], [x - 0.045, 0.014, k * (0.035 + l)]], r: [0.014, 0.013, 0.007], flat: [1.4, 0.6, 1] }))], 'violet', { cell: 0.0075, melt: 0.02, cast: false });
}

// ---------- helpers ----------

/** The photo of the deep sea is almost black: a blue haze over the water only, so that marks on it stay readable. */
function brightSea(ctx, w, h, rings, haze = '#205a82') { if (!rings) return; ctx.save(); drawLand(ctx, w, h, rings); ctx.rect(0, 0, w, h); ctx.clip('evenodd'); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = haze; ctx.fillRect(0, 0, w, h); ctx.restore(); }

/** Value between fixed points [[x, y], …]. */
const mixIn = (L, x) => { let i = 1; while (i < L.length - 1 && x > L[i][0]) i++; const a = L[i - 1], b = L[i]; return a[1] + (b[1] - a[1]) * clamp((x - a[0]) / (b[0] - a[0]), 0, 1); };

/** Smooth hills from a table of random numbers, 0…1; rough adds smaller and smaller ones, sharp turns the hollows into crests. */
function noise(rand) {
  const G = Array.from({ length: 1024 }, () => rand()), q = (a, b) => G[((a & 31) << 5) + (b & 31)];
  const one = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
  return (x, y, rough = 1, sharp = false) => { let h = 0, k = 0.5, all = 0; for (let i = 0; i < rough; i++) { const v = one(x + i * 7.3, y - i * 3.1); h += k * (sharp ? 1 - Math.abs(2 * v - 1) : v); all += k; k *= 0.5; [x, y] = [x * 1.62 + y * 1.18, y * 1.62 - x * 1.18]; } return h / all; };
}

/**
 * Land cut out as a block of w × d: a skin with several grounds over cut faces that show the layers below.
 * grounds: up to four [scan, size of a tile, relief, colour]; layers: [[lower edge below the skin, colour], …] from the top down.
 * .set((x, z) => height, (x, z, height, level) => [weight of each ground])
 */
function landscape(s, { w, d, nx, nz, base = 0, grounds, layers, tex = 'rock', size = 1.6 }) {
  const { THREE } = s, g = s.group(), top = s.surface(nx, nz, w, d, 'white', { paint: true, rough: 0.96 }), { position: P, normal: N, color: C } = top.geometry.attributes, K = new THREE.BufferAttribute(new Float32Array(P.count * 4), 4), hue = grounds.map((q) => s.tone(q[3])), L = layers.length, foot = typeof base === 'function' ? base : () => base;
  top.geometry.setAttribute('kinds', K); top.material = top.material.clone(); top.material.side = THREE.FrontSide; g.add(top);
  const rock = new THREE.MeshStandardNodeMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.96 });
  if (!s.low) { dressLand(top.material, grounds.map(([scan, tile, bump], i) => ({ tex: scan, size: tile, bump, where: (y, up, T) => T.attribute('kinds', 'vec4')['xyzw'[i]] }))); dress(rock, { tex, size, bump: 0.9, shade: 0.8 }); }
  const walls = [[nx, 0, 1], [nz, 1, 0], [nx, 0, -1], [nz, -1, 0]].map(([n, ax, az]) => {
    const m = n + 1, p = new Float32Array(m * L * 6), q = new Float32Array(m * L * 6), c = new Float32Array(m * L * 6), idx = [];
    layers.forEach(([, colour], k) => { const t = s.tone(colour); for (let i = 0; i < m; i++) for (const e of [0, 1]) { const o = ((k * m + i) * 2 + e) * 3, u = i / n - 0.5; p[o] = ax ? (ax * w) / 2 : az * u * w; p[o + 2] = az ? (az * d) / 2 : -ax * u * d; q[o] = ax; q[o + 2] = az; t.toArray(c, o); if (!e && i < n) { const a = (k * m + i) * 2; idx.push(a, a + 2, a + 3, a, a + 3, a + 1); } } });
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.BufferAttribute(q, 3)); b.setAttribute('color', new THREE.BufferAttribute(c, 3)); b.setIndex(idx);
    const o = new THREE.Mesh(b, rock); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); return { m, p, b };
  });
  g.set = (height, kinds) => {
    top.set(height);
    for (let i = 0; i < P.count; i++) { const k = kinds(P.getX(i), P.getZ(i), P.getY(i), N.getY(i)); let r = 0, a = 0, b = 0, all = 1e-4; for (let j = 0; j < hue.length; j++) { const v = Math.max(0, k[j] || 0); K.array[i * 4 + j] = v; r += v * hue[j].r; a += v * hue[j].g; b += v * hue[j].b; all += v; } C.setXYZ(i, r / all, a / all, b / all); }
    K.needsUpdate = C.needsUpdate = true;
    for (const { m, p, b } of walls) { for (let i = 0; i < m; i++) { const x = p[i * 6], z = p[i * 6 + 2], h = height(x, z); let hi = h; layers.forEach(([deep], k) => { const lo = k === L - 1 ? foot(x, z) : Math.min(hi, Math.max(foot(x, z), h - (typeof deep === 'function' ? deep(x, z) : deep))), o = (k * m + i) * 6; p[o + 1] = lo; p[o + 4] = hi; hi = lo; }); } b.attributes.position.needsUpdate = true; }
    return g;
  };
  return g;
}

let heads = null;
/** Picture of four puffs of cloud, each a heap of small balls: red = light that falls on it, alpha = how thick it is. */
function puffPicture(THREE) {
  if (heads) return heads;
  const S = 128, W = S * 2, data = new Uint8Array(W * W * 4); let n = 3; const dice = () => { n += 1; const q = Math.sin(n * 78.233) * 43758.5453; return q - Math.floor(q); };
  for (let v = 0; v < 4; v++) {
    const balls = [[0, 0, 0.44]]; for (let i = 0; i < 46; i++) { const a = dice() * 6.283, r = 0.6 * Math.sqrt(dice()), k = 0.12 + 0.17 * dice() * (1.1 - r); balls.push([Math.cos(a) * r, Math.sin(a) * r * 0.9, k]); }
    const H = new Float32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = (x / S) * 2 - 1, Y = (y / S) * 2 - 1; let h = 0; for (const [a, b, r] of balls) { const q = r * r - (X - a) ** 2 - (Y - b) ** 2; if (q > 0) h = Math.max(h, Math.sqrt(q) + 0.55 * Math.sqrt(Math.max(0, 0.75 - a * a - b * b)) - 0.2); } H[y * S + x] = h; }
    const at = (x, y) => H[clamp(y, 0, S - 1) * S + clamp(x, 0, S - 1)];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const gx = (at(x - 3, y) - at(x + 3, y)) * 4.2, gy = (at(x, y - 3) - at(x, y + 3)) * 4.2, l = 1 / Math.sqrt(gx * gx + gy * gy + 1), light = clamp(0.3 + 0.62 * (-0.42 * gx + 0.72 * gy + 0.55) * l, 0, 1);
      let a = 0; for (let j = -4; j <= 4; j += 2) for (let i = -4; i <= 4; i += 2) a += at(x + i, y + j); a = clamp((a / 25) * 2.1, 0, 1); const r = Math.hypot((x / S) * 2 - 1, (y / S) * 2 - 1), o = (((v >> 1) * S + y) * W + (v & 1) * S + x) * 4;
      data[o] = data[o + 1] = data[o + 2] = light * 255; data[o + 3] = 255 * a * clamp((0.98 - r) * 2.4, 0, 1);
    }
  }
  heads = new THREE.DataTexture(data, W, W, THREE.RGBAFormat); heads.minFilter = heads.magFilter = THREE.LinearFilter; heads.needsUpdate = true; return heads;
}
/** Soft cloud out of n puffs that face the reader; the first is drawn first. .at(i, x, y, z, size, light 0…1, thickness), then .done(). */
function mist(s, n, bright = 'white', dim = '#8fa3b5') {
  const { THREE } = s, T = THREE.TSL, make = (k) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k); b.setUsage(THREE.DynamicDrawUsage); return b; }, at = make(4), look = make(4), a = T.instancedDynamicBufferAttribute(at), c = T.instancedDynamicBufferAttribute(look).toVarying();
  const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false }), q = T.texture(puffPicture(THREE), T.uv().mul(0.498).add(0.001).add(c.zw)), hi = s.tone(bright), lo = s.tone(dim);
  m.positionNode = a.xyz; m.scaleNode = a.w; m.colorNode = T.mix(T.vec3(lo.r, lo.g, lo.b), T.vec3(hi.r, hi.g, hi.b), T.clamp(q.r.mul(0.75).add(c.x).sub(0.3), 0, 1)); m.opacityNode = q.a.mul(c.y);
  const mesh = new THREE.Sprite(m), A = at.array, L = look.array; mesh.count = n; mesh.frustumCulled = false; mesh.renderOrder = 2;
  for (let i = 0; i < n; i++) { L[i * 4 + 2] = (i & 1) * 0.5; L[i * 4 + 3] = ((i >> 1) & 1) * 0.5; }
  return { mesh, at(i, x, y, z, k, light = 0.7, thick = 1) { const j = i * 4; A[j] = x; A[j + 1] = y; A[j + 2] = z; A[j + 3] = k; L[j] = light; L[j + 1] = thick; }, hide(i) { A[i * 4 + 3] = 0; L[i * 4 + 1] = 0; }, done() { at.needsUpdate = look.needsUpdate = true; } };
}

/** Many thin straight rods, set one by one with .line(i, from, to, thickness). */
function lines(s, n, name, r) {
  const { THREE } = s, one = s.mesh(new THREE.CylinderGeometry(r, r, 1, 6, 1, true), name, { plain: true, cast: false }), m = new THREE.InstancedMesh(one.geometry, one.material, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), k = new THREE.Vector3();
  m.frustumCulled = false;
  m.line = (i, from, to, w = 1) => { a.set(...from); b.set(...to).sub(a); const l = b.length(); if (l < 1e-4) { m.setMatrixAt(i, M.makeScale(0, 0, 0)); return; } q.setFromUnitVectors(UP, b.multiplyScalar(1 / l)); a.addScaledVector(b, l / 2); m.setMatrixAt(i, M.compose(a, q, k.set(w, l, w))); };
  m.done = () => { m.instanceMatrix.needsUpdate = true; };
  for (let i = 0; i < n; i++) m.line(i, [0, 0, 0], [0, 0, 0]);
  return m;
}
