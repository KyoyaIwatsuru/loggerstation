// load common scripts and styles

require('./include/app.js');
require('./include/style.scss');

// page specific scripts and styles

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

$(function() {
    $(".button-connect").each(function(){
        var b = $(this);
        $.get('http://localhost:8765/'+b.data('id')+'/status/', function(data, status, xhr) {
            if (data["is_connected"]) {
                changeButtonState(b, "Disconnect");
            } else {
                changeButtonState(b, "Connect");
            }
        }, "json");
    });

    $(".button-connect").on("click", function(){
        var b = $(this);
        b.addClass("disabled");
        if (b.text() == "Connect") {
            $.get('http://localhost:8765/'+b.data('id')+'/connect/', function(data, status, xhr) {
                if (data == "succeeded") {
                    changeButtonState(b, "Disconnect");
                } else {
                    b.removeClass("disabled");
                }
            });
        } else {
            $.get('http://localhost:8765/'+b.data('id')+'/disconnect/', function(data, status, xhr) {
                if (data == "succeeded") {
                    changeButtonState(b, "Connect");
                } else {
                    b.removeClass("disabled");
                }
            });
        }
    });
});
