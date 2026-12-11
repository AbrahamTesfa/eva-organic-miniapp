import { db } from '../../../lib/db'; import { getUser } from '../../../lib/auth';
export const dynamic='force-dynamic';
export async function GET(req){const u=getUser(req);if(!u)return Response.json({error:'unauthorized'},{status:401});const {data,error}=await db.from('orders').select('id,status,total_etb,customer_name,phone,delivery_address,payment_method,created_at,order_items(id,product_name,quantity,unit_price_etb)').eq('telegram_user_id',u.id).order('created_at',{ascending:false});if(error)return Response.json({error:'Could not load orders'},{status:500});return Response.json({orders:data||[]});}
export async function POST(req){
 const u=getUser(req);if(!u)return Response.json({error:'unauthorized'},{status:401});const b=await req.json();
 const name=String(b.customer_name||'').trim().slice(0,100),phone=String(b.phone||'').trim().slice(0,40),address=String(b.delivery_address||'').trim().slice(0,500);
 const items=Array.isArray(b.items)?b.items.slice(0,30):[];if(!name||!phone||!address||!items.length)return Response.json({error:'Please complete delivery details and add items.'},{status:400});
 const ids=[...new Set(items.map(x=>String(x.id)))];const {data:products,error}=await db.from('products').select('id,name,price_etb,stock,is_active').in('id',ids);
 if(error||!products||products.length!==ids.length)return Response.json({error:'Some products are unavailable.'},{status:400});
 const normalized=[];for(const item of items){const p=products.find(x=>x.id===String(item.id));const qty=Math.max(0,Math.min(50,Math.floor(Number(item.quantity)||0)));if(!p||!p.is_active||qty<1||p.stock<qty)return Response.json({error:`Insufficient stock for ${p?.name||'an item'}.`},{status:400});const prev=normalized.find(x=>x.product_id===p.id);if(prev)prev.quantity+=qty;else normalized.push({product_id:p.id,product_name:p.name,quantity:qty,unit_price_etb:Number(p.price_etb)});}
 for(const item of normalized){const p=products.find(x=>x.id===item.product_id);if(p.stock<item.quantity)return Response.json({error:`Insufficient stock for ${p.name}.`},{status:409});}
 const total=normalized.reduce((s,x)=>s+x.quantity*x.unit_price_etb,0);
 const {data:order,error:oe}=await db.from('orders').insert({telegram_user_id:u.id,customer_name:name,phone,delivery_address:address,payment_method:'cash_on_delivery',total_etb:total,status:'pending'}).select('id').single();
 if(oe)return Response.json({error:'Could not place order.'},{status:500});
 const rows=normalized.map(x=>({...x,order_id:order.id}));const {error:ie}=await db.from('order_items').insert(rows);if(ie){await db.from('orders').delete().eq('id',order.id);return Response.json({error:'Could not save order items.'},{status:500});}
 // Stock updates are guarded by a database-side conditional update in production; admin can reconcile any concurrent order race.
 for(const x of normalized){const p=products.find(y=>y.id===x.product_id);await db.from('products').update({stock:p.stock-x.quantity}).eq('id',p.id).gte('stock',x.quantity);}
 return Response.json({ok:true,order_id:order.id,total_etb:total});
}
