var width = 1620;
var height = 900;

var DAYS = 365;

// big circle stuff
var RADIUS = height / 2 - 20;
var origo = { x: height / 2, y: width / 2 };

var myChart = d3
  .select("body")
  .append("div")
  .classed("svg-container", true)
  .style("padding-bottom", 100 / (width / height) + "%");

var svg = myChart
  .append("svg")
  .attr("preserveAspectRatio", "xMidYMid meet")
  .attr("viewBox", "0 0 " + width + " " + height)
  .classed("svg-content-responsive", true);

var piece1 = [
  { x: 20, y: 10 },
  { x: 40, y: 20 },
  { x: 30, y: 10 },
  { x: 60, y: 10 },
  { x: 50, y: 20 },
  { x: 70, y: 20 },
  //ned
  { x: 70, y: 20 },
  { x: 60, y: 40 },
  { x: 70, y: 60 },
  // tilbake
  { x: 70, y: 60 },
  { x: 50, y: 60 },
  { x: 60, y: 50 },
  { x: 30, y: 50 },
  { x: 40, y: 60 },
  { x: 20, y: 60 },
  //ned
  { x: 20, y: 60 },
  { x: 20, y: 20 },
];

var piece2 = piece1.map(p => ({x: p.x+50, y: p.y+50}))
var puzzlePiece = d3
  .line()
  .x((p) => p.x)
  .y((p) => p.y)
  .curve(d3.curveBasis);

svg
  .append("path")
  .attr("d", puzzlePiece(piece1))
  .attr("stroke", "black")
  .attr("fill", "none");
svg
  .append("path")
  .attr("d", puzzlePiece(piece2))
  .attr("stroke", "black")
  .attr("fill", "none");

var results = [];

function getXforDay(day, len) {
  var val = DAYS;
  var radius = RADIUS;
  if (len) {
    val = len;
    radius = RADIUS / 2;
  }
  return Math.sin((day * (360 / val) * Math.PI) / 180) * radius + origo.y;
}
function getYforDay(day, len) {
  var val = DAYS;
  var radius = RADIUS;
  if (len) {
    val = len;
    radius = RADIUS / 2;
  }
  return Math.cos((day * (360 / val) * Math.PI) / 180) * radius + origo.x;
}
