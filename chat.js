var chat_div;

window.addEventListener("DOMContentLoaded", () => {
    chat_div = document.createElement("div");
    document.getElementById("game-div").appendChild(chat_div);

    chat_div.id = "chat";

    document.querySelector("form").addEventListener("submit", (event) => {
        event.preventDefault();

        var chat_input = document.getElementById("chat-input");
        websocket.send(JSON.stringify({ action: "chat", message: chat_input.value}));

        chat_input.value = "";
    });

    document.getElementById("back-button").onclick = () => {
        window.location.href = getURL("http://", "/");
    };
});

function addChatMessage(message, author, author_id, time = "--:--:--", color)
{
    if (message == "")
        return;

    var new_message_span = document.createElement("span");
    new_message_span.classList.add("chat-message");

    var author_text = author;
    if (author_id == my_user_id)
        author_text = "You";

    var message_left = document.createElement("p");
    message_left.innerHTML = "[" + author_text + "] " + String(message); 
    message_left.classList.add("chat_message_left");
    message_left.style.color = color;
    new_message_span.appendChild(message_left);

    if (time != "--:--:--")
    {
        var message_right = document.createElement("p");
        message_right.innerHTML = time;
        message_right.classList.add("chat_message_right");
        message_right.style.color = color
        new_message_span.appendChild(message_right);
    }

    chat_div.prepend(new_message_span);
}

