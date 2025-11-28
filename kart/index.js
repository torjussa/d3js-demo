var width = 700;
var height = 800;

var svg = d3.select("body").append('svg')
    .attr("width", width)
    .attr("height", height)

var kart = svg.append('g')

// Map and projection
var projection = d3.geoMercator()
    .center([40, 63.5])         // GPS-lokasjon, center
    .scale(600)                 // Zoom
var tooltip = svg.append("text")
    .attr('stroke', 'grey')
    .style("visibility", "hidden")
var circle = svg.append("circle")
    .attr('cy', 50)
    .attr('cx', 50)
    .attr('fill', 'green')
    .attr('r', 5)
var colorScale = d3.scaleSequential(d3.interpolateBlues).domain([-1, 10])
// Hent geojson data


d3.json("https://raw.githubusercontent.com/robhop/fylker-og-kommuner/refs/heads/main/Fylker-S.geojson").then(data => {
    // Tegn kartet
    kart
        .selectAll("path")
        .data(data.features)
        .enter()
        .filter(d => d.properties.id == '11')
        .append("path")
        .attr("class", d => d.properties.name)
        .attr("fill", d => colorScale(getAnsatte(d.properties.id)))
        .attr("d", d3.geoPath()
            .projection(projection)
        )
        .attr("stroke", "white")
        //Hover events
        .on('mouseover', function (event, d) {
            d3.select(this).attr('fill', 'green')
            var ansatte = getAnsatte(d.properties.id)
            tooltip
                .style("visibility", 'visible')
                .text(ansatte + ' ansatte fra ' + d.properties.name)
            circle
                .transition()
                .attr('r', 5 + ansatte * 5)
        })
        .on('mousemove', function (event) {
            tooltip
                .attr('x', event.pageX + 50)
                .attr('y', event.pageY)
        })
        .on('mouseout', function () {
            d3.select(this)
                .attr("fill", d => colorScale(getAnsatte(d.properties.id)))
            tooltip
                .style("visibility", 'hidden')
            circle
                .transition()
                .attr('r', 5)
        })
})
var getAnsatte = fnr => {
    if (fylkedata.some(f => f.fylkesnummer == fnr)) {
        return fylkedata.find(f => f.fylkesnummer == fnr).ansatte
    } return -1
}

var fylkedata = [
    {
        "fylkesnummer": '11',
        "navn": "Rogaland",
        ansatte: 1,
    },
    {
        "fylkesnummer": '39',
        "navn": "Vestfold",
        ansatte: 0,
    },
    {
        "fylkesnummer": '40',
        "navn": "Telemark",
        ansatte: 2,
    },
    {
        "fylkesnummer": '18',
        "navn": "Nordland",
        ansatte: 1,
    },
    {
        "fylkesnummer": '42',
        "navn": "Agder",
        ansatte: 2,
    },
    {
        "fylkesnummer": '34',
        "navn": "Innlandet",
        ansatte: 4,
    },
    {
        "fylkesnummer": '15',
        "navn": "Møre og Romsdal",
        ansatte: 1,
    },
    {
        "fylkesnummer": '46',
        "navn": "Vestland",
        ansatte: 1,
    },
    {
        "fylkesnummer": '03',
        "navn": "Oslo",
        ansatte: 5,
    },
    {
        "fylkesnummer": '31',
        "navn": "Østfold",
        ansatte: 1,
    },
    {
        "fylkesnummer": '32',
        "navn": "Akershus",
        ansatte: 2,
    },
    {
        "fylkesnummer": '33',
        "navn": "Buskerud",
        ansatte: 3,
    },
    {
        "fylkesnummer": '50',
        "navn": "Trøndelag",
        ansatte: 3,
    },
    {
        "fylkesnummer": '55',
        "navn": "Troms",
        ansatte: 3,
    },
    {
        "fylkesnummer": '55',
        "navn": "Finnmark",
        ansatte: 1,
    }
]