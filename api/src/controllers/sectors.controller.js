import { createSector,listSectors,updateSector } from '../repositories/sectors.repository.js';
import { AppError } from '../middlewares/errors.js';
export async function listSectorsController(_req,res){res.json({sectores:await listSectors()});}
export async function createSectorController(req,res){res.status(201).json({sector:await createSector(req.body)});}
export async function updateSectorController(req,res){const sector=await updateSector(req.params.id,req.body);if(!sector)throw new AppError(404,'SECTOR_NO_ENCONTRADO','El sector no existe');res.json({sector});}
