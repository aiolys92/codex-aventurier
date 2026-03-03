import { useState, useMemo, useRef, useEffect } from "react";

// ─── DATA ────────────────────────────────────────────────────────────────────

const DEFAULT_CATEGORIES = [
  { id: "weapons",   name: "Armes",                  icon: "⚔️",  subcategories: ["Épées","Haches","Arcs & Arbalètes","Bâtons & Lances","Armes d'hast","Armes légères"] },
  { id: "armor",     name: "Armures & Protections",   icon: "🛡️",  subcategories: ["Armures légères","Armures intermédiaires","Armures lourdes","Boucliers","Casques","Accessoires"] },
  { id: "potions",   name: "Potions & Élixirs",       icon: "⚗️",  subcategories: ["Soins","Buffs","Antidotes","Explosives","Mixtures rares"] },
  { id: "resources", name: "Ressources",              icon: "🪨",  subcategories: ["Minerais","Bois","Herbes","Peaux & Cuirs","Cristaux","Composants alchimiques"] },
  { id: "tools",     name: "Outils & Équipements",    icon: "🔧",  subcategories: ["Outils d'artisanat","Trousses de soin","Équipement d'exploration","Instruments de musique"] },
  { id: "magic",     name: "Objets Magiques",         icon: "✨",  subcategories: ["Parchemins","Baguettes","Orbes","Anneaux","Amulettes","Artefacts"] },
  { id: "food",      name: "Nourriture & Provisions", icon: "🍖",  subcategories: ["Viandes","Pains & Céréales","Légumes","Boissons","Rations de voyage"] },
  { id: "misc",      name: "Divers",                  icon: "🎒",  subcategories: ["Contenants","Vêtements","Livres & Cartes","Montures & Équipement"] },
];

const DEFAULT_GEMS = [
  { id:"ruby",       name:"Rubis",          icon:"🔴", color:"#e74c3c", baseValue:500,  quality:"fin",         description:"Pierre ardente, symbole de passion et de guerre.",                    gods:["Kossuth (feu)","Tempus (guerre)","Bane (tyrannie)"],        usefulFor:["Sorts de feu","Composant lames enflammées","Offrandes guerrières","Sceaux de protection"] },
  { id:"sapphire",   name:"Saphir",         icon:"🔵", color:"#2980b9", baseValue:500,  quality:"fin",         description:"Pierre de sagesse liée aux cieux et à la divination.",               gods:["Ioun (savoir)","Mystra (magie)","Selûne (lune)"],            usefulFor:["Sorts de divination","Focus rituels lunaires","Contrats magiques","Anti-mensonge"] },
  { id:"emerald",    name:"Émeraude",       icon:"💚", color:"#27ae60", baseValue:1000, quality:"exceptionnel",description:"Joyau de la nature et de la vie, vénéré par les druides.",           gods:["Silvanus (nature)","Chauntea (agriculture)","Mielikki (forêts)"],usefulFor:["Rituels druidiques","Composant résurrection","Guérison maladies magiques"] },
  { id:"diamond",    name:"Diamant",        icon:"💎", color:"#7ec8e3", baseValue:5000, quality:"légendaire",  description:"La plus pure des pierres, liée à la mort et à la renaissance.",       gods:["Kelemvor (mort)","Lathander (renaissance)","Helm (protection)"],usefulFor:["Résurrection (obligatoire)","Revivification","Barrières permanentes","Anti-mort-vivants"] },
  { id:"amethyst",   name:"Améthyste",      icon:"🟣", color:"#9b59b6", baseValue:100,  quality:"commun",      description:"Pierre de clarté mentale contre l'ivresse et le chaos.",             gods:["Azuth (magie runique)","Oghma (connaissance)","Deneir (écriture)"],usefulFor:["Anti-confusion","Transmutation","Résistance poisons","Amulettes lucidité"] },
  { id:"pearl",      name:"Perle",          icon:"⚪", color:"#b0a090", baseValue:100,  quality:"commun",      description:"Née de la mer, symbole de pureté et pouvoir océanique.",             gods:["Umberlee (mer)","Eldath (paix)","Valkur (marins)"],          usefulFor:["Identifier un objet","Rituels purification","Sorts eau & marées","Calmer tempêtes"] },
  { id:"onyx",       name:"Onyx noir",      icon:"⬛", color:"#555",    baseValue:50,   quality:"commun",      description:"Pierre des ténèbres et des âmes, prisée par les nécromanciens.",    gods:["Myrkul (mort ancienne)","Shar (ténèbres)","Cyric (tromperie)"],usefulFor:["Animate Dead","Sorts nécromancie","Pactes ombres","Anti-nécrotique"] },
  { id:"topaz",      name:"Topaze",         icon:"🟡", color:"#f39c12", baseValue:200,  quality:"peu commun",  description:"Pierre du soleil et de la lumière divine.",                          gods:["Lathander (soleil levant)","Amaunator (soleil)","Pelor (lumière)"],usefulFor:["Sorts lumière sacrée","Chasse morts-vivants","Bénédictions solaires","Détection du mal"] },
  { id:"bloodstone", name:"Pierre de sang", icon:"🟤", color:"#8b1a1a", baseValue:150,  quality:"peu commun",  description:"Jaspe veiné de rouge, symbole du sacrifice et du courage.",          gods:["Tempus (guerre)","Garagos (carnage)","Tyr (justice martiale)"],usefulFor:["Serments de sang","Stabiliser un mourant","Sorts de rage","Armes maudites"] },
];

const DEFAULT_EXCHANGE = { platinum:1000, gold:100, silver:10, copper:1 };

const DEFAULT_CATALOG = [
  { id:"c1", name:"Épée longue en acier",  category:"weapons",   subcategory:"Épées",                   weight:1.5,  price:1500, rarity:"commun",      effects:"Dégâts: 1d8+2",              description:"Une épée bien forgée, équilibrée et tranchante." },
  { id:"c2", name:"Potion de soin",        category:"potions",   subcategory:"Soins",                   weight:0.5,  price:5000, rarity:"commun",      effects:"Restaure 2d4+2 PV",           description:"Un liquide rouge vif à l'odeur herbacée." },
  { id:"c3", name:"Cotte de mailles",      category:"armor",     subcategory:"Armures intermédiaires",  weight:20,   price:7500, rarity:"commun",      effects:"CA: 16, Désav. Discrétion",   description:"Armure en anneaux entrelacés." },
  { id:"c4", name:"Parchemin de feu",      category:"magic",     subcategory:"Parchemins",              weight:0.05, price:20000,rarity:"peu commun",   effects:"8d6 feu, rayon 6m",           description:"Runes enflammées sur parchemin doré." },
  { id:"c5", name:"Arc long elfique",      category:"weapons",   subcategory:"Arcs & Arbalètes",        weight:1.0,  price:5000, rarity:"peu commun",   effects:"+1 attaque à distance",       description:"Arc gracieux en bois de hêtre argenté." },
];

const INIT_PLAYER_DATA = {
  admin1:    { items:[], wallet:{ platinum:5, gold:120, silver:0, copper:0 }, gems:{} },
  mj_player: { items:[
    { id:50, name:"Dague de l'Ombre",    category:"weapons",  subcategory:"Armes légères",          weight:0.5, price:8000,  quantity:2,  rarity:"rare",      effects:"+2 dégâts, invisible en ombre", description:"Forgée par les assassins du Voile Noir.", equipped:true  },
    { id:51, name:"Cape de Déguisement", category:"armor",    subcategory:"Accessoires",            weight:1.0, price:12000, quantity:1,  rarity:"rare",      effects:"Sort de déguisement 3×/jour",   description:"S'adapte à n'importe quelle apparence.",  equipped:true  },
    { id:52, name:"Potion de soin",      category:"potions",  subcategory:"Soins",                  weight:0.5, price:5000,  quantity:5,  rarity:"commun",    effects:"Restaure 2d4+2 PV",             description:"Liquide rouge vif.",                      equipped:false },
  ], wallet:{ platinum:1, gold:60, silver:30, copper:15 }, gems:{ onyx:2, amethyst:3 } },
  player1:   { items:[
    { id:1, name:"Épée longue en acier", category:"weapons",  subcategory:"Épées",  weight:1.5, price:1500, quantity:1,  rarity:"commun",    effects:"Dégâts: 1d8+2",    description:"Une épée bien forgée.", equipped:true  },
    { id:2, name:"Potion de soin",       category:"potions",  subcategory:"Soins",  weight:0.5, price:5000, quantity:10, rarity:"commun",    effects:"Restaure 2d4+2 PV", description:"Liquide rouge vif.",   equipped:false },
    { id:3, name:"Cotte de mailles",     category:"armor",    subcategory:"Armures intermédiaires", weight:20, price:7500, quantity:1, rarity:"commun", effects:"CA:16", description:"Armure en anneaux.", equipped:true },
  ], wallet:{ platinum:0, gold:45, silver:130, copper:278 }, gems:{ ruby:2, amethyst:1 } },
  player2: { items:[
    { id:10, name:"Bâton de mage",  category:"weapons", subcategory:"Bâtons & Lances", weight:2, price:15000, quantity:1, rarity:"rare",      effects:"+2 sorts",       description:"Bâton sculpté.",  equipped:true  },
    { id:11, name:"Parchemin de feu",category:"magic",  subcategory:"Parchemins",      weight:0.05,price:20000,quantity:3, rarity:"peu commun",effects:"8d6 feu",        description:"Runes enflammées.",equipped:false },
  ], wallet:{ platinum:2, gold:80, silver:0, copper:50 }, gems:{ diamond:1, sapphire:3 } },
  player3: { items:[
    { id:20, name:"Arc long elfique", category:"weapons", subcategory:"Arcs & Arbalètes", weight:1, price:5000, quantity:1, rarity:"peu commun", effects:"+1 attaque", description:"Arc elfique.", equipped:true },
    { id:21, name:"Flèche magique",   category:"weapons", subcategory:"Arcs & Arbalètes", weight:0.05, price:500, quantity:20, rarity:"commun", effects:"+1 dégâts", description:"Flèche enchantée.", equipped:false },
  ], wallet:{ platinum:0, gold:22, silver:55, copper:10 }, gems:{ emerald:1 } },
};

const MOCK_USERS = [
  { uid:"admin1",  email:"mj@donjon.fr",      displayName:"Maître du Donjon", role:"admin",  avatar:"👑" },
  { uid:"mj_player", email:"mj_perso@donjon.fr", displayName:"Dorian (MJ)",   role:"joueur", avatar:"🎭" },
  { uid:"player1", email:"aragorn@jdr.fr",     displayName:"Aragorn",          role:"joueur", avatar:"⚔️" },
  { uid:"player2", email:"gandalf@jdr.fr",     displayName:"Gandalf le Gris",  role:"joueur", avatar:"🧙" },
  { uid:"player3", email:"legolas@jdr.fr",     displayName:"Legolas",          role:"joueur", avatar:"🏹" },
];

const RARITIES = ["commun","peu commun","rare","très rare","légendaire","artefact"];
const RC = { "commun":"#9e9e9e","peu commun":"#4caf50","rare":"#2196f3","très rare":"#9c27b0","légendaire":"#ff9800","artefact":"#f44336" };

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function toCopper(amount, cur, exchange) { return Math.round(amount * (exchange[cur] || 1)); }
function convertAll(amount, from, exchange) {
  const total = toCopper(amount, from, exchange);
  const pp = Math.floor(total / exchange.platinum); let r = total % exchange.platinum;
  const po = Math.floor(r    / exchange.gold);       r = r    % exchange.gold;
  const pa = Math.floor(r    / exchange.silver);     r = r    % exchange.silver;
  return { pp, po, pa, pc: r, totalCopper: total };
}
function itemsWeight(items) { return items.reduce((s,i) => s + i.weight*i.quantity, 0); }
function itemsValue(items, exchange) { return items.reduce((s,i) => s + toCopper(i.price, "copper", exchange)*i.quantity, 0) / exchange.gold; }

// ─── STYLES ──────────────────────────────────────────────────────────────────

const S = `
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=Crimson+Text:ital,wght@0,400;0,600;1,400&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
:root{--p:#f4e8c1;--pd:#e8d5a3;--pdk:#d4b896;--ink:#2c1810;--inkl:#5c3825;--g:#c9a227;--gl:#f0c040;--gd:#8b6914;--cr:#8b1a1a;--fo:#2d5a27;--adm:#7b2d8b;--adml:#a855c5;}
body{font-family:'Crimson Text',serif;background:#1a1008;background-image:radial-gradient(ellipse at 20% 50%,rgba(100,60,20,.15) 0%,transparent 60%),radial-gradient(ellipse at 80% 20%,rgba(60,30,10,.2) 0%,transparent 50%);min-height:100vh;color:var(--ink);}
.wrap{max-width:1400px;margin:0 auto;padding:20px;}

/* HEADER */
.hdr{text-align:center;padding:28px 20px 18px;position:relative;}
.hdr::before,.hdr::after{content:'';position:absolute;left:50%;transform:translateX(-50%);width:80%;height:2px;}
.hdr::before{top:0;background:linear-gradient(90deg,transparent,var(--g),transparent);}
.hdr::after{bottom:0;background:linear-gradient(90deg,transparent,var(--gd),transparent);}
.hdr-t{font-family:'Cinzel',serif;font-size:2.4rem;font-weight:900;color:var(--gl);text-shadow:2px 2px 8px rgba(0,0,0,.8),0 0 30px rgba(201,162,39,.3);letter-spacing:.14em;}
.hdr-s{font-family:'Cinzel',serif;font-size:.8rem;color:var(--pdk);letter-spacing:.28em;margin-top:5px;opacity:.7;}
.orn{color:var(--g);font-size:1.2rem;margin:0 8px;}

/* USER BAR */
.ubar{display:flex;align-items:center;justify-content:flex-end;gap:10px;padding:8px 0;}
.ubadge{display:flex;align-items:center;gap:8px;background:rgba(30,20,10,.7);border:1px solid var(--gd);border-radius:999px;padding:5px 13px;color:var(--p);font-family:'Cinzel',serif;font-size:.78rem;}
.rbadge{padding:2px 8px;border-radius:999px;font-family:'Cinzel',serif;font-size:.67rem;font-weight:700;letter-spacing:.06em;}
.rbadge.admin{background:linear-gradient(135deg,var(--adm),var(--adml));color:#fff;}
.rbadge.joueur{background:linear-gradient(135deg,var(--fo),#4a8a44);color:#cfffcf;}

/* LOGIN */
.login-wrap{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;gap:22px;}
.login-box{background:linear-gradient(160deg,#f5e9c9,#e8d5a3);border:2px solid var(--gd);border-radius:8px;padding:36px;width:420px;max-width:95vw;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.8);}
.login-t{font-family:'Cinzel',serif;font-size:1.4rem;font-weight:900;color:var(--ink);margin-bottom:5px;}
.login-s{font-style:italic;color:var(--inkl);margin-bottom:20px;font-size:.9rem;}
.ldiv{height:1px;background:linear-gradient(90deg,transparent,var(--gd),transparent);margin:13px 0;}
.ubtn{width:100%;display:flex;align-items:center;gap:11px;padding:10px 13px;background:rgba(44,24,16,.06);border:1px solid var(--gd);border-radius:4px;cursor:pointer;transition:all .15s;margin-bottom:7px;font-family:'Cinzel',serif;font-size:.82rem;color:var(--ink);}
.ubtn:hover{background:rgba(139,105,20,.15);border-color:var(--g);}

/* TABS */
.tabs{display:flex;justify-content:center;gap:0;margin:16px 0;flex-wrap:wrap;}
.tab{font-family:'Cinzel',serif;font-size:.82rem;font-weight:600;letter-spacing:.07em;padding:10px 24px;border:1px solid rgba(201,162,39,.2);cursor:pointer;transition:all .2s;background:rgba(30,20,10,.6);color:var(--pdk);}
.tab:first-child{border-radius:4px 0 0 4px;}
.tab:last-child{border-radius:0 4px 4px 0;}
.tab.on{background:linear-gradient(135deg,#2c1a08,#1a0e04);color:var(--gl);border-color:var(--gd);box-shadow:inset 0 1px 0 rgba(201,162,39,.3);}
.tab:hover:not(.on){background:rgba(60,35,15,.6);color:var(--p);}
.tab.at{border-color:rgba(123,45,139,.4);}
.tab.at.on{background:linear-gradient(135deg,#3a1045,#220a2a);color:var(--adml);border-color:var(--adm);}

/* PANEL */
.panel{background:linear-gradient(160deg,#f5e9c9 0%,#eed8a8 40%,#e0c87e 100%);border-radius:6px;border:2px solid var(--gd);box-shadow:0 8px 40px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.3);position:relative;overflow:hidden;}
.panel::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 30% 20%,rgba(255,255,255,.15) 0%,transparent 50%);pointer-events:none;z-index:0;}
.pc{position:relative;z-index:1;padding:20px;}
.panel.ap{border-color:var(--adm);}
.panel.ap::after{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,var(--adm),var(--adml),var(--adm));}

/* SECTION TITLE */
.st{font-family:'Cinzel',serif;font-size:1rem;font-weight:700;color:var(--ink);border-bottom:2px solid var(--gd);padding-bottom:7px;margin-bottom:13px;display:flex;align-items:center;gap:8px;}
.st.at{border-color:var(--adm);color:var(--adm);}

/* INV GRID */
.ig{display:grid;grid-template-columns:265px 1fr;gap:16px;}
.sidebar{display:flex;flex-direction:column;gap:13px;}
.cat-btn{width:100%;text-align:left;background:rgba(44,24,16,.07);border:1px solid transparent;padding:8px 10px;cursor:pointer;display:flex;align-items:center;gap:7px;font-family:'Cinzel',serif;font-size:.76rem;font-weight:600;color:var(--inkl);transition:all .15s;border-radius:4px;margin-bottom:2px;}
.cat-btn:hover{background:rgba(44,24,16,.12);border-color:var(--gd);}
.cat-btn.on{background:linear-gradient(135deg,rgba(139,105,20,.2),rgba(139,105,20,.1));border-color:var(--g);color:var(--ink);}
.cc{margin-left:auto;background:var(--gd);color:var(--p);font-size:.65rem;padding:1px 6px;border-radius:999px;}
.ear{font-size:.56rem;transition:transform .2s;margin-left:1px;}
.exp .ear{transform:rotate(180deg);}
.subl{padding:2px 0 2px 22px;border-left:2px solid var(--gd);margin-left:10px;margin-bottom:3px;}
.subb{display:block;width:100%;text-align:left;background:none;border:none;padding:4px 8px;font-family:'Crimson Text',serif;font-size:.85rem;color:var(--inkl);cursor:pointer;border-radius:3px;transition:all .15s;}
.subb:hover{background:rgba(44,24,16,.1);color:var(--ink);}
.subb.on{background:rgba(139,105,20,.15);color:var(--ink);font-weight:600;}

/* STATS */
.sbox{background:rgba(44,24,16,.06);border:1px solid var(--gd);border-radius:4px;padding:11px;}
.srow{display:flex;justify-content:space-between;align-items:baseline;padding:3px 0;border-bottom:1px dotted rgba(44,24,16,.2);font-size:.85rem;}
.srow:last-child{border-bottom:none;}
.sl{color:var(--inkl);font-style:italic;}
.sv{font-weight:600;color:var(--ink);font-family:'Cinzel',serif;font-size:.79rem;}
.sv.warn{color:var(--cr);}
.wt{height:7px;background:rgba(44,24,16,.15);border-radius:999px;overflow:hidden;margin-top:4px;}
.wf{height:100%;border-radius:999px;transition:width .3s;background:linear-gradient(90deg,var(--fo),#5a9e54);}
.wf.warn{background:linear-gradient(90deg,var(--cr),#e74c3c);}

/* TOOLBAR */
.toolbar{display:flex;gap:9px;align-items:center;margin-bottom:13px;flex-wrap:wrap;}
.sinp{flex:1;min-width:160px;padding:8px 12px;border:1px solid var(--gd);border-radius:4px;background:rgba(255,255,255,.5);font-family:'Crimson Text',serif;font-size:.9rem;color:var(--ink);outline:none;}
.sinp:focus{border-color:var(--g);background:rgba(255,255,255,.7);box-shadow:0 0 0 3px rgba(201,162,39,.15);}
.fsel{padding:7px 11px;border:1px solid var(--gd);border-radius:4px;background:rgba(255,255,255,.5);font-family:'Crimson Text',serif;font-size:.9rem;color:var(--ink);outline:none;}

/* ITEM LIST */
.ilh{display:grid;grid-template-columns:1fr 75px 90px 70px 100px 44px 70px;gap:6px;padding:6px 10px;font-family:'Cinzel',serif;font-size:.67rem;font-weight:700;color:var(--inkl);letter-spacing:.04em;border-bottom:1px solid var(--gd);margin-bottom:6px;}
.icard{display:grid;grid-template-columns:1fr 75px 90px 70px 100px 44px 70px;gap:6px;align-items:center;padding:8px 10px;border-radius:4px;border:1px solid transparent;margin-bottom:3px;cursor:pointer;transition:all .15s;background:rgba(44,24,16,.04);}
.icard:hover{background:rgba(44,24,16,.09);border-color:var(--gd);}
.icard.sel{background:rgba(139,105,20,.15);border-color:var(--g);}
.icard.eq{box-shadow:inset 3px 0 0 var(--fo);}
.iname{font-weight:600;font-size:.88rem;}
.idot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:4px;vertical-align:middle;}
.isub{font-size:.74rem;color:var(--inkl);font-style:italic;}
.icell{font-size:.84rem;text-align:right;}
.rpill{display:inline-block;padding:2px 7px;border-radius:999px;font-size:.67rem;font-family:'Cinzel',serif;font-weight:600;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.5);}
.eqb{display:inline-block;background:var(--fo);color:#90ee90;font-size:.58rem;padding:2px 4px;border-radius:3px;font-family:'Cinzel',serif;}

/* QTY EDITOR inline */
.qty-ctrl{display:flex;align-items:center;gap:4px;justify-content:center;}
.qty-b{width:22px;height:22px;border:1px solid var(--gd);border-radius:3px;background:rgba(201,162,39,.15);cursor:pointer;font-size:.85rem;display:flex;align-items:center;justify-content:center;transition:all .15s;flex-shrink:0;}
.qty-b:hover{background:rgba(201,162,39,.35);}
.qty-inp{width:38px;padding:2px 4px;border:1px solid var(--gd);border-radius:3px;background:rgba(255,255,255,.7);font-family:'Cinzel',serif;font-size:.8rem;color:var(--ink);text-align:center;outline:none;}
.qty-inp:focus{border-color:var(--g);}

/* DETAIL */
.dbox{background:rgba(44,24,16,.06);border:1px solid var(--gd);border-radius:4px;padding:13px;margin-top:13px;}
.dtitle{font-family:'Cinzel',serif;font-size:1.15rem;font-weight:700;color:var(--ink);margin-bottom:4px;}
.dgrid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px;margin-top:9px;}
.df label{display:block;font-size:.68rem;font-family:'Cinzel',serif;color:var(--gd);letter-spacing:.06em;margin-bottom:2px;}
.df p{font-size:.9rem;color:var(--ink);line-height:1.4;}
.ebox{background:rgba(139,105,20,.1);border:1px solid var(--gd);border-radius:3px;padding:6px 10px;font-style:italic;color:var(--inkl);font-size:.87rem;}

/* BUTTONS */
.btn{padding:7px 14px;border-radius:4px;border:1px solid;font-family:'Cinzel',serif;font-size:.72rem;font-weight:600;letter-spacing:.04em;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:5px;}
.bp{background:linear-gradient(135deg,var(--g),var(--gd));border-color:var(--gd);color:var(--ink);}
.bp:hover{background:linear-gradient(135deg,var(--gl),var(--g));box-shadow:0 2px 10px rgba(201,162,39,.4);}
.bd{background:linear-gradient(135deg,#8b1a1a,#5a0a0a);border-color:#8b1a1a;color:#ffcccc;}
.bd:hover{background:linear-gradient(135deg,#a52020,#6a1010);}
.bg{background:transparent;border-color:var(--gd);color:var(--inkl);}
.bg:hover{background:rgba(44,24,16,.08);color:var(--ink);}
.ba{background:linear-gradient(135deg,var(--adm),#55176e);border-color:var(--adml);color:#eec8ff;}
.ba:hover{background:linear-gradient(135deg,var(--adml),var(--adm));box-shadow:0 2px 10px rgba(120,45,180,.4);}
.sm{padding:5px 10px;font-size:.67rem;}
.xs{padding:3px 7px;font-size:.62rem;}

/* MODAL */
.ov{position:fixed;inset:0;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;z-index:100;backdrop-filter:blur(4px);}
.modal{background:linear-gradient(160deg,#f5e9c9,#e8d5a3);border:2px solid var(--gd);border-radius:6px;padding:24px;width:560px;max-width:95vw;max-height:92vh;overflow-y:auto;box-shadow:0 20px 60px rgba(0,0,0,.8);}
.modal.am{border-color:var(--adml);}
.mt{font-family:'Cinzel',serif;font-size:1.15rem;font-weight:700;color:var(--ink);margin-bottom:16px;padding-bottom:9px;border-bottom:1px solid var(--gd);}
.fg{display:grid;grid-template-columns:1fr 1fr;gap:11px;}
.fgr{display:flex;flex-direction:column;gap:4px;}
.fgr.full{grid-column:1/-1;}
.fgr label{font-family:'Cinzel',serif;font-size:.7rem;font-weight:600;color:var(--gd);letter-spacing:.05em;}
.fi,.fs,.fa{padding:7px 10px;border:1px solid var(--pdk);border-radius:4px;background:rgba(255,255,255,.6);font-family:'Crimson Text',serif;font-size:.92rem;color:var(--ink);outline:none;transition:all .2s;}
.fi:focus,.fs:focus,.fa:focus{border-color:var(--g);background:rgba(255,255,255,.8);box-shadow:0 0 0 3px rgba(201,162,39,.15);}
.fa{resize:vertical;min-height:60px;}
.ma{display:flex;justify-content:flex-end;gap:9px;margin-top:16px;}

/* GLOBAL SEARCH */
.gs-wrap{position:relative;}
.gs-inp{width:100%;padding:10px 16px 10px 40px;border:1px solid var(--gd);border-radius:4px;background:rgba(255,255,255,.55);font-family:'Crimson Text',serif;font-size:.95rem;color:var(--ink);outline:none;transition:all .2s;}
.gs-inp:focus{border-color:var(--g);background:rgba(255,255,255,.8);box-shadow:0 0 0 3px rgba(201,162,39,.2);}
.gs-icon{position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:1rem;pointer-events:none;opacity:.6;}
.gs-drop{position:absolute;top:calc(100% + 4px);left:0;right:0;background:linear-gradient(160deg,#f5e9c9,#e8d5a3);border:1px solid var(--gd);border-radius:4px;box-shadow:0 8px 30px rgba(0,0,0,.4);z-index:50;max-height:340px;overflow-y:auto;}
.gs-drop::-webkit-scrollbar{width:5px;}
.gs-drop::-webkit-scrollbar-thumb{background:var(--gd);border-radius:3px;}
.gs-section{padding:6px 12px 3px;font-family:'Cinzel',serif;font-size:.65rem;font-weight:700;color:var(--gd);letter-spacing:.1em;border-top:1px dotted rgba(44,24,16,.15);}
.gs-section:first-child{border-top:none;}
.gs-row{display:flex;align-items:center;gap:10px;padding:8px 12px;cursor:pointer;transition:all .15s;}
.gs-row:hover{background:rgba(139,105,20,.15);}
.gs-row-icon{font-size:1.1rem;flex-shrink:0;}
.gs-row-main{flex:1;}
.gs-row-name{font-weight:600;font-size:.88rem;color:var(--ink);}
.gs-row-sub{font-size:.75rem;color:var(--inkl);font-style:italic;}
.gs-row-badge{font-size:.72rem;color:var(--inkl);}
.gs-empty{padding:18px;text-align:center;font-style:italic;color:var(--inkl);}
.hl{background:rgba(201,162,39,.35);border-radius:2px;padding:0 1px;}

/* CURRENCY */
.cur-g{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
.ccard{background:rgba(44,24,16,.05);border:1px solid var(--gd);border-radius:4px;padding:14px;text-align:center;position:relative;overflow:hidden;}
.ccard::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;}
.ccard.platinum::before{background:linear-gradient(90deg,#7b7bdd,#c8c8ff);}
.ccard.gold::before{background:linear-gradient(90deg,var(--gd),var(--gl));}
.ccard.silver::before{background:linear-gradient(90deg,#888,#ddd);}
.ccard.copper::before{background:linear-gradient(90deg,#8b4513,#cd853f);}
.ci{font-size:2rem;margin-bottom:5px;}
.cn{font-family:'Cinzel',serif;font-size:.78rem;font-weight:700;color:var(--inkl);letter-spacing:.1em;}
.ca{font-family:'Cinzel',serif;font-size:1.7rem;font-weight:900;color:var(--ink);margin:6px 0;line-height:1;}
.cr{display:flex;gap:5px;margin-top:8px;}
.cinp{flex:1;padding:5px 7px;border:1px solid var(--pdk);border-radius:3px;background:rgba(255,255,255,.6);font-family:'Cinzel',serif;font-size:.8rem;color:var(--ink);text-align:center;outline:none;}
.cinp:focus{border-color:var(--g);}
.cmi{padding:5px 8px;border:1px solid var(--gd);border-radius:3px;background:rgba(201,162,39,.15);color:var(--ink);font-size:.76rem;cursor:pointer;transition:all .15s;}
.cmi:hover{background:rgba(201,162,39,.3);}

/* CONVERTER */
.cvbox{background:rgba(44,24,16,.05);border:1px solid var(--gd);border-radius:4px;padding:16px;}
.cvres{background:rgba(139,105,20,.1);border:1px solid var(--gd);border-radius:4px;padding:10px 13px;margin-top:10px;font-size:.9rem;line-height:1.9;color:var(--ink);}
.cvres strong{font-family:'Cinzel',serif;color:var(--inkl);}
.qg{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px;}

/* GEMS */
.gg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}
.gcard{background:rgba(44,24,16,.05);border:1px solid var(--gd);border-radius:4px;padding:11px;text-align:center;transition:all .2s;cursor:pointer;}
.gcard:hover{transform:translateY(-2px);box-shadow:0 4px 14px rgba(0,0,0,.2);}
.gcard.sel{border-color:var(--g);background:rgba(139,105,20,.12);transform:translateY(-2px);}
.gdet{background:rgba(44,24,16,.06);border:1px solid var(--g);border-radius:4px;padding:14px 16px;margin-top:11px;animation:fi .18s ease;}
@keyframes fi{from{opacity:0;transform:translateY(-5px);}to{opacity:1;transform:translateY(0);}}
.gdh{display:flex;align-items:center;gap:11px;margin-bottom:10px;padding-bottom:9px;border-bottom:1px solid var(--gd);}
.gdb{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
.gds label{display:block;font-family:'Cinzel',serif;font-size:.67rem;font-weight:700;color:var(--gd);letter-spacing:.09em;margin-bottom:6px;}
.gdd{font-style:italic;color:var(--inkl);font-size:.86rem;line-height:1.5;margin-bottom:10px;}
.tag{display:inline-block;padding:2px 8px;border-radius:3px;font-size:.74rem;margin:2px 2px 2px 0;line-height:1.4;}
.tg{background:rgba(139,105,20,.15);border:1px solid var(--gd);color:var(--inkl);}
.tu{background:rgba(45,90,39,.12);border:1px solid #5a8a54;color:#2d5a27;}

/* WEALTH */
.wb{background:linear-gradient(135deg,rgba(139,105,20,.15),rgba(139,105,20,.05));border:1px solid var(--g);border-radius:4px;padding:13px 16px;text-align:center;margin-bottom:16px;}
.wbt{font-family:'Cinzel',serif;font-size:1.5rem;font-weight:900;color:var(--gd);}
.wbs{font-size:.82rem;color:var(--inkl);font-style:italic;margin-top:3px;}
.div{height:1px;background:linear-gradient(90deg,transparent,var(--gd),transparent);margin:14px 0;}

/* ADMIN */
.admb{background:linear-gradient(135deg,rgba(74,16,128,.18),rgba(74,16,128,.06));border:1px solid var(--adml);border-radius:6px;padding:11px 16px;margin-bottom:16px;display:flex;align-items:center;gap:11px;}
.admt{font-family:'Cinzel',serif;font-size:.83rem;color:#c084fc;letter-spacing:.05em;}
.admss{display:flex;gap:7px;margin-bottom:14px;flex-wrap:wrap;}
.ut{width:100%;border-collapse:collapse;}
.ut th{font-family:'Cinzel',serif;font-size:.7rem;font-weight:700;color:var(--gd);letter-spacing:.05em;padding:7px 11px;border-bottom:2px solid var(--gd);text-align:left;}
.ut td{padding:9px 11px;border-bottom:1px dotted rgba(44,24,16,.2);font-size:.88rem;vertical-align:middle;}
.ut tr:last-child td{border-bottom:none;}
.urb{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border-radius:3px;font-family:'Cinzel',serif;font-size:.67rem;font-weight:700;letter-spacing:.05em;}
.urb.admin{background:rgba(74,16,128,.2);border:1px solid var(--adml);color:#c084fc;}
.urb.joueur{background:rgba(44,24,16,.1);border:1px solid var(--gd);color:var(--inkl);}
.ct{width:100%;border-collapse:collapse;}
.ct th{font-family:'Cinzel',serif;font-size:.68rem;font-weight:700;color:var(--gd);letter-spacing:.05em;padding:6px 9px;border-bottom:2px solid var(--gd);text-align:left;}
.ct td{padding:7px 9px;border-bottom:1px dotted rgba(44,24,16,.2);font-size:.86rem;vertical-align:middle;}
.ct tr:hover td{background:rgba(44,24,16,.04);}
.exg{display:flex;flex-direction:column;gap:0;}
.exrow{display:flex;align-items:center;gap:9px;padding:9px 12px;border-bottom:1px dotted rgba(44,24,16,.2);}
.exrow:last-child{border-bottom:none;}
.exinp{width:70px;padding:5px 8px;border:1px solid var(--pdk);border-radius:3px;background:rgba(255,255,255,.6);font-family:'Cinzel',serif;font-size:.83rem;color:var(--ink);text-align:center;outline:none;}
.exinp:focus{border-color:var(--g);}
.sub-chip{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;background:rgba(139,105,20,.12);border:1px solid var(--gd);border-radius:3px;font-size:.78rem;margin:3px;}
.sub-chip button{background:none;border:none;cursor:pointer;color:var(--cr);font-size:.72rem;}
.ibox{background:rgba(44,24,16,.06);border:1px solid var(--gd);border-radius:4px;padding:9px 13px;font-size:.86rem;color:var(--inkl);font-style:italic;line-height:1.6;}
.scroll{max-height:460px;overflow-y:auto;padding-right:3px;}
.scroll::-webkit-scrollbar{width:5px;}
.scroll::-webkit-scrollbar-thumb{background:var(--gd);border-radius:3px;}
.empty{text-align:center;padding:32px 20px;color:var(--inkl);font-style:italic;}
.sbtn{background:none;border:none;cursor:pointer;color:var(--gd);font-size:.63rem;padding:0 2px;vertical-align:middle;}

/* PLAYER VIEW ADMIN */
.pv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:14px;}
.pv-card{background:rgba(44,24,16,.06);border:1px solid var(--gd);border-radius:4px;padding:12px;cursor:pointer;transition:all .2s;text-align:center;}
.pv-card:hover{background:rgba(139,105,20,.12);border-color:var(--g);}
.pv-card.active{background:rgba(139,105,20,.2);border-color:var(--g);box-shadow:0 0 0 2px rgba(201,162,39,.3);}
.pv-av{font-size:2rem;margin-bottom:5px;}
.pv-name{font-family:'Cinzel',serif;font-size:.85rem;font-weight:700;color:var(--ink);}
.pv-stats{font-size:.76rem;color:var(--inkl);margin-top:3px;}
`;

// ─── GLOBAL SEARCH ────────────────────────────────────────────────────────────

function highlight(text, q) {
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return <>{text.slice(0, idx)}<span className="hl">{text.slice(idx, idx + q.length)}</span>{text.slice(idx + q.length)}</>;
}

function GlobalSearch({ items, catalog, gems, categories, exchange, onNavigate }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function onClick(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const results = useMemo(() => {
    if (!q.trim() || q.length < 2) return null;
    const ql = q.toLowerCase();
    const matchStr = s => s && s.toLowerCase().includes(ql);

    const itemMatches = items.filter(i =>
      matchStr(i.name) || matchStr(i.description) || matchStr(i.effects) ||
      matchStr(i.subcategory) || matchStr(i.rarity) ||
      matchStr(categories.find(c => c.id === i.category)?.name)
    );

    const gemMatches = gems.filter(g =>
      matchStr(g.name) || matchStr(g.description) || matchStr(g.quality) ||
      g.gods.some(x => matchStr(x)) || g.usefulFor.some(x => matchStr(x))
    );

    const catMatches = catalog.filter(c =>
      matchStr(c.name) || matchStr(c.effects) || matchStr(c.description) || matchStr(c.rarity) ||
      matchStr(categories.find(x => x.id === c.category)?.name)
    );

    return { items: itemMatches, gems: gemMatches, catalog: catMatches };
  }, [q, items, catalog, gems, categories]);

  const hasResults = results && (results.items.length + results.gems.length + results.catalog.length) > 0;

  return (
    <div className="gs-wrap" ref={ref}>
      <span className="gs-icon">🔍</span>
      <input
        className="gs-inp"
        value={q}
        placeholder="Recherche globale — nom, effet, description, divinité, catégorie…"
        onChange={e => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => q.length >= 2 && setOpen(true)}
      />
      {open && q.length >= 2 && (
        <div className="gs-drop">
          {!hasResults && <div className="gs-empty">Aucun résultat pour « {q} »</div>}

          {results?.items.length > 0 && <>
            <div className="gs-section">🎒 INVENTAIRE ({results.items.length})</div>
            {results.items.map(it => {
              const cat = categories.find(c => c.id === it.category);
              return (
                <div key={it.id} className="gs-row" onClick={() => { onNavigate("inventory", it); setOpen(false); setQ(""); }}>
                  <span className="gs-row-icon">{cat?.icon}</span>
                  <div className="gs-row-main">
                    <div className="gs-row-name">{highlight(it.name, q)}</div>
                    <div className="gs-row-sub">{it.subcategory || cat?.name}{it.effects ? ` · ${it.effects}` : ""}</div>
                  </div>
                  <span className="gs-row-badge"><span className="rpill" style={{ background: RC[it.rarity] }}>{it.rarity}</span></span>
                  <span className="gs-row-badge" style={{ color: "var(--fo)", fontFamily: "'Cinzel',serif", fontSize: ".72rem" }}>×{it.quantity}</span>
                </div>
              );
            })}
          </>}

          {results?.gems.length > 0 && <>
            <div className="gs-section">💎 GEMMES ({results.gems.length})</div>
            {results.gems.map(g => (
              <div key={g.id} className="gs-row" onClick={() => { onNavigate("currency", g); setOpen(false); setQ(""); }}>
                <span className="gs-row-icon">{g.icon}</span>
                <div className="gs-row-main">
                  <div className="gs-row-name">{highlight(g.name, q)}</div>
                  <div className="gs-row-sub">{g.quality} · {highlight(g.description, q)}</div>
                </div>
                <span className="gs-row-badge" style={{ color: g.color, fontFamily: "'Cinzel',serif", fontSize: ".72rem" }}>{g.baseValue} pc</span>
              </div>
            ))}
          </>}

          {results?.catalog.length > 0 && <>
            <div className="gs-section">📦 CATALOGUE ({results.catalog.length})</div>
            {results.catalog.map(it => {
              const cat = categories.find(c => c.id === it.category);
              return (
                <div key={it.id} className="gs-row" onClick={() => { setOpen(false); setQ(""); }}>
                  <span className="gs-row-icon">{cat?.icon}</span>
                  <div className="gs-row-main">
                    <div className="gs-row-name">{highlight(it.name, q)}</div>
                    <div className="gs-row-sub">{it.subcategory || cat?.name}{it.effects ? ` · ${it.effects}` : ""}</div>
                  </div>
                  <span className="gs-row-badge"><span className="rpill" style={{ background: RC[it.rarity] }}>{it.rarity}</span></span>
                </div>
              );
            })}
          </>}
        </div>
      )}
    </div>
  );
}

// ─── MODALS ───────────────────────────────────────────────────────────────────

function ItemModal({ item, categories, catalog, onSave, onClose }) {
  const blank = { name:"", category:"weapons", subcategory:"", weight:0, price:0, quantity:1, rarity:"commun", effects:"", description:"", equipped:false };
  const [f, setF] = useState(item ? { ...item } : blank);
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));
  const cat = categories.find(c => c.id === f.category);
  return (
    <div className="ov" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="mt">{item ? "✏️ Modifier l'objet" : "⚗️ Ajouter un objet"}</div>
        {!item && catalog.length > 0 && (
          <div className="fgr" style={{ marginBottom: 12 }}>
            <label>IMPORTER DU CATALOGUE</label>
            <select className="fs" onChange={e => { const found = catalog.find(c => c.id === e.target.value); if (found) setF({ ...found, id: undefined, quantity: 1, equipped: false }); }}>
              <option value="">— Choisir dans le catalogue —</option>
              {catalog.map(c => <option key={c.id} value={c.id}>{categories.find(x => x.id === c.category)?.icon} {c.name}</option>)}
            </select>
          </div>
        )}
        <div className="fg">
          <div className="fgr full"><label>NOM</label><input className="fi" value={f.name} onChange={e => set("name", e.target.value)} placeholder="Ex: Épée runique du crépuscule" /></div>
          <div className="fgr"><label>CATÉGORIE</label><select className="fs" value={f.category} onChange={e => set("category", e.target.value)}>{categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}</select></div>
          <div className="fgr"><label>SOUS-CATÉGORIE</label><select className="fs" value={f.subcategory} onChange={e => set("subcategory", e.target.value)}><option value="">— Aucune —</option>{cat?.subcategories.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
          <div className="fgr"><label>POIDS (kg)</label><input className="fi" type="number" step="0.01" min="0" value={f.weight} onChange={e => set("weight", parseFloat(e.target.value)||0)} /></div>
          <div className="fgr"><label>QUANTITÉ</label><input className="fi" type="number" min="1" value={f.quantity} onChange={e => set("quantity", parseInt(e.target.value)||1)} /></div>
          <div className="fgr"><label>PRIX (pc)</label><input className="fi" type="number" min="0" value={f.price} onChange={e => set("price", parseFloat(e.target.value)||0)} /></div>
          <div className="fgr"><label>RARETÉ</label><select className="fs" value={f.rarity} onChange={e => set("rarity", e.target.value)}>{RARITIES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase()+r.slice(1)}</option>)}</select></div>
          <div className="fgr full"><label>EFFETS / PROPRIÉTÉS</label><input className="fi" value={f.effects} onChange={e => set("effects", e.target.value)} placeholder="Ex: +2 attaque, 1d8+FOR" /></div>
          <div className="fgr full"><label>DESCRIPTION</label><textarea className="fa" value={f.description} onChange={e => set("description", e.target.value)} /></div>
          <div className="fgr"><label style={{ display:"flex", alignItems:"center", gap:7 }}><input type="checkbox" checked={f.equipped} onChange={e => set("equipped", e.target.checked)} /> Équipé / En main</label></div>
        </div>
        <div className="ma">
          <button className="btn bg sm" onClick={onClose}>Annuler</button>
          <button className="btn bp" onClick={() => onSave({ ...f, id: item?.id || Date.now() })}>⚡ {item ? "Sauvegarder" : "Ajouter"}</button>
        </div>
      </div>
    </div>
  );
}

function GemModal({ gem, onSave, onClose }) {
  const blank = { id: Date.now().toString(), name:"", icon:"💠", color:"#888", baseValue:100, quality:"commun", description:"", gods:[], usefulFor:[] };
  const [f, setF] = useState(gem ? { ...gem, gods:[...gem.gods], usefulFor:[...gem.usefulFor] } : blank);
  const [gi, setGi] = useState(""); const [ui, setUi] = useState("");
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));
  const addGod = () => { if (gi.trim()) { set("gods", [...f.gods, gi.trim()]); setGi(""); }};
  const addUse = () => { if (ui.trim()) { set("usefulFor", [...f.usefulFor, ui.trim()]); setUi(""); }};
  return (
    <div className="ov" onClick={onClose}>
      <div className="modal am" onClick={e => e.stopPropagation()}>
        <div className="mt">💎 {gem ? "Modifier la gemme" : "Nouvelle gemme"}</div>
        <div className="fg">
          <div className="fgr"><label>ICÔNE</label><input className="fi" value={f.icon} onChange={e => set("icon", e.target.value)} maxLength={4} style={{ fontSize:"1.3rem", textAlign:"center", width:64 }} /></div>
          <div className="fgr"><label>COULEUR</label><div style={{ display:"flex", gap:7, alignItems:"center" }}><input className="fi" value={f.color} onChange={e => set("color", e.target.value)} /><input type="color" value={f.color} onChange={e => set("color", e.target.value)} style={{ width:34, height:34, border:"1px solid var(--gd)", borderRadius:3, padding:2, cursor:"pointer" }} /></div></div>
          <div className="fgr full"><label>NOM</label><input className="fi" value={f.name} onChange={e => set("name", e.target.value)} /></div>
          <div className="fgr"><label>VALEUR (pc)</label><input className="fi" type="number" min="1" value={f.baseValue} onChange={e => set("baseValue", parseInt(e.target.value)||1)} /></div>
          <div className="fgr"><label>QUALITÉ</label><select className="fs" value={f.quality} onChange={e => set("quality", e.target.value)}>{["commun","peu commun","fin","exceptionnel","rare","légendaire"].map(q => <option key={q} value={q}>{q}</option>)}</select></div>
          <div className="fgr full"><label>DESCRIPTION / LORE</label><textarea className="fa" value={f.description} onChange={e => set("description", e.target.value)} /></div>
          <div className="fgr full">
            <label>DIVINITÉS LIÉES</label>
            <div style={{ display:"flex", gap:7, marginBottom:6 }}>
              <input className="fi" style={{ flex:1 }} value={gi} onChange={e => setGi(e.target.value)} onKeyDown={e => e.key==="Enter" && addGod()} placeholder="Ex: Tempus (dieu de la guerre)" />
              <button className="btn bg sm" onClick={addGod}>+ Ajouter</button>
            </div>
            <div>{f.gods.map((g,i) => <span key={i} className="tag tg" style={{ cursor:"pointer" }} onClick={() => set("gods", f.gods.filter((_,j)=>j!==i))}>🏛 {g} ✕</span>)}</div>
          </div>
          <div className="fgr full">
            <label>UTILE POUR</label>
            <div style={{ display:"flex", gap:7, marginBottom:6 }}>
              <input className="fi" style={{ flex:1 }} value={ui} onChange={e => setUi(e.target.value)} onKeyDown={e => e.key==="Enter" && addUse()} placeholder="Ex: Composant pour sorts de feu" />
              <button className="btn bg sm" onClick={addUse}>+ Ajouter</button>
            </div>
            <div>{f.usefulFor.map((u,i) => <span key={i} className="tag tu" style={{ cursor:"pointer" }} onClick={() => set("usefulFor", f.usefulFor.filter((_,j)=>j!==i))}>✦ {u} ✕</span>)}</div>
          </div>
        </div>
        <div className="ma">
          <button className="btn bg sm" onClick={onClose}>Annuler</button>
          <button className="btn ba" onClick={() => onSave({ ...f })}>💾 Sauvegarder</button>
        </div>
      </div>
    </div>
  );
}

function CatalogModal({ item, categories, onSave, onClose }) {
  const blank = { name:"", category:"weapons", subcategory:"", weight:0, price:0, rarity:"commun", effects:"", description:"" };
  const [f, setF] = useState(item ? { ...item } : blank);
  const set = (k,v) => setF(x=>({...x,[k]:v}));
  const cat = categories.find(c => c.id === f.category);
  return (
    <div className="ov" onClick={onClose}>
      <div className="modal am" onClick={e => e.stopPropagation()}>
        <div className="mt">📦 {item ? "Modifier" : "Ajouter au catalogue"}</div>
        <div className="fg">
          <div className="fgr full"><label>NOM</label><input className="fi" value={f.name} onChange={e=>set("name",e.target.value)} /></div>
          <div className="fgr"><label>CATÉGORIE</label><select className="fs" value={f.category} onChange={e=>set("category",e.target.value)}>{categories.map(c=><option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}</select></div>
          <div className="fgr"><label>SOUS-CATÉGORIE</label><select className="fs" value={f.subcategory} onChange={e=>set("subcategory",e.target.value)}><option value="">— Aucune —</option>{cat?.subcategories.map(s=><option key={s} value={s}>{s}</option>)}</select></div>
          <div className="fgr"><label>POIDS (kg)</label><input className="fi" type="number" step="0.01" min="0" value={f.weight} onChange={e=>set("weight",parseFloat(e.target.value)||0)} /></div>
          <div className="fgr"><label>PRIX (pc)</label><input className="fi" type="number" min="0" value={f.price} onChange={e=>set("price",parseFloat(e.target.value)||0)} /></div>
          <div className="fgr"><label>RARETÉ</label><select className="fs" value={f.rarity} onChange={e=>set("rarity",e.target.value)}>{RARITIES.map(r=><option key={r} value={r}>{r.charAt(0).toUpperCase()+r.slice(1)}</option>)}</select></div>
          <div className="fgr full"><label>EFFETS</label><input className="fi" value={f.effects} onChange={e=>set("effects",e.target.value)} /></div>
          <div className="fgr full"><label>DESCRIPTION</label><textarea className="fa" value={f.description} onChange={e=>set("description",e.target.value)} /></div>
        </div>
        <div className="ma">
          <button className="btn bg sm" onClick={onClose}>Annuler</button>
          <button className="btn ba" onClick={() => onSave({ ...f, id: item?.id || "c"+Date.now() })}>💾 Sauvegarder</button>
        </div>
      </div>
    </div>
  );
}

// ─── INVENTORY TAB ────────────────────────────────────────────────────────────

function InventoryTab({ items, setItems, categories, setCategories, catalog, readonly }) {
  const [selCat, setSelCat] = useState(null);
  const [selSub, setSelSub] = useState(null);
  const [exp, setExp] = useState(null);
  const [sel, setSel] = useState(null);
  const [search, setSearch] = useState("");
  const [sortF, setSortF] = useState("name"); const [sortD, setSortD] = useState(1);
  const [filterR, setFilterR] = useState("all");
  const [modal, setModal] = useState(null);
  const MAX_W = 50;

  const filtered = useMemo(() => {
    let arr = items.filter(i => {
      if (selCat && i.category !== selCat) return false;
      if (selSub && i.subcategory !== selSub) return false;
      if (filterR !== "all" && i.rarity !== filterR) return false;
      if (search && ![i.name, i.description, i.effects, i.subcategory, i.rarity].some(s => s?.toLowerCase().includes(search.toLowerCase()))) return false;
      return true;
    });
    arr.sort((a,b) => { const va=a[sortF], vb=b[sortF]; return typeof va==="string"?sortD*va.localeCompare(vb):sortD*(va-vb); });
    return arr;
  }, [items, selCat, selSub, search, filterR, sortF, sortD]);

  const tw = itemsWeight(items).toFixed(2);
  const wPct = Math.min(100, (tw / MAX_W) * 100);

  function doSort(f) { if (sortF===f) setSortD(d=>-d); else { setSortF(f); setSortD(1); }}
  function saveItem(it) { setItems(arr => arr.find(x=>x.id===it.id) ? arr.map(x=>x.id===it.id?it:x) : [...arr,it]); setModal(null); }
  function setQty(id, qty) { setItems(arr => arr.map(i => i.id===id ? {...i, quantity:Math.max(0,qty)} : i)); }

  return (
    <div className="ig">
      <div className="sidebar">
        <div className="panel"><div className="pc">
          <div className="st"><span className="orn">⚜</span> Catégories</div>
          <button className={`cat-btn ${!selCat?"on":""}`} onClick={() => { setSelCat(null); setSelSub(null); }}>
            <span>📜</span> Tout l'inventaire <span className="cc">{items.length}</span>
          </button>
          {categories.map(cat => (
            <div key={cat.id}>
              <button className={`cat-btn ${selCat===cat.id&&!selSub?"on":""} ${exp===cat.id?"exp":""}`}
                onClick={() => { setSelCat(cat.id); setSelSub(null); setExp(e=>e===cat.id?null:cat.id); }}>
                <span>{cat.icon}</span> {cat.name}
                <span className="cc">{items.filter(i=>i.category===cat.id).length}</span>
                <span className="ear">▼</span>
              </button>
              {exp===cat.id && (
                <div className="subl">
                  {cat.subcategories.map(s => (
                    <button key={s} className={`subb ${selSub===s?"on":""}`} onClick={() => { setSelCat(cat.id); setSelSub(s); }}>{s}</button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div></div>

        <div className="panel"><div className="pc">
          <div className="st"><span className="orn">📊</span> Statistiques</div>
          <div className="sbox">
            <div className="srow"><span className="sl">Objets (total)</span><span className="sv">{items.reduce((s,i)=>s+i.quantity,0)}</span></div>
            <div className="srow"><span className="sl">Types distincts</span><span className="sv">{items.length}</span></div>
            <div className="srow"><span className="sl">Poids total</span><span className={`sv ${parseFloat(tw)>MAX_W*.8?"warn":""}`}>{tw} kg</span></div>
            <div className="srow"><span className="sl">Équipés</span><span className="sv">{items.filter(i=>i.equipped).length}</span></div>
          </div>
          <div style={{ marginTop:9 }}>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:".74rem", color:"var(--inkl)" }}>
              <span>Charge portée</span><span>{tw} / {MAX_W} kg</span>
            </div>
            <div className="wt"><div className={`wf ${wPct>80?"warn":""}`} style={{ width:`${wPct}%` }} /></div>
          </div>
        </div></div>
      </div>

      <div className="panel"><div className="pc">
        {readonly && (
          <div className="ibox" style={{ marginBottom:12, background:"rgba(74,16,128,.08)", borderColor:"var(--adml)" }}>
            👑 Vue administrateur — lecture seule. Les modifications sont désactivées pour cet inventaire.
          </div>
        )}
        <div className="toolbar">
          <input className="sinp" value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍  Filtrer cet inventaire…" />
          <select className="fsel" value={filterR} onChange={e=>setFilterR(e.target.value)}>
            <option value="all">Toutes raretés</option>
            {RARITIES.map(r=><option key={r} value={r}>{r.charAt(0).toUpperCase()+r.slice(1)}</option>)}
          </select>
          {!readonly && <>
            <button className="btn bp sm" onClick={() => setModal("add")}>+ Ajouter</button>
            {sel && <>
              <button className="btn bg sm" onClick={() => setModal("edit")}>✏️</button>
              <button className="btn bd sm" onClick={() => { setItems(arr=>arr.filter(i=>i.id!==sel.id)); setSel(null); }}>🗑️</button>
            </>}
          </>}
        </div>

        <div className="ilh">
          <span>OBJET <button className="sbtn" onClick={()=>doSort("name")}>{sortF==="name"?(sortD>0?"▲":"▼"):"⇅"}</button></span>
          <span style={{ textAlign:"right" }}>POIDS <button className="sbtn" onClick={()=>doSort("weight")}>{sortF==="weight"?(sortD>0?"▲":"▼"):"⇅"}</button></span>
          <span style={{ textAlign:"right" }}>PRIX</span>
          <span style={{ textAlign:"center" }}>RARETÉ</span>
          <span style={{ textAlign:"center" }}>QUANTITÉ</span>
          <span style={{ textAlign:"center" }}>ÉTAT</span>
          <span style={{ textAlign:"center" }}>ACTIONS</span>
        </div>

        <div className="scroll">
          {filtered.length===0 && <div className="empty"><div style={{ fontSize:"2rem", marginBottom:7 }}>🎒</div>Aucun objet trouvé.</div>}
          {filtered.map(it => {
            const cat = categories.find(c=>c.id===it.category);
            return (
              <div key={it.id} className={`icard ${sel?.id===it.id?"sel":""} ${it.equipped?"eq":""}`} onClick={() => setSel(s=>s?.id===it.id?null:it)}>
                <div>
                  <div className="iname"><span className="idot" style={{ background:RC[it.rarity] }}/>{cat?.icon} {it.name}</div>
                  <div className="isub">{it.subcategory||cat?.name}</div>
                </div>
                <div className="icell">{(it.weight*it.quantity).toFixed(2)} kg</div>
                <div className="icell">{it.price} pc</div>
                <div style={{ textAlign:"center" }}><span className="rpill" style={{ background:RC[it.rarity] }}>{it.rarity.slice(0,3).toUpperCase()}</span></div>
                {/* QUANTITY EDITOR */}
                <div className="qty-ctrl" onClick={e=>e.stopPropagation()}>
                  {!readonly ? <>
                    <button className="qty-b" onClick={()=>setQty(it.id, it.quantity-1)}>−</button>
                    <input className="qty-inp" type="number" min="0" value={it.quantity}
                      onChange={e=>setQty(it.id, parseInt(e.target.value)||0)}
                      onClick={e=>e.target.select()} />
                    <button className="qty-b" onClick={()=>setQty(it.id, it.quantity+1)}>+</button>
                  </> : <span style={{ fontFamily:"'Cinzel',serif", fontWeight:700, fontSize:".9rem" }}>{it.quantity}</span>}
                </div>
                <div style={{ textAlign:"center" }}>{it.equipped && <span className="eqb">EQ</span>}</div>
                <div style={{ textAlign:"center" }} onClick={e=>e.stopPropagation()}>
                  {!readonly && <button className="btn bg xs" onClick={()=>setItems(arr=>arr.map(x=>x.id===it.id?{...x,equipped:!x.equipped}:x))} title={it.equipped?"Déséquiper":"Équiper"}>{it.equipped?"🔓":"🔒"}</button>}
                </div>
              </div>
            );
          })}
        </div>

        {sel && (
          <div className="dbox">
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
              <div>
                <div className="dtitle">{categories.find(c=>c.id===sel.category)?.icon} {sel.name}</div>
                <span className="rpill" style={{ background:RC[sel.rarity] }}>{sel.rarity.toUpperCase()}</span>
              </div>
              {sel.equipped && <span className="eqb" style={{ fontSize:".76rem" }}>✓ Équipé</span>}
            </div>
            <div className="dgrid">
              <div className="df"><label>POIDS UNIT.</label><p>{sel.weight} kg</p></div>
              <div className="df"><label>POIDS TOTAL</label><p>{(sel.weight*sel.quantity).toFixed(2)} kg</p></div>
              <div className="df"><label>PRIX (pc)</label><p>{sel.price}</p></div>
              <div className="df"><label>QUANTITÉ</label><p style={{ display:"flex", alignItems:"center", gap:6 }}>
                {!readonly ? (
                  <span className="qty-ctrl">
                    <button className="qty-b" onClick={()=>setQty(sel.id,sel.quantity-1)}>−</button>
                    <input className="qty-inp" type="number" min="0" value={sel.quantity} onChange={e=>{ const q=parseInt(e.target.value)||0; setQty(sel.id,q); setSel(s=>({...s,quantity:q})); }} />
                    <button className="qty-b" onClick={()=>setQty(sel.id,sel.quantity+1)}>+</button>
                  </span>
                ) : sel.quantity}
              </p></div>
              <div className="df"><label>CATÉGORIE</label><p>{sel.subcategory||"—"}</p></div>
              {sel.effects && <div className="df" style={{ gridColumn:"1/-1" }}><label>EFFETS</label><div className="ebox">⚡ {sel.effects}</div></div>}
              {sel.description && <div className="df" style={{ gridColumn:"1/-1" }}><label>DESCRIPTION</label><p style={{ fontStyle:"italic" }}>{sel.description}</p></div>}
            </div>
          </div>
        )}
      </div></div>

      {modal==="add" && <ItemModal categories={categories} catalog={catalog} onSave={saveItem} onClose={()=>setModal(null)} />}
      {modal==="edit" && sel && <ItemModal item={sel} categories={categories} catalog={catalog} onSave={it=>{saveItem(it);setSel(it);}} onClose={()=>setModal(null)} />}
    </div>
  );
}

// ─── CURRENCY TAB ─────────────────────────────────────────────────────────────

function CurrencyTab({ wallet, setWallet, gems, setGems, sharedGems, exchange }) {
  const [selGem, setSelGem] = useState(null);
  const [cvAmt, setCvAmt] = useState(1); const [cvFrom, setCvFrom] = useState("gold");
  const [tx, setTx] = useState({});
  const keys = ["platinum","gold","silver","copper"];
  const icons = { platinum:"🪙", gold:"🌕", silver:"⚪", copper:"🟤" };
  const names = { platinum:"Platine (pp)", gold:"Or (po)", silver:"Argent (pa)", copper:"Cuivre (pc)" };
  const cv = convertAll(cvAmt, cvFrom, exchange);
  const totalPc = keys.reduce((s,k) => s+(wallet[k]||0)*exchange[k], 0);
  const gemsVal = sharedGems.reduce((s,g) => s+g.baseValue*(gems[g.id]||0), 0);
  const totalGold = ((totalPc+gemsVal)/exchange.gold).toFixed(1);

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      <div className="wb">
        <div className="wbs">Fortune totale estimée</div>
        <div className="wbt">🏆 {totalGold} pièces d'or</div>
        <div className="wbs" style={{ marginTop:3 }}>{totalPc} pc en monnaie · {gemsVal} pc en gemmes</div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <div className="panel"><div className="pc">
          <div className="st"><span className="orn">💰</span> Bourse & Pièces</div>
          <div style={{ display:"flex", flexDirection:"column", gap:9 }}>
            {keys.map(k => (
              <div key={k} className={`ccard ${k}`}>
                <div className="ci">{icons[k]}</div>
                <div className="cn">{names[k]}</div>
                <div className="ca">{wallet[k]||0}</div>
                <div className="cr">
                  <input className="cinp" type="number" min="1" value={tx[k]??""} onChange={e=>setTx(t=>({...t,[k]:parseInt(e.target.value)||1}))} placeholder="Montant" />
                  <button className="cmi" onClick={()=>setWallet(w=>({...w,[k]:(w[k]||0)+(tx[k]??1)}))}>+ Ajouter</button>
                  <button className="cmi" onClick={()=>setWallet(w=>({...w,[k]:Math.max(0,(w[k]||0)-(tx[k]??1))}))}>− Retirer</button>
                </div>
              </div>
            ))}
          </div>
        </div></div>

        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          <div className="panel"><div className="pc">
            <div className="st"><span className="orn">⚖</span> Convertisseur</div>
            <div className="cvbox">
              <div style={{ display:"flex", gap:9, alignItems:"center", flexWrap:"wrap" }}>
                <input className="fi" type="number" min="1" value={cvAmt} onChange={e=>setCvAmt(parseFloat(e.target.value)||0)} style={{ width:85, textAlign:"center" }} />
                <select className="fs" value={cvFrom} onChange={e=>setCvFrom(e.target.value)}>
                  {keys.map(k=><option key={k} value={k}>{names[k]}</option>)}
                </select>
              </div>
              <div className="cvres">
                <strong>{cvAmt} {names[cvFrom]}</strong> =<br/>
                {cv.pp>0&&<span><strong>{cv.pp}</strong> pp </span>}
                {cv.po>0&&<span><strong>{cv.po}</strong> po </span>}
                {cv.pa>0&&<span><strong>{cv.pa}</strong> pa </span>}
                <strong>{cv.pc}</strong> pc<br/>
                <span style={{ fontSize:".8rem", color:"var(--inkl)", fontStyle:"italic" }}>Soit {cv.totalCopper} pc au total</span>
              </div>
              <div style={{ marginTop:9, fontSize:".76rem", color:"var(--inkl)", fontStyle:"italic", lineHeight:1.8 }}>
                💡 1pp={exchange.platinum}pc · 1po={exchange.gold}pc · 1pa={exchange.silver}pc
              </div>
              <div className="qg">
                <button className="btn bg sm" onClick={()=>setWallet(w=>({...w,gold:Math.max(0,(w.gold||0)-1),silver:(w.silver||0)+10}))}>1 po → 10 pa</button>
                <button className="btn bg sm" onClick={()=>setWallet(w=>({...w,silver:Math.max(0,(w.silver||0)-1),copper:(w.copper||0)+10}))}>1 pa → 10 pc</button>
                <button className="btn bg sm" onClick={()=>{if((wallet.silver||0)>=10)setWallet(w=>({...w,silver:(w.silver||0)-10,gold:(w.gold||0)+1}));}}>10 pa → 1 po</button>
                <button className="btn bg sm" onClick={()=>{if((wallet.gold||0)>=10)setWallet(w=>({...w,gold:(w.gold||0)-10,platinum:(w.platinum||0)+1}));}}>10 po → 1 pp</button>
              </div>
            </div>
          </div></div>

          <div className="panel"><div className="pc">
            <div className="st"><span className="orn">💎</span> Gemmes & Joyaux</div>
            <div className="gg">
              {sharedGems.map(g => (
                <div key={g.id} className={`gcard ${selGem?.id===g.id?"sel":""}`} onClick={()=>setSelGem(x=>x?.id===g.id?null:g)}>
                  <div style={{ fontSize:"1.7rem" }}>{g.icon}</div>
                  <div style={{ fontFamily:"'Cinzel',serif", fontSize:".72rem", fontWeight:700, color:"var(--inkl)" }}>{g.name}</div>
                  <div style={{ fontSize:".76rem", color:g.color, margin:"2px 0" }}>{g.baseValue} pc</div>
                  <div style={{ fontSize:".66rem", color:"var(--inkl)", fontStyle:"italic" }}>{g.quality}</div>
                  <div className="qty-ctrl" style={{ marginTop:6 }} onClick={e=>e.stopPropagation()}>
                    <button className="qty-b" onClick={()=>setGems(x=>({...x,[g.id]:Math.max(0,(x[g.id]||0)-1)}))}>−</button>
                    <input className="qty-inp" type="number" min="0" value={gems[g.id]||0} onChange={e=>setGems(x=>({...x,[g.id]:parseInt(e.target.value)||0}))} />
                    <button className="qty-b" onClick={()=>setGems(x=>({...x,[g.id]:(x[g.id]||0)+1}))}>+</button>
                  </div>
                </div>
              ))}
            </div>
            {selGem && (
              <div className="gdet">
                <div className="gdh">
                  <span style={{ fontSize:"2.2rem" }}>{selGem.icon}</span>
                  <div>
                    <div style={{ fontFamily:"'Cinzel',serif", fontSize:"1.05rem", fontWeight:700 }}>{selGem.name}</div>
                    <div style={{ fontSize:".8rem", color:"var(--inkl)", fontStyle:"italic" }}>Qualité : <strong>{selGem.quality}</strong> · <strong style={{ color:selGem.color }}>{selGem.baseValue} pc</strong></div>
                  </div>
                  <button onClick={()=>setSelGem(null)} style={{ marginLeft:"auto", background:"none", border:"none", cursor:"pointer", fontSize:"1rem", color:"var(--inkl)" }}>✕</button>
                </div>
                <div className="gdd">✦ {selGem.description}</div>
                <div className="gdb">
                  <div className="gds"><label>⚡ DIVINITÉS LIÉES</label><div>{selGem.gods.map((g,i)=><span key={i} className="tag tg">🏛 {g}</span>)}</div></div>
                  <div className="gds"><label>🔮 UTILE POUR</label><div>{selGem.usefulFor.map((u,i)=><span key={i} className="tag tu">✦ {u}</span>)}</div></div>
                </div>
              </div>
            )}
            {Object.values(gems).some(v=>v>0) && (
              <div style={{ marginTop:10, padding:"8px 12px", background:"rgba(139,105,20,.1)", border:"1px solid var(--gd)", borderRadius:4, fontSize:".85rem", color:"var(--inkl)", fontStyle:"italic" }}>
                💎 Valeur totale : <strong style={{ color:"var(--ink)", fontStyle:"normal" }}>{gemsVal} pc</strong> ≈ <strong style={{ color:"var(--ink)", fontStyle:"normal" }}>{(gemsVal/exchange.gold).toFixed(1)} po</strong>
              </div>
            )}
          </div></div>
        </div>
      </div>
    </div>
  );
}

// ─── ADMIN TAB ────────────────────────────────────────────────────────────────

function AdminTab({ gems, setGems, categories, setCategories, exchange, setExchange, catalog, setCatalog, users, setUsers, playerData, setPlayerData }) {
  const [sec, setSec] = useState("players");
  const [modal, setModal] = useState(null);
  const [editT, setEditT] = useState(null);
  const [viewUid, setViewUid] = useState(null);
  const [ncf, setNcf] = useState({ name:"", icon:"📦", subcategories:[] });
  const [nsi, setNsi] = useState("");

  function toggleRole(uid) { setUsers(us=>us.map(u=>u.uid===uid?{...u,role:u.role==="admin"?"joueur":"admin"}:u)); }
  function saveGem(g) { setGems(gs=>gs.find(x=>x.id===g.id)?gs.map(x=>x.id===g.id?g:x):[...gs,g]); setModal(null); }
  function saveCat(it) { setCatalog(c=>c.find(x=>x.id===it.id)?c.map(x=>x.id===it.id?it:x):[...c,it]); setModal(null); }

  const sections = [
    { id:"players", l:"👥 Joueurs" }, { id:"playerinv", l:"🎒 Inventaires" },
    { id:"gems", l:"💎 Gemmes" }, { id:"catalog", l:"📦 Catalogue" },
    { id:"categories", l:"🗂️ Catégories" }, { id:"exchange", l:"💱 Devises" },
  ];

  const viewedUser = viewUid ? users.find(u=>u.uid===viewUid) : null;
  const viewedPD = viewUid ? playerData[viewUid] : null;

  return (
    <div>
      <div className="admb"><span style={{ fontSize:"1.7rem" }}>👑</span>
        <div><div className="admt">PANNEAU D'ADMINISTRATION</div>
          <div style={{ fontSize:".76rem", color:"#a065e0", marginTop:2 }}>Modifications partagées avec tous les joueurs.</div>
        </div>
      </div>
      <div className="admss">
        {sections.map(s=><button key={s.id} className={`btn ${sec===s.id?"ba":"bg"} sm`} onClick={()=>setSec(s.id)}>{s.l}</button>)}
      </div>

      {/* ── PLAYERS ── */}
      {sec==="players" && (
        <div className="panel ap"><div className="pc">
          <div className="st at"><span className="orn">👥</span> Gestion des joueurs</div>
          <div className="ibox" style={{ marginBottom:12 }}>
            Le premier compte inscrit est admin automatiquement. Promouvez/rétrogradez les joueurs ici.
          </div>
          <table className="ut">
            <thead><tr><th>AVATAR</th><th>NOM</th><th>EMAIL</th><th>RÔLE</th><th>ACTIONS</th></tr></thead>
            <tbody>
              {users.map(u=>(
                <tr key={u.uid}>
                  <td style={{ fontSize:"1.4rem", textAlign:"center" }}>{u.avatar}</td>
                  <td style={{ fontWeight:600 }}>{u.displayName}</td>
                  <td style={{ color:"var(--inkl)", fontSize:".83rem" }}>{u.email}</td>
                  <td><span className={`urb ${u.role}`}>{u.role==="admin"?"👑 Admin":"⚔️ Joueur"}</span></td>
                  <td><button className={`btn xs ${u.role==="admin"?"bd":"ba"}`} onClick={()=>toggleRole(u.uid)}>{u.role==="admin"?"⬇ Rétrograder":"⬆ Promouvoir admin"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {/* ── PLAYER INVENTORIES ── */}
      {sec==="playerinv" && (
        <div>
          <div className="pv-grid">
            {users.map(u=>{
              const pd = playerData[u.uid];
              const totalItems = pd?.items.reduce((s,i)=>s+i.quantity,0)||0;
              const totalW = pd?.items ? itemsWeight(pd.items).toFixed(1) : 0;
              return (
                <div key={u.uid} className={`pv-card ${viewUid===u.uid?"active":""}`} onClick={()=>setViewUid(v=>v===u.uid?null:u.uid)}>
                  <div className="pv-av">{u.avatar}</div>
                  <div className="pv-name">{u.displayName}</div>
                  <div className="pv-stats">{totalItems} objets · {totalW} kg</div>
                  <div style={{ marginTop:5 }}><span className={`urb ${u.role}`}>{u.role==="admin"?"👑":"⚔️"} {u.role}</span></div>
                </div>
              );
            })}
          </div>
          {viewedUser && viewedPD && (
            <div>
              <div style={{ fontFamily:"'Cinzel',serif", fontSize:".85rem", fontWeight:700, color:"var(--adml)", marginBottom:10 }}>
                {viewedUser.avatar} Inventaire de {viewedUser.displayName} — vue admin (lecture seule)
              </div>
              <InventoryTab
                items={viewedPD.items}
                setItems={()=>{}}
                categories={categories}
                setCategories={()=>{}}
                catalog={catalog}
                readonly={true}
              />
            </div>
          )}
          {!viewUid && <div className="empty">👆 Cliquez sur un personnage pour voir son inventaire</div>}
        </div>
      )}

      {/* ── GEMS ── */}
      {sec==="gems" && (
        <div className="panel ap"><div className="pc">
          <div className="st at"><span className="orn">💎</span> Gemmes & Joyaux</div>
          <div style={{ marginBottom:12 }}><button className="btn ba sm" onClick={()=>{setEditT(null);setModal("gem");}}>+ Nouvelle gemme</button></div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:11 }}>
            {gems.map(g=>(
              <div key={g.id} style={{ background:"rgba(74,16,128,.06)", border:"1px solid var(--adml)", borderRadius:4, padding:13 }}>
                <div style={{ display:"flex", alignItems:"center", gap:9, marginBottom:7 }}>
                  <span style={{ fontSize:"1.7rem" }}>{g.icon}</span>
                  <div>
                    <div style={{ fontFamily:"'Cinzel',serif", fontWeight:700, fontSize:".88rem" }}>{g.name}</div>
                    <div style={{ fontSize:".76rem", color:g.color, fontWeight:600 }}>{g.baseValue} pc · {g.quality}</div>
                  </div>
                </div>
                <div style={{ fontSize:".78rem", color:"var(--inkl)", fontStyle:"italic", marginBottom:7, lineHeight:1.4 }}>{g.description}</div>
                <div style={{ marginBottom:6 }}>
                  <div style={{ fontFamily:"'Cinzel',serif", fontSize:".63rem", color:"var(--adml)", letterSpacing:".08em", marginBottom:4 }}>DIVINITÉS</div>
                  {g.gods.map((x,i)=><span key={i} className="tag tg" style={{ fontSize:".7rem" }}>🏛 {x}</span>)}
                </div>
                <div style={{ marginBottom:9 }}>
                  <div style={{ fontFamily:"'Cinzel',serif", fontSize:".63rem", color:"var(--adml)", letterSpacing:".08em", marginBottom:4 }}>USAGES</div>
                  {g.usefulFor.map((x,i)=><span key={i} className="tag tu" style={{ fontSize:".7rem" }}>✦ {x}</span>)}
                </div>
                <div style={{ display:"flex", gap:5 }}>
                  <button className="btn ba xs" onClick={()=>{setEditT(g);setModal("gem");}}>✏️ Modifier</button>
                  <button className="btn bd xs" onClick={()=>setGems(gs=>gs.filter(x=>x.id!==g.id))}>🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div></div>
      )}

      {/* ── CATALOG ── */}
      {sec==="catalog" && (
        <div className="panel ap"><div className="pc">
          <div className="st at"><span className="orn">📦</span> Catalogue d'objets</div>
          <div style={{ marginBottom:12 }}><button className="btn ba sm" onClick={()=>{setEditT(null);setModal("cat");}}>+ Ajouter</button></div>
          <table className="ct">
            <thead><tr><th>NOM</th><th>CATÉGORIE</th><th>POIDS</th><th>PRIX</th><th>RARETÉ</th><th>EFFETS</th><th>ACTIONS</th></tr></thead>
            <tbody>
              {catalog.map(it=>{
                const cat=categories.find(c=>c.id===it.category);
                return (
                  <tr key={it.id}>
                    <td style={{ fontWeight:600 }}>{it.name}</td>
                    <td>{cat?.icon} {cat?.name}</td>
                    <td>{it.weight} kg</td>
                    <td>{it.price} pc</td>
                    <td><span className="rpill" style={{ background:RC[it.rarity] }}>{it.rarity}</span></td>
                    <td style={{ color:"var(--inkl)", fontStyle:"italic", fontSize:".82rem" }}>{it.effects||"—"}</td>
                    <td style={{ display:"flex", gap:5 }}>
                      <button className="btn ba xs" onClick={()=>{setEditT(it);setModal("cat");}}>✏️</button>
                      <button className="btn bd xs" onClick={()=>setCatalog(c=>c.filter(x=>x.id!==it.id))}>🗑️</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div></div>
      )}

      {/* ── CATEGORIES ── */}
      {sec==="categories" && (
        <div className="panel ap"><div className="pc">
          <div className="st at"><span className="orn">🗂️</span> Catégories & Sous-catégories</div>
          <div style={{ background:"rgba(74,16,128,.07)", border:"1px solid var(--adml)", borderRadius:4, padding:13, marginBottom:14 }}>
            <div style={{ fontFamily:"'Cinzel',serif", fontSize:".78rem", fontWeight:700, color:"var(--adml)", marginBottom:9 }}>NOUVELLE CATÉGORIE</div>
            <div style={{ display:"flex", gap:9, marginBottom:9, flexWrap:"wrap" }}>
              <input className="fi" style={{ width:58, textAlign:"center", fontSize:"1.2rem" }} value={ncf.icon} onChange={e=>setNcf(f=>({...f,icon:e.target.value}))} maxLength={4} />
              <input className="fi" style={{ flex:1 }} value={ncf.name} onChange={e=>setNcf(f=>({...f,name:e.target.value}))} placeholder="Nom de la catégorie…" />
            </div>
            <div style={{ display:"flex", gap:8, marginBottom:8 }}>
              <input className="fi" style={{ flex:1 }} value={nsi} onChange={e=>setNsi(e.target.value)} onKeyDown={e=>{ if(e.key==="Enter"&&nsi.trim()){setNcf(f=>({...f,subcategories:[...f.subcategories,nsi.trim()]}));setNsi("");}}} placeholder="Ajouter sous-catégorie…" />
              <button className="btn bg sm" onClick={()=>{if(nsi.trim()){setNcf(f=>({...f,subcategories:[...f.subcategories,nsi.trim()]}));setNsi("");}}}>+ Ajouter</button>
            </div>
            {ncf.subcategories.map((s,i)=><span key={i} className="sub-chip">{s}<button onClick={()=>setNcf(f=>({...f,subcategories:f.subcategories.filter((_,j)=>j!==i)}))}>✕</button></span>)}
            <div style={{ marginTop:10 }}>
              <button className="btn ba sm" disabled={!ncf.name.trim()} onClick={()=>{setCategories(c=>[...c,{id:Date.now().toString(),...ncf}]);setNcf({name:"",icon:"📦",subcategories:[]});}}>✅ Créer</button>
            </div>
          </div>
          {categories.map(cat=>{
            const [si, setSi] = useState("");
            return (
              <div key={cat.id} style={{ background:"rgba(44,24,16,.05)", border:"1px solid var(--gd)", borderRadius:4, padding:12, marginBottom:8 }}>
                <div style={{ display:"flex", alignItems:"center", gap:9, marginBottom:8 }}>
                  <span style={{ fontSize:"1.3rem" }}>{cat.icon}</span>
                  <span style={{ fontFamily:"'Cinzel',serif", fontWeight:700, fontSize:".88rem", flex:1 }}>{cat.name}</span>
                  <button className="btn bd xs" onClick={()=>setCategories(c=>c.filter(x=>x.id!==cat.id))}>🗑️ Supprimer</button>
                </div>
                <div style={{ marginBottom:8 }}>
                  {cat.subcategories.map(s=><span key={s} className="sub-chip">{s}<button onClick={()=>setCategories(c=>c.map(x=>x.id===cat.id?{...x,subcategories:x.subcategories.filter(y=>y!==s)}:x))}>✕</button></span>)}
                </div>
                <div style={{ display:"flex", gap:7 }}>
                  <input className="fi" style={{ flex:1 }} value={si} onChange={e=>setSi(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&si.trim()){setCategories(c=>c.map(x=>x.id===cat.id?{...x,subcategories:[...x.subcategories,si.trim()]}:x));setSi("");}}} placeholder="Nouvelle sous-catégorie…" />
                  <button className="btn bg sm" onClick={()=>{if(si.trim()){setCategories(c=>c.map(x=>x.id===cat.id?{...x,subcategories:[...x.subcategories,si.trim()]}:x));setSi("");}}}>+ Ajouter</button>
                </div>
              </div>
            );
          })}
        </div></div>
      )}

      {/* ── EXCHANGE ── */}
      {sec==="exchange" && (
        <div className="panel ap"><div className="pc">
          <div className="st at"><span className="orn">💱</span> Taux de change</div>
          <div className="ibox" style={{ marginBottom:12 }}>Valeur de chaque devise en pièces de cuivre (pc). Le cuivre est la devise de base.</div>
          <div style={{ background:"rgba(44,24,16,.06)", border:"1px solid var(--gd)", borderRadius:4 }}>
            {[{k:"platinum",l:"🪙 Platine (pp)"},{k:"gold",l:"🌕 Or (po)"},{k:"silver",l:"⚪ Argent (pa)"},{k:"copper",l:"🟤 Cuivre (pc)"}].map(({k,l})=>(
              <div key={k} className="exrow">
                <span style={{ fontSize:"1.1rem", width:28, textAlign:"center" }}>{l.split(" ")[0]}</span>
                <span style={{ fontFamily:"'Cinzel',serif", fontSize:".83rem", fontWeight:600, flex:1 }}>{l.split(" ").slice(1).join(" ")}</span>
                <span style={{ fontSize:".76rem", color:"var(--inkl)" }}>= </span>
                <input className="exinp" type="number" min="1" value={exchange[k]} onChange={e=>setExchange(x=>({...x,[k]:parseInt(e.target.value)||1}))} disabled={k==="copper"} />
                <span style={{ fontSize:".76rem", color:"var(--inkl)" }}> pc</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop:10, padding:"8px 12px", background:"rgba(139,105,20,.08)", border:"1px solid var(--gd)", borderRadius:4, fontSize:".8rem", color:"var(--inkl)", fontStyle:"italic" }}>
            📜 Taux actuels : 1pp={exchange.platinum}pc · 1po={exchange.gold}pc · 1pa={exchange.silver}pc · 1pc=1pc
          </div>
        </div></div>
      )}

      {modal==="gem" && <GemModal gem={editT||undefined} onSave={saveGem} onClose={()=>setModal(null)} />}
      {modal==="cat" && <CatalogModal item={editT||undefined} categories={categories} onSave={saveCat} onClose={()=>setModal(null)} />}
    </div>
  );
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────

function LoginScreen({ onLogin }) {
  return (
    <div className="login-wrap">
      <div style={{ textAlign:"center" }}>
        <div style={{ fontFamily:"Cinzel,serif", fontSize:"2.6rem", fontWeight:900, color:"var(--gl)", textShadow:"2px 2px 8px rgba(0,0,0,.8),0 0 40px rgba(201,162,39,.4)", letterSpacing:".14em" }}>⚜ Codex de l'Aventurier ⚜</div>
        <div style={{ fontFamily:"Cinzel,serif", fontSize:".8rem", color:"var(--pdk)", letterSpacing:".28em", marginTop:5, opacity:.7 }}>✦ Gestionnaire d'Inventaire pour Jeux de Rôle ✦</div>
      </div>
      <div className="login-box">
        <div className="login-t">🔐 Connexion</div>
        <div className="login-s">Choisissez votre personnage pour cette démonstration</div>
        <div className="ldiv" />
        {MOCK_USERS.map(u=>(
          <button key={u.uid} className="ubtn" onClick={()=>onLogin(u)}>
            <span style={{ fontSize:"1.3rem" }}>{u.avatar}</span>
            <div style={{ flex:1, textAlign:"left" }}>
              <div style={{ fontWeight:700 }}>{u.displayName}</div>
              <div style={{ fontSize:".72rem", color:"var(--inkl)", fontFamily:"'Crimson Text',serif", fontWeight:400 }}>{u.email}</div>
            </div>
            <span className={`rbadge ${u.role}`}>{u.role==="admin"?"👑 Admin":"⚔️ Joueur"}</span>
          </button>
        ))}
        <div style={{ marginTop:13, fontSize:".74rem", color:"var(--inkl)", fontStyle:"italic", textAlign:"center" }}>En production, connexion via Google Auth (Firebase)</div>
      </div>
    </div>
  );
}

// ─── APP ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("inventory");

  // Shared / admin data
  const [gems, setGems]         = useState(DEFAULT_GEMS);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [exchange, setExchange] = useState(DEFAULT_EXCHANGE);
  const [catalog, setCatalog]   = useState(DEFAULT_CATALOG);
  const [users, setUsers]       = useState(MOCK_USERS);

  // Per-player data
  const [playerData, setPlayerData] = useState(INIT_PLAYER_DATA);
  function updatePD(uid, patch) { setPlayerData(d=>({...d,[uid]:{...d[uid],...patch}})); }

  const curUser = users.find(u=>u.uid===user?.uid)||user;
  const isAdmin = curUser?.role==="admin";
  const pd = playerData[curUser?.uid] || { items:[], wallet:{ platinum:0,gold:0,silver:0,copper:0 }, gems:{} };

  function navigate(to, item) {
    setTab(to);
    // Future: scroll to item
  }

  if (!user) return <><style>{S}</style><LoginScreen onLogin={u=>{setUser(u);setTab("inventory");}}/></>;

  return (
    <>
      <style>{S}</style>
      <div className="wrap">
        <div className="hdr">
          <div className="hdr-t"><span className="orn">⚜</span>Codex de l'Aventurier<span className="orn">⚜</span></div>
          <div className="hdr-s">✦ Gestionnaire d'Inventaire pour Jeux de Rôle ✦</div>
        </div>

        {/* USER BAR */}
        <div className="ubar">
          <div className="ubadge">
            <span>{curUser.avatar}</span>
            <span>{curUser.displayName}</span>
            <span className={`rbadge ${curUser.role}`}>{curUser.role==="admin"?"👑 Admin":"⚔️ Joueur"}</span>
          </div>
          <button className="btn bg sm" onClick={()=>setUser(null)}>🚪 Déconnexion</button>
        </div>

        {/* GLOBAL SEARCH */}
        <div style={{ marginBottom:14 }}>
          <GlobalSearch
            items={pd.items}
            catalog={catalog}
            gems={gems}
            categories={categories}
            exchange={exchange}
            onNavigate={navigate}
          />
        </div>

        {/* TABS */}
        <div className="tabs">
          <button className={`tab ${tab==="inventory"?"on":""}`} onClick={()=>setTab("inventory")}>🎒 Inventaire</button>
          <button className={`tab ${tab==="currency"?"on":""}`} onClick={()=>setTab("currency")}>💰 Finances & Trésors</button>
          {isAdmin && <button className={`tab at ${tab==="admin"?"on":""}`} onClick={()=>setTab("admin")}>👑 Administration</button>}
        </div>

        {tab==="inventory" && (
          <InventoryTab
            items={pd.items}
            setItems={v=>updatePD(curUser.uid,{items:v})}
            categories={categories}
            setCategories={setCategories}
            catalog={catalog}
            readonly={false}
          />
        )}
        {tab==="currency" && (
          <CurrencyTab
            wallet={pd.wallet}
            setWallet={v=>updatePD(curUser.uid,{wallet:v})}
            gems={pd.gems}
            setGems={v=>updatePD(curUser.uid,{gems:v})}
            sharedGems={gems}
            exchange={exchange}
          />
        )}
        {tab==="admin" && isAdmin && (
          <AdminTab
            gems={gems} setGems={setGems}
            categories={categories} setCategories={setCategories}
            exchange={exchange} setExchange={setExchange}
            catalog={catalog} setCatalog={setCatalog}
            users={users} setUsers={setUsers}
            playerData={playerData} setPlayerData={setPlayerData}
          />
        )}
      </div>
    </>
  );
}
