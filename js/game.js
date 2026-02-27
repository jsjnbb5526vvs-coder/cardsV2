const Game = {

    players:[],
    deck:[],
    current:0,
    dealer:0,

    trick:[],
    leadSuit:null,

    teamTricks:[0,0],
    scores:[0,0],

    trump:null,
    buyer:null,
    bidValue:0,

    highestBid:0,
    bidIndex:0,
    passCount:0,
    biddingActive:false,

    isResolving:false,

    smallJokerPlayed:false,
trickNumber:0,
roundStarter:null,

wantBaon:false,

    // ======================
    // START MATCH
    // ======================

    start(){

        document.getElementById("startScreen").classList.add("hidden");
        document.getElementById("gameArea").classList.remove("hidden");

        this.scores=[0,0];
        this.dealer=0;

        this.startRound();
    },

    // ======================
    // START ROUND
    // ======================

    startRound(){

        this.players=[
            {id:1,team:0,hand:[],isHuman:true},
            {id:2,team:1,hand:[],isHuman:false},
            {id:3,team:0,hand:[],isHuman:false},
            {id:4,team:1,hand:[],isHuman:false}
        ];

        this.teamTricks=[0,0];

        this.deck=Deck.create();
        Deck.shuffle(this.deck);

        for(let i=0;i<9;i++){
            this.players.forEach(p=>{
                p.hand.push(this.deck.pop());
            });
        }

        this.trick=[];
        this.leadSuit=null;
        this.isResolving=false;

        UI.render(this);

        setTimeout(()=>this.startBidding(),400);
    },

    // ======================
    // REAL BIDDING SYSTEM
    // ======================

    startBidding(){

        this.highestBid=0;
        this.buyer=null;
        this.passCount=0;
        this.bidIndex=(this.dealer+1)%4;
        this.biddingActive=true;

        this.nextBidTurn();
    },

    nextBidTurn(){

        if(!this.biddingActive) return;

        // إذا ثلاث لاعبين طافوا بعد أعلى مزايدة
        if(this.passCount>=3 && this.highestBid>0){
            this.endBidding();
            return;
        }

        const player=this.players[this.bidIndex];

        if(player.isHuman){

            this.updateBidButtons();
            document.getElementById("biddingPanel").classList.remove("hidden");

        }else{

            let bidOptions=[6,7,8];
            let bid=0;

            if(Math.random()>0.6){
                bid=bidOptions.find(b=>b>this.highestBid) || 0;
            }

            if(bid>this.highestBid){
    this.highestBid=bid;
    this.buyer=this.bidIndex;
    this.passCount=0;

    document.getElementById("bidInfo").innerText =
        "لاعب " + (this.bidIndex+1) + " اشترى " + bid;
}else{
                this.passCount++;
            }

            this.bidIndex=(this.bidIndex+1)%4;

            setTimeout(()=>this.nextBidTurn(),500);
        }
    },

    placeBid(value){

        document.getElementById("biddingPanel").classList.add("hidden");

        if(value>this.highestBid){
    this.highestBid=value;
    this.buyer=this.bidIndex;
    this.passCount=0;

    document.getElementById("bidInfo").innerText =
        "لاعب " + (this.bidIndex+1) + " اشترى " + value;
}else{
            this.passCount++;
        }

        this.bidIndex=(this.bidIndex+1)%4;

        this.nextBidTurn();
        
    },

    updateBidButtons(){

        const buttons=document.querySelectorAll("#biddingPanel button");

        buttons.forEach(btn=>{

            const value=parseInt(btn.innerText);

            if(isNaN(value)) return; // طاف

            if(value<=this.highestBid){
                btn.disabled=true;
            }else{
                btn.disabled=false;
            }

        });
    },

    endBidding(){

        this.biddingActive=false;

        document.getElementById("biddingPanel").classList.add("hidden");

        if(this.highestBid===0){
            this.highestBid=5;
            this.buyer=this.dealer;
        }

        this.bidValue=this.highestBid;

        this.chooseTrump();
    },

    // ======================
    // TRUMP
    // ======================

    chooseTrump(){

    const buyerPlayer = this.players[this.buyer];

    if(buyerPlayer.isHuman){

        document.getElementById("trumpPanel").classList.remove("hidden");

    }else{

        const suits = ["♥","♠","♦","♣"];   // 🔥 تعريف صحيح هنا
        this.trump = suits[Math.floor(Math.random()*4)];

        document.getElementById("trumpInfo").innerText =
            "الحكم: " + this.trump + " | المشتري: لاعب " + (this.buyer+1);

        this.startPlay();
    }
},

    setTrump(suit){

    this.trump = suit;

    document.getElementById("trumpPanel").classList.add("hidden");

    document.getElementById("trumpInfo").innerText =
        "الحكم: " + suit + " | المشتري: لاعب " + (this.buyer+1);

    this.startPlay();
},

    // ======================
    // PLAY ENGINE
    // ======================

    startPlay(){

    this.current=(this.dealer+1)%4;
    this.roundStarter=this.current;

    this.trick=[];
    this.leadSuit=null;
    this.trickNumber=0;
    this.smallJokerPlayed=false;

    UI.render(this);
    this.processTurn();
},

    processTurn(){

        if(this.isResolving) return;

        const player=this.players[this.current];

        if(!player.isHuman){
            setTimeout(()=>this.autoPlay(),500);
        }
    },

    nextTurn(){
        this.current=(this.current+1)%4;
        this.processTurn();
    },

    play(card){

        if(!card || this.isResolving) return;

        const player=this.players[this.current];
        if(!player.hand.includes(card)) return;

        if(this.leadSuit){

    // الجوكر مستثنى
    if(card.suit !== "JOKER"){

        const hasSuit = player.hand.some(c => 
            c.suit === this.leadSuit
        );

        if(hasSuit && card.suit !== this.leadSuit){
            alert("لازم تتبع نفس النوع!");
            return;
        }
    }
}

        player.hand.splice(player.hand.indexOf(card),1);

        this.trick.push({player:this.current,card});

        if(this.trick.length===1){
            this.leadSuit=card.suit;
        }

        UI.render(this);

        if(this.trick.length===4){
            this.isResolving=true;
            setTimeout(()=>this.resolveTrick(),700);
        }else{
            this.nextTurn();
        }
        // =====================
// قانون بداية الجوكر
// =====================

if(card.suit === "JOKER"){

    const isStartingTrick = this.trick.length === 0;
    const firstThreeTricks = this.trickNumber < 3;

    if(isStartingTrick){

        const isBuyer = this.current === this.buyer;

        const hasSmall = player.hand.some(c => 
            c.suit === "JOKER" && c.value === "SMALL"
        );

        const hasBig = player.hand.some(c => 
            c.suit === "JOKER" && c.value === "BIG"
        );

        const hasBoth = hasSmall && hasBig;

        // الحالة المسموحة الوحيدة
        const allowedCase =
            firstThreeTricks &&
            isBuyer &&
            hasBoth &&
            card.value === "BIG";

        if(!allowedCase){

            alert("ممنوع تبدأ بالجوكر ❌");

            // لو كان صغير نحسب 15
            if(card.value === "SMALL"){
                this.penaltySmallJoker();
            }

            return;
        }
    }
}
        // =====================
// قانون الجوكر الصغير
// =====================

if(card.suit==="JOKER" && card.value==="SMALL"){

    // هل هو بادئ اللفة؟
    const isStartingTrick = this.trick.length === 0;

    // هل نحن في أول 3 لفات؟
    const firstThreeTricks = this.trickNumber < 3;

    if(isStartingTrick && firstThreeTricks){

        alert("ممنوع تبدأ بالجوكر الصغير في أول 3 لفات ❌");

        this.penaltySmallJoker();
        return;
    }

    // تم نزوله بشكل صحيح
    this.smallJokerPlayed = true;
}
// ========================
// قانون ترتيب الجوكرين
// ========================

if(card.suit==="JOKER" && card.value==="BIG"){

    // هل الصغير نزل سابقًا؟
    const smallAlreadyPlayed = this.smallJokerPlayed;

    // هل اللاعب هو المشتري؟
    const isBuyer = this.current === this.buyer;

    // هل معه الجوكرين؟
    const hasBoth = player.hand.some(c=>c.suit==="JOKER" && c.value==="SMALL");

    if(!smallAlreadyPlayed){

        // مسموح فقط إذا هو المشتري ومعه الاثنين
        if(!(isBuyer && hasBoth)){
            alert("لا يجوز نزول الجوكر الكبير قبل الصغير ❌");
            return;
        }
    }
}
    },

    resolveTrick(){

    // زيادة رقم اللفة
    this.trickNumber++;

    let winner = this.trick[0];

    this.trick.forEach(t => {

        const w = winner.card;
        const c = t.card;

        // الجوكر الكبير أقوى شيء
        if(c.suit === "JOKER" && c.value === "BIG"){
            winner = t;
            return;
        }
        if(w.suit === "JOKER" && w.value === "BIG") return;

        // الجوكر الصغير ثاني أقوى
        if(c.suit === "JOKER" && c.value === "SMALL"){
            if(w.suit !== "JOKER") winner = t;
            return;
        }
        if(w.suit === "JOKER" && w.value === "SMALL") return;

        // الحكم يقطع أي نوع
        if(c.suit === this.trump && w.suit !== this.trump){
            winner = t;
            return;
        }
        if(w.suit === this.trump && c.suit !== this.trump) return;

        // نفس نوع البداية
        if(c.suit === this.leadSuit && w.suit === this.leadSuit){
            if(c.power > w.power){
                winner = t;
            }
        }
    });

    const winningTeam = this.players[winner.player].team;
    this.teamTricks[winningTeam]++;

    document.getElementById("trickInfo").innerText =
        "لاعب " + (winner.player+1) + " شل اللعبة";

    // ===============================
    // فحص الجوكر الصغير بعد 3 لفات
    // ===============================

    if(this.trickNumber === 3 && !this.smallJokerPlayed){

        alert("لم يتم إنزال الجوكر الصغير خلال أول 3 لفات ❌");

        const buyerTeam = this.players[this.buyer].team;
        const opponent = buyerTeam===0?1:0;

        this.scores[opponent] += 15;

        alert("الفريق الخصم أخذ 15 نقطة");

        this.dealer = (this.dealer+1)%4;
        this.startRound();
        return;
    }

    // إعادة ضبط اللفة
    this.current = winner.player;
    this.trick = [];
    this.leadSuit = null;
    this.isResolving = false;

    UI.render(this);

    // إذا انتهت الجولة
    if(this.players[0].hand.length === 0){
        setTimeout(()=>this.endRound(),500);
    }else{
        this.processTurn();
    }
},

    endRound(){

    const buyerTeam = this.players[this.buyer].team;
    const opponent = buyerTeam===0?1:0;

    const buyerTricks = this.teamTricks[buyerTeam];
    const opponentTricks = this.teamTricks[opponent];

    // =====================
    // المشتري نجح
    // =====================
    if(buyerTricks >= this.bidValue){

        // نسأل عن باون
        if(confirm("تبا باون؟")){

            this.wantBaon = true;

            // لازم 9-0
            if(buyerTricks === 9 && opponentTricks === 0){

                alert("بااااون 🔥");

                this.scores=[0,0];

                this.dealer=(this.dealer+1)%4;
                this.startRound();
                return;

            }else{

                alert("فشل الباون ❌ الخصم يأخذ باونين");

                // باونين = 108 نقطة
                this.scores[opponent] += 108;

                this.scores=[0,0];

                this.dealer=(this.dealer+1)%4;
                this.startRound();
                return;
            }
        }

        // ما قال باون
        this.scores[buyerTeam] += this.bidValue;

    }
    // =====================
    // المشتري فشل
    // =====================
    else{

        if(this.isForcedFive){
            this.scores[opponent] += this.bidValue;
        }else{
            this.scores[opponent] += this.bidValue*2;
        }
    }

    // شرط 54 نقطة
    if(this.scores[0] >= 54 || this.scores[1] >= 54){
        alert("باون تلقائي 🔥");
        this.scores=[0,0];
    }

    this.dealer=(this.dealer+1)%4;
    this.startRound();
},
autoPlay(){

    const player = this.players[this.current];

    if(!player || !player.hand || player.hand.length === 0){
        this.nextTurn();
        return;
    }

    let card;

    if(this.leadSuit){
        const sameSuit = player.hand.find(c=>c.suit===this.leadSuit);
        card = sameSuit || player.hand[0];
    }else{
        card = player.hand[0];
    }

    this.play(card);
},

    penaltySmallJoker(){

    alert("مخالفة! بدأ بالجوكر الصغير ❌");

    const offenderTeam = this.players[this.current].team;
    const opponentTeam = offenderTeam===0?1:0;

    this.scores[opponentTeam]+=15;

    alert("الفريق الخصم أخذ 15 نقطة");

    this.dealer=(this.dealer+1)%4;

    this.startRound();
}

   
};

