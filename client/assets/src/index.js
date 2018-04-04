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
    devices: {}, // {name: {isConnected: '', isDisabled: ''}, ...}
    recording: {
      isRecording: false,
      isDisabled: false
    }
  },
  methods: {
    connect: function (name) {
      this.devices[name].isDisabled = true
      axios({
        method: 'get',
        url: 'http://localhost:8765/' + name + '/connect/',
        responseType: 'json'
      }).then(function (response) {
        this.updateView()
      }.bind(this)).catch(function (error) {
        this.devices[name].isDisabled = false
      }.bind(this))
    },
    disconnect: function (name) {
      this.devices[name].isDisabled = true
      axios({
        method: 'get',
        url: 'http://localhost:8765/' + name + '/disconnect/',
        responseType: 'json'
      }).then(function (response) {
        this.updateView()
      }.bind(this)).catch(function (error) {
        this.devices[name].isDisabled = false
      }.bind(this))
    },
    startRecording: function () {
      this.recording.isDisabled = true
      axios({
        method: 'get',
        url: 'http://localhost:8765/recording/start/',
        responseType: 'json'
      }).then(function (response) {
        this.updateView()
      }.bind(this)).catch(function (error) {
        this.recording.isDisabled = false
      }.bind(this))
    },
    stopRecording: function () {
      this.recording.isDisabled = true
      axios({
        method: 'get',
        url: 'http://localhost:8765/recording/stop/',
        responseType: 'json'
      }).then(function (response) {
        this.recording.isDisabled = false
        this.updateView()
      }.bind(this)).catch(function (error) {
        this.recording.isDisabled = false
      }.bind(this))
    },
    updateView: function () {
      axios({
        method: 'get',
        url: 'http://localhost:8765/',
        responseType: 'json'
      }).then(function (response) {
        for (let device in response.data.devices) {
          if (response.data.devices[device].is_supported) {
            Vue.set(this.devices, device, {isConnected: response.data.devices[device].is_connected, isDisabled: false})
          }
        }
        Vue.set(this.recording, 'isRecording', response.data.is_recording)
        Vue.set(this.recording, 'isDisabled', false)
      }.bind(this)).catch(function (error) {
        setTimeout(this.updateView, 1000)
      }.bind(this))
    }
  },
  created: function () {
    this.updateView()
  }
})
