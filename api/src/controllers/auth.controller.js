import { login, profile, register } from '../services/auth.service.js';

export async function registerController(req, res) { res.status(201).json(await register(req.body)); }
export async function loginController(req, res) { res.json(await login(req.body)); }
export function profileController(req, res) { res.json(profile(req.user)); }
