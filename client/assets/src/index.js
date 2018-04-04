// load common scripts and styles

require('./include/app.js');
require('./include/style.scss');

// page specific scripts and styles

const axios = require('axios');
const Vue = require('vue');

var n_connected = 0

function changeButtonState(b, text) {
    b.prop("disabled", false);
    if (text == "Connect") {
        b.text("Connect");
        b.removeClass("btn-primary").addClass("btn-outline-primary");
    } else {
        b.text("Disconnect");
        b.removeClass("btn-outline-primary").addClass("btn-primary");
    }
}

function updateRecordingButtonState() {
    if (n_connected > 0) {
        $(".button-recording").prop("disabled", false);
    } else {
        $(".button-recording").prop("disabled", true);
    }
}

$(function() {

    n_connected = 0
    $(".button-connect").each(function(){
        var b = $(this);
        axios({
            method: 'get',
            url: 'http://localhost:8765/'+b.data('id')+'/status/',
            responseType: 'json'
        }).then(function(response) {
          if (response.data.is_connected) {
              changeButtonState(b, "Disconnect");
              n_connected += 1
          } else {
              changeButtonState(b, "Connect");
          }
        });
    });

    axios({
        method: 'get',
        url: 'http://localhost:8765/recording/status/',
        responseType: 'json'
    }).then(function(response) {
      if (response.data.is_recording) {
          $(".button-connect").prop("disabled", true);
          $(".button-recording").text("Stop");
      }
    });

    $(".button-connect").on("click", function(){
        var b = $(this);
        b.prop("disabled", true);
        if (b.text() == "Connect") {
            axios({
                method: 'get',
                url: 'http://localhost:8765/'+b.data('id')+'/connect/',
                responseType: 'json'
            }).then(function(response) {
                if (response.data.response === "succeeded") {
                    changeButtonState(b, "Disconnect");
                    n_connected += 1
                    updateRecordingButtonState();
                } else {
                    b.prop("disabled", false);
                }
            }).catch(function (error) {
                b.prop("disabled", false);
            });
        } else {
            axios({
                method: 'get',
                url: 'http://localhost:8765/'+b.data('id')+'/disconnect/',
                responseType: 'json'
            }).then(function(response) {
                if (response.data.response === "succeeded") {
                    changeButtonState(b, "Connect");
                    n_connected -= 1
                    updateRecordingButtonState();
                } else {
                    b.prop("disabled", false);
                }
            }).catch(function (error) {
                b.prop("disabled", false);
            });
        }
    });

    $(".button-recording").on("click", function(){
        var b = $(this);
        b.prop("disabled", true);
        if (b.text() == "Start") {
            axios({
                method: 'get',
                url: 'http://localhost:8765/recording/start/',
                responseType: 'json'
            }).then(function(response) {
                if (response.data.response === "succeeded") {
                    b.prop("disabled", false);
                    $(".button-connect").prop("disabled", true);
                    b.text("Stop");
                    b.removeClass("btn-outline-success").addClass("btn-success");
                } else {
                    b.prop("disabled", false);
                }
            }).catch(function (error) {
                b.prop("disabled", false);
            });
        } else {
            axios({
                method: 'get',
                url: 'http://localhost:8765/recording/stop/',
                responseType: 'json'
            }).then(function(response) {
                if (response.data.response === "succeeded") {
                    b.prop("disabled", false);
                    $(".button-connect").prop("disabled", false);
                    b.text("Start");
                    b.removeClass("btn-success").addClass("btn-outline-success");
                } else {
                    b.prop("disabled", false);
                }
            }).catch(function (error) {
                b.prop("disabled", false);
            });
        }
    });
});
