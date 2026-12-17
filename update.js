var last_time = Date.now();

var old_x = 0;
var old_y = 0;

function update()
{
  var dt = (Date.now() - last_time) / 1000;
  last_time = Date.now();

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (dead)
  {
    dead_time_left -= dt;
    if (dead_time_left < 0)
        dead_time_left = 0;
  }

  old_x = x;
  old_y = y;

  if (!dead)
  {
    var joystick = document.getElementById("joystick");
    const joystick_rect = joystick.getBoundingClientRect();
    var joystick_input_length = Math.sqrt(Math.pow(joystickX, 2) + Math.pow(joystickY, 2));

    // not good, player can move however fast they want because not checked by server.
    var move_speed = 2;
    
    var move_x = (joystickX / (joystick_rect.width / 2));
    var move_y = (joystickY / (joystick_rect.height / 2));

    if (Math.abs(move_x) > 1)
      move_x = Math.sign(move_x);
    if (Math.abs(move_y) > 1)
      move_y = Math.sign(move_y);

    if (currentlyPressedKeys["KeyD"] || currentlyPressedKeys["ArrowRight"])
        move_x = 1;
    if (currentlyPressedKeys["KeyS"] || currentlyPressedKeys["ArrowDown"])
        move_y = 1;
    if (currentlyPressedKeys["KeyA"] || currentlyPressedKeys["ArrowLeft"])
        move_x = -1;
    if (currentlyPressedKeys["KeyW"] || currentlyPressedKeys["ArrowUp"])
        move_y = -1;
  
    if (currentlyPressedKeys["KeyP"] || mouseDown)
        sendBullet();
    
    if (move_x != 0 || move_y != 0)
    {
        move_x /= Math.sqrt(Math.pow(move_x, 2) + Math.pow(move_y, 2));
        move_y /= Math.sqrt(Math.pow(move_x, 2) + Math.pow(move_y, 2));

        move_x *= move_speed;
        move_y *= move_speed;
    }

    x += move_x;
    y += move_y;
  }

  if (x < 0)
    x = 0
  if (x > canvas.width)
    x = canvas.width
  if (y < 0)
    y = 0
  if (y > canvas.height)
    y = canvas.height

  ctx.fillStyle = my_color;
  ctx.beginPath();
  ctx.arc(x, y, USER_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (const user of users)
  {
    if (user.user_id != my_user_id)
    {
      ctx.lineWidth = 1;
      ctx.fillStyle = user.color;
      ctx.beginPath();
      ctx.arc(user.x, user.y, USER_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (user.dead)
    {
      ctx.lineWidth = 4;
      ctx.strokeStyle = "red";

      ctx.beginPath();
      ctx.moveTo(user.x - 10, user.y - 10);
      ctx.lineTo(user.x + 10, user.y + 10);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(user.x - 10, user.y + 10);
      ctx.lineTo(user.x + 10, user.y - 10);
      ctx.stroke();

      ctx.strokeStyle = "gray";
    }
    
  
    var diffX = inputX - x;
    var diffY = inputY - y;
    var angle = Math.atan2(diffY, diffX);

    var startX = x + AIM_INDICATOR_OFFSET * Math.cos(angle);
    var startY = y + AIM_INDICATOR_OFFSET * Math.sin(angle);
    ctx.fillStyle = "black";
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(startX + AIM_INDICATOR_RADIUS * Math.cos(angle - Math.PI / 2), startY + AIM_INDICATOR_RADIUS * Math.sin(angle - Math.PI / 2));
    ctx.lineTo(x + (AIM_INDICATOR_OFFSET + AIM_INDICATOR_HEIGHT) * Math.cos(angle), y + (AIM_INDICATOR_OFFSET + AIM_INDICATOR_HEIGHT) * Math.sin(angle));
    ctx.lineTo(startX + AIM_INDICATOR_RADIUS * Math.cos(angle + Math.PI / 2), startY + AIM_INDICATOR_RADIUS * Math.sin(angle + Math.PI / 2));
    ctx.fill();


    if (user.user_id == my_user_id)
    {
      ctx.textAlign = "center";
      ctx.fillStyle = my_color;
      ctx.font = "12px monospace";
      ctx.fillText(user.name + " (You)", user.x, user.y - 15);
      ctx.lineWidth = .4;
      ctx.strokeText(user.name + " (You)", user.x, user.y - 15);
    }
    else
    {
      ctx.textAlign = "center";
      ctx.fillStyle = "black";
      ctx.font = "12px monospace";
      ctx.fillText(user.name, user.x, user.y - 15);
    }
  }

  for (const bullet of bullets)
  {
    ctx.fillStyle = "maroon";
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, BULLET_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }



  if (dead)
  {
    ctx.textAlign = "center";
    ctx.font = "24px Courier New";
    ctx.fillStyle = my_color; 
    ctx.fillText("YOU DIED! Respawning in " + String(dead_time_left.toFixed(1)) + " seconds", canvas.width / 2, canvas.height / 2);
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
