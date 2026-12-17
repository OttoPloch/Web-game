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

var joystick = document.createElement("div");
joystick.id = "joystick";
joystick.style.visibility = "hidden";

var joystick_middle = document.createElement("div");
joystick_middle.id = "joystick-middle";
joystick_middle.style.visibility = "hidden";

var joystickX = 0;
var joystickY = 0;

window.addEventListener("mousedown", function(event) {
    mouseDown = true;        
});

window.addEventListener("mouseup", function(event) {
    mouseDown = false;
});

window.addEventListener("DOMContentLoaded", () => {
    document.body.prepend(joystick);
    document.body.prepend(joystick_middle);

    const rect = joystick.getBoundingClientRect();
    const jmid_rect = joystick_middle.getBoundingClientRect();
    joystick_middle.style.left = String(rect.left + rect.width / 2 - jmid_rect.width / 2 + joystickX) + "px";
    joystick_middle.style.bottom = String(Number(joystick.style.bottom) + rect.height / 2 + jmid_rect.height / 4 - joystickY) + "px";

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



    joystick.addEventListener("touchstart", (event) => {
        event.preventDefault();

        const rect = joystick.getBoundingClientRect();
        for (const changedTouch of event.changedTouches)
        {
            if (changedTouch.pageX > rect.right || changedTouch.pageY < rect.top)
                continue;

            joystickX = changedTouch.pageX - rect.left - rect.width / 2;
            joystickY = changedTouch.pageY - rect.top - rect.height / 2;
        }

        var jmid_rect = joystick_middle.getBoundingClientRect();
        joystick_middle.style.left = String(rect.left + rect.width / 2 - jmid_rect.width / 2 + joystickX) + "px";
        joystick_middle.style.bottom = String(Number(joystick.style.bottom) + rect.height / 2 + jmid_rect.height / 4 - joystickY) + "px";
        jmid_rect = joystick_middle.getBoundingClientRect();

        if (jmid_rect.left < rect.left)
          joystick_middle.style.left = joystick.style.left;
        if (jmid_rect.right > rect.right)
          joystick_middle.style.left = String(Number(joystick.style.left) + joystick_rect.width - jmid_rect.width) + "px";
        if (jmid_rect.top < rect.top)
          joystick_middle.style.bottom = String(Number(joystick.style.bottom) + joystick_rect.height - jmid_rect.height) + "px";
        if (jmid_rect.bottom > rect.bottom)
          joystick_middle.style.bottom = joystick.style.bottom; 
    });
    
    joystick.addEventListener("touchend", (event) => {
        event.preventDefault();

        joystickX = 0;
        joystickY = 0;

        const rect = joystick.getBoundingClientRect();
        const jmid_rect = joystick_middle.getBoundingClientRect();
        joystick_middle.style.left = String(rect.left + rect.width / 2 - jmid_rect.width / 2 + joystickX) + "px";
        joystick_middle.style.bottom = String(Number(joystick.style.bottom) + rect.height / 2 + jmid_rect.height / 4 - joystickY) + "px";
    });
    
    joystick.addEventListener("touchmove", (event) => {
        event.preventDefault();
        
        const rect = joystick.getBoundingClientRect();
        for (const changedTouch of event.changedTouches)
        {
            if (changedTouch.pageX > rect.right + 200 || changedTouch.pageY < rect.top - 200)
                continue;

            joystickX = changedTouch.pageX - rect.left - rect.width / 2;
            joystickY = changedTouch.pageY - rect.top - rect.height / 2;
        }

        var jmid_rect = joystick_middle.getBoundingClientRect();
        joystick_middle.style.left = String(rect.left + rect.width / 2 - jmid_rect.width / 2 + joystickX) + "px";
        joystick_middle.style.bottom = String(Number(joystick.style.bottom) + rect.height / 2 + jmid_rect.height / 4 - joystickY) + "px";
        jmid_rect = joystick_middle.getBoundingClientRect();

        if (jmid_rect.left < rect.left)
          joystick_middle.style.left = "40px";
        if (jmid_rect.right > rect.right)
          joystick_middle.style.left = String(Number(joystick.style.left) + rect.width - jmid_rect.width / 4) + "px";
        if (jmid_rect.top < rect.top)
          joystick_middle.style.bottom = String(Number(joystick.style.bottom) + rect.height - jmid_rect.height / 4) + "px";
        if (jmid_rect.bottom > rect.bottom)
          joystick_middle.style.bottom = "40px";
    });

    var toggle = document.getElementById("joystick-toggle");
    toggle.onclick = () => {
      if (joystick.style.visibility == "visible")
      {
        joystick.style.visibility = "hidden";
        joystick_middle.style.visibility = "hidden";
      }
      else
      {
        joystick.style.visibility = "visible";
        joystick_middle.style.visibility = "visible";
      }
    };

});

function sendBullet()
{
    if (dead) return;

    var diffX = inputX - x;
    var diffY = inputY - y;
    var angle = Math.atan2(diffY, diffX);

    websocket.send(JSON.stringify({ action: "bullet", from_user_id: String(my_user_id), pos_x: String(x), pos_y: String(y), angle: String(angle) }));
}

