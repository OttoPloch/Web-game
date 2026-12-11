var websocket;

window.addEventListener("DOMContentLoaded", () => {
  websocket = new WebSocket(getURL("ws://", "/"));

  document.querySelector(".minus").addEventListener("click", () => {
    websocket.send(JSON.stringify({ action: "minus" }));
  });

  document.querySelector(".plus").addEventListener("click", () => {
    websocket.send(JSON.stringify({ action: "plus" }));
  });

  websocket.onmessage = ({ data }) => {
    const event = JSON.parse(data);

    console.log(event);
  };
});

void sendPosition(position)
{
  websocket.send(JSON.stringify({ action: "position", pos_x: str(position[0]), pos_y: str(position[1]) }));

  console.log("sent position data", position);
}









/*

const socket = new WebSocket(getURL("ws://", ""));

socket.addEventListener("open", (event) => {
  socket.send("Hello");
});

socket.addEventListener("message", (event) => {
  console.log("Message: ", event.data);
});

*/
