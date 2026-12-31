(** Sequential client of the checkout's JavaScript painter. *)
type t
type preparation = Blank of int * int | Early | Late

exception Error of string

val with_studio : ?node:string -> ?worker:string -> preparation -> (t -> 'a) -> 'a
(** Launch Node with tools/studio.mjs by default. The callback owns the
    painting until it returns or raises. Each child shares the connection. *)

val with_copy : t -> (t -> 'a) -> 'a
(** A disposable, independent fork at the current instant. *)

(** Sites start at zero at bottom left, running right then up by rows.
    Light and contact angles are axis bytes b in 0..255. Measure
    π(b/255 − ½) radians counterclockwise from right. Both endpoints
    are vertical and 128 is nearly horizontal. *)
type light = { red : int; green : int; blue : int; angle : int }
type frame = { time : float; contacts : int }
val step : t -> dt:float -> light array -> frame
(** One row-major grid of RGB and axis bytes. Returns cumulative totals. *)

type reading = {
  seconds : float;
  rgb : int * int * int;
  free_nl : float;
  mobile_nl : float array;
  set_nl : float array;
}
val inspect : t -> int -> reading
(** Zero-based site. Each array contains eight pigments and total oil. *)

val rest : t -> float -> unit
val dip : t -> volume:float -> oil_ratio:float -> float array -> float
(** Supply eight pigment weights in palette order. Returns loaded coats. *)

type receipt = {
  given : float;
  taken : float;
  delivered : float;
  picked : float;
  moved : bool;
  loaded : float;
}
val contact : t -> site:int -> angle:int -> pressure:float -> amount:float ->
  travel:float -> receipt
(** Manual brush. Raw [given] and [taken], felt [delivered] and [picked], and
    remaining load are in coats. Travel is in mm. *)

val lift : t -> unit
(** Park the manual load before stepping the automatic hand. *)
