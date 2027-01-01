// Evaluation only. Never imported by model.js or freeze.cjs.
// Field, display name, reference, packet page, interpretation.
const checks = [
 ['bedrooms','Bedrooms',null,93,'The demo plan leaves the rear rooms unlabeled.'],
 ['baths','Baths',null,93,'Partial fixture information cannot settle the 1 vs 1½ conflict.'],
 ['stories','Stories',1,96,'Existing elevations show one level.'],
 ['area','Living area · ft²',1193,87,'Use existing livable area. Garage excluded.'],
 ['lot','Lot · ft²',5000,87,'50 × 100 ft. The listing reports 4,792.'],
 ['garage','Garage','Detached',88,'Gap between buildings on PB1.'],
 ['fireplace','Fireplace room',null,93,'Cannot identify with confidence.'],
 ['patio','Patio connection',null,88,'Kitchen access to a patio is unclear.']
]
const spatial = [
 ['width','Overall width · ft',34+5.5/12,90,'Outside span includes the offset rear wing. Main block alone is 33 ft.'],
 ['depth','Overall depth · ft',47+2/12,90,'A1.0 overall dimension excludes the front porch.'],
 ['front','Front setback · ft',24+5/12,77,'Staff table labels this existing. Wall to front line, also on p. 87.'],
 ['garageSide','Garage side','Right',88,'Right of the lot centerline looking in from Filmore.'],
 ['bedroomSide','Bedroom side',null,93,'No complete room labels for the existing home.'],
 ['entry','Entry third','Center',96,'Street elevation door sits in middle third.'],
 ['shape','Footprint','Stepped',90,'Left rear extension on an old garage slab.'],
 ['garageZone','Garage zone','Rear',88,'Beyond the back wall.'],
 ['kitchenZone','Kitchen zone','Front',87,'Only the area explicitly labeled existing kitchen is used.'],
 ['livingZone','Living zone','Front',87,'The existing living room faces Filmore.'],
 ['roof','Roof profile','Flat',96,'A5.1 shows the edge. Staff describes a flat roof on p. 78.']
]
function grade(rows,frozen=predict(baseline)){
  return rows.map(([key,name,ref,page,note])=>{
    const value=frozen[key]
    const error=value!=null&&ref!==null&&['width','depth','front','area','lot'].includes(key)?(value-ref)/ref:null
    const match=value==null||ref===null?null:error===null?ref===value:Math.abs(error)<=.05
    return {key,name,value,ref,page,note,error,match}
  })
}
