import React, { useEffect, useState, useCallback } from "react";
import {
  SafeAreaView, View, Text, TextInput, TouchableOpacity, FlatList,
  ActivityIndicator, Alert, Switch, StyleSheet, StatusBar, Platform,
} from "react-native";
import { listarLivros, obterLivro, criarLivro, atualizarLivro, excluirLivro } from "./src/api";

// Alert.alert não funciona no navegador, então usamos window.alert/confirm na web.
const aviso = (titulo, msg) =>
  Platform.OS === "web" ? window.alert(`${titulo}: ${msg}`) : Alert.alert(titulo, msg);
const confirmar = (msg, aoConfirmar) => {
  if (Platform.OS === "web") { if (window.confirm(msg)) aoConfirmar(); return; }
  Alert.alert("Excluir", msg, [
    { text: "Cancelar", style: "cancel" },
    { text: "Excluir", style: "destructive", onPress: aoConfirmar },
  ]);
};

export default function App() {
  const [tela, setTela] = useState({ nome: "lista" }); // lista | detalhe | form
  return (
    <SafeAreaView style={s.container}>
      <StatusBar barStyle="light-content" />
      <View style={s.header}><Text style={s.headerTxt}>📚 Biblioteca</Text></View>
      {tela.nome === "lista" && <Lista ir={setTela} />}
      {tela.nome === "detalhe" && <Detalhe id={tela.id} ir={setTela} />}
      {tela.nome === "form" && <Form id={tela.id} ir={setTela} />}
    </SafeAreaView>
  );
}

// ---------- LISTAGEM (GET /livros) ----------
function Lista({ ir }) {
  const [livros, setLivros] = useState([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const carregar = useCallback(async () => {
    setCarregando(true); setErro(null);
    try { setLivros(await listarLivros(busca)); }
    catch (e) { setErro(e.message); }
    finally { setCarregando(false); }
  }, [busca]);

  useEffect(() => { carregar(); }, [carregar]);

  return (
    <View style={s.body}>
      <TextInput style={s.input} placeholder="Buscar por título ou autor" value={busca} onChangeText={setBusca} />
      {carregando && <ActivityIndicator size="large" color="#1e3a8a" />}
      {erro && (
        <View style={s.erroBox}>
          <Text style={s.erroTxt}>{erro}</Text>
          <TouchableOpacity onPress={carregar}><Text style={s.link}>Tentar novamente</Text></TouchableOpacity>
        </View>
      )}
      <FlatList
        data={livros}
        keyExtractor={(l) => String(l.id)}
        ListEmptyComponent={!carregando && !erro ? <Text style={s.vazio}>Nenhum livro encontrado.</Text> : null}
        renderItem={({ item }) => (
          <TouchableOpacity style={s.card} onPress={() => ir({ nome: "detalhe", id: item.id })}>
            <Text style={s.titulo}>{item.titulo}</Text>
            <Text style={s.sub}>{item.autor}{item.ano ? ` • ${item.ano}` : ""}</Text>
            <Text style={{ color: item.disponivel ? "#15803d" : "#b91c1c" }}>
              {item.disponivel ? "Disponível" : "Emprestado"}
            </Text>
          </TouchableOpacity>
        )}
      />
      <TouchableOpacity style={s.btn} onPress={() => ir({ nome: "form" })}>
        <Text style={s.btnTxt}>+ Cadastrar livro</Text>
      </TouchableOpacity>
    </View>
  );
}

// ---------- CONSULTA (GET /livros/:id) e EXCLUSÃO (DELETE) ----------
function Detalhe({ id, ir }) {
  const [livro, setLivro] = useState(null);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    obterLivro(id).then(setLivro).catch((e) => setErro(e.message));
  }, [id]);

  const excluir = () =>
    confirmar("Deseja realmente excluir este livro?", async () => {
      try { await excluirLivro(id); ir({ nome: "lista" }); }
      catch (e) { aviso("Erro", e.message); }
    });

  if (erro) return <View style={s.body}><Text style={s.erroTxt}>{erro}</Text><Voltar ir={ir} /></View>;
  if (!livro) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color="#1e3a8a" />;

  return (
    <View style={s.body}>
      <Text style={s.titulo}>{livro.titulo}</Text>
      <Text style={s.sub}>Autor: {livro.autor}</Text>
      <Text style={s.sub}>Ano: {livro.ano ?? "—"}</Text>
      <Text style={s.sub}>Situação: {livro.disponivel ? "Disponível" : "Emprestado"}</Text>
      <TouchableOpacity style={s.btn} onPress={() => ir({ nome: "form", id })}><Text style={s.btnTxt}>Editar</Text></TouchableOpacity>
      <TouchableOpacity style={[s.btn, { backgroundColor: "#b91c1c" }]} onPress={excluir}><Text style={s.btnTxt}>Excluir</Text></TouchableOpacity>
      <Voltar ir={ir} />
    </View>
  );
}

// ---------- CADASTRO (POST) e ATUALIZAÇÃO (PUT) ----------
function Form({ id, ir }) {
  const [titulo, setTitulo] = useState("");
  const [autor, setAutor] = useState("");
  const [ano, setAno] = useState("");
  const [disponivel, setDisponivel] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!id) return;
    obterLivro(id).then((l) => {
      setTitulo(l.titulo); setAutor(l.autor); setAno(l.ano ? String(l.ano) : ""); setDisponivel(l.disponivel);
    }).catch((e) => aviso("Erro", e.message));
  }, [id]);

  const salvar = async () => {
    if (!titulo.trim() || !autor.trim()) return aviso("Atenção", "Informe título e autor.");
    setSalvando(true);
    try {
      const dados = { titulo, autor, ano, disponivel };
      if (id) await atualizarLivro(id, dados); else await criarLivro(dados);
      ir({ nome: "lista" });
    } catch (e) { aviso("Erro", e.message); }
    finally { setSalvando(false); }
  };

  return (
    <View style={s.body}>
      <Text style={s.titulo}>{id ? "Editar livro" : "Novo livro"}</Text>
      <TextInput style={s.input} placeholder="Título" value={titulo} onChangeText={setTitulo} />
      <TextInput style={s.input} placeholder="Autor" value={autor} onChangeText={setAutor} />
      <TextInput style={s.input} placeholder="Ano" keyboardType="numeric" value={ano} onChangeText={setAno} />
      <View style={s.linha}><Text>Disponível</Text><Switch value={disponivel} onValueChange={setDisponivel} /></View>
      <TouchableOpacity style={s.btn} onPress={salvar} disabled={salvando}>
        <Text style={s.btnTxt}>{salvando ? "Salvando..." : "Salvar"}</Text>
      </TouchableOpacity>
      <Voltar ir={ir} />
    </View>
  );
}

const Voltar = ({ ir }) => (
  <TouchableOpacity onPress={() => ir({ nome: "lista" })}><Text style={[s.link, { marginTop: 12, textAlign: "center" }]}>← Voltar</Text></TouchableOpacity>
);

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f6" },
  header: { backgroundColor: "#1e3a8a", padding: 16, paddingTop: 36 },
  headerTxt: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  body: { flex: 1, padding: 16 },
  input: { backgroundColor: "#fff", borderRadius: 8, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: "#d1d5db" },
  card: { backgroundColor: "#fff", borderRadius: 10, padding: 14, marginBottom: 10, elevation: 2 },
  titulo: { fontSize: 18, fontWeight: "bold", marginBottom: 6 },
  sub: { color: "#4b5563", marginBottom: 4 },
  btn: { backgroundColor: "#1e3a8a", padding: 14, borderRadius: 8, alignItems: "center", marginTop: 10 },
  btnTxt: { color: "#fff", fontWeight: "bold" },
  link: { color: "#1e3a8a", fontWeight: "bold" },
  vazio: { textAlign: "center", color: "#6b7280", marginTop: 20 },
  erroBox: { backgroundColor: "#fee2e2", padding: 12, borderRadius: 8, marginBottom: 10 },
  erroTxt: { color: "#b91c1c", marginBottom: 6 },
  linha: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
});
