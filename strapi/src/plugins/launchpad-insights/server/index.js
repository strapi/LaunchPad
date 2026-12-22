'use strict';

const { bootstrap } = require('./bootstrap');
const { register } = require('./register');
const { services } = require('./services');

module.exports = () => ({
  register,
  bootstrap,
  services,
});
