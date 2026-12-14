import socket
import os

import game
import asyncio

sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM, 0)
sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)

sock.bind(("", 8080))
print(sock.getsockname())

sock.listen(5)

database = {}

def run_server():
  while True:
    (client_sock, client_address) = sock.accept()
    print("NEW CLIENT")
    # print(str(client_address))

    data_raw = client_sock.recv(1024)

    data_string = data_raw.decode("utf-8", errors="replace")
    # print("DATA:")
    # print(data_string)

    if data_string[:3] == "GET":
      print("GET REQUEST RECEIVED")

      requested_file = data_string[4:]
      requested_file = requested_file.split(" ")[0]

      if requested_file.find("?") != -1:
        requested_file = requested_file[:requested_file.find("?")]

      print("REQUESTED: " + str(requested_file));

#      question_mark_index = requested_file.find("?")
#      if question_mark_index != -1:
#        variable_string = requested_file[question_mark_index+1:]
#        variables = {}
#        while variable_string.find("&") != -1 or variable_string != "":
#
#          and_symbol_index = variable_string.find("&")
#          if and_symbol_index == -1:
#            sub_string = variable_string
#            variable_string = ""
#          else:
#            sub_string = variable_string[:and_symbol_index]
#            variable_string = variable_string[and_symbol_index+1:]
#
#          variables[sub_string[:sub_string.find("=")]] = sub_string[sub_string.find("=")+1:]
#
#        print(variables)

      file_path = requested_file

      if requested_file == "/":
        file_path = "/index.html"

      if file_path[:1] == "/":
        file_path = "." + file_path

      if os.path.isfile(file_path) == False:
        client_sock.send(b'HTTP/1.1 404 Not Found\r\n')
        client_sock.send(b'\r\n')
        with open("error_404.html", "rb") as file:
          client_sock.sendfile(file);
      else:
        if file_path != "":
          with open(file_path, "rb") as file:
            file_type = b'text/html'
            if requested_file[-3:] == "css":
              file_type = b'text/css'
            if requested_file[-2:] == "js":
              file_type = b'text/javascript'

            client_sock.send(b'HTTP/1.1 200 OK\r\n')
            client_sock.send(b'Content-Type: ' + file_type + b'; charset=utf-8\r\n')
            client_sock.send(b'Connection: close\r\n')
            client_sock.send(b'\r\n')
            
            # print("RESPONDING WITH:")
            # print(file.read()[:2000])
            file.seek(0)
            # if os.path.getsize(file_path) > 2000:
              # print(f"+ {os.path.getsize(file_path) - 2000} more bytes")
            client_sock.sendfile(file)
    # else:
      # print("Other Request received... Closing connection")

    client_sock.close()

async def main():
  a = asyncio.create_task(game.main())
  b = asyncio.to_thread(run_server)
  await asyncio.gather(a, b)

if __name__ == "__main__":
  asyncio.run(main())
