# 📋 FormBuilder — Angular + Supabase

Aplicação de criação e resposta de formulários, inspirada no Google Forms.

## ✨ Funcionalidades

| Feature | Descrição |
|---|---|
| 🔐 Autenticação | Login e cadastro via Supabase Auth |
| 📋 Dashboard | Lista e gerencia seus formulários |
| ✏️ Form Builder | Editor drag-and-drop com 8 tipos de campo |
| 🌐 Página pública | Resposta sem login (`/r/:slug`) |
| 📊 Resultados | Visualização com filtros por data e valor |
| ⬇️ Export CSV | Exporta respostas para CSV com BOM UTF-8 |

## 🛠️ Setup

### 1. Crie um projeto no Supabase

Acesse [supabase.com](https://supabase.com), crie um projeto gratuito e copie a **URL** e a **anon key**.

### 2. Execute o schema SQL

No painel do Supabase, vá em **SQL Editor** e execute o conteúdo de `supabase/schema.sql`.

### 3. Configure as variáveis

Edite `src/environments/environment.ts`:

```ts
export const environment = {
  production: false,
  supabase: {
    url: 'https://SEU_PROJETO.supabase.co',
    anonKey: 'SUA_ANON_KEY',
  },
};
```

### 4. Rode o projeto

```bash
npm start
```

## 🛣️ Rotas

| Rota | Acesso | Descrição |
|---|---|---|
| `/login` | Público | Login |
| `/cadastro` | Público | Criar conta |
| `/dashboard` | 🔒 Auth | Seus formulários |
| `/formulario/novo` | 🔒 Auth | Criar formulário |
| `/formulario/:id/editar` | 🔒 Auth | Editar formulário |
| `/formulario/:id/respostas` | 🔒 Auth | Ver respostas |
| `/r/:slug` | 🌐 Público | Responder formulário |

## 📦 Stack

- **Angular 21** (standalone, signals, OnPush)
- **Supabase** (PostgreSQL + Auth + RLS)
- **Angular CDK** (drag-and-drop no builder)
- **SCSS** (estilos por componente)

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
