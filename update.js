var last_time = Date.now();

var old_x = 0;
var old_y = 0;

function update()
{
  var dt = Date.now() - last_time;
  // console.log(dt);
  last_time = Date.now();

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  old_x = x;
  old_y = y;

  var move_x = 0;
  var move_y = 0;
  
  if (currentlyPressedKeys["KeyD"] || currentlyPressedKeys["ArrowRight"])
    move_x = 2;
  if (currentlyPressedKeys["KeyS"] || currentlyPressedKeys["ArrowDown"])
    move_y = 2;
  if (currentlyPressedKeys["KeyA"] || currentlyPressedKeys["ArrowLeft"])
    move_x = -2;
  if (currentlyPressedKeys["KeyW"] || currentlyPressedKeys["ArrowUp"])
    move_y = -2;
  
  if (currentlyPressedKeys["KeyP"] || mouseDown)
  {
    var diffX = mouseX - x;
    var diffY = mouseY - y;
    var angle = Math.atan2(diffY, diffX);

    websocket.send(JSON.stringify({ action: "bullet", from_user_id: String(my_user_id), pos_x: String(x), pos_y: String(y), angle: String(angle) }));
  }

  if (move_x != 0 && move_y != 0)
  {
    move_x /= Math.sqrt(2);
    move_y /= Math.sqrt(2);
  }

  x += move_x;
  y += move_y;

  if (x < 0)
    x = 0
  if (x > canvas.width)
    x = canvas.width
  if (y < 0)
    y = 0
  if (y > canvas.height)
    y = canvas.height

  ctx.fillStyle = "blue";
  ctx.beginPath();
  ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (const ball of balls)
  {
    ctx.lineWidth = 1;
    ctx.fillStyle = ball.color;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (ball.user_id == my_user_id)
    {
      ctx.fillText(ball.name + " (You)", ball.x, ball.y - 15);
      ctx.lineWidth = .5;
      ctx.strokeText(ball.name + " (You)", ball.x, ball.y - 15);
    }
    else
    {
      ctx.fillText(ball.name, ball.x, ball.y - 15);
      ctx.lineWidth = .5;
      ctx.strokeText(ball.name, ball.x, ball.y - 15);
    }
  }

  for (const bullet of bullets)
  {
    ctx.fillStyle = "maroon";
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function sendPosition()
{
  if (old_x != x || old_y != y)
  {
    websocket.send(JSON.stringify({ action: "position", user_id: String(my_user_id), pos_x: String(x), pos_y: String(y) }));
  }
}

setInterval(update, 16.667);
setInterval(sendPosition, 20);
