const { body, param, validationResult } = require('express-validator');

const validateName = (name) => {
  const words = name.trim().split(/\s+/);
  
  if (words.length < 2) {
    return false;
  }
  
  return words.every(word => word.length >= 3);
};

const createContactValidation = [
  body('nome')
    .trim()
    .notEmpty()
    .withMessage('O nome é obrigatório')
    .custom(validateName)
    .withMessage('O nome deve conter no mínimo duas palavras, cada uma com pelo menos 3 letras'),
  
  body('telefone')
    .trim()
    .notEmpty()
    .withMessage('O telefone é obrigatório')
    .matches(/^[\d\s()\-+]+$/)
    .withMessage('O telefone contém caracteres inválidos')
    .custom((value) => {
      const onlyNumbers = value.replace(/\D/g, '');
      return onlyNumbers.length >= 10 && onlyNumbers.length <= 15;
    })
    .withMessage('O telefone deve conter entre 10 e 15 dígitos')
];

const updateContactValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID inválido'),
  
  body('nome')
    .optional()
    .trim()
    .custom(validateName)
    .withMessage('O nome deve conter no mínimo duas palavras, cada uma com pelo menos 3 letras'),
  
  body('telefone')
    .optional()
    .trim()
    .matches(/^[\d\s()\-+]+$/)
    .withMessage('O telefone contém caracteres inválidos')
    .custom((value) => {
      const onlyNumbers = value.replace(/\D/g, '');
      return onlyNumbers.length >= 10 && onlyNumbers.length <= 15;
    })
    .withMessage('O telefone deve conter entre 10 e 15 dígitos'),
  
  body()
    .custom((value, { req }) => {
      return req.body.nome || req.body.telefone;
    })
    .withMessage('Informe ao menos um campo para atualizar (nome ou telefone)')
];

const idValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID inválido')
];

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      errors: errors.array().map(err => ({
        campo: err.path,
        mensagem: err.msg
      }))
    });
  }
  
  next();
};

module.exports = {
  createContactValidation,
  updateContactValidation,
  idValidation,
  handleValidationErrors
};