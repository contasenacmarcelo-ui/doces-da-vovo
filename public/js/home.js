const produtos = {
    brigadeiro: {
        nome: "Brigadeiro",
        preco: "A partir de R$ 6,50",
        descricao: "Um clássico cremoso, preparado em pequenas porções para adoçar qualquer momento.",
        composicao: "Leite condensado, chocolate e manteiga. A finalização pode variar conforme a opção escolhida.",
        preparo: "Os ingredientes são cozidos lentamente até chegar ao ponto cremoso, depois o brigadeiro é porcionado e finalizado.",
        imagem: "../assets/brigadeiro.png",
        alt: "Brigadeiros da Doces da Vovó"
    },
    "bolo-caseiro": {
        nome: "Bolo caseiro",
        preco: "A partir de R$ 35,00",
        descricao: "Bolo macio, com gostinho de receita feita em casa e ideal para compartilhar.",
        composicao: "Farinha de trigo, ovos, açúcar e outros ingredientes que variam de acordo com o sabor escolhido.",
        preparo: "A massa é preparada e assada no dia, buscando uma textura fofinha e um sabor caseiro.",
        imagem: "../assets/bolo-caseiro.png",
        alt: "Bolo caseiro da Doces da Vovó"
    },
    pudim: {
        nome: "Pudim",
        preco: "A partir de R$ 18,00",
        descricao: "Pudim de textura delicada, acompanhado de calda de caramelo.",
        composicao: "Leite condensado, leite, ovos e açúcar para a calda.",
        preparo: "A mistura é assada em banho-maria até ficar firme e cremosa; depois, é refrigerada antes de servir.",
        imagem: "../assets/pudim.png",
        alt: "Pudim de leite da Doces da Vovó"
    },
    tortas: {
        nome: "Tortas Doces",
        preco: "A partir de R$ 45,00",
        descricao: "Tortas preparadas para deixar encontros e comemorações ainda mais especiais.",
        composicao: "Massa e recheio variam conforme o sabor escolhido. Consulte as opções disponíveis ao encomendar.",
        preparo: "Cada torta é montada sob encomenda, com massa e recheio preparados de acordo com o sabor escolhido.",
        imagem: "../assets/torta.webp",
        alt: ""
    }
}

const modal = document.getElementById("produto-modal")

if (modal) {
    const titulo = document.getElementById("produto-modal-titulo")
    const descricao = document.getElementById("produto-modal-descricao")
    const preco = document.getElementById("produto-modal-preco")
    const composicao = document.getElementById("produto-modal-composicao")
    const preparo = document.getElementById("produto-modal-preparo")
    const foto = document.getElementById("produto-modal-foto")
    const fechar = modal.querySelector(".produto-modal__fechar")
    const linkEncomenda = document.getElementById("produto-modal-encomenda")

    document.querySelectorAll(".doce[data-produto]").forEach((card) => {
        card.addEventListener("click", () => {
            const produto = produtos[card.dataset.produto]

            if (!produto) {
                console.error(`Não há detalhes cadastrados para o produto "${card.dataset.produto}".`)
                return
            }

            titulo.textContent = produto.nome
            const parametros = new URLSearchParams({ produto: card.dataset.produto })
            linkEncomenda.href = `/encomendar?${parametros.toString()}`
            descricao.textContent = produto.descricao
            preco.textContent = produto.preco
            composicao.textContent = produto.composicao
            preparo.textContent = produto.preparo
            foto.replaceChildren()
            foto.classList.toggle("produto-modal__foto--placeholder", !produto.imagem)

            if (produto.imagem) {
                const imagem = document.createElement("img")
                imagem.src = produto.imagem
                imagem.alt = produto.alt
                foto.append(imagem)
            } else {
                const textoFoto = document.createElement("span")
                textoFoto.textContent = "Foto em breve"
                foto.append(textoFoto)
            }

            modal.showModal()
        })
    })

    fechar.addEventListener("click", () => modal.close())

    modal.addEventListener("click", (evento) => {
        if (evento.target === modal) {
            modal.close()
        }
    })
}
