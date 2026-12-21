// Views in the same hall use [yaw, tilt, width, y, x, z, height].
export const castleScale=1.65
export const castleRooms={
  hall:{
    name:'月钟礼堂',icon:'moon',view:[-.081,.461,60,13.56,0,0,53.3],
    actions:[['书阁','library'],['活动楼梯','stairs'],['院长室','office'],['钟楼','clocktower'],['城门','exit'],['三角钢琴','recital']]
  },
  stairs:{
    name:'活动楼梯',icon:'cycle',view:[.19,.44,29,6.9,0,7,19],
    actions:[['魔法教室','classroom'],['记忆长廊','gallery'],['公共休息室','lounge'],['炼金实验室','alchemy']]
  },
  library:{
    name:'博客书阁',icon:'book',view:[-1.207,.422,18.536,3.547,-20.96,4.29,13.65],
    actions:[['三维图形','blog/orbit'],['拼豆图纸','blog/beads'],['SQL 判题','blog/judge'],['全部文章','blog']]
  },
  classroom:{
    name:'魔法教室',icon:'feather',view:[1.179,.436,18,3.075,20.8,4.24,12.94],
    actions:[['星火术','spark'],['繁花术','bloom'],['冰晶术','frost'],['活动楼梯','stairs']]
  },
  gallery:{
    name:'记忆长廊',icon:'hat',view:[-.074,.31,17.02,11.238,18.52,12.61,11.41],
    actions:[['关于我','about'],['项目列表','projects/list'],['开发手记','blog'],['活动楼梯','stairs']]
  },
  lounge:{
    name:'公共休息室',icon:'sunset',view:[-1.065,.516,16.6,3.47,-20.38,-9.25,11.5],
    actions:[['留声机','music'],['五子棋','projects/gomoku'],['琴房','projects/piano'],['活动楼梯','stairs']]
  },
  alchemy:{
    name:'炼金实验室',icon:'flask',view:[1.085,.501,17.8,3.69,20.56,-9.13,12.4],
    actions:[['晴光','sun'],['雨露','rain'],['雾气','mist'],['初雪','snow'],['自动天气','cycle']]
  },
  clocktower:{
    name:'魔法钟楼',icon:'sunrise',view:[-.055,.177,26.3,18.5,0,15,22.4],
    actions:[['调整时间','clock'],['清晨','dawn'],['深夜','night'],['观星台','observatory']]
  },
  office:{
    name:'院长室',icon:'hat',view:[-.376,.512,19.65,4.025,0,0,18.5],
    actions:[['关于我','about'],['院长出行','ride'],['观星台','observatory'],['琴房','projects/piano'],['拼豆工坊','projects/beads']]
  },
  observatory:{
    name:'天文观星台',icon:'moon',view:[-.104,.341,14.86,11.34,-18.62,13.48,9.98],
    actions:[['流星许愿','wish'],['夜观星空','night'],['魔法钟楼','clocktower'],['院长室','office']]
  }
}

export function castlePath(id){
  return id==='hall'?'#castle':'#castle/'+id
}
export function castleRoute(hash){
  const [area,id,...tail]=hash.split('/')
  if(area!=='castle')return
  if(!id)return {id:'hall',page:''}
  if(Object.hasOwn(castleRooms,id))return {id,page:tail.join('/')}
}

// A prop's tens digit selects a destination. Its units digit selects an
// action there. The same IDs are used by the mesh and the keyboard controls.
export const destinations=Object.keys(castleRooms)
export const pickId=(id,action=0)=>destinations.indexOf(id)*10+action
export const inHall=id=>id!=='office' && Object.hasOwn(castleRooms,id)
// Pull the cutaway plane along with the camera when entering the galleries.
export const cutDepth=({w,h,unit})=>Math.max(12,Math.min(w*.563,h*.716)/unit)
