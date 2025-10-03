const express = require('express');
const router = express.Router();
const contactsControllers = require('../controllers/contactsControllers');

const {
  createContactValidation,
  updateContactValidation,
  idValidation,
  handleValidationErrors
} = require('../validators/contactValidator');

router.post(
  '/contacts',
  createContactValidation,
  handleValidationErrors,
  contactsControllers.create
);

router.get('/contacts', contactsControllers.list);

router.put(
  '/contacts/:id',
  updateContactValidation,
  handleValidationErrors,
  contactsControllers.update
);

router.delete(
  '/contacts/:id',
  idValidation,
  handleValidationErrors,
  contactsControllers.delete
);

module.exports = router;