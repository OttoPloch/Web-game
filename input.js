const currentlyPressedKeys = {};

window.addEventListener("keydown", function(event) {
  // console.log("Just Pressed " + event.code);
  currentlyPressedKeys[event.code] = true;
});

window.addEventListener("keyup", function(event) {
  currentlyPressedKeys[event.code] = false;
});
