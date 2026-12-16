export const fmt = (n) => 'Rs. ' + n.toLocaleString('en-PK')
export const MENU = [
  { id: 'smash', name: 'The Royal Smash', price: 1290, emoji: '🍔', best: 1, desc: 'Double smashed beef, aged cheddar, royal sauce on toasted brioche.' },
  { id: 'firebird', name: 'Firebird Chicken', price: 990, emoji: '🍗', desc: 'Fire-glazed crispy chicken, pickles, smoky mayo and crunchy slaw.' },
  { id: 'truffle', name: 'Truffle Melt', price: 1490, emoji: '🧀', desc: 'Thick beef patty, truffle cheese sauce and caramelised onions.' },
  { id: 'double', name: 'Double Cheese Burger', price: 1190, emoji: '🍔', best: 1, desc: 'Two juicy patties, double melted cheese and house pickles.' },
  { id: 'zinger', name: 'Crispy Zinger', price: 850, emoji: '🐔', best: 1, desc: 'Spicy golden fillet, fresh lettuce and creamy zinger sauce.' },
  { id: 'fries', name: 'Loaded Fries', price: 550, emoji: '🍟', desc: 'Crisp fries under cheese sauce, jalapeños and crunchy toppings.' },
]
export const DEALS = [
  { id: 'deal1', name: 'Royal Combo', price: 1690, was: 1990, emoji: '👑', desc: 'The Royal Smash + Loaded Fries + a cold drink.' },
  { id: 'deal2', name: 'Family Feast', price: 4290, was: 5000, emoji: '🍔', desc: '4 burgers, 2 Loaded Fries and 4 drinks.' },
  { id: 'deal3', name: 'Zinger Duo', price: 1990, was: 2250, emoji: '🔥', desc: '2 Crispy Zingers + Loaded Fries.' },
]
export const ALL = [...MENU, ...DEALS]
