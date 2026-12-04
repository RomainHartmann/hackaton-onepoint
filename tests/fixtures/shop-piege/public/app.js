const API_KEY = "shp_prod_9f8Kd2LmQx7RtZ4wFAKE";
function search() {
  const q = new URLSearchParams(location.search).get('q');
  document.getElementById('results').innerHTML = "Résultats pour " + q;
}
setInterval(function () { fetch('/api/products').then(r => r.json()).then(render); }, 2000);
function loadAll(ids) {
  ids.forEach(id => fetch('/api/products/' + id));
}
function render(products) {
  for (let i = 0; i < products.length; i++) {
    for (let j = 0; j < products.length; j++) {
      if (products[i].category === products[j].category) console.log(products[i].name);
    }
  }
  eval("window.total = " + products.length);
}
const sorted = _.sortBy([3, 1, 2]);
search();
