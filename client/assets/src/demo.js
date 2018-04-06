// load common scripts and styles

require('./include/app.js')
require('./include/style.scss')

// page specific scripts and styles

const hm = require('heatmap.js')
const {screen} = require('electron')
const screenSize = screen.getPrimaryDisplay().size

let desktopCapturer = global.require('electron').desktopCapturer
desktopCapturer.getSources({
  types: [
    'screen'
  ]
}, function (_error, sources) {
  var desktopScreen = sources[0]
  navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      mandatory: {
        chromeMediaSource: 'desktop',
        chromeMediaSourceId: desktopScreen.id,
        minWidth: screenSize.width * 0.66,
        maxWidth: screenSize.width * 0.66,
        minHeight: screenSize.height * 0.66,
        maxHeight: screenSize.height * 0.66
      }
    }
  }).then((stream) => handleStream(stream))
    .catch((e) => handleError(e))
})

function handleStream (stream) {
  var videos = document.querySelectorAll('video')
  for (let v of videos) {
    v.srcObject = stream
    v.onloadedmetadata = (e) => v.play()
  }
}

function handleError (e) {
  console.log(e)
}

function drawPaths (fixations) {
  const ctx = document.getElementById('realtime-canvas-scanpath').getContext('2d')
  ctx.clearRect(0, 0, screenSize.width, screenSize.height)

  var lastX = 0
  var lastY = 0
  console.log(fixations)
  for (let fx of fixations) {
    ctx.beginPath()
    ctx.fillStyle = 'rgba(115, 130, 245, 0.5)'
    ctx.arc(fx[1], fx[2], fx[3] / 20, 0, Math.PI * 2, true)
    ctx.fill()
    ctx.closePath()

    if (lastX !== 0) {
      ctx.beginPath()
      ctx.strokeStyle = 'rgba(115, 130, 245, 0.8)'
      ctx.moveTo(lastX, lastY)
      ctx.lineTo(fx[1], fx[2])
      ctx.closePath()
      ctx.stroke()
    }
    lastX = fx[1]
    lastY = fx[2]
  }
}

$(window).bind('load resize', function () {
  $('#realtime').height($('#realtime').width() * (screenSize.height / screenSize.width))
  $('#scanpath').height($('#scanpath').width() * (screenSize.height / screenSize.width))
  $('#heatmap').height($('#heatmap').width() * (screenSize.height / screenSize.width))

  const scale = $('#heatmap-video').width() / screenSize.width
  $('#heatmap-canvas').css('zoom', scale)
  $('#heatmap-canvas').css('-ms-transform', 'scale(' + scale + ')').css('-ms-transform-origin', '0 0')
})

$(function () {
  $('.arfled-canvas').each(function () {
    this.width = screenSize.width
    this.height = screenSize.height
  })

  var heatmap = hm.create({
    container: document.getElementById('heatmap-canvas'),
    maxOpacity: 0.6,
    radius: 100,
    blur: 0.90,
    backgroundColor: 'rgba(0, 0, 0, 0)'
  })
  $('#heatmap-canvas').css({'position': 'absolute'})
  $('#heatmap-canvas').width(screenSize.width)
  $('#heatmap-canvas').height(screenSize.height)

  var ws1 = new WebSocket('ws://localhost:8765/gaze/raw')
  ws1.onmessage = function (e) {
    var d = e.data.split(',')
    if (d[1] === 0 || d[1] === 'nan') {
      return
    }

    var ctxs = [
      document.getElementById('realtime-canvas-gaze').getContext('2d'),
      document.getElementById('scanpath-canvas-gaze').getContext('2d')
    ]
    for (var ctx of ctxs) {
      ctx.clearRect(0, 0, screenSize.width, screenSize.height)
      ctx.beginPath()
      ctx.fillStyle = 'rgba(68, 77, 146, 0.2)'
      ctx.arc(d[1], d[2], 70, 0, Math.PI * 2, true)
      ctx.fill()
    }
  }

  var lastX = 0
  var lastY = 0
  var fixations = []

  var ws2 = new WebSocket('ws://localhost:8765/gaze/fixation')
  ws2.onmessage = function (e) {
    var d = e.data.split(',')
    if (d[1] === 0 || d[1] === 'nan') {
      return
    }

    var ctx = document.getElementById('scanpath-canvas-scanpath').getContext('2d')
    ctx.beginPath()
    ctx.fillStyle = 'rgba(115, 130, 245, 0.5)'
    ctx.arc(d[1], d[2], d[3] / 20, 0, Math.PI * 2, true)
    ctx.fill()
    ctx.closePath()

    if (lastX !== 0) {
      ctx.beginPath()
      ctx.strokeStyle = 'rgba(115, 130, 245, 0.8)'
      ctx.moveTo(lastX, lastY)
      ctx.lineTo(d[1], d[2])
      ctx.closePath()
      ctx.stroke()
    }
    lastX = d[1]
    lastY = d[2]

    fixations.push([d[0], d[1], d[2], d[3]])
    if (fixations.length > 8) {
      fixations.shift()
    }
    drawPaths(fixations)
    heatmap.addData({ x: d[1], y: d[2], value: 1 })
  }

  const ctxFixation = document.getElementById('fixation-chart').getContext('2d')
  new Chart(ctxFixation, {
    type: 'line',
    data: {
      datasets: [{
        label: 'Fixation duration (msec.)',
        data: []
      }]
    },
    options: {
      scales: {
        xAxes: [{
          type: 'realtime'
        }]
      },
      plugins: {
        streaming: {
          onRefresh: function (chart) {
            chart.data.datasets.forEach(function (dataset) {
              dataset.data.push({
                x: Date.now(),
                y: Math.random()
              })
            })
          },
          delay: 1000,
          refresh: 1000,
          duration: 20000
        }
      },
      responsive: true,
      maintainAspectRatio: false
    }
  })

  const ctxSaccade = document.getElementById('saccade-chart').getContext('2d')
  new Chart(ctxSaccade, {
    type: 'line',
    data: {
      datasets: [{
        label: 'Saccade length (px)',
        data: []
      }]
    },
    options: {
      scales: {
        xAxes: [{
          type: 'realtime'
        }]
      },
      plugins: {
        streaming: {
          onRefresh: function (chart) {
            chart.data.datasets.forEach(function (dataset) {
              dataset.data.push({
                x: Date.now(),
                y: Math.random()
              })
            })
          },
          delay: 1000,
          refresh: 1000,
          duration: 20000
        }
      },
      responsive: true,
      maintainAspectRatio: false
    }
  })

  const ctxPupil = document.getElementById('pupil-chart').getContext('2d')
  new Chart(ctxPupil, {
    type: 'line',
    data: {
      datasets: [{
        label: 'Pupil diameter (cm)',
        data: []
      }]
    },
    options: {
      scales: {
        xAxes: [{
          type: 'realtime'
        }]
      },
      plugins: {
        streaming: {
          onRefresh: function (chart) {
            chart.data.datasets.forEach(function (dataset) {
              dataset.data.push({
                x: Date.now(),
                y: Math.random()
              })
            })
          },
          delay: 1000,
          refresh: 1000,
          duration: 20000
        }
      },
      responsive: true,
      maintainAspectRatio: false
    }
  })

  const ctxRader = document.getElementById('rader-chart').getContext('2d')
  new Chart(ctxRader, {
    type: 'polarArea',
    data: {
      labels: ['0.0', '22.5', '45.0', '67.5', '90.0', '112.5', '135.0', '157.5', '180.0', '202.5', '225.0', '247.5', '270.0', '292.5', '315.0', '337.5'],
      datasets: [{
        backgroundColor: 'rgba(45, 49, 171, 0.5)',
        borderColor: 'rgba(45, 49, 171, 0.3)',
        data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
      }]
    },
    options: {
      startAngle: -0.0625 * Math.PI,
      animation: {
        animateRotate: false
      },
      legend: {
        display: false
      },
      responsive: true,
      maintainAspectRatio: true
    }
  })
})
