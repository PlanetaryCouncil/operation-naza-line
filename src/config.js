'use strict';
// ---------- every number of the rules comes from rules.json, which is edited by hand. Nothing is repeated here ----------
const CONF=/*CONF*/;
// what is open in which area. everything: tests and developer mode open it all
let everything=false; const isOpen=k=>everything||zi+1>=CONF.opens_in_area[k];
const LIVES=CONF.game.lives, POINTS=CONF.points;
