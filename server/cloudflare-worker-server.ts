import { Hono } from "hono";
import { cors } from "hono/cors";
import { Pool } from '@neondatabase/serverless';

type HonoEnv = {
  Bindings: {
    DATABASE_URL: string;
  };
};

const app = new Hono<HonoEnv>();

// Middleware
app.use(
  "*",
  cors({
    origin: "*",
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    exposeHeaders: ["Content-Type"],
    credentials: false,
  })
);

// Handle preflight requests explicitly
app.options("*", (c) => c.text("", 204));

// Helper to get pool
function getPool(env: any): Pool {
  return new Pool({ connectionString: env.DATABASE_URL });
}

// Helper para executar queries
async function queryOne(pool: Pool, query: string, params: any[] = []) {
  const result = await pool.query(query, params);
  return result.rows[0] || null;
}

async function queryAll(pool: Pool, query: string, params: any[] = []) {
  const result = await pool.query(query, params);
  return result.rows;
}

async function runQuery(pool: Pool, query: string, params: any[] = []) {
  const result = await pool.query(query, params);
  return result.rowCount > 0;
}

// ============= USUARIOS ENDPOINTS =============

app.post("/login", async (c) => {
  try {
    const { email, senha } = await c.req.json();
    if (!email || !senha) {
      return c.json({ error: "Email e senha são obrigatórios" }, 400);
    }

    const pool = getPool(c.env);
    const usuario = await queryOne(
      pool,
      'SELECT id, nome, email, cargo FROM "Usuario" WHERE email = $1 AND senha = $2',
      [email, senha]
    );

    if (!usuario) {
      return c.json({ error: "Usuário não encontrado ou senha incorreta" }, 401);
    }

    return c.json({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      cargo: usuario.cargo,
    });
  } catch (error) {
    console.error("Login error:", error);
    return c.json({ error: "Erro ao fazer login" }, 500);
  }
});

app.get("/usuarios", async (c) => {
  try {
    const pool = getPool(c.env);
    const usuarios = await queryAll(
      pool,
      'SELECT id, nome, email, cargo FROM "Usuario"'
    );
    return c.json(usuarios);
  } catch (error) {
    console.error("Fetch usuarios error:", error);
    return c.json({ error: "Erro ao buscar usuários" }, 500);
  }
});

app.post("/usuarios", async (c) => {
  try {
    const { nome, email, senha, cargo } = await c.req.json();

    if (!nome || !email || !senha || !cargo) {
      return c.json({ error: "Todos os campos são obrigatórios" }, 400);
    }

    const pool = getPool(c.env);

    const existing = await queryOne(
      pool,
      'SELECT id FROM "Usuario" WHERE email = $1',
      [email]
    );

    if (existing) {
      return c.json({ error: "Email já cadastrado" }, 400);
    }

    const result = await pool.query(
      'INSERT INTO "Usuario" (nome, email, senha, cargo) VALUES ($1, $2, $3, $4) RETURNING id',
      [nome, email, senha, cargo]
    );

    if (result.rowCount > 0) {
      return c.json({
        id: result.rows[0].id,
        nome,
        email,
        cargo,
      }, 201);
    }

    return c.json({ error: "Erro ao criar usuário" }, 500);
  } catch (error) {
    console.error("Create usuario error:", error);
    return c.json({ error: "Erro ao criar usuário" }, 500);
  }
});

app.put("/usuarios/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const { nome, senha, cargo } = await c.req.json();

    const pool = getPool(c.env);

    const updateParts = [];
    const values = [];
    let paramIndex = 1;

    if (nome) {
      updateParts.push(`nome = $${paramIndex}`);
      values.push(nome);
      paramIndex++;
    }
    if (senha) {
      updateParts.push(`senha = $${paramIndex}`);
      values.push(senha);
      paramIndex++;
    }
    if (cargo) {
      updateParts.push(`cargo = $${paramIndex}`);
      values.push(cargo);
      paramIndex++;
    }

    if (updateParts.length === 0) {
      return c.json({ error: "Nenhum campo para atualizar" }, 400);
    }

    updateParts.push(`"atualizadoEm" = NOW()`);
    values.push(id);

    const result = await pool.query(
      `UPDATE "Usuario" SET ${updateParts.join(", ")} WHERE id = $${paramIndex}`,
      values
    );

    if (result.rowCount > 0) {
      const user = await queryOne(pool, 'SELECT * FROM "Usuario" WHERE id = $1', [id]);
      return c.json({
        id: user.id,
        nome: user.nome,
        email: user.email,
        cargo: user.cargo,
      });
    }

    return c.json({ error: "Erro ao atualizar usuário" }, 500);
  } catch (error) {
    console.error("Update usuario error:", error);
    return c.json({ error: "Erro ao atualizar usuário" }, 500);
  }
});

app.delete("/usuarios/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const pool = getPool(c.env);
    
    const result = await pool.query('DELETE FROM "Usuario" WHERE id = $1', [id]);

    if (result.rowCount > 0) {
      return c.json({ message: "Usuário deletado com sucesso" });
    }

    return c.json({ error: "Erro ao deletar usuário" }, 500);
  } catch (error) {
    console.error("Delete usuario error:", error);
    return c.json({ error: "Erro ao deletar usuário" }, 500);
  }
});

// ============= EVENTOS ENDPOINTS =============

app.get("/eventos", async (c) => {
  try {
    const pool = getPool(c.env);
    const eventos = await queryAll(
      pool,
      'SELECT * FROM "Evento" ORDER BY data DESC'
    );
    return c.json(eventos);
  } catch (error) {
    console.error("Fetch eventos error:", error);
    return c.json({ error: "Erro ao buscar eventos" }, 500);
  }
});

app.get("/eventos/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const pool = getPool(c.env);
    
    const evento = await queryOne(
      pool,
      'SELECT * FROM "Evento" WHERE id = $1',
      [id]
    );

    if (!evento) {
      return c.json({ error: "Evento não encontrado" }, 404);
    }

    return c.json(evento);
  } catch (error) {
    console.error("Fetch evento error:", error);
    return c.json({ error: "Erro ao buscar evento" }, 500);
  }
});

app.post("/eventos", async (c) => {
  try {
    const { titulo, data, responsavel, status, local, curso, tipoEvento, modalidade, descricao, imagem, documento, link } = await c.req.json();

    const pool = getPool(c.env);
    
    const result = await pool.query(
      `INSERT INTO "Evento" (titulo, data, responsavel, status, local, curso, "tipoEvento", modalidade, descricao, imagem, documento, link)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING id`,
      [titulo, data, responsavel, status || 'Pendente', local, curso, tipoEvento, modalidade, descricao, imagem, documento, link]
    );

    if (result.rowCount > 0) {
      return c.json({
        id: result.rows[0].id,
        titulo,
        data,
        responsavel,
        status,
        local,
        curso,
        tipoEvento,
        modalidade,
        descricao,
        imagem,
        documento,
        link,
      }, 201);
    }

    return c.json({ error: "Erro ao criar evento" }, 500);
  } catch (error) {
    console.error("Create evento error:", error);
    return c.json({ error: "Erro ao criar evento" }, 500);
  }
});

app.put("/eventos/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const { titulo, data, responsavel, status, local, curso, tipoEvento, modalidade, descricao, imagem, documento, link } = await c.req.json();

    const pool = getPool(c.env);

    const result = await pool.query(
      `UPDATE "Evento" SET titulo = $1, data = $2, responsavel = $3, status = $4, local = $5, curso = $6, "tipoEvento" = $7, modalidade = $8, descricao = $9, imagem = $10, documento = $11, link = $12, "atualizadoEm" = NOW() WHERE id = $13`,
      [titulo, data, responsavel, status, local, curso, tipoEvento, modalidade, descricao, imagem, documento, link, id]
    );

    if (result.rowCount > 0) {
      return c.json({ message: "Evento atualizado com sucesso" });
    }

    return c.json({ error: "Evento não encontrado" }, 404);
  } catch (error) {
    console.error("Update evento error:", error);
    return c.json({ error: "Erro ao atualizar evento" }, 500);
  }
});

app.delete("/eventos/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const pool = getPool(c.env);

    const result = await pool.query('DELETE FROM "Evento" WHERE id = $1', [id]);

    if (result.rowCount > 0) {
      return c.json({ message: "Evento deletado com sucesso" });
    }

    return c.json({ error: "Evento não encontrado" }, 404);
  } catch (error) {
    console.error("Delete evento error:", error);
    return c.json({ error: "Erro ao deletar evento" }, 500);
  }
});

// ============= PROFESSORES ENDPOINTS =============

app.get("/professores", async (c) => {
  try {
    const pool = getPool(c.env);
    const professores = await queryAll(
      pool,
      'SELECT * FROM "ProfessorCoordenador"'
    );
    return c.json(professores);
  } catch (error) {
    console.error("Fetch professores error:", error);
    return c.json({ error: "Erro ao buscar professores" }, 500);
  }
});

app.post("/professores", async (c) => {
  try {
    const { nome, email, senha, curso } = await c.req.json();

    if (!nome || !email || !senha || !curso) {
      return c.json({ error: "Todos os campos são obrigatórios" }, 400);
    }

    const pool = getPool(c.env);

    const existing = await queryOne(
      pool,
      'SELECT id FROM "ProfessorCoordenador" WHERE email = $1',
      [email]
    );

    if (existing) {
      return c.json({ error: "Email já cadastrado" }, 400);
    }

    const result = await pool.query(
      'INSERT INTO "ProfessorCoordenador" (nome, email, senha, curso) VALUES ($1, $2, $3, $4) RETURNING id',
      [nome, email, senha, curso]
    );

    if (result.rowCount > 0) {
      return c.json({
        id: result.rows[0].id,
        nome,
        email,
        curso,
      }, 201);
    }

    return c.json({ error: "Erro ao criar professor" }, 500);
  } catch (error) {
    console.error("Create professor error:", error);
    return c.json({ error: "Erro ao criar professor" }, 500);
  }
});

app.get("/professores/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const pool = getPool(c.env);
    
    const professor = await queryOne(
      pool,
      'SELECT * FROM "ProfessorCoordenador" WHERE id = $1',
      [id]
    );

    if (!professor) {
      return c.json({ error: "Professor não encontrado" }, 404);
    }

    return c.json(professor);
  } catch (error) {
    console.error("Fetch professor error:", error);
    return c.json({ error: "Erro ao buscar professor" }, 500);
  }
});

app.put("/professores/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const { nome, email, senha, curso } = await c.req.json();

    const pool = getPool(c.env);

    const result = await pool.query(
      'UPDATE "ProfessorCoordenador" SET nome = $1, email = $2, senha = $3, curso = $4, "updatedAt" = NOW() WHERE id = $5',
      [nome, email, senha, curso, id]
    );

    if (result.rowCount > 0) {
      return c.json({ message: "Professor atualizado com sucesso" });
    }

    return c.json({ error: "Professor não encontrado" }, 404);
  } catch (error) {
    console.error("Update professor error:", error);
    return c.json({ error: "Erro ao atualizar professor" }, 500);
  }
});

app.delete("/professores/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const pool = getPool(c.env);

    const result = await pool.query('DELETE FROM "ProfessorCoordenador" WHERE id = $1', [id]);

    if (result.rowCount > 0) {
      return c.json({ message: "Professor deletado com sucesso" });
    }

    return c.json({ error: "Professor não encontrado" }, 404);
  } catch (error) {
    console.error("Delete professor error:", error);
    return c.json({ error: "Erro ao deletar professor" }, 500);
  }
});

// ============= PROJETOS ENDPOINTS =============

app.get("/projetos-pesquisa", async (c) => {
  try {
    const pool = getPool(c.env);
    const projetos = await queryAll(
      pool,
      'SELECT * FROM "ProjetoPesquisa" ORDER BY "createdAt" DESC'
    );
    return c.json(projetos);
  } catch (error) {
    console.error("Fetch projetos pesquisa error:", error);
    return c.json({ error: "Erro ao buscar projetos" }, 500);
  }
});

app.get("/projetos-extensao", async (c) => {
  try {
    const pool = getPool(c.env);
    const projetos = await queryAll(
      pool,
      'SELECT * FROM "ProjetoExtensao" ORDER BY "createdAt" DESC'
    );
    return c.json(projetos);
  } catch (error) {
    console.error("Fetch projetos extensao error:", error);
    return c.json({ error: "Erro ao buscar projetos" }, 500);
  }
});

app.post("/projetos-pesquisa", async (c) => {
  try {
    const { titulo, areaTematica, descricao, momentoOcorre, problemaPesquisa, metodologia, resultadosEsperados, imagem, professorCoordenadorId } = await c.req.json();

    const pool = getPool(c.env);

    const result = await pool.query(
      `INSERT INTO "ProjetoPesquisa" (titulo, "areaTematica", descricao, "momentoOcorre", "problemaPesquisa", metodologia, "resultadosEsperados", imagem, "professorCoordenadorId")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id`,
      [titulo, areaTematica, descricao, momentoOcorre, problemaPesquisa, metodologia, resultadosEsperados, imagem, professorCoordenadorId]
    );

    if (result.rowCount > 0) {
      return c.json({ id: result.rows[0].id }, 201);
    }

    return c.json({ error: "Erro ao criar projeto" }, 500);
  } catch (error) {
    console.error("Create projeto pesquisa error:", error);
    return c.json({ error: "Erro ao criar projeto" }, 500);
  }
});

app.post("/projetos-extensao", async (c) => {
  try {
    const { titulo, areaTematica, descricao, momentoOcorre, tipoPessoasProcuram, comunidadeEnvolvida, imagem, professorCoordenadorId } = await c.req.json();

    const pool = getPool(c.env);

    const result = await pool.query(
      `INSERT INTO "ProjetoExtensao" (titulo, "areaTematica", descricao, "momentoOcorre", "tipoPessoasProcuram", "comunidadeEnvolvida", imagem, "professorCoordenadorId")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [titulo, areaTematica, descricao, momentoOcorre, tipoPessoasProcuram, comunidadeEnvolvida, imagem, professorCoordenadorId]
    );

    if (result.rowCount > 0) {
      return c.json({ id: result.rows[0].id }, 201);
    }

    return c.json({ error: "Erro ao criar projeto" }, 500);
  } catch (error) {
    console.error("Create projeto extensao error:", error);
    return c.json({ error: "Erro ao criar projeto" }, 500);
  }
});

app.put("/projetos-pesquisa/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const { titulo, areaTematica, descricao, momentoOcorre, problemaPesquisa, metodologia, resultadosEsperados, imagem } = await c.req.json();

    const pool = getPool(c.env);

    const result = await pool.query(
      `UPDATE "ProjetoPesquisa" SET titulo = $1, "areaTematica" = $2, descricao = $3, "momentoOcorre" = $4, "problemaPesquisa" = $5, metodologia = $6, "resultadosEsperados" = $7, imagem = $8, "updatedAt" = NOW() WHERE id = $9`,
      [titulo, areaTematica, descricao, momentoOcorre, problemaPesquisa, metodologia, resultadosEsperados, imagem, id]
    );

    if (result.rowCount > 0) {
      return c.json({ message: "Projeto atualizado com sucesso" });
    }

    return c.json({ error: "Projeto não encontrado" }, 404);
  } catch (error) {
    console.error("Update projeto pesquisa error:", error);
    return c.json({ error: "Erro ao atualizar projeto" }, 500);
  }
});

app.put("/projetos-extensao/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const { titulo, areaTematica, descricao, momentoOcorre, tipoPessoasProcuram, comunidadeEnvolvida, imagem } = await c.req.json();

    const pool = getPool(c.env);

    const result = await pool.query(
      `UPDATE "ProjetoExtensao" SET titulo = $1, "areaTematica" = $2, descricao = $3, "momentoOcorre" = $4, "tipoPessoasProcuram" = $5, "comunidadeEnvolvida" = $6, imagem = $7, "updatedAt" = NOW() WHERE id = $8`,
      [titulo, areaTematica, descricao, momentoOcorre, tipoPessoasProcuram, comunidadeEnvolvida, imagem, id]
    );

    if (result.rowCount > 0) {
      return c.json({ message: "Projeto atualizado com sucesso" });
    }

    return c.json({ error: "Projeto não encontrado" }, 404);
  } catch (error) {
    console.error("Update projeto extensao error:", error);
    return c.json({ error: "Erro ao atualizar projeto" }, 500);
  }
});

app.delete("/projetos-pesquisa/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const pool = getPool(c.env);

    const result = await pool.query('DELETE FROM "ProjetoPesquisa" WHERE id = $1', [id]);

    if (result.rowCount > 0) {
      return c.json({ message: "Projeto deletado com sucesso" });
    }

    return c.json({ error: "Projeto não encontrado" }, 404);
  } catch (error) {
    console.error("Delete projeto pesquisa error:", error);
    return c.json({ error: "Erro ao deletar projeto" }, 500);
  }
});

app.delete("/projetos-extensao/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const pool = getPool(c.env);

    const result = await pool.query('DELETE FROM "ProjetoExtensao" WHERE id = $1', [id]);

    if (result.rowCount > 0) {
      return c.json({ message: "Projeto deletado com sucesso" });
    }

    return c.json({ error: "Projeto não encontrado" }, 404);
  } catch (error) {
    console.error("Delete projeto extensao error:", error);
    return c.json({ error: "Erro ao deletar projeto" }, 500);
  }
});

// ============= MATERIAS ENDPOINTS =============

app.get("/materias", async (c) => {
  try {
    const pool = getPool(c.env);
    const materias = await queryAll(
      pool,
      'SELECT * FROM "Materia"'
    );
    return c.json(materias);
  } catch (error) {
    console.error("Fetch materias error:", error);
    return c.json({ error: "Erro ao buscar matérias" }, 500);
  }
});

app.post("/materias", async (c) => {
  try {
    const { nome, descricao } = await c.req.json();

    const pool = getPool(c.env);

    const existing = await queryOne(
      pool,
      'SELECT id FROM "Materia" WHERE nome = $1',
      [nome]
    );

    if (existing) {
      return c.json({ error: "Matéria já existe" }, 400);
    }

    const result = await pool.query(
      'INSERT INTO "Materia" (nome, descricao) VALUES ($1, $2) RETURNING id',
      [nome, descricao]
    );

    if (result.rowCount > 0) {
      return c.json({
        id: result.rows[0].id,
        nome,
        descricao,
      }, 201);
    }

    return c.json({ error: "Erro ao criar matéria" }, 500);
  } catch (error) {
    console.error("Create materia error:", error);
    return c.json({ error: "Erro ao criar matéria" }, 500);
  }
});

app.get("/materias/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const pool = getPool(c.env);
    
    const materia = await queryOne(
      pool,
      'SELECT * FROM "Materia" WHERE id = $1',
      [id]
    );

    if (!materia) {
      return c.json({ error: "Matéria não encontrada" }, 404);
    }

    return c.json(materia);
  } catch (error) {
    console.error("Fetch materia error:", error);
    return c.json({ error: "Erro ao buscar matéria" }, 500);
  }
});

app.put("/materias/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const { nome, descricao } = await c.req.json();

    const pool = getPool(c.env);

    const result = await pool.query(
      'UPDATE "Materia" SET nome = $1, descricao = $2, "updatedAt" = NOW() WHERE id = $3',
      [nome, descricao, id]
    );

    if (result.rowCount > 0) {
      return c.json({ message: "Matéria atualizada com sucesso" });
    }

    return c.json({ error: "Matéria não encontrada" }, 404);
  } catch (error) {
    console.error("Update materia error:", error);
    return c.json({ error: "Erro ao atualizar matéria" }, 500);
  }
});

app.delete("/materias/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const pool = getPool(c.env);

    const result = await pool.query('DELETE FROM "Materia" WHERE id = $1', [id]);

    if (result.rowCount > 0) {
      return c.json({ message: "Matéria deletada com sucesso" });
    }

    return c.json({ error: "Matéria não encontrada" }, 404);
  } catch (error) {
    console.error("Delete materia error:", error);
    return c.json({ error: "Erro ao deletar matéria" }, 500);
  }
});

export default app;
