open Redsky_studio

(* Choose the first pressure found to lift material below the hand's
   resolution. Every question starts at the same instant. *)
let () =
  let worker = if Array.length Sys.argv > 1 then Some Sys.argv.(1) else None in
  with_studio ?worker Early (fun seed ->
    let before = inspect seed 20 in
    let test pressure =
      with_copy seed (fun copy ->
        contact copy ~site:20 ~angle:128 ~pressure ~amount:0. ~travel:1.)
    in
    let rec choose n low high =
      if n = 0 then high
      else
        let mid = (low +. high) /. 2. in
        if (test mid).taken > 0. then choose (n - 1) low mid
        else choose (n - 1) mid high
    in
    let show p =
      let r = test p in
      Printf.printf "%.17g raw=%.17g coats felt=%.17g coats moved=%b\n" p r.taken r.picked r.moved;
      r
    in
    let p = choose 40 0. 1. in
    let a = show p in
    let b = show (p +. 1e-6) in
    let replay = show p in
    assert (a = replay && before = inspect seed 20);
    assert (a.taken > 0. && a.picked = 0. && not a.moved);
    assert (b.taken > a.taken && b.taken = b.picked && b.moved));

  (* An abandoned copy and a refused command leave the parent usable. *)
  with_studio ?worker (Blank (4, 4)) (fun seed ->
    (try with_copy seed (fun copy -> rest copy 1.; raise Exit)
     with Exit -> ());
    assert ((inspect seed 0).seconds = 0.);
    let expired = with_copy seed Fun.id in
    (try ignore (inspect expired 0); assert false with Error _ -> ());
    (try ignore (inspect seed 16); assert false with Error _ -> ());
    rest seed 2.;
    assert ((inspect seed 0).seconds = 2.))
