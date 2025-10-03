const { pool } = require('../config/database');

class contactsControllers {
  async create(req, res, next) {
    try {
      const { nome, telefone } = req.body;
      
      const [result] = await pool.query(
        'INSERT INTO contatos (nome, telefone) VALUES (?, ?)',
        [nome, telefone]
      );
      
      const [contact] = await pool.query(
        'SELECT * FROM contatos WHERE id = ?',
        [result.insertId]
      );
      
      return res.status(201).json(contact[0]);
    } catch (error) {
      next(error);
    }
  }

  async list(req, res, next) {
    try {
      const [contacts] = await pool.query(
        'SELECT * FROM contatos ORDER BY created_at DESC'
      );
      
      return res.status(200).json(contacts);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const { nome, telefone } = req.body;
      
      const [existingContact] = await pool.query(
        'SELECT * FROM contatos WHERE id = ?',
        [id]
      );
      
      if (existingContact.length === 0) {
        return res.status(404).json({ 
          message: 'Contato não encontrado' 
        });
      }
      
      const updateFields = [];
      const values = [];
      
      if (nome) {
        updateFields.push('nome = ?');
        values.push(nome);
      }
      
      if (telefone) {
        updateFields.push('telefone = ?');
        values.push(telefone);
      }
      
      values.push(id);
      
      await pool.query(
        `UPDATE contatos SET ${updateFields.join(', ')} WHERE id = ?`,
        values
      );
      
      const [updatedContact] = await pool.query(
        'SELECT * FROM contatos WHERE id = ?',
        [id]
      );
      
      return res.status(200).json(updatedContact[0]);
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      
      const [existingContact] = await pool.query(
        'SELECT * FROM contatos WHERE id = ?',
        [id]
      );
      
      if (existingContact.length === 0) {
        return res.status(404).json({ 
          message: 'Contato não encontrado' 
        });
      }
      
      await pool.query('DELETE FROM contatos WHERE id = ?', [id]);
      
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new contactsControllers();