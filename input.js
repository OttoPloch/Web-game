currentlyPressedKeys = {};

window.addEventListener("keydown", function(event) {
  if (document.activeElement.nodeName == "INPUT" && document.activeElement.type == "text")
    return;

  if (document.visibilityState != "visible" || !document.hasFocus())
    return;

  currentlyPressedKeys[event.code] = true;
});

window.addEventListener("keyup", function(event) {
  currentlyPressedKeys[event.code] = false;
});

var inputX = 0;
var inputY = 0;

mouseDown = false;

window.addEventListener("mousedown", function(event) {
    mouseDown = true;        
});

window.addEventListener("mouseup", function(event) {
    mouseDown = false;
});

window.addEventListener("DOMContentLoaded", () => {
    document.addEventListener("mousemove", (event) => {
        const rect = canvas.getBoundingClientRect();
        inputX = event.clientX - rect.left;
        inputY = event.clientY - rect.top;

        if (inputX < 0)
            inputX = 0
        else if (inputX > canvas.width)
            inputX = canvas.width
        if (inputY < 0)
            inputY = 0
        else if (inputY > canvas.height)
            inputY = canvas.height
    });

    canvas.addEventListener("touchstart", (event) => {
        event.preventDefault();

        const rect = canvas.getBoundingClientRect();
        for (const changedTouch of event.changedTouches)
        {
            inputX = changedTouch.pageX - rect.left;
            inputY = changedTouch.pageY - rect.top;
        }

        mouseDown = true;
    });
    
    canvas.addEventListener("touchend", (event) => {
        event.preventDefault();

        mouseDown = false;
    });
    
    canvas.addEventListener("touchmove", (event) => {
        event.preventDefault();
        
        const rect = canvas.getBoundingClientRect();
        for (const changedTouch of event.changedTouches)
        {
            inputX = changedTouch.pageX - rect.left;
            inputY = changedTouch.pageY - rect.top;
        }
    });


});

function sendBullet()
{
    if (dead) return;

    var diffX = inputX - x;
    var diffY = inputY - y;
    var angle = Math.atan2(diffY, diffX);

    websocket.send(JSON.stringify({ action: "bullet", from_user_id: String(my_user_id), pos_x: String(x), pos_y: String(y), angle: String(angle) }));
}

