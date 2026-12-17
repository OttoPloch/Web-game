const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 100;
canvas.height = 100;

ctx.textAlign = "center";

ctx.strokeStyle = "gray";
ctx.fillStyle = "blue";

var BULLET_RADIUS = 2;
var USER_RADIUS = 7;

var AIM_INDICATOR_OFFSET = 14;
var AIM_INDICATOR_RADIUS = 5;
var AIM_INDICATOR_HEIGHT = 6;
