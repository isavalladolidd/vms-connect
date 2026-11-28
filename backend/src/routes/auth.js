// documentation: docs/backend/routes-auth.md
import express from "express";
import supabase, { createUserClient } from "../clients/vms_supabase.js";
import { BearerTokenGlobal, SupabaseJWT } from "../middlewares/auth.js";

const router = express.Router()

function isUpstreamNetworkError(error) {
    const msg = String(error?.message || "").toLowerCase();
    return msg.includes("fetch failed") || msg.includes("enotfound") || msg.includes("econnrefused");
}

router.post("/login",BearerTokenGlobal, async (req,res) => {
    const email = req.body?.email;
    const password = req.body?.password;

    if (!email || !password){
        return res.status(400).json({ error: "Email and password are required" })
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error){
        if (isUpstreamNetworkError(error)) {
            return res.status(503).json({
                error: "Supabase project is unreachable (DNS ENOTFOUND). Check SUPABASE_URL or unpause the project in Supabase Dashboard.",
                code: "SUPABASE_UNREACHABLE",
            });
        }
        return res.status(401).json({ error: "Invalid credentials" })
    }

    if (!data?.session){
        return res.status(401).json({ error: "Invalid credentials" })
    }

    res.json({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        expires_at: data.session.expires_at,
        user: { id: data.user.id, email: data.user.email },
    })
})

router.post("/signup", BearerTokenGlobal, async (req, res) => {
    const email = req.body?.email;
    const password = req.body?.password;
    const name = req.body?.name;

    if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
    }

    if (String(password).length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: name ? { data: { name } } : undefined,
    });

    if (error || !data?.user) {
        if (isUpstreamNetworkError(error)) {
            return res.status(503).json({
                error: "Supabase project is unreachable (DNS ENOTFOUND). Check SUPABASE_URL or unpause the project in Supabase Dashboard.",
                code: "SUPABASE_UNREACHABLE",
            });
        }
        return res.status(400).json({ error: error?.message || "Could not create account" });
    }

    res.status(201).json({
        access_token: data.session?.access_token ?? null,
        refresh_token: data.session?.refresh_token ?? null,
        expires_at: data.session?.expires_at ?? null,
        confirmation_required: !data.session,
        user: { id: data.user.id, email: data.user.email },
    });
})

router.post("/refresh", BearerTokenGlobal, async (req,res) => {
    const refresh_token = req.body?.refresh_token;

    if (!refresh_token){
        return res.status(400).json({ error: "refresh_token is required" })
    }

    const { data, error } = await supabase.auth.refreshSession({ refresh_token })

    if (error || !data.session){
        return res.status(401).json({ error: "Invalid refresh token" })
    }

    res.json({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        expires_at: data.session.expires_at,
        user: data.user ? { id: data.user.id, email: data.user.email } : undefined,
    })
})

router.post("/logout", SupabaseJWT, async (req, res) => {
    const userClient = createUserClient(req.auth.accessToken);
    const { error } = await userClient.auth.signOut();

    if (error) {
        return res.status(500).json({ error: "Failed to revoke session" });
    }

    res.json({ ok: true });
})

router.get("/me", SupabaseJWT, (req,res) => {
    res.json({ id: req.user.id, email: req.user.email })
})

export default router
