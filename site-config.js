// Each deposit has its own anonymous key. Order is highest value first.
window.experimentSettings = {
  ranking: [
    "parkingPass", "kariot", "moomin", "dinosaurEgg", "cube", "saltedCoffee",
    "phoneHolder", "dryEraseMarkers", "clipper", "goldOpener", "fork", "fan",
    "twoFranc", "coffeeCard", "earbuds", "singaporeDollar",
    "dimes", "prideStickers", "chocolateCoins", "dates", "coarseSalt",
    "folicAcid", "shekelA", "shekelB", "plaster", "pencil", "wipe",
    "orangeBerryTea", "pinkFlower", "xlCan", "vanillaHalva", "freshAir"
  ],
  // Selection order. The fan joins after the six already confirmed picks.
  crack: [
    "clipper", "goldOpener", "fork", "twoFranc", "coffeeCard",
    "singaporeDollar", "fan", "chocolateCoins", "coarseSalt", "folicAcid",
    "shekelA", "shekelB", "plaster", "wipe", "pinkFlower", "xlCan", "freshAir"
  ],
  // Append one [deposit key, prize key] per confirmed turn. Never store names.
  picks: [
    ["clipper", "kariot"],
    ["goldOpener", "parkingPass"],
    ["fork", "dinosaurEgg"],
    ["twoFranc", "dryEraseMarkers"],
    ["coffeeCard", "moomin"],
    ["singaporeDollar", "saltedCoffee"],
    ["fan", "cube"],
    ["chocolateCoins", "prideStickers"],
    ["coarseSalt", "orangeBerryTea"],
    ["folicAcid", "dimes"],
    ["shekelA", "dates"],
    ["shekelB", "phoneHolder"],
    ["plaster", "earbuds"],
    ["wipe", "pencil"],
    ["pinkFlower", "vanillaHalva"]
  ]
};
