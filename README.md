# 🌊 OndaGest PMS

**OndaGest PMS** é uma aplicação de gestão de hospedagens desenvolvida para facilitar o controle de reservas, pagamentos, serviços e descontos. Ideal para pequenas pousadas e casas de temporada, a plataforma oferece uma interface moderna, clara e eficiente para o gestor acompanhar toda a jornada do hóspede.

---

## 🚀 Funcionalidades

- 📅 Gerenciamento de reservas
- 💵 Controle de pagamentos com atualização automática de status
- 🧾 Lançamento de serviços e descontos
- 🛏️ Cadastro de unidades e tipos
- 👤 Autenticação com controle de acesso (Owner / Admin / Usuário)

---

## 🛠️ Tecnologias utilizadas

| Tecnologia       | Descrição                                 |
|------------------|---------------------------------------------|
| 🧩 **Next.js 15**     | Framework React fullstack com App Router    |
| 💅 **Tailwind CSS**   | Estilização rápida e responsiva             |
| 🧠 **Prisma ORM**     | Acesso e modelagem de dados                 |
| 🧪 **Zod**            | Validação de schemas e formulários         |
| 🔐 **Auth.js (v5)**   | Autenticação moderna e segura               |
| 🐘 **Supabase (PostgreSQL)** | Banco e storage (bucket de mídia)    |
| 🧾 **Lucide Icons**   | Ícones modernos para interface              |
| 🎨 **shadcn/ui**      | Componentes UI acessíveis e elegantes       |

---

## 📦 Instalação e uso

```bash
# Clone o repositório
git clone https://github.com/DiegoPossebonF/ondagest-pms.git

# Instale as dependências
npm install

# Configure as variáveis de ambiente no .env (DATABASE_URL, AUTH_SECRET, etc.)

# Aplique as migrations existentes no banco (Supabase/PostgreSQL)
npx prisma migrate deploy

# Rode o projeto em ambiente de desenvolvimento
npm run dev

```

## 📄 Licença

Este projeto está licenciado sob a **[MIT License](LICENSE)**.  
Você é livre para usá-lo, modificá-lo e distribuí-lo, desde que mantenha os créditos originais.

---

## 👨‍💻 Desenvolvido por DPFDEV
