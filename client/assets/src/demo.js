// load common scripts and styles

require('./include/app.js')
require('./include/style.scss')

// page specific scripts and styles

/* eslint-disable import/first */
import Vue from 'vue'

new Vue({
  el: '#app',
  data: {},
  methods: {},
  created: function () {}
})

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
