var width = 700;
var height = 400;

var someData = [0.1, 0.2];

var svg = d3
  .select("body")
  .append("svg")
  .attr("height", height)
  .attr("width", width);

function createCircle(someData) {
  svg
    .selectAll("circle")
    .data(someData)
    .join((enter) =>
      enter
        .append("circle")
        .attr("r", (d) => d*10)
        .attr("fill", "red")
        .attr("cy", () => height / 2)
        .attr("cx", (d) => scaleX(d))
        .attr("opacity", 0.2)
    );
}

var scaleX = d3.scaleLinear().domain([0, 1]).range([0, width]);

setInterval(() => {
  someData.push(Math.random());
  createCircle(someData);
}, 500);
