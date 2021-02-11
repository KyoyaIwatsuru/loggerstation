import { useState, useEffect } from 'react'

const Dashboard = () => {
  useEffect(async () => {
    const $ = require('jquery')
    const hm = require('heatmap.js')
    const Chart = require('chart.js')
    const screenSize = await global.ipcRenderer.invoke('screenSize')

    const sources = await global.desktopCapturer.getSources({
      types: ['screen'],
    })
    console.log(sources)
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        mandatory: {
          chromeMediaSource: 'desktop',
          chromeMediaSourceId: sources[0].id
        },
      },
    })
    handleStream(stream)

    function handleStream(stream) {
      var videos = document.querySelectorAll('video')
      for (let v of videos) {
        v.srcObject = stream
        v.onloadedmetadata = (e) => v.play()
      }
    }

    function drawPaths(fixations) {
      const ctx = document
        .getElementById('realtime-canvas-scanpath')
        .getContext('2d')
      ctx.clearRect(0, 0, screenSize.width, screenSize.height)

      var lastX = 0
      var lastY = 0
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
      $('#realtime').height(
        $('#realtime').width() * (screenSize.height / screenSize.width)
      )
      $('#scanpath').height(
        $('#scanpath').width() * (screenSize.height / screenSize.width)
      )
      $('#heatmap').height(
        $('#heatmap').width() * (screenSize.height / screenSize.width)
      )

      const scale = $('#heatmap-video').width() / screenSize.width
      $('#heatmap-canvas').css('zoom', scale)
    })

    $(function () {
      $('.loggerstation-canvas').each(function () {
        this.width = screenSize.width
        this.height = screenSize.height
      })

      $('#heatmap-canvas').width(screenSize.width)
      $('#heatmap-canvas').height(screenSize.height)
      var heatmap = hm.create({
        container: document.getElementById('heatmap-canvas'),
        maxOpacity: 0.6,
        radius: 100,
        blur: 0.9,
        backgroundColor: 'rgba(0, 0, 0, 0)',
      })
      $('#heatmap-canvas').css({ position: 'absolute' })

      var ws1 = new WebSocket('ws://localhost:8765/gaze/raw')
      ws1.onmessage = function (e) {
        var d = e.data.split(',')
        if (d[1] === 0 || d[1] === 'nan') {
          return
        }

        var ctxs = [
          document.getElementById('realtime-canvas-gaze').getContext('2d'),
          document.getElementById('scanpath-canvas-gaze').getContext('2d'),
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
        if (d[1] === 0 || d[1] === 'nan' || d[4] === 'nan') {
          return
        }

        var ctx = document
          .getElementById('scanpath-canvas-scanpath')
          .getContext('2d')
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

        fixationChart.data.labels.push(d[0])
        fixationChart.data.datasets[0].data.push(d[3])
        if (fixationChart.data.labels.length > 40) {
          fixationChart.data.labels.shift()
          fixationChart.data.datasets[0].data.shift()
        }
        fixationChart.update()

        saccadeChart.data.labels.push(d[0])
        saccadeChart.data.datasets[0].data.push(d[4])
        if (saccadeChart.data.labels.length > 40) {
          saccadeChart.data.labels.shift()
          saccadeChart.data.datasets[0].data.shift()
        }
        saccadeChart.update()

        pupilChart.data.labels.push(d[0])
        pupilChart.data.datasets[0].data.push(d[7])
        if (pupilChart.data.labels.length > 40) {
          pupilChart.data.labels.shift()
          pupilChart.data.datasets[0].data.shift()
        }
        pupilChart.update()

        var angle = d[5] * (180 / Math.PI)
        if (angle < 0) {
          angle = angle + 360
        }
        if (angle > 11.25 && angle <= 33.75) {
          raderChart.data.datasets[0].data[1] += 1
        } else if (angle > 33.75 && angle <= 56.25) {
          raderChart.data.datasets[0].data[2] += 1
        } else if (angle > 56.25 && angle <= 78.75) {
          raderChart.data.datasets[0].data[3] += 1
        } else if (angle > 78.75 && angle <= 101.25) {
          raderChart.data.datasets[0].data[4] += 1
        } else if (angle > 101.25 && angle <= 123.75) {
          raderChart.data.datasets[0].data[5] += 1
        } else if (angle > 123.75 && angle <= 146.25) {
          raderChart.data.datasets[0].data[6] += 1
        } else if (angle > 146.25 && angle <= 168.75) {
          raderChart.data.datasets[0].data[7] += 1
        } else if (angle > 168.75 && angle <= 191.25) {
          raderChart.data.datasets[0].data[8] += 1
        } else if (angle > 191.25 && angle <= 213.75) {
          raderChart.data.datasets[0].data[9] += 1
        } else if (angle > 213.75 && angle <= 236.25) {
          raderChart.data.datasets[0].data[10] += 1
        } else if (angle > 236.25 && angle <= 258.75) {
          raderChart.data.datasets[0].data[11] += 1
        } else if (angle > 258.75 && angle <= 281.25) {
          raderChart.data.datasets[0].data[12] += 1
        } else if (angle > 281.25 && angle <= 303.75) {
          raderChart.data.datasets[0].data[13] += 1
        } else if (angle > 303.75 && angle <= 326.25) {
          raderChart.data.datasets[0].data[14] += 1
        } else if (angle > 326.25 && angle <= 348.75) {
          raderChart.data.datasets[0].data[15] += 1
        } else {
          raderChart.data.datasets[0].data[0] += 1
        }
        raderChart.update()
      }

      const fixationCtx = document
        .getElementById('fixation-chart')
        .getContext('2d')
      var fixationChart = new Chart(fixationCtx, {
        type: 'line',
        data: {
          datasets: [
            {
              label: 'Fixation duration (msec.)',
              data: [],
              backgroundColor: 'rgba(45, 49, 171, 0.5)',
              borderColor: 'rgba(45, 49, 171, 0.3)',
            },
          ],
        },
        options: {
          legend: {
            display: false,
          },
          scales: {
            xAxes: [
              {
                display: false,
              },
            ],
          },
          layout: {
            padding: {
              top: 2,
              left: 2,
              bottom: 10,
              right: 2,
            },
          },
          title: {
            display: true,
            text: 'Fixation duration (msec.)',
            fontSize: 16,
          },
          animation: false,
          responsive: true,
          maintainAspectRatio: false,
        },
      })

      const saccadeCtx = document
        .getElementById('saccade-chart')
        .getContext('2d')
      var saccadeChart = new Chart(saccadeCtx, {
        type: 'line',
        data: {
          datasets: [
            {
              label: 'Saccade length (px)',
              data: [],
              backgroundColor: 'rgba(45, 49, 171, 0.5)',
              borderColor: 'rgba(45, 49, 171, 0.3)',
            },
          ],
        },
        options: {
          legend: {
            display: false,
          },
          scales: {
            xAxes: [
              {
                display: false,
              },
            ],
          },
          layout: {
            padding: {
              top: 2,
              left: 2,
              bottom: 10,
              right: 2,
            },
          },
          title: {
            display: true,
            text: 'Saccade length (px)',
            fontSize: 16,
          },
          responsive: true,
          maintainAspectRatio: false,
        },
      })

      const pupilCtx = document.getElementById('pupil-chart').getContext('2d')
      var pupilChart = new Chart(pupilCtx, {
        type: 'line',
        data: {
          datasets: [
            {
              label: 'Pupil diameter (mm)',
              data: [],
              backgroundColor: 'rgba(45, 49, 171, 0.5)',
              borderColor: 'rgba(45, 49, 171, 0.3)',
            },
          ],
        },
        options: {
          legend: {
            display: false,
          },
          scales: {
            xAxes: [
              {
                display: false,
              },
            ],
          },
          layout: {
            padding: {
              top: 2,
              left: 2,
              bottom: 10,
              right: 2,
            },
          },
          title: {
            display: true,
            text: 'Pupil diameter (mm)',
            fontSize: 16,
          },
          responsive: true,
          maintainAspectRatio: false,
        },
      })

      const raderCtx = document.getElementById('rader-chart').getContext('2d')
      var raderChart = new Chart(raderCtx, {
        type: 'polarArea',
        data: {
          labels: [
            '0.0',
            '22.5',
            '45.0',
            '67.5',
            '90.0',
            '112.5',
            '135.0',
            '157.5',
            '180.0',
            '202.5',
            '225.0',
            '247.5',
            '270.0',
            '292.5',
            '315.0',
            '337.5',
          ],
          datasets: [
            {
              backgroundColor: 'rgba(45, 49, 171, 0.5)',
              borderColor: 'rgba(45, 49, 171, 0.3)',
              data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            },
          ],
        },
        options: {
          startAngle: -0.0625 * Math.PI,
          animation: {
            animateRotate: false,
          },
          legend: {
            display: false,
          },
          layout: {
            padding: {
              top: 5,
              left: 5,
              bottom: 10,
              right: 5,
            },
          },
          title: {
            display: true,
            text: 'Saccade directions',
            fontSize: 16,
          },
          responsive: true,
          maintainAspectRatio: false,
        },
      })
    })

    return () => {}
  }, [])

  return (
    <div className="container-fluid">
      <div id="realtime">
        <video id="realtime-video"></video>
        <canvas
          id="realtime-canvas-gaze"
          className="loggerstation-canvas"
          style={{ zIndex: 101 }}
        ></canvas>
        <canvas
          id="realtime-canvas-scanpath"
          className="loggerstation-canvas"
          style={{ zIndex: 102 }}
        ></canvas>
      </div>
      <div id="scanpath">
        <video id="scanpath-video"></video>
        <canvas
          id="scanpath-canvas-gaze"
          className="loggerstation-canvas"
          style={{ zIndex: 101 }}
        ></canvas>
        <canvas
          id="scanpath-canvas-scanpath"
          className="loggerstation-canvas"
          style={{ zIndex: 102 }}
        ></canvas>
      </div>
      <div id="heatmap">
        <video id="heatmap-video"></video>
        <div id="heatmap-canvas" style={{ zIndex: 100 }}></div>
      </div>
      <div className="widget" id="fixation-graph">
        <canvas className="widget-graph" id="fixation-chart"></canvas>
      </div>
      <div className="widget" id="saccade-graph">
        <canvas className="widget-graph" id="saccade-chart"></canvas>
      </div>
      <div className="widget" id="pupil-graph">
        <canvas className="widget-graph" id="pupil-chart"></canvas>
      </div>
      <div className="widget" id="rader-graph">
        <canvas className="widget-graph" id="rader-chart"></canvas>
      </div>
    </div>
  )
}

export default Dashboard
