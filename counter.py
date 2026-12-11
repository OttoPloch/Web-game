import asyncio
import json
import logging

from websockets.asyncio.server import broadcast, serve

logging.basicConfig()

USERS = set()

VALUE = 0

def event_users():
  return json.dumps({"type": "users", "count": len(USERS)})

def event_value():
  return json.dumps({"type": "value", "value": VALUE})

async def counter(websocket):
  global USERS, VALUE

  try:
    USERS.add(websocket)
    broadcast(USERS, event_users())

    await websocket.send(event_value())

    async for message in websocket:
      event = json.loads(message)
      if event["action"] == "minus":
        VALUE -= 1
        broadcast(USERS, event_value())
      elif event["action"] == "plus":
        VALUE += 1
        broadcast(USERS, event_value())
      else:
        logging.error(f"unsupported event: {event}")
  finally:
    USERS.remove(websocket)
    broadcast(USERS, event_users())

async def counter_main():
  server = await serve(counter, "localhost", 8081)
  await server.serve_forever()

