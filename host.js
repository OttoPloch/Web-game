let host = "192.168.12.214:"
let http_port = "8080"
let ws_port = "8081"

function getURL( before, after )
{
  if ( before.substring(0, 4) == "http" )
  {
    return before + host + http_port + after;
  }
  else if ( before.substring(0, 2) == "ws" )
  {
    return before + host + ws_port + after;
  }
}
