// load common scripts and styles

require('./include/app.js')
require('./include/style.scss')

// page specific scripts and styles

const axios = require('axios')

/* eslint-disable import/first */
import Vue from 'vue'

new Vue({
  el: '#app',
  data: {
    docs: {} // {name: {request: [''], web_socket: ['']}, ...}
  },
  methods: {
    request: function (url) {
      axios({
        method: 'get',
        url: url,
        responseType: 'json'
      }).then(function (response) {
        $('#request-url').text(url)
        $('#request-response').text(JSON.stringify(response.data))
        $('#response-alert').show() // because display:none is set.
        $('#response-alert').alert()
      })
    },
    websocket: function (url) {
      $('#debug-text').text('')
      var ws = new WebSocket(url)
      ws.onmessage = function (e) {
        $('#debug-text').prepend(e.data + '<br/>')
      }
    }
  },
  created: function () {
    axios({
      method: 'get',
      url: 'http://localhost:8765/',
      responseType: 'json'
    }).then(function (response) {
      for (let doc in response.data.docs) {
        Vue.set(this.docs, doc, {
          request: response.data.docs[doc].request,
          web_socket: response.data.docs[doc].web_socket,
          description: response.data.docs[doc].description
        })
      }
    }.bind(this))
  }
})
