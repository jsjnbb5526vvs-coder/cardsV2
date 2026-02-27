const UI = {

    getCardImage(card){

        if(!card) return "";

        // الجوكر الكبير (الأحمر)
        if(card.suit === "JOKER" && card.value === "BIG"){
            return "assets/red_joker.svg";
        }

        // الجوكر الصغير (الأسود)
        if(card.suit === "JOKER" && card.value === "SMALL"){
            return "assets/black_joker.svg";
        }

        const suitMap = {
            "♥":"hearts",
            "♠":"spades",
            "♦":"diamonds",
            "♣":"clubs"
        };

        const valueMap = {
            "A":"ace",
            "K":"king",
            "Q":"queen",
            "J":"jack",
            "10":"10",
            "9":"9",
            "8":"8",
            "7":"7",
            "6":"6"
        };

        const suitName = suitMap[card.suit];
        const valueName = valueMap[card.value];

        return `assets/${valueName}_of_${suitName}.svg`;
    },

    render(game){

        game.players.forEach(player=>{

            const div=document.getElementById("player"+player.id);
            div.innerHTML="";

            player.hand.forEach(card=>{

                const img=document.createElement("img");
                img.className="card";
                img.src=this.getCardImage(card);

                if(player.isHuman){
                    img.onclick=()=>game.play(card);
                }

                div.appendChild(img);
            });

        });

        const center=document.getElementById("centerTable");
        center.innerHTML="";

        game.trick.forEach(t=>{

            const img=document.createElement("img");
            img.className="card";
            img.src=this.getCardImage(t.card);

            center.appendChild(img);
        });
    }
};