import asyncio
import json
import logging
import random
import time
import math

from websockets.exceptions import ConnectionClosed
from websockets.asyncio.server import broadcast, serve

logging.basicConfig()

class User:
  websocket = None

  user_id = -1

  x = 50
  y = 50

  name = "No name"
  color = "red"

  since_last_bullet = 0

  def __init__(self, websocket, user_id, x, y):
    self.websocket = websocket
    self.user_id = user_id
    self.x = x
    self.y = y

class Bullet:
    bullet_id = -1
    from_user_id = -1

    x = 10
    y = 10

    vel_x = 0
    vel_y = 0

    time_to_live = 1

    def __init__(self, bullet_id, from_user_id, x, y, vel_x, vel_y, time_to_live):
        self.bullet_id = bullet_id
        self.from_user_id = from_user_id
        self.x = x
        self.y = y
        self.vel_x = vel_x
        self.vel_y = vel_y
        self.time_to_live = time_to_live

USERS = set()
BULLETS = set()

USER_ID_COUNTER = 0
BULLET_ID_COUNTER = 0

EVENT_POSITION_SEQ_COUNTER = random.randint(0, 100000)
EVENT_BULLET_POSITION_SEQ_COUNTER = random.randint(0, 100000)

BULLET_SPEED = 10
BULLET_TIME_TO_LIVE = 1
BULLET_COOLDOWN = .2

# used to get dt
LAST_TIME = time.time()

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

def event_new_bullet(bullet):
    return json.dumps({"type": "new bullet", "bullet_id": str(bullet.bullet_id), "from_user_id": str(bullet.from_user_id), "pos_x": str(bullet.x), "pos_y": bullet.y});

def event_remove_bullet(bullet_id):
    return json.dumps({"type": "remove bullet", "bullet_id": str(bullet_id)});

def event_position(user):
  global EVENT_POSITION_SEQ_COUNTER
  EVENT_POSITION_SEQ_COUNTER += 1

  return json.dumps({"type": "position", "sequence": EVENT_POSITION_SEQ_COUNTER - 1, "user_id": str(user.user_id), "pos_x": str(user.x), "pos_y": str(user.y)})

def event_bullet_position():
    global EVENT_BULLET_POSITION_SEQ_COUNTER
    EVENT_BULLET_POSITION_SEQ_COUNTER += 1

    message = {"type": "bullet position", "sequence": EVENT_BULLET_POSITION_SEQ_COUNTER - 1, "bullets": {}}
    
    for bullet in BULLETS:
        message["bullets"][str(bullet.bullet_id)] = {"pos_x": bullet.x, "pos_y": bullet.y}

    return json.dumps(message)

async def handler(websocket):
  print("HI NEW USER")

  global USERS, USER_ID_COUNTER, EVENT_BULLET_POSITION_SEQ_COUNTER

  USER_ID_COUNTER += 1
  user = User(websocket, USER_ID_COUNTER - 1, random.randint(0, 600), random.randint(0, 400))

  try:
    USERS.add(user)


    # initial message
    hello_message = {"type": "hello", "user_id": str(user.user_id), "pos_x": str(user.x), "pos_y": str(user.y), "sequence_start": EVENT_POSITION_SEQ_COUNTER, "bullet_sequence_start": EVENT_BULLET_POSITION_SEQ_COUNTER, "others": {}, "bullets": {}}
    for user_i in USERS:
      if user.user_id == user_i.user_id:
        continue
      
      hello_message["others"][str(user_i.user_id)] = {"pos_x": str(user_i.x), "pos_y": str(user_i.y), "name": user_i.name, "color": user_i.color}

    for bullet_i in BULLETS:
        hello_message["bullets"][str(bullet_i.bullet_id)] = {"pos_x": str(bullet_i.x), "pos_y": str(bullet_i.y)}
 
    await websocket.send(json.dumps(hello_message))


    has_broadcasted_user = False

    async for message in websocket:
      event = json.loads(message)

      # print(event)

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
      elif event["action"] == "bullet":
        if user.since_last_bullet < BULLET_COOLDOWN:
           continue

        user.since_last_bullet = 0

        global BULLET_ID_COUNTER
        BULLET_ID_COUNTER += 1

        angle = float(event["angle"])
        vel_x = BULLET_SPEED * math.cos(angle)
        vel_y = BULLET_SPEED * math.sin(angle)
        print(vel_x, vel_y)

        bullet = Bullet(BULLET_ID_COUNTER - 1, int(event["from_user_id"]), float(event["pos_x"]), float(event["pos_y"]), vel_x, vel_y, BULLET_TIME_TO_LIVE)
        BULLETS.add(bullet)
        broadcast(event_new_bullet(bullet))
      else:
        logging.error(f"unsupported event: {event}")
  finally:
    USERS.remove(user)
    broadcast(event_remove_user(user.user_id))

async def run_websockets():
  server = await serve(handler, "", 8081)
  await server.serve_forever()

async def update_bullets():
    global LAST_TIME, BULLETS, USERS

    while True:
        dt = time.time() - LAST_TIME
        LAST_TIME = time.time()

        for user in USERS:
           user.since_last_bullet += dt 

        print("UPDATING ", len(BULLETS), " BULLETS")

        bullets_to_remove = []
        for bullet in BULLETS:
            bullet.x += bullet.vel_x
            bullet.y += bullet.vel_y

            if bullet.x < 0:
                bullet.vel_x *= -1
                bullet.x = 0
            elif bullet.x > 600:
                bullet.vel_x *= -1 
                bullet.x = 600
            if bullet.y < 0:
                bullet.vel_y *= -1
                bullet.y = 0
            if bullet.y > 400:
                bullet.vel_y *= -1
                bullet.y = 400

            bullet.time_to_live -= dt
            if bullet.time_to_live <= 0:
                bullets_to_remove.append(bullet)

        for bullet in bullets_to_remove:
            broadcast(event_remove_bullet(bullet.bullet_id))
            BULLETS.remove(bullet)

        if len(BULLETS) > 0:
            broadcast(event_bullet_position())

        await asyncio.sleep(16.667 / 1000)

async def main():
    a = asyncio.create_task(run_websockets())
    b = asyncio.create_task(update_bullets()) 
    asyncio.gather(a, b)
