const Music = new Audio();
const SFX = new Audio();
const ctx = new (window.AudioContext || window.webkitAudioContext)();
HTMLElement.prototype.AddPosition = function(x,y){
	this.posx = (this.posx || 0) + x;
	this.posy = (this.posy || 0) + y;
	this.style.transform = `translate(${this.posx}px,${this.posy}px)`;
}

async function PlayAudio(src, pitch = 0) {
  if (ctx.state === "suspended") { await ctx.resume();}
  const res = await fetch(src);
  const arrayBuffer = await res.arrayBuffer();
  const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
  const source = ctx.createBufferSource();
  source.buffer = audioBuffer;
  source.detune.value = pitch * 100;
  source.connect(ctx.destination);
  source.start();
  return source;
}

Array.prototype.pushRandom = function (min, max, repeating = true) {
    let pick = Random(min, max);
    if (repeating == false) {
        while (pick == this[this.length - 1]) {
            pick = Random(min, max);
        }
        this.push(pick);
    }
    else { this.push(pick); }
    return this;
};

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function waitUntil(Condition) {
    while (!Condition()) {
        await wait(100);
    }
    return true;
}


for (let i = 0; i < 9; i++) {
    const box = document.createElement("div");
    box.id = "box";
    box.onclick = () => patternclick();
    box.dataset.box_id = i + 1;
    const container = document.getElementById("container")
    container.appendChild(box);
}

function progress_bar (value) 
{   const prog = document.getElementById("prog");
    prog.style.width = `${value}%`;
}

let progr = 0;

const boxes = document.querySelectorAll("#box");
const counter = document.getElementById("Counter");
const Round = document.getElementById("Round_num");
for (const box of boxes) { box.style.pointerEvents = "none"; }
let rainbow = false;
let unrhythm = false;
let moving = false;
let repeating = false;
let cur = -1;
let pick = 0;
let pattern = [];
let ur_pattern = [];
pattern.push(Random(1, 9));
function memorizer() {
    const btn = event.currentTarget;
    btn.Effect_Ripple();
    async function main() {
        let random_color = `rgb(220,${Random(0,225)},${Random(0,225)})`;
        counter.classList.add("active");
       
        ur_pattern = [];
        while (true) {
            document.documentElement.style.setProperty("--color", random_color);

            for (const box of boxes) { box.style.pointerEvents = "none"; }
            pattern.pushRandom(1, 9, repeating);
            const btn = document.getElementById("start_btn");
            btn.style.visibility = "hidden";
            console.log("START");
            document.documentElement.style.setProperty("--progress_color"," rgb(203, 126, 74)");

            for (let i = 0; i < pattern.length+1; i++) {
                
                progress_bar((i/pattern.length)*100);
                if(unrhythm == true){await wait(Random(300,500) - (pattern.length*20));}
                else if(pattern.length<20){await wait(500 - (pattern.length*20));}
                else{await wait(50);}

                for (const obj of boxes) {
                    if (obj.dataset.box_id == pattern[i]) {
                        if(rainbow == true){document.documentElement.style.setProperty("--color", `rgb(${Random(104,170)},${Random(104,170)},${Random(104,170)})`);}
                        if(moving == true){obj.AddPosition(Random(-20,20),Random(-20,20));}
                        obj.classList.add("show");
                        PlayAudio("sfx/Note1.mp3",i);
                        setTimeout(() => {
                            obj.classList.remove("show");
                        }, 300)
                    }
                    
                }
            }
            await wait(100);
            for (const box of boxes) { box.style.pointerEvents = "auto"; }
            document.documentElement.style.setProperty("--progress_color"," rgb(106, 127, 210)");
            while (ur_pattern.length < pattern.length) {
                if (pattern[cur] != ur_pattern[cur]){failed(); await wait(200); return;}
                await wait(100);
            }
            if (pattern[pattern.length - 1] != ur_pattern[ur_pattern.length - 1]) {failed(); await wait(200); return;}
            await wait(100);
            PlayAudio("sfx/level_complete.mp3",pattern.length/2);
            const test = document.getElementById("container");
            test.Effect_Ripple();
            for (let i = 1; i <= 9;i++)
            {
                showbox(i,"rgba(168, 168, 168, 0.21)");
                await wait (50);
            }
            cur = -1;
            ur_pattern = [];
            await wait(250);
        }



    }
    main();


}

function failed() {
    async function main() {
        for (const box of boxes) { box.style.pointerEvents = "none"; }
        PlayAudio("sfx/failed.mp3", 0);
        for (let i = 3; i > 0; i--) { showbox(pattern[cur], "rgb(138, 26, 26)"); await wait(500); }
        reset();
    }
    main();

}




function showbox(id,color)
{
    for (const obj of boxes) {
        if (obj.dataset.box_id == id) {
            document.documentElement.style.setProperty("--color", `${color}`);
            obj.classList.add("show");
            setTimeout(() => {
                obj.classList.remove("show");
            }, 300);
        }

    }

}
function reset() {
    counter.classList.remove("active");
    prog.style.width = "0%";
    const btn = document.getElementById("start_btn");
    for (const box of boxes) { 
        box.posx = 0;
        box.posy = 0;
        box.style.pointerEvents = "none";

    }
    btn.style.visibility = "visible";
    cur = -1;
    ur_pattern = [];
    pattern = [];
    pattern.push(Random(1, 9));
}

function Random(min, max) {
    const low = Math.ceil(min);
    const high = Math.floor(max);
    return Math.floor(Math.random() * (high - low + 1)) + low;
}


function patternclick() {
    progress_bar(100 - ((ur_pattern.length+1)/pattern.length)*100);
    console.log(100 - ((ur_pattern.length+1)/pattern.length)*100);
    PlayAudio("sfx/Note1.mp3",cur+1)
    console.log("clicked");
    const box = event.currentTarget;
    box.classList.add("box_clicked");
    cur++;
    console.log(pattern[cur])
    ur_pattern.push(box.dataset.box_id)
    console.log(ur_pattern);
    
    setTimeout(() => {
        box.classList.remove("box_clicked");

    }, 300);
}
setInterval(() => {
    const debug = document.getElementById("a");
    const b = document.getElementById("b");
    debug.textContent = `System | ${pattern}`;
    if (ur_pattern.length > -1) { b.textContent = `Yours . .| ${ur_pattern}`; }
    Round.textContent = `Level ${pattern.length-1}`;





}, 16);


function SayDialogue(text, speed) {
    async function main() {
        let str = "";
        const dial = document.getElementById("dialogue_text");
        for (const i of text) {
            str += i;
            dial.textContent = str;
            await wait(speed);
        }
    }
    main();
}

PlayMusic("Musaic/Luminous Memory.mp3",0.3);
function PlayMusic(src,volume){
    Music.volume = volume;
    Music.currentTime = 0;
    Music.src = src;
    Music.play();
}
setInterval(() => {
    if (pattern.length > 1){
        const dialogues = [
            ["Azusa", "Nein Nein nein nein Nein nein"],
            ["Koharu", ". . . . . . . . . . . / / / / /"],
            ["Mari", "I wish you a good good luck ! !"],
            ["Akane", `${pattern} . . .`],
            ["Neru", "Tsk . .  Arent you taking so long ? its really not that hard"],
            ["Natsu", "I want Ice Cream, Crepe, Ice Cream and CreamPie"],
            ["Serika", "HUH ! ? Me? Watching you play? I-I would never do such thing ! !"],
            ["Azusa", "Mexicans are like cats , they like jumping over the fence"],
            ["Kirino", "Im Positive that you can do it ! ! , i wish i coud help you"],
            ["Akane", `i knew alot of things for starters tile ${pattern[pattern.length - 1]} is the last one`],
            ["Serika", "Who neeeds Ai if you can do something awesome like this"],
            ["Natsu","lingang guli guli guli gwacha lingangu lingagu , lingang guli guli guli gwacha . . . ."],
            ["Azusa","Turip Ip Ip , Ip Ip Ip Tur wipip turipip ip ip"],
            ["Koharu","Osi Barabida Osi Barabida , osi barabida osi Barabida"],
        ]
        const dialogue = document.getElementById("dialogue");
        dialogue.classList.add("active");
        setTimeout(() => { dialogue.classList.remove("active") }, 6000);


        const skibidi = Random(0, dialogues.length - 1);
        const img = document.getElementById("dialogue_icon");
        const name = document.getElementById("dialogue_name");
        img.src = `Assets/${dialogues[skibidi][0]}.png`;
        name.textContent = dialogues[skibidi][0];
        SayDialogue(dialogues[skibidi][1], 20)
    }

}, 10000);   
let currentScale = 1.1; 
const bg = document.getElementById("bg");
async function banner(){
    while(true){
        for (let i = 1;i<=4;i++)
        {
            bg.src=`banners/banner${i}.jpg`;
            currentScale = 1.1;
            await wait(10000);
        }
    }
}

banner();



const zoomInterval = setInterval(() => {
  currentScale = parseFloat((currentScale + 0.0002).toFixed(4));
  bg.style.scale = currentScale;


  if (currentScale >= 2.0) {
    clearInterval(zoomInterval);
  }
}, 16);

HTMLElement.prototype.Effect_Ripple = function(){
    const effect = document.createElement("div");
    const radius = window.getComputedStyle(this).borderRadius;
    console.log(radius);
    effect.id = "ripple";
    effect.style.borderRadius = `${radius}`;
   
    this.appendChild(effect);
    effect.offsetWidth;
    effect.classList.add("remove");
    setTimeout(()=>{
        effect.remove();
    },1000)
    
}

