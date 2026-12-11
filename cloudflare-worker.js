// Cloudflare Worker: proxy seguro de origem para o Google Apps Script.
// Configure a variável de ambiente APPS_SCRIPT_URL com sua URL /exec.
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json; charset=utf-8"
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return new Response(JSON.stringify({ok:false,error:"Use POST."}), {status:405,headers:cors});
    if (!env.APPS_SCRIPT_URL) return new Response(JSON.stringify({ok:false,error:"Configure APPS_SCRIPT_URL nas variáveis do Worker."}), {status:500,headers:cors});
    const payload = await request.text();
    const upstream = await fetch(env.APPS_SCRIPT_URL, { method:"POST", headers:{"Content-Type":"application/json"}, body:payload, redirect:"follow" });
    const body = await upstream.text();
    return new Response(body, { status: upstream.status, headers: cors });
  }
};
