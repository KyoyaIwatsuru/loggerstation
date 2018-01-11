// load common scripts and styles

require('./include/app.js');
require('./include/style.scss');

// page specific scripts and styles

var n_connected = 0

function changeButtonState(b, text) {
    b.removeClass("disabled");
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
        $(".button-recording").removeClass("disabled")
    } else {
        $(".button-recording").addClass("disabled")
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
        }, "json");
    });
    updateRecordingButtonState();

    $.get('http://localhost:8765/recording/status/', function(data, status, xhr) {
        if (data["is_recording"]) {
            $(".button-connect").addClass("disabled");
        }
    }, "json");


    $(".button-connect").on("click", function(){
        var b = $(this);
        b.addClass("disabled");
        if (b.text() == "Connect") {
            $.get('http://localhost:8765/'+b.data('id')+'/connect/', function(data, status, xhr) {
                if (data == "succeeded") {
                    changeButtonState(b, "Disconnect");
                    n_connected += 1
                    updateRecordingButtonState();
                } else {
                    b.removeClass("disabled");
                }
            });
        } else {
            $.get('http://localhost:8765/'+b.data('id')+'/disconnect/', function(data, status, xhr) {
                if (data == "succeeded") {
                    changeButtonState(b, "Connect");
                    n_connected -= 1
                    updateRecordingButtonState();
                } else {
                    b.removeClass("disabled");
                }
            });
        }
    });

    $(".button-recording").on("click", function(){
        var b = $(this);
        b.addClass("disabled");
        if (b.text() == "Start") {
            $.get('http://localhost:8765/recording/start/', function(data, status, xhr) {
                if (data == "succeeded") {
                    b.removeClass("disabled");
                    $(".button-connect").addClass("disabled");
                    b.text("Stop");
                    b.removeClass("btn-success").addClass("btn-success");
                } else {
                    b.removeClass("disabled");
                }
            });
        } else {
            $.get('http://localhost:8765/recording/stop/', function(data, status, xhr) {
                if (data == "succeeded") {
                    b.removeClass("disabled");
                    $(".button-connect").removeClass("disabled");
                    b.text("Start");
                    b.removeClass("btn-success").addClass("btn-outline-success");
                } else {
                    b.removeClass("disabled");
                }
            });
        }
    });
});
