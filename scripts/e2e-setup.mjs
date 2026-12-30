import mysql from 'mysql2/promise';
import { SignJWT } from 'jose';
import { writeFile } from 'node:fs/promises';
if(process.env.MANUS_WEBDEV_TEST_ACTIVE !== '1') throw new Error('Isolated environment required');
const conn=await mysql.createConnection(process.env.DATABASE_URL);
try {
 for(const [id,name] of [['tarezo-e2e-owner','مالك المعاينة'],['tarezo-e2e-outsider','حساب آخر']]){
 await conn.execute('INSERT INTO users (openId,name,role,lastSignedIn,teamRole) VALUES (?,?,?,NOW(),NULL)',[id,name,'user']);
 const token=await new SignJWT({openId:id,appId:process.env.MANUS_PROJECT_ID,name}).setProtectedHeader({alg:'HS256'}).setIssuedAt().setExpirationTime('1h').sign(new TextEncoder().encode(process.env.MANUS_JWT_SECRET));
 await writeFile(`/tmp/tarezo-e2e-${new URL(process.env.DATABASE_URL).port}-${id}.token`,token,{mode:0o600});
 }
 console.log('Isolated owner and outsider identities prepared');
} finally {await conn.end();}
