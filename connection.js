class Ball {
  constructor(user_id, x, y) {
    this.user_id = user_id;
    this.x = x;
    this.y = y;
  }
}

function add_user(user_id, pos_x, pos_y)
{
  console.log("Adding ball with id ", user_id);
  balls.add(new Ball(Number(user_id), Number(pos_x), Number(pos_y)));
}

function remove_user(user_id)
{
  for (const ball of balls)
  {
    if (ball.user_id == user_id)
    {
      console.log("Removing ball with id ", ball.user_id);
      balls.delete(ball);
    }
  }

}

var websocket;
var user_id = -1;
var x = 0;
var y = 0;

var balls = new Set();

window.addEventListener("DOMContentLoaded", () => {
  websocket = new WebSocket(getURL("ws://", "/"));

  websocket.onmessage = ({ data }) => {
    const event = JSON.parse(data);

    console.log(event.type);
    switch (event.type) 
    {
      case "hello":
        // console.log("RECEIVED:", event);
        user_id = Number(event.user_id);
        x = Number(event.pos_x);
        y = Number(event.pos_y);

        console.log("OTHERS: ", event.others);

        for (const other in event.others)
        {
          add_user(other, event.others[other].pos_x, event.others[other].pos_y);
        }

        break;
      case "new user":
        add_user(event.user_id, event.pos_x, event.pos_y);
        break;
      case "remove user":
        remove_user(event.user_id);
        break;
      case "position":
        console.log(event);

        for (const ball of balls)
        {
          if (ball.user_id == Number(event.user_id))
          {
            console.log("Updating ball with id ", ball.user_id, " to pos ", event.pos_x, ", ", event.pos_y);
            ball.x = Number(event.pos_x);
            ball.y = Number(event.pos_y);
          }
        }
        break;
    }
  };
});

