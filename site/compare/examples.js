const cool = `(painter cool proposed (room 12))
(compare proposed cool
  (on monkeys-birthday)
  (ask (same rgb))
  (ask (more free-oil)))`;

export const examples = {
  'The Ledge Below': `(compare present proposed
  (on the-ledge)
  (require (same budget))
  (ask (same rgb)))`,
  'Firline · three painters': `(painter third proposed (rate 3) (places 1/3))
(compare present proposed third
  (on firline)
  (require (same budget))
  (ask (more transfers)))`,
  'Monkey’s birthday · reach': `(painter square proposed (reach square))
(compare proposed square
  (on monkeys-birthday)
  (ask (same height)))`,
  'One brush': `(compare present proposed
  (on pulse)
  (ask (same budget))
  (require (same rgb))
  (ask (same free-oil)))`,
  'Monkey’s birthday · cool throughout': cool,
  'Monkey’s birthday · cool at opening': cool.replace('(on ', '(from proposed)\n  (on '),
  'The Ledge Below · second exposure': `(compare present proposed
  (on the-ledge 2)
  (require (same budget))
  (ask (within budget)))`,
  'Monkey’s birthday · warm at opening': `(painter cool proposed (room 12))
(compare proposed cool
  (from cool)
  (on monkeys-birthday)
  (ask (more transfers))
  (ask (more resisted)))`,
};
