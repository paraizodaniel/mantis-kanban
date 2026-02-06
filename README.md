# 🟪 Mantis Kanban

Kanban board moderno para o MantisBT, com drag & drop, filtros e tema dark/light.

![React](https://img.shields.io/badge/React-18-blue)
![Vite](https://img.shields.io/badge/Vite-6-purple)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-cyan)

## ⚡ Quick Start

```bash
# 1. Instalar dependências
npm install

# 2. Rodar em modo desenvolvimento
npm run dev

# 3. Acessar no browser
# http://localhost:3000
```

## 🔌 Conectando ao Mantis

### Rodando Local (sem CORS)

Se o Mantis está na mesma rede, você pode ter problemas de CORS. Duas opções:

**Opção 1 — Configurar CORS no Apache/Nginx do Mantis:**

```apache
# No Apache (httpd.conf ou .htaccess do Mantis)
Header set Access-Control-Allow-Origin "http://localhost:3000"
Header set Access-Control-Allow-Methods "GET, POST, PATCH, DELETE, OPTIONS"
Header set Access-Control-Allow-Headers "Authorization, Content-Type"
```

```nginx
# No Nginx
add_header Access-Control-Allow-Origin "http://localhost:3000";
add_header Access-Control-Allow-Methods "GET, POST, PATCH, DELETE, OPTIONS";
add_header Access-Control-Allow-Headers "Authorization, Content-Type";
```

**Opção 2 — Usar o proxy do Vite (já configurado):**

Edite `vite.config.js` e coloque a URL do seu Mantis no target do proxy:

```js
proxy: {
  '/api/mantis': {
    target: 'https://SEU-MANTIS.com.br',
    changeOrigin: true,
    secure: false,
    rewrite: (path) => path.replace(/^\/api\/mantis/, '/api/rest'),
  }
}
```

Depois na tela de login, use `http://localhost:3000` como URL (o proxy redirecionará).

### Gerando o API Token no Mantis

1. Acesse o MantisBT
2. Vá em **Minha Conta** → **API Tokens**
3. Crie um novo token e copie
4. Cole na tela de configuração do Kanban

## 🏗 Deploy na Vercel

```bash
# 1. Editar vercel.json e trocar YOUR_MANTIS_URL_HERE pela URL real
# 2. Deploy
npx vercel
```

## 🎯 Funcionalidades

- ✅ Kanban com colunas dinâmicas baseadas nos status do Mantis
- ✅ Drag & drop com @dnd-kit para mover chamados entre status
- ✅ Optimistic updates (move instantâneo, rollback em caso de erro)
- ✅ Filtros por projeto, responsável e prioridade
- ✅ Busca textual por ID, título, responsável ou relator
- ✅ Contadores por coluna
- ✅ Modal de detalhes com mudança rápida de status
- ✅ Adicionar notas pelo modal
- ✅ Link direto para o chamado no Mantis
- ✅ Tema dark/light com persistência
- ✅ Visibilidade de colunas configurável
- ✅ Auto-refresh a cada 2 minutos
- ✅ Modo demonstração para preview
- ✅ Paginação automática (busca todos os chamados)
- ✅ Persistência de configuração em localStorage

## 📁 Estrutura

```
src/
├── api/
│   ├── constants.js      # Status, prioridades, dados demo
│   └── mantisClient.js   # Client REST API
├── components/
│   ├── Board/
│   │   ├── KanbanBoard.jsx   # Container DnD
│   │   ├── KanbanColumn.jsx  # Coluna droppable
│   │   ├── KanbanCard.jsx    # Card draggable
│   │   └── DragOverlay.jsx   # Card flutuante ao arrastar
│   ├── Detail/
│   │   └── IssueModal.jsx    # Modal de detalhes
│   ├── Filters/
│   │   └── FilterBar.jsx     # Barra de filtros
│   ├── Layout/
│   │   ├── Header.jsx        # Cabeçalho
│   │   └── Toast.jsx         # Notificações
│   └── Setup/
│       └── ConfigScreen.jsx  # Tela de login
├── store/
│   └── configStore.js        # Persistência localStorage
├── utils/
│   └── helpers.js            # Utilitários
├── App.jsx                   # Orquestrador principal
├── main.jsx                  # Entry point
└── index.css                 # Estilos globais + Tailwind
```

## 🔧 Requisitos

- MantisBT 2.8.0+ (para suporte ao PATCH na API REST)
- Node.js 18+
- npm 9+
