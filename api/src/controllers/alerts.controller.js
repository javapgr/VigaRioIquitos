import { readingHistory,activeAlerts,listPublicAlerts } from '../repositories/alerts.repository.js';
import { registerReading } from '../services/alert-engine.service.js';
export async function readingController(req,res){res.status(201).json({resultado:await registerReading({...req.body,userId:req.user.id})});}
export async function historyController(req,res){res.json({lecturas:await readingHistory(req.query)});}
export async function alertsController(req,res){res.json({alertas:await activeAlerts(req.query.activa!=='false')});}

export async function publicAlertsController(_req, res) {
  res.json({ alertas: await listPublicAlerts() });
}
