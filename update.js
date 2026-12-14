function update()
{
  var now = new Date();
  document.getElementById("time").innerHTML = [now.getSeconds(), now.getMilliseconds()].join(".");



  ctx.clearRect(0, 0, canvas.width, canvas.height);

  var old_x = x;
  var old_y = y;
  
  if (currentlyPressedKeys["ArrowRight"])
    x += 2;
  if (currentlyPressedKeys["ArrowDown"])
    y += 2;
  if (currentlyPressedKeys["ArrowLeft"])
    x -= 2;
  if (currentlyPressedKeys["ArrowUp"])
    y -= 2;

  if (old_x != x || old_y != y)
  {
    websocket.send(JSON.stringify({ action: "position", user_id: String(user_id), pos_x: String(x), pos_y: String(y) }));
  }

  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (const ball of balls)
  {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

setInterval(update, 100);
