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
    devices: [],
    recording: {
      isRecording: false,
      isDisabled: false
    }
  },
  methods: {
    connect: function (index) {
      const name = this.devices[index].name
      this.devices[index].isDisabled = true
      axios({
        method: 'get',
        url: 'http://localhost:8765/' + name + '/connect/',
        responseType: 'json'
      }).then(function (response) {
        this.updateView()
      }).catch(function (error) {
        this.devices[index].isDisabled = false
      }.bind(this))
    },
    disconnect: function (index) {
      const name = this.devices[index].name
      this.devices[index].isDisabled = true
      axios({
        method: 'get',
        url: 'http://localhost:8765/' + name + '/connect/',
        responseType: 'json'
      }).then(function (response) {
        this.updateView()
      }).catch(function (error) {
        this.devices[index].isDisabled = false
      }.bind(this))
    },
    startRecording: function () {
      axios({
        method: 'get',
        url: 'http://localhost:8765/recording/start/',
        responseType: 'json'
      }).then(function (response) {
        this.updateView()
      }).catch(function (error) {

      })
    },
    stopRecording: function () {
      this.recordin.isDisabled = true
      axios({
        method: 'get',
        url: 'http://localhost:8765/recording/stop/',
        responseType: 'json'
      }).then(function (response) {
        this.updateView()
      }).catch(function (error) {
        this.recordin.isDisabled = false
      })
    },
    updateView: function () {
      axios({
        method: 'get',
        url: 'http://localhost:8765/',
        responseType: 'json'
      }).then(function (response) {
        var devices = []
        for (let key in response.data.devices) {
          devices.push({
            name: key,
            isConnected: false,
            isDisabled: false
          })
        }
        this.devices = devices
      }.bind(this)).catch(function (error) {
        setTimeout(this.updateView, 1000)
      }.bind(this))
    }
  },
  created: function () {
    this.updateView()
  }
})
