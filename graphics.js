const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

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

