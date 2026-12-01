//API da loja: Servidor Express com CRUD de produtos

import express, { NextFunction, Request, Response } from "express";
import { auth, db } from "./firebase";

const app = express();
const port = 3000;

app.use(express.json());  //Permite receber JSON no corpo das requisiçoes
app.use(express.static("public"));  //Entrega as páginas HTMML, CSS, JS

//Para que a rota funcione pela Vercel
app.get("/", (req, res) => {
    res.redirect("./index.html");  //Redireciona para a página inicial    
});


const produtos = db.collection("produtos");

interface Produto {
    nome: string,
    descricao: string,
    preco: number,
    quantidade: number,
    fotoUrl: string
}

// ----- Funções de Apoio -----

function validar(produto: Produto): string {
    if (typeof produto.nome !== "string" || produto.nome.trim() === "") {
        return "Informe o nome do produto."
    }

    if (typeof produto.descricao !== "string" || produto.descricao.trim() === "") {
        return "Informe a descrição do produto."
    }

    if (typeof produto.preco !== "number" || produto.preco < 0) {
        return "Informe um preço válido."
    }

    if (typeof produto.quantidade !== "number" || produto.quantidade < 0) {
        return "Informe uma quantidade válida."
    }

    if (typeof produto.fotoUrl !== "string" || !produto.fotoUrl.startsWith("http")) {
        return "Informe a URL da foto do produto."
    }
    return "";
}

// Middleware (função intermediária) que protege as rotas do administrador.
//
// O front-end faz login no Firebase Authentication e recebe um token.
// Em cada requisição protegida ele envia esse token no cabeçalho:
//
// Authorization: Bearer &lt;token&gt;
//
// Aqui o servidor confere com o Firebase se o token é verdadeiro.
async function autenticar(req: Request, res: Response, next: NextFunction) {
    const cabecalho = req.headers.authorization ?? "";
    const token = cabecalho.replace("Bearer ", "");
    try {
        await auth.verifyIdToken(token);
        next(); // tudo certo: segue para a rota
    } catch {
        res.status(401).json({ erro: "Você precisa estar logado." });
    }
}

// ----- Rota de Leitura -----
// ---------- Rotas públicas (qualquer visitante) ----------

//READ - lista de produtos
app.get("/api/produtos", async (req, res) => {
    const resultado = await produtos.orderBy("criadoEm", "desc").get();
    const lista = resultado.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    res.json(lista);
});

//READ : ID - buscar um produto específico
app.get("/api/produtos/:id", async (req, res) => {
    const id = String(req.params.id);
    const doc = await produtos.doc(id).get();

    if (!doc.exists) {
        res.status(404).json({ erro: "Produto não encontrado." });
        return;
    }

    res.json({ id: doc.id, ...doc.data() });

});


// ----- Rota de Escrita -----
// ---------- Rotas protegidas (precisam de login) ----------
// O middleware &quot;autenticar&quot; roda antes da função da rota.

//CREATE - cadastro de produto
app.post("/api/produtos", autenticar, async (req, res) => {
    const { nome, descricao, preco, quantidade, fotoUrl }: Produto = req.body ?? {};
    const produto = {
        nome,
        descricao,
        preco,
        quantidade,
        fotoUrl
    }

    const erro = validar(produto);
    if (erro) {
        res.status(400).json({ erro });
        return;
    }

    const doc = await produtos.add({ ...produto, criadoEm: Date.now() });
    res.status(201).json({ id: doc.id, ...produto });
});

// UPDATE - atualizar o produto
app.put("/api/produtos/:id", autenticar, async (req, res) => {
    const { nome, descricao, preco, quantidade, fotoUrl }: Produto = req.body ?? {};
    const produto = {
        nome,
        descricao,
        preco,
        quantidade,
        fotoUrl
    }

    const erro = validar(produto);
    if (erro) {
        res.status(400).json({ erro: "Não foi possível atualizar o produto. " });
        return;
    }

    const id = String(req.params.id);
    const referencia = produtos.doc(id);
    const doc = await referencia.get();

    if (!doc.exists) {
        res.status(404).json({ erro: "Produto não encontrado." });
        return;
    }

    await referencia.update({ ...produto });
    res.json({ id: doc.id, ...produto });

});

// DELETE - remover o produto
app.delete("/api/produtos/:id", autenticar, async (req, res) => {
    const id = String(req.params.id);
    const referencia = produtos.doc(id);
    const doc = await referencia.get();

    if (!doc.exists) {
        res.status(404).json({ erro: "Produto não encontrado." });
        return;
    }

    await referencia.delete();
    res.status(204).send();
});


//TRATAMENTO DE ERROS
app.use((erro: Error, req: Request, res: Response, next: NextFunction) => {
    console.log(erro);
    res.status(500).json({ erro: "Erro interno do servidor." });
});




app.listen(port, (erro) => {
    if (erro) {
        console.log(`Não foi poss[ivel iniciar: a porta $(port) já está em uso.`);
        process.exit(1);
    }
    console.log(`Servidor iniciado em http://localhost:${port}.`);
});



