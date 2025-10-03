const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      message: 'Já existe um registro com estes dados'
    });
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({
      message: 'Referência inválida no banco de dados'
    });
  }

  if (err.code === 'ECONNREFUSED') {
    return res.status(503).json({
      message: 'Erro ao conectar ao banco de dados'
    });
  }

  return res.status(500).json({
    message: 'Erro interno do servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
};

module.exports = errorHandler;