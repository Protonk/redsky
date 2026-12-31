const cool = `(painter cool proposed (room 12))
(compare proposed cool
  (on monkeys-birthday)
  (ask (same rgb))
  (ask (more free-oil)))`;

function sampler(name, where, view) {
  return `(instrument ${name}-card
  (at card (site 0) (pressure 500) (where ${where}) (view ${view}))
  (remember reading)
  (offer mean-colour (at next-mix)))
(painter ${name} plain (tools ${name}-card))`;
}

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
  (ask (more free-oil))
  (ask (more transfers))
  (ask (more resisted)))`,
  'The Ledge Below · three clocks': `(painter short proposed (rate 1/2) (places all))
(painter middle proposed (rate 1) (places 1/2))
(painter long proposed (rate 2) (places 1/4))
(compare short middle long
  (from plain) (on the-ledge)
  (require (same budget))
  (ask (more transfers)))`,
  'Firline · a missed colour': `(instrument echo
  (at contact) (when miss)
  (remember aim (weighted-by distance))
  (offer mean-colour (at next-mix)))
(painter entire plain (tools echo))
(compare plain present entire
  (from plain) (on firline)
  (require (same budget))
  (ask (more uses))
  (ask (same rgb)))`,
  'Rose · a borrowed start': `(painter owing plain
  (balance debt) (span 37) (departure together))
(painter sent owing (relay target))
(painter awake sent (wait visible))
(compare owing sent awake
  (from plain) (on rose 17)
  (require (same budget))
  (ask (same height))
  (ask (same rgb)))`,
  'One site · four test cards': [
    sampler('neither', 'fork', 'blind'),
    sampler('see', 'fork', 'sighted'),
    sampler('lift', 'live', 'blind'),
    sampler('both', 'live', 'sighted'),
    `(compare neither see lift both
  (from plain) (on pulse)
  (require (same budget))
  (require (same sampler-seconds))
  (ask (more card-nl))
  (ask (same rgb)))`,
  ].join('\n'),
  'The Ledge Below · three weights': [
    ...['distance', 'delivered', 'pickup'].map((weight) =>
      `(instrument by-${weight}
  (at contact) (when always)
  (remember aim (weighted-by ${weight}))
  (offer mean-colour (at next-mix) (share 1/4))
  (forget on-load))
(painter ${weight} plain (tools by-${weight}))`
    ),
    `(compare plain distance delivered pickup
  (from plain) (on the-ledge)
  (require (same budget))
  (ask (same rgb)))`,
  ].join('\n'),
};
