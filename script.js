// --- 1. Estado Inicial do Jogo ---
let money = 1000;
let salesCount = 0;
let inventory = {}; // Armazena as peças compradas: { 'nome-da-peca': quantidade }
let currentPC = { // O PC que está sendo montado
    cpu: null,
    gpu: null,
    ram: null,
    storage: null
};

// --- 2. Catálogo de Peças ---
const partsCatalog = [
    // CPUs
    { id: 'cpu-basic', name: 'CPU Simples', type: 'cpu', cost: 100, performance: 10 },
    { id: 'cpu-mid', name: 'CPU Média', type: 'cpu', cost: 300, performance: 30 },
    { id: 'cpu-high', name: 'CPU Gamer', type: 'cpu', cost: 600, performance: 60 },
    // GPUs
    { id: 'gpu-none', name: 'GPU Integrada', type: 'gpu', cost: 0, performance: 5 }, // Para PCs sem placa de vídeo dedicada
    { id: 'gpu-low', name: 'GPU Básica', type: 'gpu', cost: 150, performance: 15 },
    { id: 'gpu-high', name: 'GPU Potente', type: 'gpu', cost: 450, performance: 45 },
    // RAM
    { id: 'ram-8', name: 'RAM 8GB', type: 'ram', cost: 50, performance: 8 },
    { id: 'ram-16', name: 'RAM 16GB', type: 'ram', cost: 100, performance: 16 },
    // Storage (Armazenamento)
    { id: 'storage-hdd', name: 'HDD 1TB', type: 'storage', cost: 40, performance: 5 },
    { id: 'storage-ssd', name: 'SSD 500GB', type: 'storage', cost: 80, performance: 10 }
];

// --- 3. Funções de Atualização da UI ---

function updateStatus() {
    document.getElementById('money').textContent = money.toFixed(2);
    document.getElementById('sales-count').textContent = salesCount;
}

function updatePartsList() {
    const partsListDiv = document.getElementById('parts-list');
    partsListDiv.innerHTML = ''; // Limpa a lista

    partsCatalog.forEach(part => {
        const count = inventory[part.id] || 0;

        const partCard = document.createElement('div');
        partCard.className = 'part-card';
        partCard.innerHTML = `
            <h4>${part.name} (${part.type.toUpperCase()})</h4>
            <p>Custo: $${part.cost}</p>
            <p>Em Estoque: ${count}</p>
            <button class="buy-button" data-part-id="${part.id}">Comprar ($${part.cost})</button>
            <button class="build-button" data-part-id="${part.id}" ${count > 0 ? '' : 'disabled'}>Usar</button>
        `;
        partsListDiv.appendChild(partCard);
    });

    // Adiciona event listeners para os novos botões
    document.querySelectorAll('.buy-button').forEach(button => {
        button.addEventListener('click', handleBuyPart);
    });
    document.querySelectorAll('.build-button').forEach(button => {
        button.addEventListener('click', handleUsePart);
    });
}

function updateCurrentPC() {
    let totalCost = 0;
    let totalPerformance = 0;

    // Atualiza a visualização das peças
    document.getElementById('pc-cpu').textContent = currentPC.cpu ? partsCatalog.find(p => p.id === currentPC.cpu).name : 'Nenhuma';
    document.getElementById('pc-gpu').textContent = currentPC.gpu ? partsCatalog.find(p => p.id === currentPC.gpu).name : 'Nenhuma';
    document.getElementById('pc-ram').textContent = currentPC.ram ? partsCatalog.find(p => p.id === currentPC.ram).name : 'Nenhuma';
    document.getElementById('pc-storage').textContent = currentPC.storage ? partsCatalog.find(p => p.id === currentPC.storage).name : 'Nenhuma';

    // Calcula o custo e performance
    Object.keys(currentPC).forEach(type => {
        const partId = currentPC[type];
        if (partId) {
            const part = partsCatalog.find(p => p.id === partId);
            totalCost += part.cost;
            totalPerformance += part.performance;
        }
    });

    // O preço de venda é baseado no custo + uma margem (ex: 50%) + bônus de performance
    const baseProfit = totalCost * 0.50;
    const performanceBonus = totalPerformance * 3; // 3 vezes a performance
    const sellPrice = Math.round(totalCost + baseProfit + performanceBonus);

    document.getElementById('pc-cost').textContent = totalCost.toFixed(2);
    document.getElementById('sell-price').textContent = sellPrice.toFixed(2);

    // Habilita/Desabilita o botão de venda
    const isComplete = currentPC.cpu && currentPC.ram && currentPC.storage;
    document.getElementById('sell-pc').disabled = !isComplete;
}

// --- 4. Lógica de Ação ---

function handleBuyPart(event) {
    const partId = event.target.dataset.partId;
    const part = partsCatalog.find(p => p.id === partId);

    if (money >= part.cost) {
        money -= part.cost;
        inventory[partId] = (inventory[partId] || 0) + 1;
        
        // Mensagem de feedback
        const msgDiv = document.getElementById('purchase-message');
        msgDiv.textContent = `Você comprou 1x ${part.name}.`;
        msgDiv.style.color = 'green';
        setTimeout(() => msgDiv.textContent = '', 2000);

        updateStatus();
        updatePartsList();
    } else {
        const msgDiv = document.getElementById('purchase-message');
        msgDiv.textContent = `Dinheiro insuficiente para comprar ${part.name}.`;
        msgDiv.style.color = 'red';
        setTimeout(() => msgDiv.textContent = '', 2000);
    }
}

function handleUsePart(event) {
    const partId = event.target.dataset.partId;
    const part = partsCatalog.find(p => p.id === partId);

    if (inventory[partId] > 0) {
        // Devolve a peça antiga ao estoque antes de usar a nova
        const oldPartId = currentPC[part.type];
        if (oldPartId) {
            inventory[oldPartId] = (inventory[oldPartId] || 0) + 1;
        }

        // Usa a nova peça
        inventory[partId] -= 1;
        currentPC[part.type] = partId;

        updatePartsList();
        updateCurrentPC();
    }
}

function handleClearPC() {
    // Devolve as peças do PC atual para o inventário
    Object.keys(currentPC).forEach(type => {
        const partId = currentPC[type];
        if (partId) {
            inventory[partId] = (inventory[partId] || 0) + 1;
            currentPC[type] = null;
        }
    });

    updatePartsList();
    updateCurrentPC();
}

function handleSellPC() {
    const sellPriceText = document.getElementById('sell-price').textContent;
    const sellPrice = parseFloat(sellPriceText);
    const totalCostText = document.getElementById('pc-cost').textContent;
    const totalCost = parseFloat(totalCostText);

    if (sellPrice > 0 && currentPC.cpu && currentPC.ram && currentPC.storage) {
        money += sellPrice;
        salesCount += 1;
        const profit = sellPrice - totalCost;

        // Mensagem de venda
        const msgDiv = document.getElementById('sale-message');
        msgDiv.textContent = `PC vendido por $${sellPrice.toFixed(2)}! Lucro: $${profit.toFixed(2)}`;
        msgDiv.style.color = profit > 0 ? 'green' : 'red'; // Destaque para o lucro
        setTimeout(() => msgDiv.textContent = '', 4000);

        // Limpa o PC (peças já foram 'vendidas' com o PC)
        currentPC = { cpu: null, gpu: null, ram: null, storage: null };

        updateStatus();
        updateCurrentPC();

        // Checar condição de vitória (opcional)
        if (money >= 5000) {
            alert('Parabéns! Você alcançou $5000 e é um Magnata dos PCs!');
        }
    }
}

function resetGame() {
    money = 1000;
    salesCount = 0;
    inventory = {};
    currentPC = { cpu: null, gpu: null, ram: null, storage: null };
    updateStatus();
    updatePartsList();
    updateCurrentPC();
    document.getElementById('purchase-message').textContent = '';
    document.getElementById('sale-message').textContent = 'Jogo Reiniciado.';
    setTimeout(() => document.getElementById('sale-message').textContent = '', 2000);
}

// --- 5. Inicialização ---
document.addEventListener('DOMContentLoaded', () => {
    // Botões de Ação
    document.getElementById('sell-pc').addEventListener('click', handleSellPC);
    document.getElementById('clear-pc').addEventListener('click', handleClearPC);
    document.getElementById('reset-game').addEventListener('click', resetGame);

    // Inicia o estado do jogo
    updateStatus();
    updatePartsList();
    updateCurrentPC();
});