type t = { m : float; s : float; q : float }
type observation = { state : t; top : float; fading : float }

let root = Float.sqrt 2.
let tilt = root -. 1.

let center ~left_depth ~right_depth left right =
  Scalar.center left left_depth right right_depth

let weighted ~first ~third ~fifth {m; s; q} =
  Scalar.top_mean first third fifth m s q

let surface ~depth {m; s; q} =
  if not (depth > 0. && Float.is_finite depth) then invalid_arg "Water.surface";
  Float.pi /. 2. *. (tilt *. (m /. depth) +. root *. (s /. depth))
  +. 8. *. (q /. depth)

let integral x = if x = 0. then 1. else -.expm1 (-.x) /. x

let advance ~rate ~dt ~depth ~kick ~pressure ~memory {m; s; q} =
  if not (depth > 0. && memory > 0. && rate >= 0. && dt >= 0.
          && List.for_all Float.is_finite [depth; memory; rate; dt; kick; pressure; m; s; q])
  then invalid_arg "Water.advance";
  let m = m +. kick +. pressure and s = s +. kick in
  let t = rate *. dt /. (depth *. depth) and fade = dt /. memory in
  let slow = exp (-.t) and fast = exp (-9. *. t) and fifth = exp (-25. *. t) in
  let c = (slow +. fast) /. 2. and d = (slow -. fast) *. root /. 4. in
  let shift = 2. *. q *. (fifth -. fast) /. Float.pi in
  let state = {
    m = (c +. d) *. m +. d *. s +. shift;
    s = d *. m +. (c -. d) *. s -. (root +. 1.) *. shift;
    q = q *. fifth;
  } in
  (* Fold survival into the mean to avoid overflowing exp(fade) on long coasts. *)
  let mean x =
    if x < fade then exp (-.x) *. integral (fade -. x)
    else exp (-.fade) *. integral (x -. fade)
  in
  let transport weight =
    weighted ~first:(weight t) ~third:(weight (9. *. t))
      ~fifth:(weight (25. *. t)) {m; s; q}
  in
  { state; top = transport integral; fading = transport mean }
