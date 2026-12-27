const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');const first=html.match(/<script>([\s\S]*?)<\/script>/);assert(first);const box={module:{exports:{}}};vm.runInNewContext(first[1],box);const {Game,W,H,DIR}=box.module.exports;
const blank=()=>{let g=new Game(123);g.grid=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>x===0||y===0||x===W-1||y===H-1?1:0));g.enemies=[];g.player.x=3;g.player.y=3;g.player.range=4;g.exit={x:11,y:7,visible:false};return g;};
let g=blank();g.grid[3][4]=1;assert.equal(g.movePlayer('right'),false);g.grid[3][4]=0;assert.equal(g.movePlayer('right'),true);assert.equal(g.player.x,4);
g=blank();g.player.x=2;g.grid[3][4]=2;g.grid[3][5]=2;assert(g.placeBomb());g.player.x=1;g.player.y=1;g.tick(2300);assert.equal(g.grid[3][4],0);assert.equal(g.grid[3][5],2);assert(!g.flames.has('5,3'));
g=blank();g.player.x=2;g.player.capacity=2;assert(g.placeBomb());g.player.x=4;assert(g.placeBomb());g.bombs[1].fuse=9999;g.player.x=1;g.player.y=1;g.tick(2300);assert.equal(g.bombs.length,0);assert(g.flames.has('7,3'));
g=blank();g.placeBomb();g.tick(2300);assert.equal(g.lives,2);g.tick(40);assert.equal(g.lives,2);assert.equal(g.player.x,1);
g=blank();g.pickups.set('4,3','range');g.movePlayer('right');assert.equal(g.player.range,5);
g=blank();g.exit={x:4,y:3,visible:true};g.enemies=[{x:10,y:7,prevX:10,prevY:7,moveAt:1e6}];g.movePlayer('right');assert.equal(g.level,1);g.enemies=[];g.checkExit();assert.equal(g.level,2);
for(let seed=1;seed<100;seed++){g=new Game(seed);assert.equal(g.grid[1][1],0);assert.equal(g.grid[1][2],0);assert.equal(g.grid[2][1],0);assert.equal(g.grid[g.exit.y][g.exit.x],2);assert(g.enemies.length>=3);assert(g.enemies.every(e=>g.grid[e.y][e.x]===0));}
console.log('Engine: collision, blasts, chains, lives, upgrades, exit and 99 generated arenas passed.');
