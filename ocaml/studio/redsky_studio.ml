type t = { replies : in_channel; requests : out_channel; id : int; mutable active : bool }
type preparation = Blank of int * int | Early | Late
exception Error of string

let number = Printf.sprintf "%.17g"
let malformed () = raise (Error "Malformed studio reply")

let send (replies, requests) command =
  Printf.fprintf requests "1 %s\n%!" command;
  match input_line replies with
  | exception End_of_file -> raise (Error "Studio worker closed its output")
  | line ->
      match String.split_on_char ' ' line with
      | "ok" :: fields -> fields
      | "error" :: words -> raise (Error (String.concat " " words))
      | _ -> malformed ()

let call t op args =
  if not t.active then raise (Error "Expired studio handle");
  send (t.replies, t.requests) (String.concat " " (op :: string_of_int t.id :: args))

let empty = function [] -> () | _ -> malformed ()

(* If Node dies during a callback, a second failure while dropping the
   handle or reaping Node must not hide the original exception. *)
let protect use cleanup =
  match use () with
  | result -> cleanup (); result
  | exception exn ->
      let trace = Printexc.get_raw_backtrace () in
      (try cleanup () with _ -> ());
      Printexc.raise_with_backtrace exn trace

let scoped (replies, requests) fields use =
  let id = match fields with [id] -> int_of_string id | _ -> malformed () in
  let t = { replies; requests; id; active = true } in
  protect (fun () -> use t) (fun () ->
    t.active <- false;
    send (replies, requests) ("drop " ^ string_of_int id) |> empty)

let with_studio ?(node="node") ?(worker="tools/studio.mjs") prep use =
  let command = match prep with
    | Blank (w, h) -> Printf.sprintf "blank %d %d" w h
    | Early -> "early"
    | Late -> "late"
  in
  let pipes = Unix.open_process_args node [|node; worker|] in
  protect (fun () -> scoped pipes (send pipes command) use)
    (fun () ->
      match Unix.close_process pipes with
      | Unix.WEXITED 0 -> ()
      | _ -> raise (Error "Studio worker failed"))

let with_copy t use =
  scoped (t.replies, t.requests) (call t "fork" []) use

type light = { red : int; green : int; blue : int; angle : int }
type frame = { time : float; contacts : int }

let step t ~dt grid =
  let samples = Buffer.create (16 * Array.length grid) in
  Array.iter (fun {red; green; blue; angle} ->
    Printf.bprintf samples " %d %d %d %d" red green blue angle) grid;
  match call t "step" [number dt ^ Buffer.contents samples] with
  | [time; contacts] -> {time = float_of_string time; contacts = int_of_string contacts}
  | _ -> malformed ()

type reading = {
  seconds : float;
  rgb : int * int * int;
  free_nl : float;
  mobile_nl : float array;
  set_nl : float array;
}

let inspect t site =
  match call t "inspect" [string_of_int site] with
  | seconds :: r :: g :: b :: free :: masses when List.length masses = 18 ->
      let a = Array.of_list (List.map float_of_string masses) in
      { seconds = float_of_string seconds;
        rgb = int_of_string r, int_of_string g, int_of_string b;
        free_nl = float_of_string free;
        mobile_nl = Array.sub a 0 9;
        set_nl = Array.sub a 9 9 }
  | _ -> malformed ()

let rest t dt = call t "rest" [number dt] |> empty
let lift t = call t "lift" [] |> empty

let dip t ~volume ~oil_ratio parts =
  match call t "dip" (number volume :: number oil_ratio :: List.map number (Array.to_list parts)) with
  | [loaded] -> float_of_string loaded
  | _ -> malformed ()

type receipt = {
  given : float;
  taken : float;
  delivered : float;
  picked : float;
  moved : bool;
  loaded : float;
}

let contact t ~site ~angle ~pressure ~amount ~travel =
  let args = [string_of_int site; string_of_int angle; number pressure; number amount; number travel] in
  match call t "contact" args with
  | [given; taken; delivered; picked; ("0" | "1" as moved); loaded] ->
      { given = float_of_string given; taken = float_of_string taken;
        delivered = float_of_string delivered; picked = float_of_string picked;
        moved = moved = "1"; loaded = float_of_string loaded }
  | _ -> malformed ()
