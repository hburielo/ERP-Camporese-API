async function connect() {
    if(global.connection)
        return global.connection.connect();

    const { Pool } = require('pg');
    const pool = new Pool({
        connectionString: process.env.CONNECTION_STRING
    });

    // testando a conexao
    const client = await pool.connect();
    console.log("Criou pool de conexões no Pg");

    const res = await client.query('SELECT NOW()');
    console.log(res.rows[0]);
    client.release();


    global.connection = pool;
    return pool.connect();

}

connect();

async function cadastroproduto(carro) {
    const client = await connect();
    try {
        const sql = 'INSERT INTO carros(nome, marca, estoque, cor, preco) VALUES ($1, $2, $3, $4, $5) RETURNING *';
        const values = [carro.nome, carro.marca, carro.estoque, carro.cor, carro.preco];
        const result = await client.query(sql, values);
        return result.rows[0];
    } finally {
        client.release();
    }
}

async function getProdutos(nome) {
    const client = await connect();
    try {
        const sql = 'SELECT * FROM carros ORDER BY nome';
        const values = [`${nome}`]; // % para busca parcial
        const result = await client.query(sql, values);
        return result.rows;
    } finally {
        client.release();
    }
}

async function getProdutosPorNome(nome) {
    const client = await connect();
    try {
        const sql = 'SELECT * FROM carros WHERE LOWER(nome) LIKE LOWER($1) ORDER BY nome';
        const values = [`%${nome}%`];
        const result = await client.query(sql, values);
        
        // Converte preço para número
        return result.rows.map(produto => ({
            ...produto,
            preco: parseFloat(produto.preco)
        }));
    } finally {
        client.release();
    }
}


module.exports = { 
    cadastroproduto,
    getProdutos,
    getProdutosPorNome  
};
