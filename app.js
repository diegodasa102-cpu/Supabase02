
// ENDEREÇO DO BACKEND NA AWS
const API_URL = 'http://54.152.196.23:3000/products';

const productList = document.querySelector('#products');
const addProductForm = document.querySelector('#add-product-form');
const updateProductForm = document.querySelector('#update-product-form');
const searchProductForm = document.querySelector('#search-product-form');

// Buscar todos os produtos
async function fetchProducts() {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error('Erro ao buscar produtos');
    }

    const products = await response.json();

    productList.innerHTML = '';

    products.forEach(product => {
      const li = document.createElement('li');
      const info = document.createElement('div');

      const name = document.createElement('strong');
      name.textContent = product.name;

      const price = document.createElement('p');
      price.textContent = `Price: R$ ${product.price}`;

      const description = document.createElement('p');
      description.textContent = `Description: ${product.description || ''}`;

      const id = document.createElement('p');
      id.textContent = `ID: ${product.id}`;

      info.append(name, price, description, id);

      // Botão Delete
      const deleteButton = document.createElement('button');
      deleteButton.textContent = 'Delete';
      deleteButton.className = 'delete-button';

      deleteButton.addEventListener('click', async () => {
        await deleteProduct(product.id);
      });

      // Botão Update
      const updateButton = document.createElement('button');
      updateButton.textContent = 'Update';
      updateButton.className = 'update-button';

      updateButton.addEventListener('click', () => {
        document.querySelector('#update-id').value = product.id;
        document.querySelector('#update-name').value = product.name;
        document.querySelector('#update-price').value = product.price;
        document.querySelector('#update-description').value =
          product.description || '';

        updateProductForm.scrollIntoView({
          behavior: 'smooth'
        });
      });

      li.append(info, deleteButton, updateButton);
      productList.appendChild(li);
    });

  } catch (error) {
    alert('Erro: ' + error.message);
  }
}

// Cadastrar produto
addProductForm.addEventListener('submit', async event => {
  event.preventDefault();

  const name = document.querySelector('#name').value;
  const price = Number(document.querySelector('#price').value);
  const description = document.querySelector('#description').value;

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name,
        price,
        description
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Erro ao cadastrar produto');
    }

    alert('Produto cadastrado com sucesso!');

    addProductForm.reset();
    await fetchProducts();

  } catch (error) {
    alert(error.message);
  }
});

// Atualizar produto
updateProductForm.addEventListener('submit', async event => {
  event.preventDefault();

  const id = document.querySelector('#update-id').value;
  const name = document.querySelector('#update-name').value;
  const price = Number(document.querySelector('#update-price').value);
  const description = document.querySelector('#update-description').value;

  if (!id) {
    alert('Digite o ID do produto!');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name,
        price,
        description
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || result.error || 'Erro ao atualizar produto');
    }

    alert('Produto atualizado com sucesso!');

    updateProductForm.reset();
    await fetchProducts();

  } catch (error) {
    alert(error.message);
  }
});

// Excluir produto
async function deleteProduct(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Erro ao excluir produto');
    }

    alert('Produto excluído com sucesso!');

    await fetchProducts();

  } catch (error) {
    alert(error.message);
  }
}

// Consultar produto pelo ID
searchProductForm.addEventListener('submit', async event => {
  event.preventDefault();

  const id = document.querySelector('#search-id').value;
  const result = document.querySelector('#search-result');

  result.textContent = 'Buscando produto...';

  try {
    const response = await fetch(`${API_URL}/${id}`);

    const product = await response.json();

    if (!response.ok) {
      throw new Error(product.message || 'Produto não encontrado!');
    }

    result.innerHTML = '';

    const name = document.createElement('p');
    name.textContent = `Name: ${product.name}`;

    const price = document.createElement('p');
    price.textContent = `Price: R$ ${product.price}`;

    const description = document.createElement('p');
    description.textContent = `Description: ${product.description || ''}`;

    const productId = document.createElement('p');
    productId.textContent = `ID: ${product.id}`;

    result.append(name, price, description, productId);

  } catch (error) {
    result.textContent = error.message;
  }
});

// Carregar produtos ao abrir a página
fetchProducts();
