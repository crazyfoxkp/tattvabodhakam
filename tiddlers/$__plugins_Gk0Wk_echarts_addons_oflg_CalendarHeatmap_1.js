/*\
title: $:/plugins/Gk0Wk/echarts/addons/oflg/CalendarHeatmap.js
type: application/javascript
module-type: library
\*/

(function(){
"use strict";

exports.onUpdate = function (echart, attr) {
  // Read target year from widget attribute, fallback to state tiddler, then current year
  var targetYear = (attr && attr.year) ? attr.year : ($tw.wiki.getTextReference("$:/state/heatmap!!year") || new Date().getFullYear());
  
  function getData() {
    var date = +echarts.number.parseDate(targetYear + '-01-01');
    var end = +echarts.number.parseDate(+targetYear + 1 + '-01-01');
    var dayTime = 3600 * 24 * 1000;
    var data = [];
    
    for (var time = date; time < end; time += dayTime) {
      var dateStr = echarts.format.formatTime('yyyy-MM-dd', time);
      var filterDate = dateStr.replace(/-/g, "");
      
      var titles = $tw.wiki.filterTiddlers('[sameday:created[' + filterDate + ']!is[shadow]!is[system]]');
      var count = titles.length;
      
      data.push({
        value: [dateStr, count],
        titles: titles
      });
    }
    return data;
  }

  echart.setOption({
    backgroundColor: '#0d1117',
    tooltip: {
      position: function (point, params, dom, rect, size) {
        return [point[0] - (size.contentSize[0] / 2), point[1] - size.contentSize[1] - 15];
      },
      enterable: true,
      hideDelay: 300,
      formatter: function (p) {
        var dateStr = p.data.value[0];
        var count = p.data.value[1];
        var titles = p.data.titles || [];
        
        if (count === 0) {
          return dateStr + ': No tiddlers';
        }
        
        var html = '<div style="max-height: 200px; overflow-y: auto; text-align: left; padding: 4px;"><strong>' + dateStr + ' (' + count + '):</strong><br/>';
        titles.forEach(function(title) {
          html += '<a class="tc-tiddlylink tc-tiddlylink-resolving" data-tiddler-title="' + title.replace(/"/g, '&quot;') + '" style="color: #58a6ff; text-decoration: underline; cursor: pointer; display: block; margin: 3px 0;">' + title + '</a>';
        });
        html += '</div>';
        return html;
      }
    },
    visualMap: {
      min: 0,
      max: 10,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: 0,
      textStyle: { color: '#8b949e' },
      inRange: { color: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'] }
    },
    calendar: {
      top: 25,
      left: 30,
      right: 30,
      cellSize: 13,
      range: targetYear,
      splitLine: {
        show: true,
        lineStyle: {
          color: '#30363d',
          width: 3,
          type: 'solid'
        }
      },
      itemStyle: {
        color: '#161b22',
        borderColor: '#0d1117',
        borderWidth: 2
      },
      yearLabel: { show: false },
      monthLabel: { color: '#8b949e', nameMap: 'en' },
      dayLabel: { color: '#8b949e' }
    },
    series: [{
      type: 'heatmap',
      coordinateSystem: 'calendar',
      data: getData()
    }]
  });
};

})();