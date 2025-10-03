const request = require('supertest');
const app = require('../src/app');
const { pool } = require('../src/config/database');

beforeAll(async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS contatos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      telefone VARCHAR(20) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
});

beforeEach(async () => {
  await pool.query('DELETE FROM contatos');
});

afterAll(async () => {
  await pool.query('DROP TABLE IF EXISTS contatos');
  await pool.end();
});

describe('POST /contacts', () => {
  it('should create a new contact with valid data', async () => {
    const newContact = {
      nome: 'João Silva',
      telefone: '(83) 98765-4321'
    };

    const response = await request(app)
      .post('/contacts')
      .send(newContact)
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.nome).toBe(newContact.nome);
    expect(response.body.telefone).toBe(newContact.telefone);
  });

  it('should return 400 when name has less than 2 words', async () => {
    const invalidContact = {
      nome: 'João',
      telefone: '(83) 98765-4321'
    };

    const response = await request(app)
      .post('/contacts')
      .send(invalidContact)
      .expect(400);

    expect(response.body).toHaveProperty('errors');
  });

  it('should return 400 when name has words with less than 3 letters', async () => {
    const invalidContact = {
      nome: 'Ana Lu',
      telefone: '(83) 98765-4321'
    };

    const response = await request(app)
      .post('/contacts')
      .send(invalidContact)
      .expect(400);

    expect(response.body).toHaveProperty('errors');
  });

  it('should return 400 when phone is invalid', async () => {
    const invalidContact = {
      nome: 'João Silva',
      telefone: '123'
    };

    const response = await request(app)
      .post('/contacts')
      .send(invalidContact)
      .expect(400);

    expect(response.body).toHaveProperty('errors');
  });

  it('should return 400 when nome is missing', async () => {
    const invalidContact = {
      telefone: '(83) 98765-4321'
    };

    const response = await request(app)
      .post('/contacts')
      .send(invalidContact)
      .expect(400);

    expect(response.body).toHaveProperty('errors');
  });

  it('should return 400 when telefone is missing', async () => {
    const invalidContact = {
      nome: 'João Silva'
    };

    const response = await request(app)
      .post('/contacts')
      .send(invalidContact)
      .expect(400);

    expect(response.body).toHaveProperty('errors');
  });
});

describe('GET /contacts', () => {
  it('should return an empty array when no contacts exist', async () => {
    const response = await request(app)
      .get('/contacts')
      .expect(200);

    expect(response.body).toEqual([]);
  });

  it('should return all contacts', async () => {
    await pool.query(
      'INSERT INTO contatos (nome, telefone) VALUES (?, ?), (?, ?)',
      ['João Silva', '(83) 98765-4321', 'Maria Santos', '(83) 99999-8888']
    );

    const response = await request(app)
      .get('/contacts')
      .expect(200);

    expect(response.body).toHaveLength(2);
    expect(response.body[0]).toHaveProperty('nome');
    expect(response.body[0]).toHaveProperty('telefone');
  });
});

describe('PUT /contacts/:id', () => {
  it('should update a contact with valid data', async () => {
    const [result] = await pool.query(
      'INSERT INTO contatos (nome, telefone) VALUES (?, ?)',
      ['João Silva', '(83) 98765-4321']
    );

    const contactId = result.insertId;
    const updateData = {
      nome: 'João Pedro Silva',
      telefone: '(83) 99999-8888'
    };

    const response = await request(app)
      .put(`/contacts/${contactId}`)
      .send(updateData)
      .expect(200);

    expect(response.body.nome).toBe(updateData.nome);
    expect(response.body.telefone).toBe(updateData.telefone);
  });

  it('should update only nome field', async () => {
    const [result] = await pool.query(
      'INSERT INTO contatos (nome, telefone) VALUES (?, ?)',
      ['João Silva', '(83) 98765-4321']
    );

    const contactId = result.insertId;
    const updateData = {
      nome: 'João Pedro Silva'
    };

    const response = await request(app)
      .put(`/contacts/${contactId}`)
      .send(updateData)
      .expect(200);

    expect(response.body.nome).toBe(updateData.nome);
    expect(response.body.telefone).toBe('(83) 98765-4321');
  });

  it('should return 404 when contact does not exist', async () => {
    const updateData = {
      nome: 'João Pedro Silva'
    };

    const response = await request(app)
      .put('/contacts/999')
      .send(updateData)
      .expect(404);

    expect(response.body).toHaveProperty('message');
  });

  it('should return 400 when no fields are provided', async () => {
    const [result] = await pool.query(
      'INSERT INTO contatos (nome, telefone) VALUES (?, ?)',
      ['João Silva', '(83) 98765-4321']
    );

    const contactId = result.insertId;

    await request(app)
      .put(`/contacts/${contactId}`)
      .send({})
      .expect(400);
  });

  it('should return 400 when id is invalid', async () => {
    const updateData = {
      nome: 'João Pedro Silva'
    };

    await request(app)
      .put('/contacts/abc')
      .send(updateData)
      .expect(400);
  });
});

describe('DELETE /contacts/:id', () => {
  it('should delete an existing contact', async () => {
    const [result] = await pool.query(
      'INSERT INTO contatos (nome, telefone) VALUES (?, ?)',
      ['João Silva', '(83) 98765-4321']
    );

    const contactId = result.insertId;

    await request(app)
      .delete(`/contacts/${contactId}`)
      .expect(204);

    const [contacts] = await pool.query(
      'SELECT * FROM contatos WHERE id = ?',
      [contactId]
    );

    expect(contacts).toHaveLength(0);
  });

  it('should return 404 when contact does not exist', async () => {
    const response = await request(app)
      .delete('/contacts/999')
      .expect(404);

    expect(response.body).toHaveProperty('message');
  });

  it('should return 400 when id is invalid', async () => {
    await request(app)
      .delete('/contacts/abc')});
})