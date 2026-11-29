import { useState } from "react"

export function PaymentReceiptUpload({ownerToken}:{ownerToken:string}) {
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState("")
 async function choose(file?:File){
  if(!file)return
  setBusy(true);setError("");setMessage("")
  try{
   if(!["image/jpeg","image/png","image/webp","application/pdf"].includes(file.type)||file.size>5*1024*1024)throw new Error("ارفع صورة JPG أو PNG أو WebP أو PDF، بحد أقصى 5 ميجابايت.")
   const sign=await fetch("/api/receipt",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ownerToken,contentType:file.type,size:file.size})})
   const data=await sign.json().catch(()=>({})) as {uploadUrl?:string;error?:string}
   if(!sign.ok||!data.uploadUrl)throw new Error(sign.status===409?"الطلب مش في انتظار المراجعة.": "تعذر تجهيز رفع الإيصال. حاول تاني.")
   const uploaded=await fetch(data.uploadUrl,{method:"PUT",headers:{"Content-Type":file.type,"x-upsert":"false"},body:file})
   if(!uploaded.ok)throw new Error("رفع الإيصال فشل. حاول تاني.")
   setMessage("وصل الإيصال بنجاح. هنراجعه يدويًا قبل تفعيل الدعوة.")
  }catch(e){setError(e instanceof Error?e.message:"حصلت مشكلة أثناء رفع الإيصال.")}
  finally{setBusy(false)}
 }
 return <div className="mt-4 rounded-2xl border border-[#f0dce1] bg-white p-4"><p className="font-bold text-[#4a2d33]">ارفع إيصال التحويل هنا</p><p className="mt-1 text-xs leading-6 text-[#806b70]">الإيصال خاص بطلبك ومش هيظهر للضيوف. التفعيل بعد المراجعة اليدوية.</p><label className="mt-3 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-[#a64257] px-5 text-sm font-bold text-white">{busy?"جاري الرفع...":"اختار صورة أو PDF للإيصال"}<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" disabled={busy} onChange={e=>{void choose(e.target.files?.[0]);e.currentTarget.value=""}}/></label>{message?<p role="status" className="mt-3 text-xs font-bold text-green-800">{message}</p>:null}{error?<p role="alert" className="mt-3 text-xs text-red-700">{error}</p>:null}</div>
}
