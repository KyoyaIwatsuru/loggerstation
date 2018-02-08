// load common scripts and styles

require('./include/app.js');
require('./include/style.scss');

// page specific scripts and styles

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
        $.get('http://localhost:8765/'+b.data('id')+'/status/', function(data, status, xhr) {
            if (data["is_connected"]) {
                changeButtonState(b, "Disconnect");
                n_connected += 1
            } else {
                changeButtonState(b, "Connect");
            }
            updateRecordingButtonState();
        }, "json");
    });

    $.get('http://localhost:8765/recording/status/', function(data, status, xhr) {
        if (data["is_recording"]) {
            $(".button-connect").prop("disabled", true);
            $(".button-recording").text("Stop");
        }
    }, "json");


    $(".button-connect").on("click", function(){
        var b = $(this);
        b.prop("disabled", true);
        if (b.text() == "Connect") {
            $.get('http://localhost:8765/'+b.data('id')+'/connect/', function(data, status, xhr) {
                if (data["response"] == "succeeded") {
                    changeButtonState(b, "Disconnect");
                    n_connected += 1
                    updateRecordingButtonState();
                } else {
                    b.prop("disabled", false);
                }
            }, "json");
        } else {
            $.get('http://localhost:8765/'+b.data('id')+'/disconnect/', function(data, status, xhr) {
                if (data["response"] == "succeeded") {
                    changeButtonState(b, "Connect");
                    n_connected -= 1
                    updateRecordingButtonState();
                } else {
                    b.prop("disabled", false);
                }
            }, "json");
        }
    });

    $(".button-recording").on("click", function(){
        var b = $(this);
        b.prop("disabled", true);
        if (b.text() == "Start") {
            $.get('http://localhost:8765/recording/start/', function(data, status, xhr) {
                if (data["response"] == "succeeded") {
                    b.prop("disabled", false);
                    $(".button-connect").prop("disabled", true);
                    b.text("Stop");
                    b.removeClass("btn-outline-success").addClass("btn-success");
                } else {
                    b.prop("disabled", false);
                }
            }, "json");
        } else {
            $.get('http://localhost:8765/recording/stop/', function(data, status, xhr) {
                if (data["response"] == "succeeded") {
                    b.prop("disabled", false);
                    $(".button-connect").prop("disabled", false);
                    b.text("Start");
                    b.removeClass("btn-success").addClass("btn-outline-success");
                } else {
                    b.prop("disabled", false);
                }
            }, "json");
        }
    });
});
