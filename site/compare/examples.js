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
};
