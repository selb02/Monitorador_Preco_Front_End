const API_BASE_URL = 'http://localhost:5000';

document.addEventListener('DOMContentLoaded', () => {
    carregarProdutos();

    const form = document.getElementById('form-produto');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const link = document.getElementById('link').value;
        const msgDiv = document.getElementById('mensagem-form');

        msgDiv.textContent = 'Salvando...';
        msgDiv.style.color = '#333';

        try {
            const response = await fetch(`${API_BASE_URL}/adicionar_favorito`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                // ENVIANDO O PREÇO 1 POR DEBAIXO DOS PANOS AQUI 👇
                body: JSON.stringify({ link: link, preco: 1 }) 
            });

            const data = await response.json();

            if (response.ok) {
                msgDiv.textContent = 'Produto adicionado aos favoritos com sucesso!';
                msgDiv.style.color = 'green';
                form.reset();
                setTimeout(carregarProdutos, 500);
            } else {
                msgDiv.textContent = `Erro: ${data.erro || 'Falha ao salvar'}`;
                msgDiv.style.color = 'red';
            }
        } catch (error) {
            msgDiv.textContent = 'Erro ao conectar com o servidor.';
            msgDiv.style.color = 'red';
            console.error(error);
        }
    });
});

async function carregarProdutos() {
    const grid = document.getElementById('grid-produtos');
    const loading = document.getElementById('loading');
    
    loading.style.display = 'block';

    try {
        const response = await fetch(`${API_BASE_URL}/listar_favoritos`);
        const data = await response.json();

        loading.style.display = 'none';
        grid.innerHTML = '';

        if (data.favoritos && data.favoritos.length > 0) {
            data.favoritos.forEach(item => {
                const card = document.createElement('div');
                card.className = 'card';

                const titulo = item.produto || 'Produto Indisponível';
                const imgSrc = item.imagem || 'https://via.placeholder.com/200?text=Sem+Imagem';
                const linkOriginal = item.link_original || '#';

                card.innerHTML = `
                    <img src="${imgSrc}" alt="Imagem do produto">
                    <h3>${titulo}</h3>
                    <a href="${linkOriginal}" target="_blank" 
                       ${linkOriginal === '#' ? 'style="pointer-events: none; background: #ccc;"' : ''}>
                       Ver no Mercado Livre
                    </a>
                `;
                grid.appendChild(card);
            });
        } else {
            grid.innerHTML = '<p>Nenhum produto salvo nos favoritos ainda.</p>';
        }

    } catch (error) {
        loading.style.display = 'none';
        grid.innerHTML = '<p style="color:red;">Erro ao carregar dados. O backend está rodando?</p>';
        console.error("Erro no Fetch:", error);
    }
}