var stage = acgraph.create('stage-container');

stage.rect(0, 0, stage.width(), stage.height()).stroke('black');

var circle = stage.circle(150, 150, 50).fill(['white', 'gray'], 270);

circle.listen("click", function(e) {
	circle.setPosition(300, 300);
});

