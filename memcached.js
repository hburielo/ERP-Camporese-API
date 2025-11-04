const Memcached = require('memcached');

// Cria configuração do Memcached
const memcached = new Memcached('localhost:11211', {
    retries: 10, 
    retry: 10000,
    remove: true,
    failOverServers: ['localhost:11211']

    // Aqui podemos visualiar: 
    //10 tentativas se falhar; aguardar 10s entre falhas; remover o server se falhar muito.
    
});

// Função auxiliar para gerar chave de cache
function gerarChaveCache(prefixo, parametros) {
    return `${prefixo}:${JSON.stringify(parametros)}`;

    //exemplo: Retorna:"produtos:{"nome": "up"}"
}

// Função para buscar do cache
function buscarDoCache(chave) {
    return new Promise((resolve, reject) => {
        memcached.get(chave, (err, data) => {
            if (err) {
                reject(err);
            } else {
                resolve(data);
            }
        });
    });

    //O memcached utiliza callbacks (if/else), porem queremos utilizar
    //async/await, como está no front, assim, o Promise é a ponte
    //entre os dois estilos
    //É uma "promessa" de que algo vai acontecer no futuro. Pode ter 3 estados:
    // Pending (Pendente) - Ainda processando
    // Resolved (Resolvida)  - Deu certo!
    // Rejected (Rejeitada)  - Deu erro!

}

// Função para salvar no cache em X tempo (300=5min)
function salvarNoCache(chave, dados, tempoExpiracao = 300) {
    return new Promise((resolve, reject) => {
        memcached.set(chave, dados, tempoExpiracao, (err) => {
            if (err) {
                reject(err);
            } else {
                resolve(true);
            }
        });
    });


}

// Função para invalidar cache por padrão de chave
function invalidarCache(padrao) {
    return new Promise((resolve, reject) => {
        // Memcached não suporta busca por padrão nativamente
        // Para isso, manter uma lista de chaves ou usar flush
        memcached.flush((err) => {
            if (err) {
                reject(err);
            } else {
                console.log('Cache invalidado com sucesso');
                resolve(true);
            }
        });
    });
}

// Função para deletar uma chave específica
function deletarCache(chave) {
    return new Promise((resolve, reject) => {
        memcached.del(chave, (err) => {
            if (err) {
                reject(err);
            } else {
                resolve(true);
            }
        });
    });
}

module.exports = {
    memcached,
    gerarChaveCache,
    buscarDoCache,
    salvarNoCache,
    invalidarCache,
    deletarCache
};