(** One band of the horizontal water and stone model. *)

type cavity = { sky : float; back : float }
(** Fractions of incident sky and returning bed light reaching the bed. *)

val hemisphere : ?count:int -> ?index:float -> unit ->
  depth:float -> extinction:float -> cavity
(** Prepare midpoint quadrature with [count] samples (default 128) on
    each side of the critical angle. Water index defaults to 1.333.
    Supply nonnegative depth in metres and extinction in inverse metres. *)

val step : cavity -> rock:float -> float -> float
(** One reflection of the sky and previous return by a diffuse rock
    with reflectance in the unit interval. *)

val bed_return : cavity -> rock:float -> float
(** Sum all reflections at the bed, in radiance divided by index squared
    relative to the sky. A directional transmission still precedes the eye. *)
