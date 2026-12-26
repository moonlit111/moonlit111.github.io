// Views in each wing use [yaw, tilt, width, y, x, z, height].
export const castleScale=1.65
// Outdoor picks 1–14 belong to shops. Pedestrians start at 16.
export const castleEntrance=15
export const roofHeight=12.4
export const floors={
  hall:'一层',library:'一层',lounge:'一层',stairs:'二层',gallery:'二层',office:'二层',
  tower:'三层',classroom:'三层',alchemy:'三层',clocktower:'钟楼',observatory:'塔顶'
}
export const castleRooms={
  hall:{
    name:'月钟礼堂',icon:'moon',view:[-.081,.461,60,13.56,0,0,53.3],
    actions:[['书阁','library'],['活动楼梯','stairs'],['院长室','office'],['钟楼','clocktower'],['城门','exit'],['三角钢琴','recital'],['上层回廊','tower']]
  },
  stairs:{
    name:'活动楼梯',icon:'cycle',view:[.19,.44,29,6.9,0,7,19],
    actions:[['魔法教室','classroom'],['记忆长廊','gallery'],['公共休息室','lounge'],['炼金实验室','alchemy'],['上层回廊','tower']]
  },
  library:{
    name:'博客书阁',icon:'book',view:[-1.207,.422,21.9,4.047,-20.12,-2.16,15.88],
    actions:[['三维图形','blog/orbit'],['拼豆图纸','blog/beads'],['SQL 判题','blog/judge'],['全部文章','blog']]
  },
  classroom:{
    name:'魔法教室',icon:'feather',view:[-.094,.455,20.6,3.94,-13.6,.02,15.45],
    actions:[['星火术','spark'],['繁花术','bloom'],['冰晶术','frost'],['炼金台','alchemy'],['塔顶观星','observatory'],['回廊','tower']]
  },
  gallery:{
    name:'记忆长廊',icon:'hat',view:[-.074,.31,17.02,11.238,18.52,12.61,11.41],
    actions:[['关于我','about'],['项目列表','projects/list'],['开发手记','blog'],['活动楼梯','stairs']]
  },
  lounge:{
    name:'公共休息室',icon:'sunset',view:[1.065,.475,20.4,3.85,19.92,-2.06,14.7],
    actions:[['留声机','music'],['五子棋','projects/gomoku'],['琴房','projects/piano'],['活动楼梯','stairs']]
  },
  alchemy:{
    name:'炼金实验室',icon:'flask',view:[.09,.481,20.65,4.01,13.58,.04,15.46],
    actions:[['晴光','sun'],['雨露','rain'],['雾气','mist'],['初雪','snow'],['自动天气','cycle'],['回廊','tower']]
  },
  clocktower:{
    name:'魔法钟楼',icon:'sunrise',view:[-.055,.177,26.3,18.5,0,15,22.4],
    actions:[['调整时间','clock'],['清晨','dawn'],['深夜','night'],['观星台','observatory']]
  },
  tower:{
    name:'上层回廊',icon:'cycle',view:[-.077,.344,50.7,10.06,0,.88,34.4],
    actions:[['魔法教室','classroom'],['塔顶观星','observatory'],['炼金实验室','alchemy'],['下楼','stairs']]
  },
  office:{
    name:'院长室',icon:'hat',view:[-.376,.512,19.65,4.025,0,0,18.5],
    actions:[['关于我','about'],['院长出行','ride'],['观星台','observatory'],['琴房','projects/piano'],['拼豆工坊','projects/beads']]
  },
  observatory:{
    name:'天文观星台',icon:'moon',view:[-.157,.401,21.46,roofHeight+3.74,0,0,17.45],
    actions:[['流星许愿','wish'],['夜观星空','night'],['魔法钟楼','clocktower'],['院长室','office'],['鹈鹕出发','ride'],['下楼','tower']]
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
// The office uses its own five local prop numbers.
export const destinations=Object.keys(castleRooms).filter(id=>id!=='office')
export const pickId=(id,action=0)=>destinations.indexOf(id)*10+action
export const inTower=id=>id==='tower'||id==='classroom'||id==='alchemy'||id==='observatory'
export const sharesRecital=id=>id!=='office' && Object.hasOwn(castleRooms,id)
export const inHall=id=>sharesRecital(id)&&!inTower(id)
export const cutaway=99
// Pull the cutaway plane along with the camera when entering the galleries.
export const cutDepth=({w,h,unit})=>Math.max(12,Math.min(w*.563,h*.716)/unit)
