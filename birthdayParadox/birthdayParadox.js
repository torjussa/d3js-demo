var width = 1620;
var height = 900;

// speed of animation min: 50
var WAIT = 300;
var RUNS = 2000;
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

var data = [];
cleanData = () => {
  data = [];
  for (var i = 1; i <= DAYS; i++) {
    data.push({ hit: 0, day: i });
  }
};

var results = [];

var newDay = getRandomDay();
svg
  .append("circle")
  .attr("class", "new")
  .attr("fill", "blue")
  .attr("cx", origo.y)
  .attr("cy", origo.x)
  .transition()
  .attr("opacity", 0.7)
  .attr("r", 4);

var textAvg = svg
  .append("text")
  .attr("class", "avg")
  .attr("fill", "blue")
  .attr("x", 30)
  .attr("y", 30)
  .text("0")
  .attr("font-size", "22");

var ovr23 = svg
  .append("text")
  .attr("class", "avg")
  .attr("fill", "blue")
  .attr("x", 30)
  .attr("y", 50)
  .attr("font-size", "22");

addCircle = () => {
  var isCollision = data.find((d) => d.day == newDay).hit > 1;
  svg.select(".new").remove();
  svg
    .append("circle")
    .attr("class", "new")
    .attr("fill", "blue")
    .attr("cx", origo.y)
    .attr("cy", origo.x)
    .attr("opacity", () => (isCollision ? 1 : 0.7))
    .attr("r", () => (isCollision ? 5 : 4))
    .transition()
    .attr("transform", moveCoordinates(newDay, isCollision));

  setTimeout(() => {
    var circles = svg
      .selectAll(".cir")
      .data(data)
      .join(
        (enter) =>
          enter
            .append("circle")
            .attr("class", "cir")
            .attr("fill", (d) => (d.hit > 1 ? "red" : "blue"))
            .attr("opacity", (d) => (d.hit > 0 ? 1 : 0.3))
            .attr("r", (d) => 3 + d.hit)
            .attr("cx", (d) => getXforDay(d.day))
            .attr("cy", (d) => getYforDay(d.day)),
        (update) =>
          update
            .attr("fill", (d) => (d.hit > 1 ? "red" : "blue"))
            .attr("opacity", (d) => (d.hit > 0 ? 1 : 0.3))
            .attr("r", (d) => 3 + d.hit)
      );
  }, WAIT / 3);
};

showCollisions = (result) => {
  //hide no hits
  svg
    .selectAll(".cir")
    .filter((d) => d.hit == 0)
    .attr("opacity", 0);

  svg
    .selectAll(".cir")
    .filter((d) => d.hit > 0)
    .transition()
    .duration(2 * WAIT)
    .attr("r", 5)
    .attr("fill", "blue")
    .attr("cx", (d, i) => getXforDay(i + 1, result))
    .attr("cy", (d, i) => getYforDay(i + 1, result));

  svg
    .select(".new")
    .transition()
    .duration(2 * WAIT)
    .delay(WAIT)
    .attr("cx", () => getXforDay(result, result))
    .attr("cy", () => getYforDay(result, result))
    .attr("transform", "translate(0,0)")
    .attr("fill", "red");
};

var isRunning = false;
var runs = 0;

async function runOneSimulation() {
  isRunning = true;
  cleanData();
  var interval = setInterval(() => {
    if (!collision(data)) {
      newDay = getRandomDay();
      data.forEach((d) => {
        if (d.day == newDay) {
          d.hit += 1;
        }
      });
      addCircle();
    } else if (collision(data)) {
      var result = data.reduce((acc, val) => val.hit + acc, 0);
      addResult(result);

      setTimeout(() => showCollisions(result), WAIT * 2);

      setTimeout(() => {
        isRunning = false;
        createBarChart();
        removeAllCircles();
      }, WAIT * 6);
      clearInterval(interval);
    }
  }, WAIT);
}

var program = setInterval(() => {
  if (!isRunning) {
    runOneSimulation();
    runs++;
  }
  if (runs >= RUNS) {
    clearInterval(program);
  }
}, WAIT / 2);

function getAverage() {
  let values = results.reduce(
    (acc, val) => ({
      occ: acc.occ + val.occ,
      sum: acc.sum + val.value * val.occ,
      over23: val.value >= 23 ? acc.over23 + val.occ : acc.over23,
    }),
    { sum: 0, occ: 0, over23: 0 }
  );
  return {
    avg: values.sum / values.occ,
    over23: values.over23 / values.occ,
  };
}

function createBarChart() {
  console.log(getAverage());
  let avg = getAverage().avg;
  let over23 = getAverage().over23;

  var scaleY = d3
    .scaleLinear()
    .domain([0, Math.max(...results.map((o) => o.occ))])
    .range([0, height / 2]);

  var scaleX = d3
    .scaleLinear()
    .domain([1, DAYS])
    .range([10, width - 10]);

  getWidth = () => {
    return width / DAYS;
  };

  textAvg
    .transition()
    .attr("x", () => scaleX(avg) + 5)
    .attr("y", () => height / 2)
    .text(avg.toFixed(4));
  ovr23
    .transition()
    .text(
      "Sannsynlighet for 23 eller flere: " + (over23 * 100).toFixed(4) + "%"
    );

  svg
    .selectAll("rect")
    .data(results)
    .join(
      (enter) =>
        enter
          .append("rect")
          .attr("fill", "blue")
          .attr("opacity", ".05")
          .attr("width", () => getWidth())
          .attr("x", (d, i) => scaleX(d.value) + 5)
          .attr("y", (d, i) => height - scaleY(d.occ))
          .transition()
          .attr("height", (d) => scaleY(d.occ)),
      (update) =>
        update
          .attr("width", () => getWidth())
          .attr("x", (d, i) => scaleX(d.value) + 5)
          .attr("y", (d, i) => height - scaleY(d.occ))
          .attr("height", (d) => scaleY(d.occ))
    );
}

//Helpers

function addResult(result) {
  var index = results.findIndex((r) => r.value == result);
  if (index < 0) {
    results.push({ value: result, occ: 1 });
  } else {
    results[index].occ += 1;
  }
}

function removeAllCircles() {
  svg.selectAll("circle").transition().attr("opacity", 0).remove();
}

function getRandomDay() {
  return Math.floor(Math.random() * DAYS + 1); // The maximum is inclusive and the minimum is inclusive
}

function collision(data) {
  return data.some((d) => d.hit > 1);
}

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

function moveCoordinates(d, isCollision) {
  var x = origo.y - getXforDay(d);
  var y = origo.x - getYforDay(d);
  if (isCollision) {
    x = x * 0.98;
    y = y * 0.98;
  }
  return "translate(" + -x + "," + -y + ")";
}

// Speed control slider
document.addEventListener("DOMContentLoaded", function () {
  var speedSlider = document.getElementById("speedSlider");

  if (speedSlider) {
    // Initialize slider position based on current WAIT value
    // Formula: sliderValue = 550 - WAIT (reversed: right = faster = lower WAIT)
    speedSlider.value = 550 - WAIT;

    speedSlider.addEventListener("input", function (e) {
      // Reverse the slider: right = faster (lower WAIT)
      // When slider is at max (500), WAIT = 50 (fastest)
      // When slider is at min (50), WAIT = 500 (slowest)
      WAIT = 550 - parseInt(e.target.value);
    });
  }
});
