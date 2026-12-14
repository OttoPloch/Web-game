import asyncio
import json
import logging
import random

from websockets.exceptions import ConnectionClosed
from websockets.asyncio.server import broadcast, serve

logging.basicConfig()

class User:
  websocket = None

  user_id = -1

  x = 50.0
  y = 50.0

  name = "No name"
  color = "red"

  def __init__(self, websocket, user_id, x, y):
    self.websocket = websocket
    self.user_id = user_id
    self.x = x
    self.y = y

USERS = set()

USER_ID_COUNTER = 0

EVENT_POSITION_SEQ_COUNTER = random.randint(0, 100000)

async def send(websocket, message):
    try:
        await websocket.send(message)
    except ConnectionClosed:
        pass

def broadcast(message):
    global USERS

    for user in USERS:
        asyncio.create_task(send(user.websocket, message))


def event_new_user(user):
  return json.dumps({"type": "new user", "user_id": str(user.user_id), "pos_x": str(user.x), "pos_y": str(user.y), "name": user.name, "color": user.color})

def event_remove_user(user_id):
  return json.dumps({"type": "remove user", "user_id": str(user_id)})

def event_position(user):
  global EVENT_POSITION_SEQ_COUNTER
  EVENT_POSITION_SEQ_COUNTER += 1

  return json.dumps({"type": "position", "sequence": EVENT_POSITION_SEQ_COUNTER - 1, "user_id": str(user.user_id), "pos_x": str(user.x), "pos_y": str(user.y)})

async def handler(websocket):
  print("HI NEW USER")

  global USERS, USER_ID_COUNTER

  USER_ID_COUNTER += 1
  user = User(websocket, USER_ID_COUNTER - 1, random.randint(0, 600), random.randint(0, 400))

  try:
    USERS.add(user)


    # initial message
    hello_message = {"type": "hello", "user_id": str(user.user_id), "pos_x": str(user.x), "pos_y": str(user.y), "sequence_start": EVENT_POSITION_SEQ_COUNTER, "others": {}}
    for user_i in USERS:
      if user.user_id == user_i.user_id:
        continue
      
      hello_message["others"][str(user_i.user_id)] = {"pos_x": str(user_i.x), "pos_y": str(user_i.y), "name": user_i.name, "color": user_i.color}
 
    await websocket.send(json.dumps(hello_message))


    has_broadcasted_user = False

    async for message in websocket:
      event = json.loads(message)

      print(event)

      if event["action"] == "my_info":
        user.name = event["name"]
        user.color = event["color"]
  
        broadcast(event_new_user(user))
        has_broadcasted_user = True
        continue;
      elif has_broadcasted_user == False:
        continue
 
      if event["action"] == "position":
        # store updated position
        for user_i in USERS:
          if user_i.user_id == int(event["user_id"]):
            user_i.x = float(event["pos_x"])
            user_i.y = float(event["pos_y"])
      
            broadcast(event_position(user_i))
      else:
        logging.error(f"unsupported event: {event}")
  finally:
    USERS.remove(user)
    broadcast(event_remove_user(user.user_id))

async def main():
  server = await serve(handler, "", 8081)
  await server.serve_forever()

