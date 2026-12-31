type cavity = { sky : float; back : float }

(* site/lib/light/refraction.js passage from water into air *)
let passage n p =
  if n = 1. then 1.
  else if p >= 1. then 0.
  else
    let a = sqrt (n *. n -. p *. p) and b = sqrt (1. -. p *. p) in
    let power x y = 4. *. x *. y /. ((x +. y) *. (x +. y)) in
    0.5 *. (power a b +. power a (b *. n *. n))

let hemisphere ?(count = 128) ?(index = 1.333) () =
  if count < 1 || not (index >= 1. && Float.is_finite index)
  then invalid_arg "Light.hemisphere";
  let critical = 1. /. (index *. index) in
  let interval lo hi =
    let width = (hi -. lo) /. float count in
    Array.init (if lo = hi then 0 else count) (fun i ->
      let s = lo +. (float i +. 0.5) *. width in
      let t = passage index (index *. sqrt s) in
      (* A grazing midpoint can round to one when the index is close to one. *)
      let cosine_squared =
        if s < 1. then 1. -. s else (1. -. hi) +. (float (count - i) -. 0.5) *. width
      in
      width *. t, width *. (1. -. t), 1. /. sqrt cosine_squared)
  in
  let terms = Array.append (interval 0. critical) (interval critical 1.) in
  fun ~depth ~extinction ->
    if not (depth >= 0. && extinction >= 0. && Float.is_finite (depth +. extinction))
    then invalid_arg "Light.path";
    let cavity = Array.fold_left (fun {sky; back} (inward, turn, secant) ->
      let a = exp (-.depth *. extinction *. secant) in
      { sky = sky +. inward *. a; back = back +. turn *. a *. a })
      {sky = 0.; back = 0.} terms in
    (* Without absorption the two stored fractions must be complementary. *)
    if depth = 0. || extinction = 0. then
      let back = Float.max 0. (1. -. cavity.sky) in
      if back < 1. then {sky = 1. -. back; back} else {cavity with back}
    else cavity

let check ~rock {sky; back} =
  if not (rock >= 0. && rock <= 1. && sky >= 0. && back >= 0. && back < 1.
          && sky <= (1. -. back) *. (1. +. 1e-12))
  then invalid_arg "Light.cavity";
  min sky (1. -. back)

let step ({back; _} as c) ~rock x =
  let sky = check ~rock c in
  rock *. (sky +. back *. x)

let bed_return ({back; _} as c) ~rock =
  let sky = check ~rock c in
  rock *. sky /. (1. -. rock *. back)
