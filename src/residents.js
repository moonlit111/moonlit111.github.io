// Chibi residents in room coordinates. The faces look along -Z. Only the
// upper body and hands carry animation ids, keeping shoes on the floor.
export function resident(g,x,z,yaw,seat,tint,role){
  const {box,cone,local}=g
  const ink=0x221829,cream=0xffefcf,brass=0xffb14e
  const skin=[0xffb47f,0xf6a074,0xe89a63,0xffcb96][role%4]
  const hair=[0x963c2b,0x372343,0x69364c,0x3e497c,0x85402b,0x974378,0x553233,0x51304c,0xb7bec9][role]
  local(x,z,yaw,()=>{
    const hip=seat||1.02,neck=hip+.82
    const cap=(u,v,r,h,rt,col,m=32)=>cone(u,v,.01,r,h,rt,col,10,m)
    for(const a of [-1,1]){
      const u=a*.2,bend=seat?-.46:0
      box(u,.08,bend-.08,.31,.23,.49,ink)
      box(u,.21,bend-.15,.32,.081,.23,brass)
      box(u,.28,bend,.23,Math.max(.09,hip-.19),.25,0x303052)
      if(seat)box(u,hip-.04,-.24,.26,.23,.73,0x412b50)
    }
    cap(0,hip-.06,.55,.72,.375,tint,0)
    cap(0,hip+.05,.54,.054,.531,brass,0)
    box(0,hip+.08,-.401,.41,.54,.16,role%2?ink:cream)
    box(0,hip+.19,.416,.55,.093,.049,brass)
    box(0,hip+.29,.401,.18,.22,.076,cream)
    box(0,hip+.351,.445,.106,.097,.036,tint)
    for(const e of [-1,1])box(e*.302,hip+.23,.301,.05,.355,.12,brass)
    for(let i=0;i<3;i++)box(.04,hip+.18+.135*i,-.493,.062,.054,.062,brass)
    cap(0,neck-.23,.48,.19,.334,cream)
    box(0,neck-.17,-.44,.15,.15,.105,brass,32)
    const head=neck-.035
    box(0,head,0,.81,.76,.72,skin,32)
    box(0,head+.32,.1,.94,.46,.74,hair,32)
    box(0,head+.68,.018,.82,.16,.68,hair,32)
    box(0,head+.04,.29,.88,.51,.28,hair,32)
    for(const a of [-1,1]){
      box(a*.4,head+.11,-.18,.105,.52,.33,hair,32)
      box(a*.436,head+.21,-.055,.084,.144,.146,skin,32)
      box(a*.175,head+.263,-.382,.102,.127,.056,ink,35)
      box(a*.175,head+.343,-.418,.043,.037,.018,cream,35)
      box(a*.184,head+.441,-.38,.16,.031,.059,hair,32)
      box(a*.24,head+.17,-.378,.12,.065,.028,0xec6c57,32)
      box(a*.26,head+.52,-.334,.26,.19,.17,hair,32)
      if(role===2||role===3||role===4){
        for(const d of [-1,1]){
          box(a*.179,head+.29+d*.104,-.434,.267,.034,.04,ink,32)
          box(a*.179+d*.124,head+.203,-.434,.034,.19,.04,ink,32)
        }
        box(0,head+.314,-.436,.12,.034,.04,brass,32)
      }
    }
    box(.02,head+.122,-.372,.125,.035,.038,0xa44851,32)
    box(-.05,head+.49,-.367,.21,.23,.17,hair,32)
    if(role===1||role===5){
      for(const a of [-1,1]){
        box(a*.495,head+.27,0,.157,.41,.42,ink,32)
        box(a*.573,head+.32,0,.048,.264,.28,brass,32)
        box(a*.445,head+.51,.05,.115,.39,.15,tint,32)
      }
      box(0,head+.851,.05,.88,.095,.15,tint,32)
    }else if(role===6||role===8){
      box(0,head+.757,.13,.43,.32,.35,hair,32)
      box(0,head+.85,.13,.48,.09,.38,brass,32)
    }else{
      cap(0,head+.64,.66,.085,.67,tint)
      cap(0,head+.721,.672,.012,.006,tint)
      cap(0,head+.72,.48,.28,.36,tint)
      cap(0,head+.77,.487,.088,.45,brass)
      cap(0,head+.99,.37,.45,.04,tint)
      box(0,head+1.377,0,.117,.133,.119,brass,32)
    }
    // Cuffed sleeves and independently moving hands.
    for(const a of [-1,1]){
      const m=a>0?33:34, level=hip+(role===0?.55:role===1?.79:role===6||role===8?.79:role===7?.9:role===5?.91:.67)
      const reach=role===1?1.55:role===0?.96:role===7?1.07:1.13
      box(a*.433,hip+.36,-.06,.273,.34,.34,tint)
      box(a*.433,level-.12,-reach*.47,.221,.215,reach*.84,tint,m)
      box(a*.433,level-.13,-reach*.85,.235,.24,.14,cream,m)
      box(a*.433,level-.077,-reach,.19,.17,.215,skin,m)
      box(a*.338,level-.015,-reach,.084,.091,.126,skin,m)
      if(role===7&&a===1)box(a*.433,level-.088,-reach-.071,.057,.43,.044,brass,m)
      if(role===0&&a===1)box(a*.433,level-.136,-reach-.166,.102,.11,.122,0xf35f48,m)
      if(role===0)box(a*.433,level-.08,-reach-.142,.059,.19,.063,brass,m)
      if((role===6||role===8)&&a>0)box(a*.433,level-.09,-reach-.134,.16,.092,.16,role===6?ink:cream,m)
    }
  })
}
