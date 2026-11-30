const { quote } = require("./delivery-pricing.js");
const rows = [[0.4,0],[1,0],[3,0],[5,0],[5.01,1353],[6,1620],[8,2160],[10,2700],[10.01,3003],[15,4500],[100,30000],[250.5,75150]];
let bad = 0;
for (const [km, want] of rows) { const got = quote(km).final; if (got !== want) { bad++; console.log("FAIL", km, got, want); } }
console.log(bad ? bad + " failed" : "all " + rows.length + " pricing cases pass");
process.exit(bad ? 1 : 0);
