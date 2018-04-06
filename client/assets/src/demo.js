// load common scripts and styles

require('./include/app.js')
require('./include/style.scss')

// page specific scripts and styles

const {screen} = require('electron')
const screenSize = screen.getPrimaryDisplay().workAreaSize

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

$(window).bind('load resize', function () {
  const width = $('#realtime').width()
  const scale = width / screenSize.width
  $('html', $('#iframe-realtime').contents()).css('zoom', scale)
  $('html', $('#iframe-realtime').contents()).css('-ms-transform', 'scale(' + scale + ')').css('-ms-transform-origin', '0 0')
  $('body', $('#iframe-realtime').contents()).css('overflow-x', 'hidden')
})

$(function () {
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
