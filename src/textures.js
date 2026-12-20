// Seamless material channels. Red stores stone pores, green longitudinal
// wood fibres and growth rings, blue broad moisture patches.
export function materialTile(){
  const n=256, data=new Uint8Array(n*n*4)
  let seed=3412
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const lattice=Float32Array.from({length:n*n},rnd)
  function noise(x,y,size){
    const u=Math.floor(x*size),v=Math.floor(y*size),a=x*size-u,b=y*size-v
    function row(j){
      const offset=(j&(size-1))*n
      return lattice[offset+(u&(size-1))]*(1-a)+lattice[offset+((u+1)&(size-1))]*a
    }
    return row(v)*(1-b)+row(v+1)*b
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x/n,v=y/n,p=4*(y*n+x)
    const large=noise(u,v,4),m=noise(u,v,16),fine=noise(u,v,64)
    const wood=v+.026*large+.008*noise(u,v*4,4)+.003*noise(u,v*8,8)
    data[p]=255*(.24*m+.35*fine+.41*rnd())
    data[p+1]=255*(.22+.22*Math.sin(wood*47*Math.PI*2)+.32*noise(u,wood*8,16)+.24*rnd())
    data[p+2]=255*(.6*large+.3*m+.1*fine)
    data[p+3]=255
  }
  return data
}
