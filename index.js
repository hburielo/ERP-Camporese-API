require('dotenv').config();

const db = require('./db');
const express = require('express');
const app = express();
const cache = require('./memcached');

const port = process.env.PORT;

const cors = require('cors');
app.use(cors()); 

app.use(express.json());

app.get('/', (req, res) => res.json({ message: 'Funcionando!' }));

app.post('/cadastroproduto', async (req, res) => {
    try {
        console.log('Dados recebidos:', req.body);
        const resultado = await db.cadastroproduto(req.body);
        
        // Invalidar o cache após cadastrar novo produto
        await cache.invalidarCache('produtos');
        console.log('Cache invalidado após cadastro');
        
        res.status(201).json({ 
            message: 'Produto cadastrado com sucesso',
            data: resultado 
        });
    } catch (error) {
        console.error('Erro ao cadastrar produto:', error);
        res.status(500).json({ 
            error: 'Erro interno do servidor',
            message: error.message 
        });
    }
});

// Rota para buscar produtos por nome COM CACHE
app.get('/produto', async (req, res) => {
    try {
        const { nome } = req.query;
        console.log('Buscando produtos por nome:', nome);
        
        // Gerar chave de cache baseada no nome buscado
        const chaveCache = cache.gerarChaveCache('produtos', { nome: nome || '' });
        
        // Tentar buscar do cache primeiro
        let resultado;
        try {
            resultado = await cache.buscarDoCache(chaveCache);
            
            if (resultado) {
                console.log('Dados retornados do CACHE');
                return res.status(200).json({
                    message: 'Produtos encontrados (cache)',
                    fromCache: true,
                    data: resultado 
                });
            }
        } catch (cacheError) {
            console.log('Cache miss ou erro no cache, buscando do banco...');
        }
        
        // Se não encontrou no cache, buscar do banco
        console.log('Cache miss - Buscando do BANCO DE DADOS');
        resultado = await db.getProdutosPorNome(nome);
        
        // Salvar no cache por 5 minutos (300 segundos)
        try {
            await cache.salvarNoCache(chaveCache, resultado, 300);
            console.log('Dados salvos no cache');
        } catch (cacheError) {
            console.error('Erro ao salvar no cache:', cacheError);
            // Continua mesmo se falhar ao salvar no cache
        }
        
        res.status(200).json({
            message: 'Produtos encontrados',
            fromCache: false,
            data: resultado 
        });
    } catch (error) {
        console.error('Erro ao buscar produtos:', error);
        res.status(500).json({
            error: 'Erro interno do servidor',
            message: error.message
        });
    }
});

app.use((req, res) => {
    res.status(404).json({ error: 'Rota não encontrada' });
});

app.listen(port, () => {
    console.log(`API funcionando na porta ${port}!`);
});