import express from "express"
import {
    buscarPedidos,
    cadastrarPedidos,
    atualizarPedido,
    deletarPedido,
    garantirSchemaPedidos,
} from "../controllers/pedidosControllers.js"
import { requireAdmin } from "../middleware/adminAuth.js"

const router = express.Router()

router.get("/", garantirSchemaPedidos, buscarPedidos)
router.post("/", garantirSchemaPedidos, cadastrarPedidos)
router.put("/:id", requireAdmin, garantirSchemaPedidos, atualizarPedido)
router.delete("/:id", requireAdmin, garantirSchemaPedidos, deletarPedido)


export default router