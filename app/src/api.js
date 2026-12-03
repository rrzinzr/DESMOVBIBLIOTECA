import Constants from "expo-constants";
import { Platform } from "react-native";

// O IP é detectado automaticamente: é o mesmo computador que roda o Expo e a API.
// Se precisar, troque manualmente, ex.: "http://192.168.0.10:3000"
const host = Constants.expoConfig?.hostUri?.split(":")[0];
// No Chrome (web) a API está no próprio computador: localhost.
export const BASE_URL =
  Platform.OS === "web" ? "http://localhost:3000" : host ? `http://${host}:3000` : "http://10.0.2.2:3000";

async function request(path, options = {}) {
  let resp;
  try {
    resp = await fetch(`${BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch (e) {
    throw new Error("Falha de conexão com o servidor. Verifique a rede e o IP da API.");
  }
  if (resp.status === 204) return null;
  let dados;
  try {
    dados = await resp.json();
  } catch (e) {
    throw new Error("Resposta inválida do servidor.");
  }
  if (!resp.ok) throw new Error(dados.erro || `Erro ${resp.status}`);
  return dados;
}

export const listarLivros = (busca = "") => request(`/livros?busca=${encodeURIComponent(busca)}`);
export const obterLivro = (id) => request(`/livros/${id}`);
export const criarLivro = (livro) => request("/livros", { method: "POST", body: JSON.stringify(livro) });
export const atualizarLivro = (id, livro) => request(`/livros/${id}`, { method: "PUT", body: JSON.stringify(livro) });
export const excluirLivro = (id) => request(`/livros/${id}`, { method: "DELETE" });
