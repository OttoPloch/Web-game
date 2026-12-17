class User {
  dead = false;

  constructor(user_id, x, y, name, color) {
    this.user_id = user_id;
    this.x = x;
    this.y = y;
    this.name = name;
    this.color = color;
  }
}

class Bullet {
  constructor(bullet_id, from_user_id, x, y) {
    this.bullet_id = bullet_id;
    this.from_user_id = from_user_id;
    this.x = x;
    this.y = y;
  }
}

function add_user(user_id, pos_x, pos_y, name, color) {
  // console.log("Adding user with id ", user_id);
  users.add(new User(Number(user_id), Number(pos_x), Number(pos_y), name, color));
}

function remove_user(user_id)
{
  for (const user of users)
  {
    if (user.user_id == user_id)
    {
      // console.log("Removing user with id ", user.user_id);
      users.delete(user);
      break;
    }
  }
}

function add_bullet(bullet_id, from_user_id, x, y)
{
    // console.log("Adding bullet with id ", bullet_id);
    bullets.add(new Bullet(Number(bullet_id), Number(from_user_id), Number(x), Number(y)));
}

function remove_bullet(bullet_id)
{
    for (const bullet of bullets)
    {
        if (bullet.bullet_id == bullet_id)
        {
            // console.log("Removing bullet with id ", bullet.bullet_id);
            bullets.delete(bullet);
            break;
        }    
    }
}

var websocket;
var my_user_id = -1;
var expected_seq = -1;
var x = 0;
var y = 0;
var my_name = "No name";
var dead = false;
var dead_time_left = -1;
var my_color = "red";

var expected_bullet_seq = -1;

var users = new Set();
var bullets = new Set();

window.addEventListener("DOMContentLoaded", () => {
  websocket = new WebSocket(getURL("ws://", "/"));

  websocket.onmessage = ({ data }) => {
    const event = JSON.parse(data);

    // console.log("Received event with type:", event.type);
    switch (event.type) 
    {
      case "hello":
        my_user_id = Number(event.user_id);
        expected_seq = Number(event.sequence_start);
        x = Number(event.pos_x);
        y = Number(event.pos_y);

        canvas.width = Number(event.arena_width);
        canvas.height = Number(event.arena_height);

        for (const other in event.others)
        {
          add_user(other, event.others[other].pos_x, event.others[other].pos_y, event.others[other].name, event.others[other].color);
        }

        for (const bullet in event.bullets)
        {
            add_bullet(bullet, event.bullets[bullet].pos_x, event.bullets[bullet].pos_y);
        }

        var params = new URLSearchParams(window.location.search); var user_name = params.get("name");
        if (user_name == "")
          user_name = "John";
        var user_color = params.get("color");
        if (user_color == "")
          user_color = "#e8754e";

        my_name = user_name;
        my_color = user_color;

        websocket.send(JSON.stringify({ action: "my_info", name: user_name, color: user_color}));
        break;
      case "new user":
        add_user(event.user_id, event.pos_x, event.pos_y, event.name, event.color);
        break;
      case "remove user":
        remove_user(event.user_id);
        break;
      case "position":
        if (event.sequence < expected_seq)
        {
          // console.log("Throwing out position event with sequence number:", event.sequence, "Expected sequence number:", expected_seq);
          break;
        }

        expected_seq = event.sequence + 1;

        for (const user of users)
        {
          if (user.user_id == Number(event.user_id))
          {
            // console.log("Updating user with id ", user.user_id, " to pos ", event.pos_x, ", ", event.pos_y);
            user.x = Number(event.pos_x);
            user.y = Number(event.pos_y);
          }
        }
        break;
      case "new bullet":
        add_bullet(event.bullet_id, event.from_user_id, event.pos_x, event.pos_y);
        break;
      case "remove bullet":
        remove_bullet(event.bullet_id);
        break;
      case "bullet position":
        if (event.sequence < expected_bullet_seq)
        {
            // console.log("Throwing out bullet position with sequence number:", event.sequence, "Expected sequence number:", expected_bullet_seq); 
            break;
        }
        
        expected_bullet_seq = event.sequence + 1;

        for (const bullet of bullets)
        {
            if (!(bullet.bullet_id in event.bullets))
                continue;

            bullet.x = Number(event.bullets[bullet.bullet_id].pos_x);
            bullet.y = Number(event.bullets[bullet.bullet_id].pos_y);
            // console.log("Updated bullet with id ", bullet.bullet_id, " to pos ", bullet.x, ", ", bullet.x);
        }
        break;
      case "kill":
        dead = true;
        dead_time_left = Number(event.length);
        break;
      case "respawn":
        dead = false;
        dead_time_left = -1;
        x = Number(event.pos_x);        
        y = Number(event.pos_y);        
        break;
      case "death":
        for (const user of users)
        {
          if (user.user_id == event.user_id)
            user.dead = true;
        }
        break;
      case "life":
        for (const user of users)
        {
          if (user.user_id == event.user_id)
            user.dead = false;
        }
        break;
      case "message":
        addChatMessage(event.message, event.author, event.author_id, event.time, event.color);
        break;
    }
  };
});

