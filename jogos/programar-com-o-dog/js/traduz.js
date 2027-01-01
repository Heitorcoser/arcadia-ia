/* Erro do computador → explicação em português de gente, com a linha */
window.TRADUZ = (() => {
  const q = s => `<code>${String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code>`;
  const R = [
    [/LACO_SEM_ESPERA/, () => ['Este laço nunca descansa', 'Ele repete sem parar e travaria o jogo, então eu desliguei a chave. Ponha um ' + q('wait(1)') + ' dentro dele ou uma condição que termine.']],
    // Lua
    [/unfinished string/, () => ['Faltou fechar as aspas', 'O texto começou com aspas e a linha acabou antes de fechar.']],
    [/'\)' expected|missing \) after|\) after argument/, () => ['Faltou fechar um parêntese', 'Conte: cada ' + q('(') + ' precisa do seu ' + q(')') + '. Olhe esta linha e a de cima.']],
    [/'end' expected/, () => ['Faltou um ' + q('end'), 'Todo ' + q('if') + ', ' + q('for') + ', ' + q('while') + ' e ' + q('function') + ' precisa de um ' + q('end') + ' para fechar.']],
    [/'then' expected/, () => ['Faltou o ' + q('then'), 'Em Lua a decisão se escreve ' + q('if condição then') + '. Se você quis comparar, use dois iguais: ' + q('==') + '.']],
    [/'do' expected/, () => ['Faltou o ' + q('do'), 'Depois do ' + q('for') + ' ou do ' + q('while') + ' vem a palavra ' + q('do') + '.']],
    [/'=' expected near|syntax error near/, m => ['Não entendi esta linha', 'Pode ser um nome errado, um sinal que faltou ou uma palavra solta. Compare com o exemplo, letra por letra.']],
    [/unexpected symbol near '?<?([^'>]*)/, m => ['Apareceu um sinal fora do lugar', 'O problema está perto de ' + q(m[1]) + '. Veja o que vem logo antes dele.']],
    [/attempt to call a nil value \((?:global|field|method|local) '([^']+)'\)/, m => ['Não existe uma ordem chamada ' + q(m[1]), 'Confira as letras e as maiúsculas. ' + q('print') + ' é minúsculo e ' + q('Color3.fromRGB') + ' tem maiúsculas no meio.']],
    [/attempt to index a (?:nil value|js\.undefined value|userdata value|undefined value|js undefined) ?\((?:global|field|local|upvalue) '([^']+)'\)/, m => ['Não achei ' + q(m[1]), 'Esse nome não existe onde você procurou, então não dá para mexer dentro dele. Compare com a lista de objetos: maiúscula e minúscula são diferentes.']],
    [/attempt to index a nil value/, () => ['Procurei e não tinha nada ali', 'Algum nome antes do ponto não existe. Compare com a lista de objetos da cena.']],
    [/attempt to perform arithmetic on a (\w+) value(?: \(\w+ '([^']+)'\))?/, m => ['Não dá para fazer conta com ' + (m[1] === 'nil' ? 'um vazio' : 'isto'), (m[2] ? q(m[2]) + ' não guarda um número. ' : '') + 'Conta só funciona com números.']],
    [/attempt to concatenate a (\w+) value(?: \(\w+ '([^']+)'\))?/, m => ['Não deu para juntar os textos', (m[2] ? q(m[2]) + ' está vazio. ' : '') + 'Confira se a variável existe e já tem valor.']],
    [/attempt to compare (\w+) with (\w+)/, m => ['Não dá para comparar coisas diferentes', 'Você comparou ' + q(m[1]) + ' com ' + q(m[2]) + '. Número compara com número, texto com texto.']],
    // JavaScript
    [/Invalid or unexpected token/, () => ['Tem um sinal que não fecha', 'Quase sempre são as aspas: abriu e não fechou na mesma linha.']],
    [/Unexpected end of input/, () => ['O código acabou antes da hora', 'Faltou fechar uma chave ' + q('}') + ' ou um parêntese ' + q(')') + '.']],
    [/Unexpected identifier(?: '([^']+)')?/, m => ['Não esperava ' + (m[1] ? q(m[1]) : 'esta palavra') + ' aqui', 'Pode faltar uma vírgula, um ponto ou um sinal antes dela.']],
    [/Unexpected token '?([^'\s]+)'?/, m => ['Apareceu ' + q(m[1]) + ' fora do lugar', 'Veja se falta fechar alguma coisa antes dele.']],
    [/(\S+) is not defined/, m => ['Não conheço ' + q(m[1]), 'Ou o nome está escrito diferente, ou faltou criar antes. Se era um texto, faltaram as aspas.']],
    [/Cannot (?:read|set) properties of (?:undefined|null) \((?:reading|setting) '([^']+)'\)/, m => ['Procurei e não tinha nada antes de ' + q('.' + m[1]), 'O nome que vem antes do ponto não existe. Compare com a lista de objetos: maiúscula e minúscula são diferentes.']],
    [/(\S+) is not a function/, m => ['Não existe uma ordem ' + q(m[1]), 'Confira as letras e as maiúsculas.']],
    [/Assignment to constant variable/, () => ['Uma ' + q('const') + ' não muda', 'Se o valor precisa mudar, crie com ' + q('let') + '.']],
    [/await is only valid/, () => ['O ' + q('await') + ' precisa de uma função ' + q('async'), 'Escreva ' + q('async') + ' antes da função que usa ' + q('await') + '.']],
    // Python
    [/NameError: name '([^']+)'/, m => ['Não conheço ' + q(m[1]), 'Ou o nome está escrito diferente, ou faltou criar antes. Se era um texto, faltaram as aspas.']],
    [/IndentationError|unindent|unexpected indent/, () => ['O espaço do começo da linha está errado', 'Em Python, o que fica dentro do bloco começa com 4 espaços, todos na mesma coluna.']],
    [/SyntaxError/, () => ['O Python não entendeu esta linha', 'Confira se falta ' + q(':') + ' no fim, aspas ou um parêntese.']],
    [/AttributeError: .*?'([^']+)'$/, m => ['Isto não tem ' + q(m[1]), 'Confira o nome depois do ponto.']],
    [/TypeError: .*(?:unsupported types|can't convert).*/, () => ['Você misturou tipos diferentes', 'Para juntar número com texto use ' + q('str(numero)') + '. Para fazer conta com texto use ' + q('int(texto)') + '.']],
    [/IndexError/, () => ['Essa posição não existe na lista', 'A lista começa no 0, então o último é o tamanho menos 1.']],
    [/KeyError: '?([^']+)'?/, m => ['Não tem ' + q(m[1]) + ' no dicionário', 'Confira o nome da chave.']],
    // Arcádia
    [/classe "([^"]+)" não pode ser criada/, m => ['Não existe a classe ' + q(m[1]), 'Os nomes são em inglês e com maiúscula, como ' + q('Part') + ' e ' + q('Folder') + '.']],
  ];
  return (texto, linha) => { const t = String(texto).replace(/^[\w ]*?:\s*(?=erro de sintaxe)/, ''); for (const [re, f] of R) { const m = t.match(re); if (m) { const [titulo, dica] = f(m); return { titulo, dica, linha, cru: texto }; } } return { titulo: 'O computador parou aqui', dica: 'Ele disse: ' + q(t.replace(/^\w+:\d+:\s*/, '')), linha, cru: texto }; };
})();
