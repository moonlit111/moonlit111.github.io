// Positive bank coordinates: storefront centre, yaw, width. The opposite
// bank mirrors X and yaw. Keep a gap even at the projecting roof corners.
export const shopLots=[
  [7.96,2.1,-1.415,6.04],
  [7.99,11.32,-1.559,5.9],
  [7.94,19.84,-1.574,5.94],
  [8.01,28.22,-1.636,5.86]
]
// The last shop faces the footbridge on its own islet, without a mirrored twin.
export const escapeLot=[0,-9.25,2.24,6.46]
export const projectLots=[...[-1,1].flatMap(side=>shopLots.map(([x,z,a,w])=>[side*x,z,side*a,w])),escapeLot]
export const waterside=[
  [27.95,23.68,-.08,6.76],
  [28.53,16.98,-2.96,6.6],
  [22.95,40.45,-.08,6.3]
]
// The widest stone collar projects to 1.2 times the shaft radius.
export const turrets=[[15.3,34.8,2.6],[29.26,35.04,3.31]]
// The two market stalls face the promenade between the waterside houses.
export const stalls=[[24.4,20.966,-.14],[34,21,-1.45]]
