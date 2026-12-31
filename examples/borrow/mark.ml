open Redsky_studio
module O = Redsky.Oil

let red = [|0.; 0.; 1.; 0.; 0.; 0.; 0.; 0.|]
let black = [|0.; 1.; 0.; 0.; 0.; 0.; 0.; 0.|]
let fresh = O.make ~pigments:(Array.map (( *. ) 0.5) red) ~binder:0.5 ~free:0.5
let wait dt paint = (O.rest ~temperature:19. ~dt paint).mobile
let early = wait 120. fresh
let old = wait 60. early
let young = wait 60. fresh

let () =
  assert (O.amounts old = O.amounts young && O.free old < O.free young);
  let light = O.threshold young +. 1e-11 in
  let firm = (O.threshold young +. O.threshold old) /. 2. in
  Printf.printf "%.17g %.17g\n" (O.free old) (O.free young);
  with_studio ~worker:Sys.argv.(1) (Blank (11, 7)) (fun seed ->
    let dab s site pigment =
      let amount = dip s ~volume:1. ~oil_ratio:1. pigment in
      ignore (contact s ~site ~angle:0 ~pressure:0. ~amount ~travel:1.)
    in
    List.iter (fun i -> dab seed i red) [13; 15];
    rest seed 120.;
    List.iter (fun i -> dab seed i red) [57; 59];
    rest seed 60.;
    let panel sense =
      with_copy seed (fun s ->
        let probe site layer pressure =
          let expected = O.contact ~brush:O.empty ~pressure ~amount:0. layer in
          let r = contact s ~site ~angle:0 ~pressure ~amount:0. ~travel:1. in
          assert (abs_float (r.taken -. expected.taken) < 1e-14);
          assert ((r.picked > 0.) = (expected.seen > 0.));
          assert (abs_float (r.picked -. expected.seen) < 1e-14);
          Printf.printf "%.17g %.17g %.17g\n" pressure r.taken r.picked;
          lift s;
          sense r > 0.
        in
        let pair a b p =
          let older = probe a old p in
          assert (not older);
          probe b young p
        in
        let whisper = pair 13 57 light in
        let control = pair 15 59 firm in
        assert control;
        (* Move right one column and down one film row per step. Byte 64
           approximates −45°. The print reflects this stroke upward. *)
        let stroke foot =
          let load = dip s ~volume:4. ~oil_ratio:1. black in
          List.iteri (fun n amount ->
            let site = foot - n * 10 in
            ignore (contact s ~site ~angle:64 ~pressure:0. ~amount ~travel:1.))
            [load *. 0.4; 1.2; 0.8; 0.35; 0.05];
          lift s
        in
        if whisper then stroke 58;
        if control then stroke 60;
        for i = 0 to 76 do
          let r, g, b = (inspect s i).rgb in
          Printf.printf "%d %d %d\n" r g b
        done)
    in
    panel (fun r -> r.taken);
    panel (fun r -> r.picked))
