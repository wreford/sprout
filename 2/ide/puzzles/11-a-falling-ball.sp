title : "A falling ball"
goal : "The ball hangs in the air. Make step do one step of falling: speed grows by 1, then height drops by the new speed, and never below 0. Then press Step in the preview."
hint : "Rebind the ball's fields by path, one step after another, and give the ball back: ball speed := ball speed + 1, then the height, then ball. max 0 keeps a number from going under 0."
begin : "kind : \"app\"
start : [height : 8, speed : 0]
step : [ball | ball]
update : [ball event | event match [\"step\", step ball, any, start]]
draw :
  ball |
  column [
    column (9 times [row | label (if (9 - row = (ball height)) [\"●\", \"·\"])])
    row [button [\"Step\", \"step\"], button [\"Start again\", \"again\"]]
  ]"
solution : "kind : \"app\"
start : [height : 8, speed : 0]
step : [ball | ball speed := (ball speed + 1), ball height := (ball height - (ball speed) max 0), ball]
update : [ball event | event match [\"step\", step ball, any, start]]
draw :
  ball |
  column [
    column (9 times [row | label (if (9 - row = (ball height)) [\"●\", \"·\"])])
    row [button [\"Step\", \"step\"], button [\"Start again\", \"again\"]]
  ]"
check : [page text | page step [height : 8, speed : 0] = [height : 7, speed : 1] and (page step [height : 2, speed : 4] = [height : 0, speed : 5])]
