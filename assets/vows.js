/* Saat Phere – seven vows (shared by both cards) */
(function () {
  const vows = [
    ['पहला फेरा', 'Nourishment', 'We pray for plenty of food and to provide for one another with love.'],
    ['दूसरा फेरा', 'Strength', 'We pray for physical, emotional and spiritual strength together.'],
    ['तीसरा फेरा', 'Prosperity', 'We pray for wealth earned righteously and shared generously.'],
    ['चौथा फेरा', 'Family', 'We vow to love, respect and care for each other\'s families.'],
    ['पाँचवाँ फेरा', 'Progeny', 'We pray for virtuous, healthy and noble children.'],
    ['छठा फेरा', 'Health & Seasons', 'We pray for long life together through every season.'],
    ['सातवाँ फेरा', 'Friendship', 'We vow to be lifelong companions and best friends.']
  ];
  document.getElementById('vows').innerHTML = vows.map((v, i) =>
    `<div class="vow reveal"><div class="n">${i + 1}</div><div><span class="hi deva">${v[0]}</span> · <b>${v[1]}</b><p>${v[2]}</p></div></div>`).join('');
})();
