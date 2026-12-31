(** One signed face of the pool. All coordinates carry depth. *)

type t = { m : float; s : float; q : float }
(** Mean transport, shear transport and fifth coordinate in m²/s.
    Set q to zero for the ordinary pool. *)

val surface : depth:float -> t -> float
(** Instantaneous surface velocity in m/s at positive depth in metres. *)

val center : left_depth:float -> right_depth:float -> float -> float -> float
(** Average the velocities from signed left and right transports in that
    order, each divided by its own positive depth. *)

val weighted : first:float -> third:float -> fifth:float -> t -> float
(** Apply independent weights to the odd cosine modes for a surface
    transport reading. Unit weights give the instantaneous reading. *)

type observation = { state : t; top : float; fading : float }

val advance :
  rate:float -> dt:float -> depth:float -> kick:float -> pressure:float ->
  memory:float -> t -> observation
(** Add the wind impulse to both m and s and the pressure impulse to m.
    Both impulses use m²/s. Coast at nonnegative rate (m²/s) for dt
    seconds at constant positive depth. [top] averages surface transport
    over the coast. [fading] weights each contribution by
    [exp (-remaining_seconds / memory)] with positive memory in seconds.
    Both use the full interval as divisor. At zero duration both report
    the instantaneous transport after the impulses. *)
