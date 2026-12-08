const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

ctx.fillStyle = "blue";

/*

ctx.beginPath();
ctx.moveTo(575, 300);
ctx.lineTo(200, 375);
ctx.lineTo(25, 125);
ctx.fill();

ctx.strokeStyle = "red";
ctx.beginPath();
ctx.moveTo(75, 25);
ctx.quadraticCurveTo(0, 0, 20, 100);
ctx.stroke();

const rect = new Path2D();
rect.rect(10, 10, 50, 50);

const circle = new Path2D();
circle.arc(400, 300, 75, 0, Math.PI * 2);

ctx.stroke(rect);

ctx.fillStyle = "blue";
ctx.fill(circle);

for (let y = 0; y < 5; y++)
{
  for (let x = 0; x < 5; x++)
  {
    ctx.fillStyle = `rgb(${255 - ((200 / 5) * x)} ${255 - ((200 / 5) * y)} 0)`;
    ctx.fillRect(400 + x*25, 50 + y*25, 25, 25);

    ctx.strokeStyle = `rgb(0 ${255 - ((200 / 5) * x)} ${255 - ((200 / 5) * y)})`;
    ctx.beginPath();
    ctx.arc(413 + x*25, 63 + y*25, 11.5, 0, Math.PI * 2);
    ctx.stroke();
  }
}

*/
