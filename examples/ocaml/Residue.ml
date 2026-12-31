open Redsky.Oil

(* Find the first perceptible lift after a minute at the easel. *)
let pigments = [|0.3; 0.1; 0.; 0.; 0.; 0.; 0.; 0.|]
let film = make ~pigments ~binder:0.2 ~free:0.14
let layer = (rest ~temperature:19. ~dt:60. film).mobile

let probe pressure =
  contact ~brush:empty ~pressure ~amount:0. layer

let rec search n low high =
  if n = 0 then low, high
  else
    let mid = (low +. high) /. 2. in
    if (probe mid).seen > 0. then search (n - 1) low mid
    else search (n - 1) mid high

let () =
  let low, high = search 42 (threshold layer) 1. in
  List.iter (fun p ->
    let c = probe p in
    Printf.printf "%.14f  lifted %.8g nL  felt %.8g nL\n"
      p (50. *. c.taken) (50. *. c.seen)) [low; high]
