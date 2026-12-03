# Biblioteca – App Móvel + API

## 1. Rodar a API
```
cd api
npm install
npm start        # http://localhost:3000
```
Teste rápido: `curl http://localhost:3000/livros`

## 2. Rodar o app (Expo)
1. Descubra o IP do seu computador (ex.: `ipconfig` / `ifconfig`).
2. Edite `app/src/api.js` e ajuste `BASE_URL` (ex.: `http://192.168.0.10:3000`).
3. ```
   cd app
   npm install
   npx expo start
   ```
4. Abra no celular com o app **Expo Go** (celular e PC na mesma rede Wi-Fi).

## Endpoints
| Método | Rota | Função |
|---|---|---|
| GET | /livros | Lista (aceita `?busca=`) |
| GET | /livros/:id | Consulta |
| POST | /livros | Cadastro |
| PUT | /livros/:id | Atualização |
| DELETE | /livros/:id | Exclusão |

## Rodar no Chrome (web)
```
cd app
npm install
npx expo install react-dom react-native-web @expo/metro-runtime
npx expo start --web
```
Abre em http://localhost:8081. A API (`npm start` na pasta api) precisa estar rodando.
