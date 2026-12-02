import pool from "../config/db.js"

const produtos = Object.freeze({
    brigadeiro: "Brigadeiro",
    "bolo-caseiro": "Bolo caseiro",
    pudim: "Pudim",
    tortas: "Tortas doces",
})

let schemaPedidosPromise

async function inicializarSchemaPedidos() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS pedidos (
            id INT AUTO_INCREMENT PRIMARY KEY,
            nome VARCHAR(100) NOT NULL,
            email VARCHAR(150) NOT NULL,
            produto VARCHAR(60) NULL,
            observacoes VARCHAR(500) NULL,
            pedido VARCHAR(255) NOT NULL,
            criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            atualizado TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
    `)

    const [colunas] = await pool.execute(`
        SELECT COLUMN_NAME
        FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'pedidos'
          AND COLUMN_NAME IN ('produto', 'observacoes')
    `)
    const colunasExistentes = new Set(colunas.map((coluna) => coluna.COLUMN_NAME))

    if (!colunasExistentes.has("produto")) {
        try {
            await pool.query("ALTER TABLE pedidos ADD COLUMN produto VARCHAR(60) NULL AFTER email")
        } catch (error) {
            if (error.code !== "ER_DUP_FIELDNAME") throw error
        }
    }
    if (!colunasExistentes.has("observacoes")) {
        try {
            await pool.query("ALTER TABLE pedidos ADD COLUMN observacoes VARCHAR(500) NULL AFTER produto")
        } catch (error) {
            if (error.code !== "ER_DUP_FIELDNAME") throw error
        }
    }
}

function garantirSchemaPedidos(req, res, next) {
    if (!schemaPedidosPromise) {
        schemaPedidosPromise = inicializarSchemaPedidos().catch((error) => {
            schemaPedidosPromise = null
            throw error
        })
    }

    schemaPedidosPromise.then(() => next()).catch((error) => {
        console.error("Erro ao preparar o schema de pedidos:", error)
        res.status(503).json({
            mensagem: "O banco de dados não está pronto para receber encomendas. Verifique a configuração do MySQL.",
        })
    })
}

function texto(valor) {
    return typeof valor === "string" ? valor.trim() : ""
}

function validarDadosPedido(body = {}) {
    const dados = body && typeof body === "object" ? body : {}
    const nome = texto(dados.nome)
    const email = texto(dados.email)
    const produto = texto(dados.produto)
    const observacoes = texto(dados.observacoes)

    if (!nome || !email || !produto) {
        return { erro: "Nome, e-mail e produto são obrigatórios." }
    }
    if (nome.length > 100 || email.length > 150) {
        return { erro: "Nome ou e-mail excede o limite permitido." }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { erro: "Informe um e-mail válido." }
    }
    if (!Object.prototype.hasOwnProperty.call(produtos, produto)) {
        return { erro: "Selecione um produto válido." }
    }
    if (observacoes.length > 500) {
        return { erro: "As observações devem ter no máximo 500 caracteres." }
    }

    return { nome, email, produto, observacoes }
}

function resumoLegado(produto, observacoes) {
    const detalhe = observacoes ? ` - ${observacoes}` : ""
    return `${produtos[produto]}${detalhe}`.slice(0, 255)
}

async function buscarPedidos(req, res) {
    try {
        const [rows] = await pool.execute("SELECT * FROM pedidos ORDER BY criado_em DESC")
        return res.json(rows)
    } catch (error) {
        console.error("Erro ao buscar pedidos:", error)
        return res.status(500).json({ mensagem: "Erro ao buscar pedidos." })
    }
}

async function cadastrarPedidos(req, res) {
    const dados = validarDadosPedido(req.body)
    if (dados.erro) {
        return res.status(400).json({ mensagem: dados.erro })
    }

    try {
        await pool.execute(
            "INSERT INTO pedidos (nome, email, produto, observacoes, pedido) VALUES (?, ?, ?, ?, ?)",
            [
                dados.nome,
                dados.email,
                dados.produto,
                dados.observacoes || null,
                resumoLegado(dados.produto, dados.observacoes),
            ]
        )

        return res.status(201).json({ mensagem: "Encomenda enviada com sucesso!" })
    } catch (error) {
        console.error("Erro ao cadastrar encomenda:", error)
        return res.status(500).json({ mensagem: "Erro ao cadastrar a encomenda." })
    }
}

async function atualizarPedido(req, res) {
    const dados = validarDadosPedido(req.body)
    if (dados.erro) {
        return res.status(400).json({ mensagem: dados.erro })
    }

    try {
        const [pedidosExistentes] = await pool.execute(
            "SELECT id FROM pedidos WHERE id = ?",
            [req.params.id]
        )
        if (pedidosExistentes.length === 0) {
            return res.status(404).json({ mensagem: "Pedido não encontrado." })
        }

        await pool.execute(
            "UPDATE pedidos SET nome = ?, email = ?, produto = ?, observacoes = ?, pedido = ? WHERE id = ?",
            [
                dados.nome,
                dados.email,
                dados.produto,
                dados.observacoes || null,
                resumoLegado(dados.produto, dados.observacoes),
                req.params.id,
            ]
        )

        return res.json({ mensagem: "Pedido atualizado com sucesso." })
    } catch (error) {
        console.error("Erro ao atualizar pedido:", error)
        return res.status(500).json({ mensagem: "Erro ao atualizar o pedido." })
    }
}

async function deletarPedido(req, res) {
    try {
        const [resultado] = await pool.execute("DELETE FROM pedidos WHERE id = ?", [req.params.id])

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensagem: "Pedido não encontrado." })
        }

        return res.json({ mensagem: "Pedido deletado com sucesso." })
    } catch (error) {
        console.error("Erro ao deletar pedido:", error)
        return res.status(500).json({ mensagem: "Erro ao deletar o pedido." })
    }
}

export { buscarPedidos, cadastrarPedidos, atualizarPedido, deletarPedido, garantirSchemaPedidos }
