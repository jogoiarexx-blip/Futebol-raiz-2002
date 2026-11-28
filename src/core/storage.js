'use strict';
// Futebol Raiz 2002 — src/core/storage.js
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}, write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const editKey='raiz2002_editor_v4', lineupKey='raiz2002_lineups_v4', seasonKey='raiz2002_season_v6', cupKey='raiz2002_cup_v4';
