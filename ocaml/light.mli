(** One band of the horizontal water and stone model. *)

type cavity = { sky : float; back : float }
(** Fractions of incident sky and returning bed light reaching the bed.
    [back] must be below one. Excess sky up to a relative 1e-12 of
    [1 - back] is rounded down to that limit. Larger excess is rejected. *)

val hemisphere : ?count:int -> ?index:float -> unit ->
  depth:float -> extinction:float -> cavity
(** Prepare midpoint quadrature with [count] samples (default 128) on
    each side of the critical angle. Water index defaults to 1.333.
    Supply nonnegative depth in metres and extinction in inverse metres.
    If [back] rounds to one, no escape can be resolved and the two
    response functions reject the cavity. *)

val step : cavity -> rock:float -> float -> float
(** One reflection of the sky and previous return by a diffuse rock
    with reflectance in the unit interval. Successive floating point
    readings can agree after a finite number of reflections. *)

val bed_return : cavity -> rock:float -> float
(** Sum all reflections at the bed, in radiance divided by index squared
    relative to the sky. A directional transmission still precedes the eye. *)
