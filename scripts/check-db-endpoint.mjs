// Build diagnostic. Only public DNS endpoint and port; never log credentials.
if(process.env.UNIPEDIA_DATABASE_URL){
  try{
    const u=new URL(process.env.UNIPEDIA_DATABASE_URL);
    if(/^aws-\d+-[a-z0-9-]+\.pooler\.supabase\.com$/.test(u.hostname)||/^db\.[a-z0-9]+\.supabase\.co$/.test(u.hostname))
      console.log('Database endpoint (no credentials): '+u.hostname+':'+(u.port||'5432'));
  }catch{console.log('Database endpoint configuration cannot be parsed');}
}
