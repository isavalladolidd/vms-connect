// Variables ficticias para que los módulos se puedan importar en pruebas sin un .env real.
// Ninguna prueba hace llamadas de red a Supabase.
process.env.SUPABASE_URL ||= "http://localhost:54321";
process.env.SUPABASE_PUBLISHABLE_KEY ||= "test-publishable-key";
process.env.SUPER_SECRET_KEY ||= "test-secret";
