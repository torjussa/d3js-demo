async function getSomeData() {
    var data = await fetch('data.json')
    var jsonData = await data.json()
    var moreData = await fetch('områder.json')
    var moreJsonData = await moreData.json()
    var flattened = moreJsonData.elspot.concat(moreJsonData.vassdrag.concat(moreJsonData.land))
    const mergedData = jsonData.map(row => (
        {
            ...row,
            date: new Date(row.dato_Id),
            omr: flattened.find(area => area.omrType == row.omrType && area.omrnr == row.omrnr)
        })
    )
    const d = mergedData.filter(d => d.omrType == 'EL').sort((a, b) => a.date - b.date)
    console.log(d)
    return d
}

drawLine = (area) => {
    var areaData = data.filter(d => d.omrnr == area)
    svg
        .append('path')
        .datum(areaData)
        .attr('fill', 'none')
        .attr('stroke', COLORS[area])
        .attr('stroke-width', '3')
        .attr('d', d3.line()
            .x(d => x(d.date))
            .y(d => y(d.fylling_TWh))
        )
        .on('mouseover', function () {
            var path = d3.select(this)
            path.attr('stroke-width', 4)
            showTooltip(areaData)
        })
        .on('mouseout', function () {
            d3.select(this).attr('stroke-width', '3')
            hideTooltip()
        })
        
}
[1, 2, 3, 4, 5].map(n => drawLine(n))