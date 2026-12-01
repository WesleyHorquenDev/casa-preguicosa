// Conexão do servidor com o firebase
//Admin SDK: Permite trabalhar com o firebase para rodar no back-end

import { readFileSync } from "node:fs";
import { cert, initializeApp } from "firebase-admin"
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";


const key = process.env.FIREBASE_SERVICE_ACCOUNT
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
    : JSON.parse(readFileSync("./serviceAccountKey.json", "utf-8"));

initializeApp({credential: cert(key)});

//db: Conexão com o banco de dados do firebase
//auth: Conexão com o serviço de autenticação do firebase
export const db = getFirestore();
export const auth = getAuth();