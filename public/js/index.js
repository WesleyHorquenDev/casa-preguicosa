//Vitrine: busca os produtos na API e monta os cards na tela

const lista = document.querySelector("#lista-produtos");
const aviso = document.querySelector("#aviso");
const modelo = document.querySelector("#modelo-produto");

// Montar o cartao de um produto a partir do <template> do index.html

function criarCartao(produto){
    const cartao = modelo.content.cloneNode(true); //copia o modelo

    cartao.querySelector(".produto-foto").src = produto.fotoUrl;
    cartao.querySelector(".produto-nome").textContent = produto.nome;
    cartao.querySelector(".produto-descricao").textContent = produto.descricao;

    // 22.20 R$ 22,20
    cartao.querySelector(".preco").textContent = produto.preco.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
    
    const etiqueta = cartao.querySelector(".etiqueta");
    if(produto.quantidade > 0){
        etiqueta.textContent = `${produto.quantidade} em estoque`;
    }else{
        etiqueta.textContent = "Produto esgotado";
        etiqueta.classList.add("etiqueta-esgotado");
    }

    return cartao;
}

async function carregarProdutos(){
    try{
        const resposta = await fetch("/api/produtos");
        const produtos = await resposta.json();

        if(produtos.length === 0) {
            aviso.textContent = "Nenhum produto cadastrado";
            return;
        } 

        aviso.hidden = true; //esconde a mensagem de aviso

        for(const produto of produtos){
            lista.append(criarCartao(produto));
        }
    }catch{
        aviso.textContent = "Erro ao carregar os produtos. Tente novamente mais tarde.";
    }
}

carregarProdutos();
