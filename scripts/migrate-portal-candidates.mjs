// Run from the ICSI Next.js repository with Node 22+ and secrets loaded locally.
// Does not delete the source or overwrite an existing destination.
import { get, head, put } from "@vercel/blob";
import crypto from "node:crypto";
const key="portal/candidates.json";
const privateToken=process.env.PORTAL_PRIVATE_BLOB_TOKEN;
const publicToken=process.env.BLOB_READ_WRITE_TOKEN;
const args=process.argv.slice(2);
const mode=args[0];
if(!privateToken)throw new Error("Missing PORTAL_PRIVATE_BLOB_TOKEN");
if(!["--copy-public","--initialize-empty","--verify"].includes(mode)||args.length!==1)throw new Error("Choose --copy-public, --initialize-empty or --verify");
const priv={access:"private",token:privateToken};
const previous=await get(key,{...priv,useCache:false});
async function read(result){
  if(!result||result.statusCode!==200||!result.stream)throw new Error("Candidate database missing/unreadable");
  const bytes=Buffer.from(await new Response(result.stream).arrayBuffer());
  const map=JSON.parse(bytes.toString("utf8"));
  if(!map||typeof map!=="object"||Array.isArray(map))throw new Error("Unexpected database format");
  for(const value of Object.values(map))if(!value||typeof value!=="object"||Array.isArray(value))throw new Error("Unexpected candidate record");
  return {bytes,count:Object.keys(map).length};
}
const sha=bytes=>crypto.createHash("sha256").update(bytes).digest("hex");
if(mode==="--verify"){
  const verified=await read(previous);
  console.log("Private candidate database verified. Record count:",verified.count);
  process.exit(0);
}
if(previous)throw new Error("Private destination already exists. Refusing to overwrite.");
let source={bytes:Buffer.from("{}"),count:0};
if(mode==="--copy-public"){
  if(!publicToken||publicToken===privateToken)throw new Error("Separate original public and new private store tokens are required.");
  const before=await head(key,{token:publicToken});
  const original=await get(key,{access:"public",token:publicToken});
  source=await read(original);
  const after=await head(key,{token:publicToken});
  if(!before.etag||before.etag!==after.etag||original.blob.etag!==after.etag)throw new Error("Source changed or is cached. Freeze candidate changes, wait, then retry.");
}
await put(key,source.bytes,{...priv,addRandomSuffix:false,allowOverwrite:false,contentType:"application/json"});
const copied=await read(await get(key,{...priv,useCache:false}));
if(sha(source.bytes)!==sha(copied.bytes)||source.count!==copied.count)throw new Error("Verification mismatch. Stop rollout and investigate.");
console.log("Verified private database. Records copied:",copied.count);
console.log("Original public database was NOT deleted. Keep all candidate writes paused until the new deployment is verified.");
