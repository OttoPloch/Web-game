var last_time = Date.now();

var old_x = x;
var old_y = y;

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
  
  if (currentlyPressedKeys["ArrowRight"])
    move_x = 2;
  if (currentlyPressedKeys["ArrowDown"])
    move_y = 2;
  if (currentlyPressedKeys["ArrowLeft"])
    move_x = -2;
  if (currentlyPressedKeys["ArrowUp"])
    move_y = -2;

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
  ctx.arc(x, y, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (const ball of balls)
  {
    ctx.fillStyle = ball.color;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (ball.user_id == my_user_id)
      ctx.fillText(ball.name + " (You)", ball.x, ball.y - 15);
    else
      ctx.fillText(ball.name, ball.x, ball.y - 15);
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
setInterval(sendPosition, 33);
