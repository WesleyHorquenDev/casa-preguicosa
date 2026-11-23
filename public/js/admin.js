// Painel do administrador : CRUD de produtos

const menuListar = document.querySelector("#menu-listar");
const menuCadastrar = document.querySelector("#menu-cadastrar");
const telaLista = document.querySelector("#tela-lista");
const telaFormulario = document.querySelector("#tela-formulario");
const mensagem = document.querySelector("#mensagem");

const lista = document.querySelector("#lista-produtos");
const aviso = document.querySelector("#aviso");
const modelo = document.querySelector("#modelo-item");

const formulario = document.querySelector("#form-produto");
const tituloForm = document.querySelector("#titulo-form");
const botaoSalvar = document.querySelector("#botao-salvar");
const botaoCancelar = document.querySelector("#botao-cancelar");

// null = cadastrando um produto novo | id = editando o produto com esse id
let idEmEdicao = null;

// ------ Conversar com API -------
//Faz uma requisição para a API e devolve a resposta comvertida em JSON

async function chamarApi(metodo, caminho, produto){
    const resposta = await fetch(`/api/produtos${caminho}`, {
        method: metodo,
        headers: {"Content-Type" : "application/json"},
        body : produto ? JSON.stringify(produto) : undefined,

    })

    if(resposta.status === 204){
        return null; //Apagou, entao nao ha corpo na resposta
    }

    const dados = await resposta.json();

    if(!resposta.ok){
        throw new Error(dados.erro);
    }
    return dados;
}

function mostrarMensagem(texto, ehErro = false){
    mensagem.textContent = texto;
    mensagem.className = ehErro ? "mensagem mensagem-erro" : "mensagem";
    mensagem.hidden = false;
}


// ----- Menu Lateral : Trocar de Tela -----
// Mostra uma das telas e esconde a outra
function mostrarTela(nome){
    telaLista.hidden = nome !== "lista";
    telaFormulario.hidden = nome !== "formulario";

    // Destaca a opcao do menu
    const cadastrando = nome === "formulario" && idEmEdicao === null;
    menuCadastrar.classList.toggle("ativo", cadastrando);
    menuListar.classList.toggle("ativo", !cadastrando);
}

// Volta o formulario para o modo "novo produto"
function limparFormulario(){
    idEmEdicao = null;
    formulario.reset();

    tituloForm.textContent = "Novo Produto";
    botaoSalvar.textContent = "Cadastrar Produto";
}

// Abrir Lista
function abrirLista(){
    limparFormulario();
    mensagem.hidden = true;
    mostrarTela("lista");
}

menuListar.addEventListener("click", abrirLista);
botaoCancelar.addEventListener("click", abrirLista);

// Cadastrar o produto por meio do botao "Cadastrar Produto"
menuCadastrar.addEventListener("click", () => {
    limparFormulario;
    mensagem.hidden = true;
    mostrarTela("formulario");
});


// ----- READ -----
// Montar a linha de um produto a partir do <template> do admin.html
function criarItem(produto){
    const item = modelo.content.cloneNode(true); //Faz uma copia do modelo

    const preco = produto.preco.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

    item.querySelector(".item-foto").src = produto.fotoUrl;
    item.querySelector(".item-nome").textContent = produto.nome;
    item.querySelector(".item-detalhes").textContent = `${preco} - ${produto.quantidade} un.`;

    item.querySelector(".botao-editar").addEventListener("click", () => iniciarEdicao(produto));
    item.querySelector(".botao-excluir").addEventListener("click", () => excluir(produto));

    return item;
}

function iniciarEdicao(){
    alert("Clicou em Editar");
}

function excluir(){
    alert("Clicou em excluir");
}

async function carregarProdutos(){
    try{
        const produtos = await chamarApi("GET", "");

        lista.replaceChildren();  //esvaziar a lista de mostrar de novo

        for(const produto of produtos){
            lista.append(criarItem(produto));
        }

        aviso.textContent = "Nenhum produto cadastrado."
        aviso.hidden = produtos.length > 0;

    }catch(erro){
        aviso.textContent = erro.message;
        aviso.hidden = false;
    }
}

// ----- Inicio -----
// Assim que a página abre ou é executada, busca os produtos na API
carregarProdutos();
