'use strict';

const { bootstrap } = require('./bootstrap');
const { register } = require('./register');
const { services } = require('./services');
const { controllers } = require('./controllers');
const { routes } = require('./routes');

module.exports = () => ({
  register,
  bootstrap,
  services,
  controllers,
  routes,
});
