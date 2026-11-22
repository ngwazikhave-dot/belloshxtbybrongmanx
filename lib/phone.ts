export function normalizeMalawiPhone(value: string) {
 const raw=value.replace(/[\s()-]/g,""); let local="";
 if (/^(099|088|098)\d{7}$/.test(raw)) local=raw;
 else if (/^(?:\+265|265)(99|88|98)\d{7}$/.test(raw)) local=`0${raw.replace(/^\+?265/,"")}`;
 if (!local) throw new Error("Enter a Malawi mobile number");
 return { e164:`+265${local.slice(1)}`, local };
}
export function formatMWK(value:number){return `MWK ${new Intl.NumberFormat("en-US",{maximumFractionDigits:0}).format(value)}`}
