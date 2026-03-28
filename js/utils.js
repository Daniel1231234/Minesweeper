'use strict';

function createMat(size) {
  var mat = [];
  for (var i = 0; i < size; i++) {
    mat.push([]);
  }
  return mat;
}

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
