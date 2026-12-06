"use strict";export const toTelHref=r=>{const e=String(r??"").replace(/\D/g,"");return e.length<8?{ok:!1,error:"INVALID_PHONE"}:{ok:!0,href:`tel:${e}`}};
