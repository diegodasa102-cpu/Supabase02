
const API_URL = 'http://54.152.196.23:3000/products';

const productList = document.querySelector('#products');
const addProductForm = document.querySelector('#add-product-form');
const updateProductForm = document.querySelector('#update-product-form');
const searchProductForm = document.querySelector('#search-product-form');

// Faz requisições e trata respostas da API
async function apiRequest(url, options = {}) {
  const response = await fetch(url, options);

  const text = await response.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    throw new Error('O backend retornou uma resposta inválida.');
  }

  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || `Erro HTTP ${response.status}`
    );
  }

  return data;
}

// LISTAR PRODUTOS
async function fetchProducts() {
  try {
    const products = await apiRequest(API_URL);

    productList.innerHTML = '';

    if (!products || products.length === 0) {
      productList.textContent = 'Nenhum produto cadastrado.';
      return;
    }

    products.forEach(product => {
      const li = document.createElement('li');

      const info = document.createElement('div');

      const name = document.createElement('strong');
      name.textContent = product.name;

      const price = document.createElement('p');
      price.textContent = `Preço: R$ ${product.price}`;

      const description = document.createElement('p');
      description.textContent = `Descrição: ${product.description || ''}`;

      const id = document.createElement('p');
      id.textContent = `ID: ${product.id}`;

      info.append(name, price, description, id);

      // BOTÃO ATUALIZAR
      const updateButton = document.createElement('button');
      updateButton.textContent = 'Atualizar';

      updateButton.addEventListener('click', () => {
        document.querySelector('#update-id').value = product.id;
        document.querySelector('#update-name').value = product.name;
        document.querySelector('#update-price').value = product.price;
        document.querySelector('#update-description').value =
          product.description || '';

        updateProductForm.scrollIntoView({ behavior: 'smooth' });
      });

      // BOTÃO EXCLUIR
      const deleteButton = document.createElement('button');
      deleteButton.textContent = 'Excluir';
      deleteButton.className = 'delete-button';

      deleteButton.addEventListener('click', async () => {
        await deleteProduct(product.id);
      });

      li.append(info, updateButton, deleteButton);
      productList.appendChild(li);
    });

  } catch (error) {
    console.error('Erro ao listar:', error);
    alert('Não foi possível carregar os produtos: ' + error.message);
  }
}

// CADASTRAR PRODUTO
addProductForm.addEventListener('submit', async event => {
  event.preventDefault();

  const name = document.querySelector('#name').value.trim();
  const price = Number(document.querySelector('#price').value);
  const description = document.querySelector('#description').value.trim();

  if (!name || !description || !Number.isFinite(price)) {
    alert('Preencha todos os campos corretamente.');
    return;
  }

  try {
    await apiRequest(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, price, description })
    });

    alert('Produto cadastrado com sucesso!');
    addProductForm.reset();
    await fetchProducts();

  } catch (error) {
    console.error('Erro ao cadastrar:', error);
    alert('Erro ao cadastrar: ' + error.message);
  }
});

// ATUALIZAR PRODUTO
updateProductForm.addEventListener('submit', async event => {
  event.preventDefault();

  const id = document.querySelector('#update-id').value.trim();
  const name = document.querySelector('#update-name').value.trim();
  const price = Number(document.querySelector('#update-price').value);
  const description =
    document.querySelector('#update-description').value.trim();

  if (!id || !name || !description || !Number.isFinite(price)) {
    alert('Preencha todos os campos corretamente.');
    return;
  }

  try {
    await apiRequest(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, price, description })
    });

    alert('Produto atualizado com sucesso!');
    updateProductForm.reset();
    await fetchProducts();

  } catch (error) {
    console.error('Erro ao atualizar:', error);
    alert('Erro ao atualizar: ' + error.message);
  }
});

// EXCLUIR PRODUTO
async function deleteProduct(id) {
  if (!confirm(`Tem certeza que deseja excluir o produto ${id}?`)) {
    return;
  }

  try {
    await apiRequest(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    alert('Produto excluído com sucesso!');
    await fetchProducts();

  } catch (error) {
    console.error('Erro ao excluir:', error);
    alert('Erro ao excluir: ' + error.message);
  }
}

// CONSULTAR PRODUTO PELO ID
searchProductForm.addEventListener('submit', async event => {
  event.preventDefault();

  const id = document.querySelector('#search-id').value.trim();
  const result = document.querySelector('#search-result');

  result.textContent = 'Buscando...';

  try {
    const product = await apiRequest(`${API_URL}/${id}`);

    result.innerHTML = '';

    const name = document.createElement('p');
    name.textContent = `Nome: ${product.name}`;

    const price = document.createElement('p');
    price.textContent = `Preço: R$ ${product.price}`;

    const description = document.createElement('p');
    description.textContent = `Descrição: ${product.description || ''}`;

    const productId = document.createElement('p');
    productId.textContent = `ID: ${product.id}`;

    result.append(name, price, description, productId);

  } catch (error) {
    result.textContent = error.message;
  }
});

// CARREGAR PRODUTOS AO ABRIR A PÁGINA
fetchProducts();
