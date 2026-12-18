// The rival commits one affordable card from a real hand. Weakness changes its public value.
export const levels = ['Apprentice', 'Tactician', 'Grandmaster'];
const moves = [
  ['Attack', 8, 2], ['Shield', 6, 1], ['Drain', 5, 3],
  ['Heavy Strike', 11, 3], ['Pierce', 6, 3], ['Attack', 9, 3],
  ['Heavy Strike', 13, 5], ['Drain', 7, 4], ['Shield', 9, 3],
  ['Attack', 7, 2], ['Pierce', 8, 5], ['Heavy Strike', 14, 6],
];
export const rivalDeck = () => moves.map(([name, power, cost]) => ({name, power, cost}));

export function plan({foe, hero, level, random, turn}) {
  const candidates = foe.hand.filter(c => c.cost <= foe.mana);
  const anticipate = [0, .35, .65][level];
  const guard = Math.round((foe.observedGuard || 0) * anticipate);
  const thorns = Math.round((foe.observedThorns || 0) * anticipate);
  let best = -Infinity, pick;
  for (const card of candidates) {
    const {name, power} = card;
    const value = power + [1, 5, 8][level] - Math.max(0, 3 - turn);
    const defend = name === 'Shield';
    const damage = defend ? 0 : Math.max(0, value - (name === 'Pierce' ? 0 : guard));
    const sustain = name === 'Drain' ? Math.min(damage, foe.max - foe.hp) : 0;
    const danger = foe.hp <= 12 + foe.burn;
    const lethal = damage >= hero.hp;
    let weight = damage + sustain * .85 + (lethal ? 20 : 0);
    if (defend) weight = value * (danger ? 1.4 : .65) - (foe.last?.name === name ? 10 : 0);
    if (thorns && !defend && !lethal) weight -= thorns;
    if (turn === 1 && defend) weight -= 10;
    weight += random() * [14, 6, 1][level];
    if (weight > best) {
      best = weight;
      pick = {card, name, value};
    }
  }
  return pick;
}
