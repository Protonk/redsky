open Redsky

let () =
  let depth = 0.5 and dt = 1. /. 60. in
  let pressure = -.9.81 *. dt *. depth *. 0.01 /. 0.08 in
  let coast s =
    Water.advance ~rate:0.0026 ~dt ~depth ~kick:0. ~pressure ~memory:0.8
      {m = 0.; s; q = 0.}
  in
  (* Isolate this face's contribution to the receiving cell, in metres. *)
  let receive mean = dt /. 0.08 *. mean in
  let low = receive (coast 0.).state.m in
  let face = coast 0.1 in
  let high = receive face.state.m in
  assert (pressure < face.state.m && face.state.m < 0. && low < high);
  Printf.printf "%.17g %.17g %.17g %.17g %.17g %.17g %.17g\n"
    low face.state.m face.state.s face.top face.fading high (high -. low);
  let rule = Light.hemisphere () in
  let c = rule ~depth ~extinction:0.25 in
  let white = rule ~depth ~extinction:0. in
  Printf.printf "%.17g %.17g %.17g\n" c.sky c.back
    (Light.bed_return ~rock:0.5 c);
  assert (abs_float (Light.bed_return ~rock:1. white -. 1.) < 1e-12);
  match Light.bed_return ~rock:1. {sky = 0.; back = 1.} with
  | exception Invalid_argument _ -> ()
  | _ -> failwith "closed cavity accepted"
