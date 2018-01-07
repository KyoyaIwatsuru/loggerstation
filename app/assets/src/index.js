// load common scripts and styles

require('./include/app.js');
require('./include/style.scss');

// page specific scripts and styles

$(function() {
    $(".button-connect").on("click", function(){
        var b = $(this);
        if (b.text() == "Connect") {
            $.get('http://localhost:8765/'+b.data('id')+'/connect/', function(data, status, xhr) {
                if (data == "succeeded") {
                    b.text("Disconnect");
                    b.removeClass("btn-outline-primary").addClass("btn-primary");
                }
            });
        } else {
            $.get('http://localhost:8765/'+b.data('id')+'/disconnect/', function(data, status, xhr) {
                if (data == "succeeded") {
                    b.text("Connect");
                    b.removeClass("btn-primary").addClass("btn-outline-primary");
                }
            });
        }
    });
});
