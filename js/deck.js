const Deck = {

    suits:["♥","♠","♦","♣"],
    baseValues:["A","K","Q","J","10","9","8","7"],

    create(){

        let deck=[];

        this.suits.forEach(suit=>{

            this.baseValues.forEach((value,index)=>{
                deck.push({
                    suit:suit,
                    value:value,
                    power:8-index
                });
            });

        });

        // 🔥 نضيف 6 فقط للهاس والسبيت
        deck.push({ suit:"♥", value:"6", power:0 });
        deck.push({ suit:"♠", value:"6", power:0 });

        // الجوكر الكبير
        deck.push({
            suit:"JOKER",
            value:"BIG",
            power:100
        });

        // الجوكر الصغير
        deck.push({
            suit:"JOKER",
            value:"SMALL",
            power:99
        });

        return deck;
    },

    shuffle(deck){
        for(let i=deck.length-1;i>0;i--){
            let j=Math.floor(Math.random()*(i+1));
            [deck[i],deck[j]]=[deck[j],deck[i]];
        }
    }
};