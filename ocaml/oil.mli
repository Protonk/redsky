(** A local mobile layer or brush charge. One coat is 50 nL on 1 mm². *)

type t

val make : pigments:float array -> binder:float -> free:float -> t
(** Supply coat volumes in palette order, flake white, ivory black,
    vermilion, yellow ochre, rose madder, cobalt blue, Prussian blue,
    viridian. Free oil is included in total binder. *)

val empty : t
val volume : t -> float
val free : t -> float
val amounts : t -> float array
(** A fresh array of the eight pigments followed by total binder. *)

val rate : temperature:float -> t -> float
(** Binding rate per second at the given degrees Celsius. Zero for empty. *)

type rest = { mobile : t; set : t }
val rest : temperature:float -> dt:float -> t -> rest
(** After dt seconds, any layer at or below 5% free fraction of total
    binder sets in full. Add [set] to the backing in order and carry
    [mobile] to the next contact. While temperature and material stay
    fixed, decay uses the accumulated seconds since the last change.
    Distinct sums of floating point seconds can still straddle the cutoff. *)

val threshold : t -> float
(** Yield pressure for a nonempty layer. An empty layer gives up zero
    material even at full pressure. *)

val pickup : room:float -> pressure:float -> t -> float
(** Material lifted in coats, with room measured after delivery. *)

type contact = { layer : t; brush : t; given : float; taken : float; seen : float }
val contact : brush:t -> pressure:float -> amount:float -> t -> contact
(** Offer [amount] coats from an eight-coat brush at pressure in [0,1].
    Exchange both shares simultaneously. [taken] counts every coat
    fraction lifted. [seen] counts pickups above the hand's resolution. *)
