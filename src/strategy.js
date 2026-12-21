// Freestyle Gomoku on 15 × 15 intersections. Score every five-cell line
// for both sides, taking a win before defending an immediate threat.
const size=15,center=112
const point=i=>[i%size-7,Math.floor(i/size)-7]
const lines=[]
for(let i=0;i<size*size;i++){
  const [x,y]=point(i)
  for(const [a,b] of [[1,0],[0,1],[1,1],[1,-1]]){
    if(Math.max(Math.abs(x+4*a),Math.abs(y+4*b))<=7)
      lines.push(Array.from({length:5},(_,k)=>i+k*(a+b*size)))
  }
}

export function playGame(seed){
  const board=new Int8Array(size*size),scores=new Float64Array(board.length)
  const moves=[],decisions=[]
  const attack=[0,2,18,210,100000],defend=[0,1,14,147,10000]
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(let turn=0;turn<board.length;turn++){
    const side=turn%2?-1:1
    scores.fill(0)
    for(const line of lines){
      let ours=0,theirs=0
      for(const i of line){
        if(board[i]===side)ours++
        if(board[i]===-side)theirs++
      }
      if(theirs===5)return {moves,decisions,win:line.map(point)}
      if(ours && theirs)continue
      const value=attack[ours]+defend[theirs]
      if(value)for(const i of line)if(!board[i])scores[i]+=value
    }
    let choice=center,best=0
    // Reproducible variety among similar moves, independent of frame rate.
    for(let i=0;i<scores.length;i++)if(scores[i]){
      const score=scores[i]*(.78+.44*random())
      if(score>best){best=score;choice=i}
    }
    // In a completely blocked position all remaining lines can score zero.
    if(board[choice])choice=board.indexOf(0)
    const value=scores[choice]
    decisions.push(value>=100000?'win':value>=10000?'block':value>=210?'build':'open')
    board[choice]=side
    moves.push(point(choice))
  }
  return {moves,decisions,win:lines.find(l=>l.every(i=>board[i]===1))?.map(point)??[]}
}
