import asyncio
import json
import logging
import random
import time
import math
import datetime

from websockets.exceptions import ConnectionClosed
from websockets.asyncio.server import broadcast, serve

logging.basicConfig()

def getTime():
    return datetime.datetime.now().strftime("%H:%M:%S")

class User:
  websocket = None

  user_id = -1

  x = 50
  y = 50

  name = "No name"
  color = "red"

  since_last_bullet = 0

  dead = False
  time_dead = 0

  bullets_per_second = 1

  def __init__(self, websocket, user_id, x, y, bullets_per_second):
    self.websocket = websocket
    self.user_id = user_id
    self.x = x
    self.y = y
    self.bullets_per_second = bullets_per_second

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
BASE_BULLETS_PER_SECOND = 2

UPDATES_PER_SECOND = 60

BULLET_RADIUS = 2
USER_RADIUS = 7

KILL_TIME = 3

CANVAS_WIDTH = 800
CANVAS_HEIGHT = 400

SERVER_CHAT_COLOR = "lime"
SERVER_PERSONAL_CHAT_COLOR = "gray"

# used to get dt
LAST_TIME = time.time()

async def send(websocket, message):
    try:
        await websocket.send(message)
    except ConnectionClosed:
        pass

def broadcast(message):
    global USERS

    for user_i in USERS:
        asyncio.create_task(send(user_i.websocket, message))


def event_new_user(new_user):
  return json.dumps({"type": "new user", "user_id": str(new_user.user_id), "pos_x": str(new_user.x), "pos_y": str(new_user.y), "name": new_user.name, "color": new_user.color})

def event_remove_user(user_id):
  return json.dumps({"type": "remove user", "user_id": str(user_id)})

def event_new_bullet(bullet):
    return json.dumps({"type": "new bullet", "bullet_id": str(bullet.bullet_id), "from_user_id": str(bullet.from_user_id), "pos_x": str(bullet.x), "pos_y": bullet.y})

def event_remove_bullet(bullet_id):
    return json.dumps({"type": "remove bullet", "bullet_id": str(bullet_id)})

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

def event_chat(user, message):
    return json.dumps({"type": "message", "message": message, "author": user.name, "author_id": user.user_id, "time": getTime(), "color": user.color});

async def handler(websocket):
  print("HI NEW USER")

  global USERS, USER_ID_COUNTER, EVENT_BULLET_POSITION_SEQ_COUNTER

  USER_ID_COUNTER += 1
  my_user = User(websocket, USER_ID_COUNTER - 1, random.randint(0, CANVAS_WIDTH), random.randint(0, CANVAS_HEIGHT), BASE_BULLETS_PER_SECOND)

  try:
    USERS.add(my_user)


    # initial message
    hello_message = {"type": "hello", "user_id": str(my_user.user_id), "pos_x": str(my_user.x), "pos_y": str(my_user.y), "sequence_start": EVENT_POSITION_SEQ_COUNTER, "bullet_sequence_start": EVENT_BULLET_POSITION_SEQ_COUNTER, "arena_width": str(CANVAS_WIDTH), "arena_height": str(CANVAS_HEIGHT), "others": {}, "bullets": {}}
    for user_i in USERS:
      if my_user.user_id == user_i.user_id:
        continue
      
      hello_message["others"][str(user_i.user_id)] = {"pos_x": str(user_i.x), "pos_y": str(user_i.y), "name": user_i.name, "color": user_i.color}

    for bullet_i in BULLETS:
        hello_message["bullets"][str(bullet_i.bullet_id)] = {"pos_x": str(bullet_i.x), "pos_y": str(bullet_i.y)}
 
    await send(websocket, json.dumps(hello_message))


    has_broadcasted_user = False

    async for message in websocket:
      event = json.loads(message)

      # print(event)

      if event["action"] == "my_info":
        my_user.name = event["name"]
        my_user.color = event["color"]
  
        broadcast(event_new_user(my_user))
        has_broadcasted_user = True

        broadcast(json.dumps({"type": "message", "message": "'" + my_user.name + "' has joined.", "author": "Server", "time": getTime()}))
        continue
      elif has_broadcasted_user == False:
        continue
 
      if event["action"] == "position":
        if my_user.dead == True:
            continue

        # store updated position
        for user_i in USERS:
          if user_i.user_id == int(event["user_id"]):
            user_i.x = float(event["pos_x"])
            user_i.y = float(event["pos_y"])
      
            broadcast(event_position(user_i))
      elif event["action"] == "bullet":
        if my_user.dead == True:
            continue

        if my_user.since_last_bullet < 1 / my_user.bullets_per_second:
            continue

        my_user.since_last_bullet = 0

        global BULLET_ID_COUNTER
        BULLET_ID_COUNTER += 1

        angle = float(event["angle"])
        vel_x = BULLET_SPEED * math.cos(angle)
        vel_y = BULLET_SPEED * math.sin(angle)

        bullet = Bullet(BULLET_ID_COUNTER - 1, int(event["from_user_id"]), float(event["pos_x"]), float(event["pos_y"]), vel_x, vel_y, BULLET_TIME_TO_LIVE)
        BULLETS.add(bullet)
        broadcast(event_new_bullet(bullet))
      elif event["action"] == "chat":
        broadcast(event_chat(my_user, event["message"]))
      else:
        logging.error(f"unsupported event: {event}")
  finally:
    USERS.remove(my_user)
    broadcast(event_remove_user(my_user.user_id))

async def run_websockets():
  server = await serve(handler, "", 8081)
  await server.serve_forever()

async def update():
    global LAST_TIME, BULLETS, USERS

    while True:
        dt = time.time() - LAST_TIME
        LAST_TIME = time.time()

        bullets_to_remove = []
        for user_i in USERS:
            if user_i.dead == True:
                user_i.time_dead += dt
                if user_i.time_dead >= KILL_TIME:
                    user_i.dead = False
                    user_i.time_dead = 0
                    user_i.x = random.randint(0, CANVAS_WIDTH)
                    user_i.y = random.randint(0, CANVAS_HEIGHT)
                    broadcast(event_position(user_i))
                    await send(user_i.websocket, json.dumps({"type": "respawn", "pos_x": str(user_i.x), "pos_y": str(user_i.y)}))
                    broadcast(json.dumps({"type": "life", "user_id": str(user_i.user_id)}))
                else:
                    continue

            user_i.since_last_bullet += dt 

            for bullet in BULLETS:
                if bullet.from_user_id == user_i.user_id:
                    continue

                # if user_i.

                if math.sqrt(math.pow(bullet.x - user_i.x, 2) + math.pow(bullet.y - user_i.y, 2)) < BULLET_RADIUS + USER_RADIUS:
                    bullets_to_remove.append(bullet)
                    user_i.dead = True
                    user_i.bullets_per_second = BASE_BULLETS_PER_SECOND
                    await send(user_i.websocket, json.dumps({"type": "kill", "length": KILL_TIME}))
                    broadcast(json.dumps({"type": "death", "user_id": str(user_i.user_id)}))
                    
                    for maybe_shooter in USERS:
                      if maybe_shooter.user_id == bullet.from_user_id:
                        maybe_shooter.bullets_per_second += 1
                        # message to player that shot
                        await send(maybe_shooter.websocket, json.dumps({"type": "message", "message": "You killed '" + user_i.name + "'! Your BPS is now " + str(maybe_shooter.bullets_per_second) + ".", "author": "Server", "time": getTime(), "color": SERVER_PERSONAL_CHAT_COLOR}))
                        # message to player that died
                        await send(user_i.websocket, json.dumps({"type": "message", "message": "You died to '" + maybe_shooter.name + "'! Your BPS has been reset.", "author": "Server", "time": getTime(), "color": SERVER_PERSONAL_CHAT_COLOR}))
                        broadcast(json.dumps({"type": "message", "message": "'" + maybe_shooter.name + "' killed '" + user_i.name + "'!", "author": "Server", "time": getTime(), "color": SERVER_CHAT_COLOR}))
                        break


        for bullet in bullets_to_remove:
            broadcast(event_remove_bullet(bullet.bullet_id))
            BULLETS.remove(bullet)

        bullets_to_remove = []
        for bullet in BULLETS:
            bullet.x += bullet.vel_x
            bullet.y += bullet.vel_y

            if bullet.x < 0:
                bullet.vel_x *= -1
                bullet.x = 0
            elif bullet.x > CANVAS_WIDTH:
                bullet.vel_x *= -1 
                bullet.x = CANVAS_WIDTH
            if bullet.y < 0:
                bullet.vel_y *= -1
                bullet.y = 0
            if bullet.y > CANVAS_HEIGHT:
                bullet.vel_y *= -1
                bullet.y = CANVAS_HEIGHT

            bullet.time_to_live -= dt
            if bullet.time_to_live <= 0:
                bullets_to_remove.append(bullet)

        for bullet in bullets_to_remove:
            broadcast(event_remove_bullet(bullet.bullet_id))
            BULLETS.remove(bullet)

        if len(BULLETS) > 0:
            broadcast(event_bullet_position())

        await asyncio.sleep(1 / UPDATES_PER_SECOND)

async def main():
    a = asyncio.create_task(run_websockets())
    b = asyncio.create_task(update()) 
    asyncio.gather(a, b)
