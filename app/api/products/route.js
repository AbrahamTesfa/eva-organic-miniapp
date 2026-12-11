import { db } from '../../../lib/db';
import { getUser } from '../../../lib/auth';
export const dynamic='force-dynamic';
export async function GET(req){
 const user=getUser(req); if(!user) return Response.json({error:'unauthorized'},{status:401});
 const {data,error}=await db.from('products').select('id,name,description,category,price_etb,image_url,stock,is_active').eq('is_active',true).order('created_at',{ascending:false});
 if(error)return Response.json({error:'Could not load products'},{status:500}); return Response.json({products:data||[]});
}
