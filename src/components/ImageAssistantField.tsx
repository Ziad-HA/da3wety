import { useEffect, useState } from "react"
import { uploadInvitationMedia } from "../lib/uploads"

type Props = { label: string; value: string; onChange: (url: string) => void }

export function ImageAssistantField({ label, value, onChange }: Props) {
  const [file,setFile]=useState<File|null>(null), [preview,setPreview]=useState(""), [zoom,setZoom]=useState(1), [x,setX]=useState(50), [y,setY]=useState(50), [busy,setBusy]=useState(false), [error,setError]=useState("")
  useEffect(()=>{ if(!file){setPreview("");return} const url=URL.createObjectURL(file);setPreview(url);return()=>URL.revokeObjectURL(url)},[file])
  async function save(){
    if(!file)return
    setBusy(true);setError("")
    try{
      const image=await createImageBitmap(file)
      const canvas=document.createElement("canvas");canvas.width=1200;canvas.height=900
      const ctx=canvas.getContext("2d");if(!ctx)throw new Error("تعذر تجهيز الصورة.")
      const scale=Math.max(canvas.width/image.width,canvas.height/image.height)*zoom
      const w=image.width*scale,h=image.height*scale
      const left=(canvas.width-w)*(x/100),top=(canvas.height-h)*(y/100)
      ctx.fillStyle="#ffffff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,left,top,w,h);image.close()
      const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("تعذر ضغط الصورة.")),"image/jpeg",0.84))
      if(blob.size>8*1024*1024)throw new Error("الصورة بعد الضغط أكبر من 8 ميجابايت.")
      const url=await uploadInvitationMedia(new File([blob],"invitation-photo.jpg",{type:"image/jpeg"}),"image")
      onChange(url);setFile(null)
    }catch(e){setError(e instanceof Error?e.message:"حصلت مشكلة أثناء تجهيز الصورة.")}
    finally{setBusy(false)}
  }
  return <div className="rounded-2xl border border-[#f0dce1] bg-white p-4">
    <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-sm font-bold text-[#4a2d33]">{label}</p><p className="mt-1 text-[11px] text-[#90777d]">اختار الصورة، ظبط القصّة ومكانها، وبعدها احفظها.</p></div>
      <label className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-[#fff0f2] px-4 text-xs font-extrabold text-[#a64257]">{value?"تغيير الصورة":"اختار صورة"}<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0];if(f){if(f.size>20*1024*1024){setError("اختار صورة أقل من 20 ميجابايت.");}else{setFile(f);setZoom(1);setX(50);setY(50);setError("")}}e.currentTarget.value=""}}/></label>
    </div>
    {file&&preview?<div className="mt-4"><div className="mx-auto aspect-[4/3] max-w-sm overflow-hidden rounded-xl bg-[#f7eef0]"><img src={preview} alt="معاينة قص الصورة" className="h-full w-full object-cover" style={{transform:`scale(${zoom}) translate(${(x-50)/5}%, ${(y-50)/5}%)`}}/></div>
      <label className="mt-4 block text-xs font-bold text-[#4a2d33]">تكبير الصورة <input className="mt-2 w-full accent-[#a64257]" type="range" min="1" max="2.5" step=".05" value={zoom} onChange={e=>setZoom(Number(e.target.value))}/></label>
      <label className="mt-3 block text-xs font-bold text-[#4a2d33]">تحريك أفقي <input className="mt-2 w-full accent-[#a64257]" type="range" min="0" max="100" value={x} onChange={e=>setX(Number(e.target.value))}/></label>
      <label className="mt-3 block text-xs font-bold text-[#4a2d33]">تحريك رأسي <input className="mt-2 w-full accent-[#a64257]" type="range" min="0" max="100" value={y} onChange={e=>setY(Number(e.target.value))}/></label>
      <div className="mt-4 flex gap-2"><button type="button" disabled={busy} onClick={()=>void save()} className="min-h-10 flex-1 rounded-full bg-[#a64257] px-4 text-xs font-bold text-white disabled:opacity-50">{busy?"جاري تجهيز الصورة...":"اعتماد الصورة ورفعها"}</button><button type="button" onClick={()=>setFile(null)} className="min-h-10 rounded-full border border-[#e8c8cf] px-4 text-xs font-bold text-[#a64257]">إلغاء</button></div>
    </div>:value?<div className="mt-3 flex items-center gap-3"><img src={value} alt={label} className="h-20 w-20 rounded-xl border border-[#f0dce1] object-cover"/><button type="button" onClick={()=>onChange("")} className="text-xs font-bold text-[#a64257] underline">حذف الصورة</button></div>:<p className="mt-3 text-xs text-[#9a8187]">لسه مفيش صورة مختارة.</p>}
    {error?<p role="alert" className="mt-3 text-xs leading-6 text-red-700">{error}</p>:null}
  </div>
}
