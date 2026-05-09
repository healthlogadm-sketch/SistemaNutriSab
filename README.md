# Sistema Nutri Sab 🥗

Um sistema completo de gestão para nutricionistas, desenvolvido com foco em performance, estética premium e segurança de dados.

## 🚀 O Projeto

O **Sistema Nutri Sab** foi idealizado para facilitar o dia a dia de profissionais da nutrição. Ele permite o gerenciamento centralizado de pacientes, acompanhamento de evolução antropométrica, registro de hábitos e histórico de consultas, tudo em uma interface moderna e intuitiva.

## ✨ Principais Funcionalidades

- **Gestão de Pacientes**: Cadastro completo e organizado em etapas (Dados Pessoais, Clínico e Hábitos).
- **Perfil do Paciente**: Painel centralizado com todas as informações, consultas e planos alimentares.
- **Acompanhamento de Evolução**: Gráficos dinâmicos de peso para visualização clara do progresso do paciente.
- **Histórico de Consultas**: Registro detalhado de medidas (cintura, quadril, % de gordura) e observações clínicas.
- **Autenticação e Segurança**: Sistema protegido por Supabase Auth e políticas de RLS (Row Level Security).
- **Design Premium**: Interface responsiva, com estética moderna, animações suaves e foco na melhor experiência do usuário (UX).

## 🛠️ Tecnologias Utilizadas

O projeto utiliza as tecnologias mais robustas do mercado:

- **Frontend**: [React](https://reactjs.org/) com [Vite](https://vitejs.dev/) para um desenvolvimento veloz.
- **Linguagem**: [TypeScript](https://www.typescriptlang.org/) para maior segurança e qualidade de código.
- **Backend & Database**: [Supabase](https://supabase.com/) (PostgreSQL + Auth).
- **Estilização**: CSS Vanilla (Design System proprietário para máxima performance e controle visual).
- **Gráficos**: [Recharts](https://recharts.org/).
- **Ícones**: [Lucide React](https://lucide.dev/).

## 👨‍💻 Processo de Desenvolvimento

Este projeto foi construído através de uma metodologia de **Pair Programming** entre o desenvolvedor e o assistente de IA **Antigravity**. O desenvolvimento seguiu um fluxo iterativo e rigoroso:

1.  **Arquitetura**: Planejamento do esquema do banco de dados no Supabase e fluxos de navegação.
2.  **UI/UX**: Implementação de um sistema de design consistente baseado em tokens CSS.
3.  **Desenvolvimento Modular**: Criação de componentes reutilizáveis e páginas focadas em tarefas específicas.
4.  **Segurança**: Revisão constante de segurança, garantindo que credenciais sensíveis nunca fossem expostas ou versionadas.
5.  **Qualidade**: Processo de build contínuo para garantir a ausência de erros de compilação.

## ⚙️ Como Executar o Projeto

### Pré-requisitos
- Node.js instalado
- Conta no Supabase

### Instalação
1. Clone o repositório:
   ```bash
   git clone https://github.com/healthlogadm-sketch/SistemaNutriSab.git
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Configure as variáveis de ambiente:
   Crie um arquivo `.env` na raiz do projeto com suas credenciais:
   ```env
   VITE_SUPABASE_URL=sua_url_do_supabase
   VITE_SUPABASE_ANON_KEY=sua_chave_anon_do_supabase
   ```
4. Inicie o servidor:
   ```bash
   npm run dev
   ```

## 🌐 Deploy

O projeto está configurado para deploy imediato. Ao realizar o deploy (Vercel, Netlify, etc.), lembre-se de:
- Configurar o comando de build como `npm run build`.
- Definir o diretório de saída como `dist`.
- Adicionar as variáveis de ambiente (`VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`) no painel da plataforma.

---
Desenvolvido por **Rubens** em colaboração com **Antigravity AI**.
