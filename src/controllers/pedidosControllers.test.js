import test from "node:test"
import assert from "node:assert/strict"
import { cadastrarPedidos } from "./pedidosControllers.js"

function criarResposta() {
    return {
        statusCode: 200,
        body: null,
        status(codigo) {
            this.statusCode = codigo
            return this
        },
        json(conteudo) {
            this.body = conteudo
            return this
        },
    }
}

test("rejeita produto que não pertence ao catálogo", async () => {
    const resposta = criarResposta()

    await cadastrarPedidos({
        body: {
            nome: "Cliente",
            email: "cliente@example.com",
            produto: "produto-inexistente",
        },
    }, resposta)

    assert.equal(resposta.statusCode, 400)
    assert.equal(resposta.body.mensagem, "Selecione um produto válido.")
})

test("exige a seleção de um produto", async () => {
    const resposta = criarResposta()

    await cadastrarPedidos({
        body: {
            nome: "Cliente",
            email: "cliente@example.com",
            observacoes: "Sem açúcar",
        },
    }, resposta)

    assert.equal(resposta.statusCode, 400)
    assert.equal(resposta.body.mensagem, "Nome, e-mail e produto são obrigatórios.")
})

test("limita observações ao tamanho suportado pelo formulário e banco", async () => {
    const resposta = criarResposta()

    await cadastrarPedidos({
        body: {
            nome: "Cliente",
            email: "cliente@example.com",
            produto: "tortas",
            observacoes: "x".repeat(501),
        },
    }, resposta)

    assert.equal(resposta.statusCode, 400)
    assert.equal(resposta.body.mensagem, "As observações devem ter no máximo 500 caracteres.")
})
