// load common scripts and styles

require('./include/app.js');
require('./include/style.scss');

// page specific scripts and styles

$(function() {
    $(".docs-request").on("click", function(){
        var url = $(this).data("id");
        $.get(url, function(data, status, xhr) {
            $("#request-url").text(url);
            $("#request-response").text(data);
            $('#response-alert').show(); // because display:none is set.
            $('#response-alert').alert();
            console.log(data);
        });
    });
});
