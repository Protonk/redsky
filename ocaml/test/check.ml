open Redsky

let near a b = assert (abs_float (a -. b) <= 1e-12 *. max 1. (abs_float b))

let sample name values =
  if Array.length Sys.argv > 1 then (
    print_string name;
    List.iter (Printf.printf " %.17g") values;
    print_newline ())

let water q dt =
  let face = Water.{m = 0.031; s = -0.04; q} in
  let coast dt = Water.advance ~dt ~rate:0.0026 ~depth:0.37 ~memory:0.8 in
  let r = coast dt ~kick:0.01 ~pressure:(-0.001) face in
  let half = coast (dt /. 2.) ~kick:0.01 ~pressure:(-0.001) face in
  let last = coast (dt /. 2.) ~kick:0. ~pressure:0. half.state in
  near r.state.m last.state.m;
  near r.state.s last.state.s;
  near r.state.q last.state.q;
  near r.top ((half.top +. last.top) /. 2.);
  near r.fading ((half.fading *. exp (-.dt /. 1.6) +. last.fading) /. 2.);
  sample "water" [q; dt; r.state.m; r.state.s; r.state.q; r.top; r.fading]

let light =
  let gap = 2. ** (-53.) in
  let cavity sky = Light.{sky; back = 1. -. gap} in
  (match Light.bed_return (cavity (2. ** (-40.))) ~rock:1. with
   | exception Invalid_argument _ -> ()
   | _ -> assert false);
  near (Light.bed_return (cavity (gap /. 2.)) ~rock:1.) 0.5;
  let rounded = cavity (gap *. (1. +. 1e-13)) in
  assert (Light.bed_return rounded ~rock:1. = 1.);
  assert (Light.step rounded ~rock:1. 0. = gap);
  let clear = Light.hemisphere ~index:1e5 () ~depth:1. ~extinction:0. in
  assert (Light.bed_return clear ~rock:1. = 1.);
  let grazing = Light.hemisphere ~index:(1. +. Float.epsilon) () in
  List.iter (fun (cavity : Light.cavity) ->
    near (cavity.sky +. cavity.back) 1.;
    near (Light.bed_return cavity ~rock:1.) 1.)
    [grazing ~depth:0. ~extinction:1.; grazing ~depth:1. ~extinction:0.];
  let path = Light.hemisphere () in
  fun depth ->
    let cavity = path ~depth ~extinction:0.44 in
    let rock = 0.89 in
    let x = Light.bed_return cavity ~rock in
    near x (Light.step cavity ~rock x);
    sample "light" [depth; cavity.sky; cavity.back; x]

let () =
  let binder free = Oil.make ~pigments:(Array.make 8 0.) ~binder:1. ~free in
  let rest dt layer = (Oil.rest ~temperature:20. ~dt layer).mobile in
  assert (Oil.volume (rest 0. (binder 0.05)) = 0.);
  let edge = binder 0.05021824496197296 in
  let half = rest 0.5 edge in
  let still = Oil.contact ~brush:Oil.empty ~pressure:0. ~amount:0. half in
  let whole = rest 1. edge and split = rest 0.5 still.layer in
  let pickup = Oil.pickup ~room:1. ~pressure:1. in
  assert (Oil.volume whole = Oil.volume split && Oil.free whole = Oil.free split);
  assert (pickup whole = pickup split);
  let cold = Oil.rest ~temperature:8. ~dt:0.5 half in
  near (Oil.free cold.mobile) (Oil.free half *. exp (-0.5 *. Oil.rate ~temperature:8. half));
  let mixed = (Oil.contact ~brush:(binder 1.) ~pressure:0. ~amount:0.2 half).layer in
  near (Oil.free (rest 1. mixed)) (Oil.free mixed *. exp (-. Oil.rate ~temperature:20. mixed))

let oil dt pressure =
  let pigments = [|0.3; 0.1; 0.; 0.; 0.; 0.; 0.; 0.|] in
  let layer = Oil.make ~pigments ~binder:0.2 ~free:0.14 in
  let brush = Oil.make ~pigments:(Array.make 8 0.) ~binder:7.99 ~free:0.2 in
  let rate = Oil.rate ~temperature:19. layer in
  let {Oil.mobile; set} = Oil.rest ~temperature:19. ~dt layer in
  let touch pressure = Oil.contact ~brush ~pressure ~amount:0.03 mobile in
  assert ((touch (Oil.threshold mobile)).taken = 0.);
  let c = touch pressure in
  near (Oil.volume c.layer +. Oil.volume c.brush +. Oil.volume set)
    (Oil.volume layer +. Oil.volume brush);
  sample "oil" ([dt; pressure; rate; Oil.free mobile; Oil.volume set; c.taken; c.seen;
                 Oil.free c.layer; Oil.free c.brush]
                @ Array.to_list (Oil.amounts c.layer) @ Array.to_list (Oil.amounts c.brush))

let () =
  List.iter (fun q -> List.iter (water q) [0.; 1. /. 60.; 3.; 1400.]) [0.; 0.027];
  List.iter light [0.; 0.4; 2.];
  List.iter (fun dt -> List.iter (oil dt) [0.; 0.273333333334; 0.4; 1.]) [0.; 50.; 900.]
