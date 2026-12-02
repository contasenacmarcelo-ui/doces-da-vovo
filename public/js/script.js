const formulario = document.getElementById("formulario")
const nomeInput = document.getElementById("nome")
const emailInput = document.getElementById("email")
const produtoInput = document.getElementById("produto")
const observacoesInput = document.getElementById("observacoes")
const mensagem = document.getElementById("exibirMensagem")
const url = "/pedidos"

const produtoDaUrl = new URLSearchParams(window.location.search).get("produto")
if ([...produtoInput.options].some((option) => option.value === produtoDaUrl)) {
    produtoInput.value = produtoDaUrl
}

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault()

    const nome = nomeInput.value.trim()
    const email = emailInput.value.trim()
    const produto = produtoInput.value
    const observacoes = observacoesInput.value.trim()

    if (!nome || !email || !produto) {
        exibirMensagem("Preencha seu nome, e-mail e escolha um doce.", "ERROR")
        return
    }

    try {
        const resposta = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ nome, email, produto, observacoes })
        })

        const dados = await resposta.json()

        if (!resposta.ok) {
            exibirMensagem(dados.mensagem || dados.erro || "Não foi possível enviar a encomenda.", "ERROR")
            return
        }

        formulario.reset()
        produtoInput.value = ""
        exibirMensagem(dados.mensagem || "Encomenda enviada com sucesso!", "Sucesso")
    } catch (e) {
        console.error("Erro ao cadastrar encomenda", e)
        exibirMensagem("Não foi possível enviar a encomenda. Tente novamente.", "ERROR")
    }
})

function exibirMensagem(texto, tipo) {
    mensagem.textContent = texto
    mensagem.dataset.tipo = tipo
    window.clearTimeout(exibirMensagem.timer)
    exibirMensagem.timer = window.setTimeout(() => {
        mensagem.textContent = ""
        mensagem.removeAttribute("data-tipo")
    }, 4000)
}