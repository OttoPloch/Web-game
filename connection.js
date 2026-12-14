class Ball {
  constructor(user_id, x, y, name, color) {
    this.user_id = user_id;
    this.x = x;
    this.y = y;
    this.name = name;
    this.color = color;
  }
}

function add_user(user_id, pos_x, pos_y, name, color)
{
  console.log("Adding ball with id ", user_id);
  balls.add(new Ball(Number(user_id), Number(pos_x), Number(pos_y), name, color));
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
var my_user_id = -1;
var expected_seq = -1
var x = 0;
var y = 0;
var my_name = "No name";

var balls = new Set();

window.addEventListener("DOMContentLoaded", () => {
  websocket = new WebSocket(getURL("ws://", "/"));

  websocket.onmessage = ({ data }) => {
    const event = JSON.parse(data);

    console.log("Received event with type:", event.type);
    switch (event.type) 
    {
      case "hello":
        // console.log("RECEIVED:", event);
        my_user_id = Number(event.user_id);
        expected_seq = Number(event.sequence_start);
        x = Number(event.pos_x);
        y = Number(event.pos_y);

        console.log("OTHERS: ", event.others);

        for (const other in event.others)
        {
          add_user(other, event.others[other].pos_x, event.others[other].pos_y, event.others[other].name, event.others[other].color);
        }

        var params = new URLSearchParams(window.location.search);
        var ball_name = params.get("name");
        if (ball_name == "")
          ball_name = "John";
        var ball_color = params.get("color");
        if (ball_color == "")
          ball_color = "#e8754e";

        my_name = ball_name;

        websocket.send(JSON.stringify({ action: "my_info", name: ball_name, color: ball_color}));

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
          console.log("Throwing out position event with sequence number:", event.sequence, "Expected sequence number:", expected_seq);
          break;
        }

        console.log(event);

        expected_seq = event.sequence + 1;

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

