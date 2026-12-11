var x = 0;
var y = 0;

function update()
{
  var now = new Date();
  document.getElementById("time").innerHTML = [now.getSeconds(), now.getMilliseconds()].join(".");



  ctx.clearRect(0, 0, canvas.width, canvas.height);

  
  if (currentlyPressedKeys["ArrowRight"])
    x += 2;
  if (currentlyPressedKeys["ArrowDown"])
    y += 2;
  if (currentlyPressedKeys["ArrowLeft"])
    x -= 2;
  if (currentlyPressedKeys["ArrowUp"])
    y -= 2;

  sendPosition([x, y]);

  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

setInterval(update, 10);
