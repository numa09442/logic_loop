let level = 1, score = 0, timer = 60, timerInterval, mode = "beginner", editor;
let unlockedModes = ["beginner"];
let users = { "admin": "1234" };
let isRegister = false;

const challenges = {
beginner: [
{ code: "console.log('Hello World'", hint: "Missing closing parenthesis )" },
{ code: "let x = 5\nconsole.log(x))", hint: "Remove the extra )" },
{ code: "let a = 10\nconsole.log(a", hint: "Missing closing bracket" },
{ code: "let name = 'John'\nconsole.log(Name)", hint: "JS is case sensitive" },
{ code: "for(let i=0;i<5;i++\nconsole.log(i)", hint: "Missing ) in for loop" },
{ code: "let x == 10;\nconsole.log(x)", hint: "Use = for assignment" }
],

logic: [
{ code: "let sum = 0;\nfor(let i=1;i<=5;i++){\n sum = i;\n}\nconsole.log(sum)", hint: "Use += instead of =" },
{ code: "let arr=[1,2,3];\nfor(let i=0;i<=arr.length;i++){\nconsole.log(arr[i])}", hint: "Loop should be < not <=" },
{ code: "let x=5;\nif(x=10){console.log('yes')}", hint: "Use == for comparison" },
{ code: "function add(a,b){\nreturn a-b\n}", hint: "Function should add numbers" },
{ code: "let n=5;\nwhile(n>0){console.log(n)}", hint: "n never decreases" },
{ code: "const pi=3.14\npi=3.1415", hint: "Const variables cannot change" }
]
};

function playSound(id){
    const sound = document.getElementById(id);
    if(sound){
        sound.currentTime = 0;
        sound.play();
    }
}

//MATRIX BACKGROUND
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const letters = "01010101".split("");
const fontSize = 12;
const columns = canvas.width / fontSize;
const drops = Array.from({length: columns}).fill(1);

function drawMatrix() {
    ctx.fillStyle = "rgba(0,0,0,0.05)";
    ctx.fillRect(0,0,canvas.width,canvas.height);

    ctx.fillStyle = "#ffcc00";
    ctx.font = fontSize + "px monospace";

    drops.forEach((y,i)=>{
        const text = letters[Math.floor(Math.random()*letters.length)];
        ctx.fillText(text, i*fontSize, y*fontSize);

        if(y*fontSize > canvas.height && Math.random()>0.975){
            drops[i]=0;
        }
        drops[i]++;
    });
}
setInterval(drawMatrix,50);

// PLAY BUTTON 
document.getElementById("playBtn").addEventListener("click", () => {
    playSound("clickSound");

    const tl = gsap.timeline();

    tl.to(".hero-content", {
        skewX: 20,
        opacity: 0,
        duration: 0.1,
        repeat: 3,
        yoyo: true
    })
    .to("#homePage", {
        opacity: 0,
        duration: 0.3,
        onComplete: () => {
            document.getElementById("homePage").style.display = "none";
            document.getElementById("loginPage").style.display = "flex";
        }
    });
});


function initializeGame() {
    if(editor) editor.toTextArea();

    editor = CodeMirror.fromTextArea(document.getElementById("codeArea"), {
        mode: "javascript",
        theme: "dracula",
        lineNumbers: true,
        autoCloseBrackets: true
    });

    setTimeout(()=>editor.refresh(),100);
    loadChallenge();
    startTimer();
}

// LOGIN
function login(){
    const user = document.getElementById("username").value.trim();
    const pass = document.getElementById("password").value.trim();

    if(users[user] && users[user] === pass){
        playSound("themeSound");

        gsap.to("#loginPage", {
            opacity: 0,
            duration: 0.3,
            onComplete: () => {
                document.getElementById("loginPage").style.display = "none";
                document.getElementById("gamePage").style.display = "block";

                gsap.from("#gamePage", {
                    opacity: 0,
                    y: 50,
                    duration: 0.5
                });

                initializeGame();
            }
        });
    } else {
        playSound("errorSound");
        alert("ACCESS DENIED");
    }
}

// GUEST LOGIN
function playAsGuest(){
    playSound("themeSound");

    gsap.to("#loginPage", {
        opacity: 0,
        duration: 0.3,
        onComplete: () => {
            document.getElementById("loginPage").style.display = "none";
            document.getElementById("gamePage").style.display = "block";

            gsap.from("#gamePage", {
                opacity: 0,
                y: 50,
                duration: 0.5
            });

            initializeGame();
        }
    });
}
// REGISTER
function register(){
    const user = document.getElementById("username").value.trim();
    const pass = document.getElementById("password").value.trim();

    if(!user || !pass){
        alert("Fill all fields");
        return;
    }

    if(users[user]){
        alert("Username exists!");
        return;
    }

    users[user] = pass;
    alert("Registered! Login now.");
    document.getElementById("toggleRegister").click();
}

// TOGGLE LOGIN/REGISTER
document.getElementById("toggleRegister").addEventListener("click", () => {
    const formTitle = document.getElementById("formTitle");
    const submitBtn = document.getElementById("submitBtn");

    isRegister = !isRegister;

    if(isRegister){
        formTitle.textContent = "REGISTER";
        submitBtn.textContent = "REGISTER";
        submitBtn.onclick = register;
    } else {
        formTitle.textContent = "LOGIN";
        submitBtn.textContent = "ACCESS";
        submitBtn.onclick = login;
    }

    document.getElementById("username").value="";
    document.getElementById("password").value="";
});

// FUNCTIONS
function runCode(){
    const output = document.getElementById("output");
    output.textContent = "";

    try{
        const userCode = editor.getValue();

        console.log = (...args)=>{
            output.textContent += args.join(" ") + "\n";
        };

        eval(userCode);

        output.textContent += "\n✅ SUCCESS!";
        score += 10;
        document.getElementById("score").textContent = score;

        setTimeout(nextLevel,1000);

    }catch(e){
        playSound("errorSound");
        output.textContent = "❌ ERROR: " + e.message;

        gsap.to(".container",{
            x:10,
            repeat:5,
            yoyo:true,
            duration:0.05
        });
    }
}

function loadChallenge(){
    editor.setValue(challenges[mode][level-1].code);
}

function nextLevel(){
    if(level < challenges[mode].length){
        level++;
        document.getElementById("level").textContent = level;
        loadChallenge();
        timer = 60;
    }else{
        document.getElementById("output").textContent = "🏆 MISSION CLEARED!";
    }
}

function startTimer(){
    clearInterval(timerInterval);

    timerInterval = setInterval(()=>{
        timer--;
        document.getElementById("timer").textContent = timer;
        document.getElementById("timerBar").style.width = (timer/60*100)+"%";

        if(timer<=0) nextLevel();
    },1000);
}

function showHint(){
    document.getElementById("output").textContent =
    "💡 " + challenges[mode][level-1].hint;
}
const music = document.getElementById("bgMusic");
let isPlaying = false;

function toggleMusic(){
  if(isPlaying){
    music.pause();
  }else{
    music.play();
  }
  isPlaying = !isPlaying;
}
function toggleTheme(){
  document.body.classList.toggle("light");
}