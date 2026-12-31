type t = { mass : float array; h : float; free : float; start : float; elapsed : float; temp : float option }

let volume layer = layer.h
let free layer = layer.free
let amounts layer = Array.copy layer.mass
let mixture mass free =
  { mass; h = Array.fold_left (+.) 0. mass; free; start = free; elapsed = 0.; temp = None }

let make ~pigments ~binder ~free =
  let valid x = Float.is_finite x && x >= 0. in
  if Array.length pigments <> 8 || not (Array.for_all valid pigments
      && valid binder && valid free && free <= binder)
  then invalid_arg "Oil.make";
  let layer = mixture (Array.append pigments [|binder|]) free in
  if not (Float.is_finite layer.h) then invalid_arg "Oil.volume";
  layer

let empty = mixture (Array.make 9 0.) 0.
let drying = [|0.68; 1.95; 1.15; 0.81; 1.8; 0.86; 1.3; 1.04|]

let rate ~temperature { mass; h; _ } =
  if not (Float.is_finite temperature) then invalid_arg "Oil.temperature";
  if h = 0. then 0.
  else
    let weight = ref 0. in
    Array.iteri (fun i factor -> weight := !weight +. factor *. mass.(i)) drying;
    let pigment = h -. mass.(8) in
    let factor = if pigment > 1e-12 then !weight /. pigment else 1. in
    let thermal = 2. ** ((20. -. temperature) /. 12.) in
    let seconds = 140. *. thermal *. factor *. (0.5 +. 0.5 *. sqrt h)
                  *. (0.64 +. mass.(8) /. h) in
    1. /. max 1. seconds

type rest = { mobile : t; set : t }

let rest ~temperature ~dt layer =
  if not (Float.is_finite dt && dt >= 0.) then invalid_arg "Oil.rest";
  (* Reevaluate decay at the accumulated time. Rounding the remaining oil
     at each pause can put two halves on the wrong side of the cutoff. *)
  let start, elapsed =
    if Some temperature = layer.temp then layer.start, layer.elapsed +. dt
    else layer.free, dt in
  let free = start *. exp (-.elapsed *. rate ~temperature layer) in
  if free > 0.05 *. layer.mass.(8) then
    { mobile = { layer with free; start; elapsed; temp = Some temperature }; set = empty }
  else { mobile = empty; set = mixture layer.mass 0. }

let clip x = min 1. (max 0. x)
let available {h; free; _} = if h = 0. then 0. else clip (free /. (0.35 *. h))
let yield u = 0.08 +. 0.58 *. (1. -. u)
let threshold layer = yield (available layer)

let pickup ~room ~pressure layer =
  if not (Float.is_finite room && pressure >= 0. && pressure <= 1.)
  then invalid_arg "Oil.pickup";
  let u = available layer in
  let y = yield u in
  let loose = layer.h *. clip ((pressure -. y) /. (1. -. y)) *. (0.18 +. 0.82 *. u) in
  max 0. (min loose room)

type contact = { layer : t; brush : t; given : float; taken : float; seen : float }

let contact ~brush ~pressure ~amount layer =
  if not (amount >= 0. && Float.is_finite amount && brush.h <= 8. +. 1e-12)
  then invalid_arg "Oil.contact";
  let given = min brush.h amount in
  let taken = pickup ~room:(8. -. brush.h +. given) ~pressure layer in
  let share x h = if h = 0. then 0. else x /. h in
  let exchange a out b back =
    let mix x y = x *. (1. -. out) +. y *. back in
    mixture (Array.map2 mix a.mass b.mass) (mix a.free b.free)
  in
  if given = 0. && taken = 0. then { layer; brush; given; taken; seen = 0. }
  else
    let out = share given brush.h and back = share taken layer.h in
    { layer = exchange layer back brush out;
      brush = exchange brush out layer back;
      given; taken; seen = if taken > 1e-10 then taken else 0. }
