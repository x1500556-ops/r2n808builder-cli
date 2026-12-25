angular.module('app', [])
  .controller('MainCtrl', function () {
    var vm = this
    vm.name = 'World'
    vm.message = ''
    vm.greet = function () {
      vm.message = 'Hello, ' + vm.name + '!'
    }
  })
