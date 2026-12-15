const currentlyPressedKeys = {};

window.addEventListener("keydown", function(event) {
  // console.log("Just Pressed " + event.code);
  currentlyPressedKeys[event.code] = true;
});

window.addEventListener("keyup", function(event) {
  currentlyPressedKeys[event.code] = false;
});

var mouseX = 0;
var mouseY = 0;

mouseDown = false;

window.addEventListener("mousedown", function(event) {
    mouseDown = true;        
});

window.addEventListener("mouseup", function(event) {
    mouseDown = false;
});

window.addEventListener("DOMContentLoaded", () => {
    canvas.addEventListener("mousemove", (event) => {
        const rect = canvas.getBoundingClientRect();
        mouseX = event.clientX - rect.left;
        mouseY = event.clientY - rect.top;

        if (mouseX < 0)
            mouseX = 0
        else if (mouseX > canvas.width)
            mouseX = canvas.width
        if (mouseY < 0)
            mouseY = 0
        else if (mouseY > canvas.height)
            mouseY = canvas.height
    });
});
