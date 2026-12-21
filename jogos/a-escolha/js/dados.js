/* =========================================================================
   A ESCOLHA · dados: nomes, cidades, talentos, cursos, carreiras, bens,
   bichos, doenças e o catálogo de finais. Todas as marcas são inventadas.
   ========================================================================= */
'use strict';
(function () {
const D = AE.D = {};

D.nomesM = ['Miguel', 'Arthur', 'Heitor', 'Davi', 'Gael', 'Theo', 'Bernardo', 'Gabriel', 'Ravi', 'Samuel', 'Lucas', 'Pedro', 'Benício', 'Matheus', 'Rafael', 'Joaquim', 'Enzo', 'Nicolas', 'Lorenzo', 'Guilherme', 'Bento', 'Isaac', 'Murilo', 'Leonardo', 'Daniel', 'Vicente', 'Caio', 'Bruno', 'Thiago', 'Felipe', 'Gustavo', 'Henrique', 'Vinícius', 'João', 'Otávio', 'Eduardo', 'Diego', 'André', 'Rodrigo', 'Marcelo', 'Paulo', 'Igor', 'Renan', 'Kauã', 'Luan', 'Ícaro', 'Wesley', 'Cauê', 'Augusto', 'Fernando', 'Ricardo', 'Antônio', 'Francisco', 'Sérgio', 'Júlio', 'Raul', 'Tomás', 'Yuri', 'Alex', 'Breno'];
D.nomesF = ['Helena', 'Alice', 'Laura', 'Maria', 'Valentina', 'Heloísa', 'Cecília', 'Maitê', 'Lorena', 'Lívia', 'Sophia', 'Manuela', 'Júlia', 'Isabela', 'Beatriz', 'Mariana', 'Ana', 'Luiza', 'Clara', 'Yasmin', 'Antonella', 'Lara', 'Esther', 'Rafaela', 'Gabriela', 'Larissa', 'Camila', 'Fernanda', 'Bruna', 'Letícia', 'Vitória', 'Carolina', 'Natália', 'Amanda', 'Bianca', 'Daniela', 'Patrícia', 'Renata', 'Tatiana', 'Vanessa', 'Aline', 'Priscila', 'Débora', 'Elisa', 'Flávia', 'Giovana', 'Irene', 'Joana', 'Kátia', 'Lúcia', 'Marta', 'Nina', 'Olívia', 'Paula', 'Rita', 'Sara', 'Teresa', 'Úrsula', 'Vera', 'Zélia'];
D.sobrenomes = ['Silva', 'Santos', 'Oliveira', 'Souza', 'Lima', 'Pereira', 'Ferreira', 'Costa', 'Rodrigues', 'Almeida', 'Nascimento', 'Carvalho', 'Araújo', 'Ribeiro', 'Gomes', 'Martins', 'Rocha', 'Barbosa', 'Melo', 'Cardoso', 'Teixeira', 'Correia', 'Dias', 'Moreira', 'Nunes', 'Mendes', 'Freitas', 'Vieira', 'Monteiro', 'Cavalcanti', 'Ramos', 'Moura', 'Batista', 'Campos', 'Pinto', 'Farias', 'Coelho', 'Duarte', 'Brandão', 'Siqueira', 'Machado', 'Fonseca', 'Bezerra', 'Queiroz', 'Lacerda', 'Tavares', 'Prado', 'Aguiar', 'Peixoto', 'Bastos'];

D.cidades = [
  { id: 'sp', nome: 'São Paulo', uf: 'SP', custo: 1.25 }, { id: 'rj', nome: 'Rio de Janeiro', uf: 'RJ', custo: 1.2 }, { id: 'bh', nome: 'Belo Horizonte', uf: 'MG', custo: 1.05 },
  { id: 'ssa', nome: 'Salvador', uf: 'BA', custo: .95 }, { id: 'rec', nome: 'Recife', uf: 'PE', custo: .95 }, { id: 'for', nome: 'Fortaleza', uf: 'CE', custo: .92 },
  { id: 'cwb', nome: 'Curitiba', uf: 'PR', custo: 1.05 }, { id: 'poa', nome: 'Porto Alegre', uf: 'RS', custo: 1.05 }, { id: 'mao', nome: 'Manaus', uf: 'AM', custo: .95 },
  { id: 'bel', nome: 'Belém', uf: 'PA', custo: .9 }, { id: 'gyn', nome: 'Goiânia', uf: 'GO', custo: .95 }, { id: 'fln', nome: 'Florianópolis', uf: 'SC', custo: 1.15 },
  { id: 'bsb', nome: 'Brasília', uf: 'DF', custo: 1.15 }, { id: 'nat', nome: 'Natal', uf: 'RN', custo: .9 }, { id: 'jpa', nome: 'João Pessoa', uf: 'PB', custo: .88 },
  { id: 'cgr', nome: 'Campo Grande', uf: 'MS', custo: .92 }, { id: 'vix', nome: 'Vitória', uf: 'ES', custo: 1 }, { id: 'the', nome: 'Teresina', uf: 'PI', custo: .85 },
  { id: 'pvh', nome: 'Porto Velho', uf: 'RO', custo: .88 }, { id: 'pmw', nome: 'Palmas', uf: 'TO', custo: .88 }
];
D.idiomas = { pt: 'Português', en: 'Inglês', es: 'Espanhol', fr: 'Francês', de: 'Alemão', it: 'Italiano', ja: 'Japonês', ko: 'Coreano', zh: 'Chinês', ru: 'Russo', hi: 'Hindi', ar: 'Árabe', nl: 'Holandês' };
/* países: custo de vida e salário em relação ao Brasil (valores do jogo sempre em reais) */
D.paises = [
  { id: 'br', nome: 'Brasil', de: 'do Brasil', lingua: 'pt', custo: 1, salario: 1, visto: 1, cidades: null, regiao: 'america' },
  { id: 'pt', nome: 'Portugal', de: 'de Portugal', lingua: 'pt', custo: 1.3, salario: 1.4, visto: .7, cidades: ['Lisboa', 'Porto', 'Coimbra', 'Braga', 'Faro'], regiao: 'europa' },
  { id: 'us', nome: 'Estados Unidos', de: 'dos Estados Unidos', lingua: 'en', custo: 2, salario: 2.6, visto: .35, cidades: ['Nova York', 'Los Angeles', 'Miami', 'Chicago', 'Houston', 'Orlando', 'São Francisco'], regiao: 'america' },
  { id: 'ca', nome: 'Canadá', de: 'do Canadá', lingua: 'en', custo: 1.8, salario: 2.2, visto: .5, cidades: ['Toronto', 'Vancouver', 'Montreal', 'Calgary', 'Ottawa'], regiao: 'america' },
  { id: 'mx', nome: 'México', de: 'do México', lingua: 'es', custo: .9, salario: .9, visto: .8, cidades: ['Cidade do México', 'Guadalajara', 'Monterrey', 'Cancún', 'Oaxaca'], regiao: 'america' },
  { id: 'ar', nome: 'Argentina', de: 'da Argentina', lingua: 'es', custo: .8, salario: .8, visto: .9, cidades: ['Buenos Aires', 'Córdoba', 'Rosário', 'Mendoza', 'Bariloche'], regiao: 'america' },
  { id: 'cl', nome: 'Chile', de: 'do Chile', lingua: 'es', custo: 1, salario: 1.1, visto: .85, cidades: ['Santiago', 'Valparaíso', 'Concepción', 'Antofagasta'], regiao: 'america' },
  { id: 'co', nome: 'Colômbia', de: 'da Colômbia', lingua: 'es', custo: .75, salario: .8, visto: .85, cidades: ['Bogotá', 'Medellín', 'Cali', 'Cartagena'], regiao: 'america' },
  { id: 'uk', nome: 'Inglaterra', de: 'da Inglaterra', lingua: 'en', custo: 2.1, salario: 2.4, visto: .4, cidades: ['Londres', 'Manchester', 'Liverpool', 'Birmingham', 'Oxford'], regiao: 'europa' },
  { id: 'ie', nome: 'Irlanda', de: 'da Irlanda', lingua: 'en', custo: 1.9, salario: 2.3, visto: .55, cidades: ['Dublin', 'Cork', 'Galway', 'Limerick'], regiao: 'europa' },
  { id: 'fr', nome: 'França', de: 'da França', lingua: 'fr', custo: 1.8, salario: 2.1, visto: .45, cidades: ['Paris', 'Lyon', 'Marselha', 'Nice', 'Bordeaux'], regiao: 'europa' },
  { id: 'es', nome: 'Espanha', de: 'da Espanha', lingua: 'es', custo: 1.5, salario: 1.7, visto: .55, cidades: ['Madri', 'Barcelona', 'Sevilha', 'Valência', 'Bilbao'], regiao: 'europa' },
  { id: 'it', nome: 'Itália', de: 'da Itália', lingua: 'it', custo: 1.6, salario: 1.8, visto: .5, cidades: ['Roma', 'Milão', 'Nápoles', 'Florença', 'Veneza'], regiao: 'europa' },
  { id: 'de', nome: 'Alemanha', de: 'da Alemanha', lingua: 'de', custo: 1.8, salario: 2.3, visto: .45, cidades: ['Berlim', 'Munique', 'Hamburgo', 'Colônia', 'Frankfurt'], regiao: 'europa' },
  { id: 'nl', nome: 'Holanda', de: 'da Holanda', lingua: 'nl', custo: 1.9, salario: 2.3, visto: .45, cidades: ['Amsterdã', 'Roterdã', 'Utrecht', 'Haia'], regiao: 'europa' },
  { id: 'ru', nome: 'Rússia', de: 'da Rússia', lingua: 'ru', custo: .9, salario: .9, visto: .4, cidades: ['Moscou', 'São Petersburgo', 'Kazan', 'Novosibirsk'], regiao: 'europa' },
  { id: 'jp', nome: 'Japão', de: 'do Japão', lingua: 'ja', custo: 1.9, salario: 2.1, visto: .35, cidades: ['Tóquio', 'Osaka', 'Kyoto', 'Sapporo', 'Nagoya'], regiao: 'asia' },
  { id: 'kr', nome: 'Coreia do Sul', de: 'da Coreia do Sul', lingua: 'ko', custo: 1.6, salario: 1.9, visto: .4, cidades: ['Seul', 'Busan', 'Incheon', 'Daegu'], regiao: 'asia' },
  { id: 'cn', nome: 'China', de: 'da China', lingua: 'zh', custo: 1.1, salario: 1.2, visto: .35, cidades: ['Pequim', 'Xangai', 'Cantão', 'Shenzhen', 'Chengdu'], regiao: 'asia' },
  { id: 'in', nome: 'Índia', de: 'da Índia', lingua: 'hi', custo: .5, salario: .5, visto: .6, cidades: ['Mumbai', 'Nova Délhi', 'Bangalore', 'Jaipur', 'Calcutá'], regiao: 'asia' },
  { id: 'ae', nome: 'Emirados Árabes', de: 'dos Emirados Árabes', lingua: 'ar', custo: 2, salario: 2.4, visto: .45, cidades: ['Dubai', 'Abu Dhabi', 'Sharjah'], regiao: 'asia' },
  { id: 'eg', nome: 'Egito', de: 'do Egito', lingua: 'ar', custo: .5, salario: .45, visto: .7, cidades: ['Cairo', 'Alexandria', 'Gizé', 'Luxor'], regiao: 'africa' },
  { id: 'za', nome: 'África do Sul', de: 'da África do Sul', lingua: 'en', custo: .9, salario: .9, visto: .6, cidades: ['Cidade do Cabo', 'Joanesburgo', 'Durban', 'Pretória'], regiao: 'africa' },
  { id: 'ao', nome: 'Angola', de: 'de Angola', lingua: 'pt', custo: .8, salario: .7, visto: .8, cidades: ['Luanda', 'Benguela', 'Lubango', 'Huambo'], regiao: 'africa' },
  { id: 'au', nome: 'Austrália', de: 'da Austrália', lingua: 'en', custo: 1.9, salario: 2.4, visto: .4, cidades: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Gold Coast'], regiao: 'oceania' },
  { id: 'nz', nome: 'Nova Zelândia', de: 'da Nova Zelândia', lingua: 'en', custo: 1.7, salario: 2, visto: .5, cidades: ['Auckland', 'Wellington', 'Queenstown', 'Christchurch'], regiao: 'oceania' }
];
D.paisPorId = id => D.paises.find(p => p.id === id) || D.paises[0];
/* nomes por idioma (o Brasil e os países de língua portuguesa usam as listas de cima) */
D.nomesPorLingua = {
  en: { m: ['James', 'Oliver', 'Jack', 'Noah', 'Liam', 'Henry', 'Ethan', 'Mason', 'Logan', 'Daniel', 'Ryan', 'Connor', 'Tyler', 'Owen'], f: ['Emma', 'Olivia', 'Ava', 'Sophie', 'Grace', 'Chloe', 'Emily', 'Lily', 'Mia', 'Ella', 'Hannah', 'Zoe', 'Ruby', 'Abigail'], s: ['Smith', 'Johnson', 'Brown', 'Taylor', 'Miller', 'Wilson', 'Clark', 'Walker', 'Hall', 'Young', 'King', 'Wright', 'Murphy', 'Kelly'] },
  es: { m: ['Mateo', 'Santiago', 'Diego', 'Alejandro', 'Javier', 'Carlos', 'Andrés', 'Pablo', 'Sergio', 'Emiliano', 'Tomás', 'Joaquín'], f: ['Lucía', 'Sofía', 'Valeria', 'Camila', 'Martina', 'Ximena', 'Paula', 'Carmen', 'Daniela', 'Renata', 'Florencia', 'Isabela'], s: ['García', 'Rodríguez', 'Martínez', 'López', 'González', 'Hernández', 'Pérez', 'Sánchez', 'Ramírez', 'Torres', 'Flores', 'Morales'] },
  fr: { m: ['Louis', 'Gabriel', 'Jules', 'Hugo', 'Arthur', 'Lucas', 'Théo', 'Léo', 'Antoine', 'Mathis'], f: ['Louise', 'Chloé', 'Léa', 'Manon', 'Camille', 'Inès', 'Juliette', 'Margaux', 'Élise', 'Amélie'], s: ['Martin', 'Bernard', 'Dubois', 'Durand', 'Lefèvre', 'Moreau', 'Laurent', 'Girard', 'Roux', 'Fournier'] },
  de: { m: ['Lukas', 'Felix', 'Jonas', 'Leon', 'Paul', 'Maximilian', 'Finn', 'Niklas', 'Tobias', 'Moritz'], f: ['Hannah', 'Lea', 'Lena', 'Marie', 'Clara', 'Johanna', 'Emilia', 'Greta', 'Frieda', 'Charlotte'], s: ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Wagner', 'Becker', 'Hoffmann', 'Koch', 'Richter'] },
  nl: { m: ['Daan', 'Sem', 'Lars', 'Bram', 'Thijs', 'Jesse', 'Ruben', 'Stijn'], f: ['Emma', 'Julia', 'Sanne', 'Fleur', 'Lotte', 'Anouk', 'Noor', 'Femke'], s: ['de Jong', 'Jansen', 'de Vries', 'van Dijk', 'Bakker', 'Visser', 'Smit', 'Mulder'] },
  it: { m: ['Leonardo', 'Francesco', 'Alessandro', 'Lorenzo', 'Matteo', 'Giuseppe', 'Marco', 'Riccardo', 'Davide', 'Giovanni'], f: ['Giulia', 'Sofia', 'Aurora', 'Alice', 'Ginevra', 'Chiara', 'Francesca', 'Martina', 'Elena', 'Bianca'], s: ['Rossi', 'Russo', 'Ferrari', 'Esposito', 'Bianchi', 'Romano', 'Colombo', 'Ricci', 'Marino', 'Greco'] },
  ru: { m: ['Ivan', 'Dmitri', 'Alexei', 'Mikhail', 'Sergei', 'Nikolai', 'Pavel', 'Yuri'], f: ['Anastasia', 'Maria', 'Daria', 'Olga', 'Tatiana', 'Ekaterina', 'Svetlana', 'Natasha'], s: ['Ivanov', 'Smirnov', 'Kuznetsov', 'Popov', 'Volkov', 'Sokolov', 'Petrov', 'Morozov'] },
  ja: { m: ['Haruto', 'Sota', 'Yuto', 'Ren', 'Hiroshi', 'Kenji', 'Takumi', 'Daiki', 'Riku', 'Kaito'], f: ['Yui', 'Sakura', 'Hina', 'Aoi', 'Yuna', 'Mei', 'Rin', 'Haruka', 'Akari', 'Emi'], s: ['Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Watanabe', 'Ito', 'Yamamoto', 'Nakamura', 'Kobayashi', 'Kato'] },
  ko: { m: ['Min-jun', 'Seo-jun', 'Ji-ho', 'Do-yun', 'Hyun-woo', 'Jae-won', 'Sung-min', 'Tae-yang'], f: ['Seo-yeon', 'Ji-woo', 'Ha-eun', 'Min-seo', 'Soo-ah', 'Ye-jin', 'Da-eun', 'Hye-jin'], s: ['Kim', 'Lee', 'Park', 'Choi', 'Jung', 'Kang', 'Cho', 'Yoon'] },
  zh: { m: ['Wei', 'Jun', 'Hao', 'Lei', 'Ming', 'Jie', 'Tao', 'Yang', 'Chen', 'Long'], f: ['Mei', 'Li', 'Xiu', 'Ying', 'Lan', 'Fang', 'Jing', 'Hua', 'Yan', 'Na'], s: ['Wang', 'Li', 'Zhang', 'Liu', 'Chen', 'Yang', 'Huang', 'Zhao', 'Wu', 'Zhou'] },
  hi: { m: ['Aarav', 'Vivaan', 'Arjun', 'Rohan', 'Rahul', 'Vikram', 'Aditya', 'Karan'], f: ['Aanya', 'Priya', 'Diya', 'Ananya', 'Isha', 'Kavya', 'Meera', 'Riya'], s: ['Sharma', 'Patel', 'Singh', 'Kumar', 'Gupta', 'Reddy', 'Mehta', 'Joshi'] },
  ar: { m: ['Omar', 'Youssef', 'Ahmed', 'Khalid', 'Karim', 'Tarek', 'Hassan', 'Samir'], f: ['Layla', 'Nour', 'Yasmin', 'Salma', 'Amira', 'Rania', 'Mariam', 'Farah'], s: ['Haddad', 'Nasser', 'Khalil', 'Saleh', 'Mansour', 'Farouk', 'Hamdan', 'Aziz'] }
};
D.nomes = (paisId, g) => { const p = D.paisPorId(paisId), L = D.nomesPorLingua[p.lingua]; if (!L) return g === 'm' ? D.nomesM : D.nomesF; return g === 'm' ? L.m : L.f; };
D.sobrenomesDe = paisId => { const L = D.nomesPorLingua[D.paisPorId(paisId).lingua]; return L ? L.s : D.sobrenomes; };
D.locais = [
  { id: 'favela', nome: 'Favela', icone: 'predio', custo: .55, desc: 'Comunidade no morro: laje, baile, futebol de várzea, muito aperto e muita gente boa.' },
  { id: 'roca', nome: 'Roça', icone: 'arvore', custo: .45, desc: 'Zona rural: bicho, plantação, festa junina e a escola a uma hora de distância.' },
  { id: 'cidade', nome: 'Cidade grande', icone: 'predio', custo: 1.2, desc: 'Prédios, trânsito, metrô lotado e oportunidades em todo canto.' }
];
D.localPorId = id => D.locais.find(l => l.id === id) || D.locais[2];
D.familias = [
  { id: 'pobre', nome: 'Família humilde', dinheiro: [0, 400], mesada: 0, heranca: [0, 15000], peso: 30 },
  { id: 'media', nome: 'Classe média', dinheiro: [0, 2000], mesada: 600, heranca: [40000, 300000], peso: 50 },
  { id: 'rica', nome: 'Família rica', dinheiro: [3000, 20000], mesada: 4000, heranca: [800000, 5000000], peso: 15 },
  { id: 'milionaria', nome: 'Família milionária', dinheiro: [20000, 80000], mesada: 15000, heranca: [8000000, 60000000], peso: 5 },
  { id: 'realeza', nome: 'Família Real de Valdória', dinheiro: [200000, 400000], mesada: 80000, heranca: [120000000, 300000000], peso: 0, max: true }
];

/* talentos: dobram o ganho de uma habilidade e dão vantagem nas carreiras ligadas */
D.habilidades = { musica: 'Música', esporte: 'Esporte', arte: 'Artes', escrita: 'Escrita', atuacao: 'Atuação', culinaria: 'Culinária', codigo: 'Programação', ciencia: 'Ciência', lideranca: 'Liderança', negocios: 'Negócios' };
D.talentos = [
  { id: 'musica', nome: 'Música', icone: 'musica', hab: 'musica', desc: 'Afinação natural. Canta, toca e compõe com facilidade.' },
  { id: 'esporte', nome: 'Esporte', icone: 'bola', hab: 'esporte', desc: 'Corpo atlético e reflexo rápido. Vai bem em qualquer modalidade.' },
  { id: 'arte', nome: 'Artes', icone: 'paleta', hab: 'arte', desc: 'Desenha, pinta e cria coisas bonitas desde pequeno.' },
  { id: 'escrita', nome: 'Escrita', icone: 'pena', hab: 'escrita', desc: 'Histórias saem prontas da cabeça. Livros e roteiros ficam fáceis.' },
  { id: 'atuacao', nome: 'Atuação', icone: 'claquete', hab: 'atuacao', desc: 'Chora na hora certa e convence qualquer plateia.' },
  { id: 'culinaria', nome: 'Culinária', icone: 'chef', hab: 'culinaria', desc: 'Faz arroz soltinho aos 8 anos. Restaurantes vão disputar você.' },
  { id: 'codigo', nome: 'Programação', icone: 'codigo', hab: 'codigo', desc: 'Entende computadores como ninguém. Startups e tecnologia.' },
  { id: 'ciencia', nome: 'Ciência', icone: 'cerebro', hab: 'ciencia', desc: 'Curiosidade sem fim. Aprende rápido e tira notas altas.' },
  { id: 'lideranca', nome: 'Liderança', icone: 'urna', hab: 'lideranca', desc: 'As pessoas seguem você. Política, chefia e militar.' },
  { id: 'negocios', nome: 'Negócios', icone: 'grafico', hab: 'negocios', desc: 'Faro para dinheiro. Empresas, vendas e investimentos.' },
  { id: 'beleza', nome: 'Beleza', icone: 'brilho', hab: null, desc: 'Aparência sempre alta. Moda, TV e muitos admiradores.' },
  { id: 'sorte', nome: 'Sorte', icone: 'dado', hab: null, desc: 'As coisas dão certo mais vezes. Loteria, acidentes, crimes.' }
];

/* escolaridade */
D.niveisEdu = ['Sem estudo', 'Fundamental', 'Ensino médio', 'Curso técnico', 'Faculdade', 'Mestrado', 'Doutorado'];
D.cursos = [
  { id: 'medicina', nome: 'Medicina', anos: 6, custo: 90000, hab: 'ciencia', int: 70 }, { id: 'direito', nome: 'Direito', anos: 5, custo: 40000, hab: 'lideranca', int: 55 },
  { id: 'engenharia', nome: 'Engenharia', anos: 5, custo: 45000, hab: 'ciencia', int: 60 }, { id: 'computacao', nome: 'Ciência da Computação', anos: 4, custo: 38000, hab: 'codigo', int: 55 },
  { id: 'administracao', nome: 'Administração', anos: 4, custo: 28000, hab: 'negocios', int: 40 }, { id: 'economia', nome: 'Economia', anos: 4, custo: 32000, hab: 'negocios', int: 55 },
  { id: 'psicologia', nome: 'Psicologia', anos: 5, custo: 33000, hab: 'lideranca', int: 45 }, { id: 'enfermagem', nome: 'Enfermagem', anos: 4, custo: 26000, hab: 'ciencia', int: 40 },
  { id: 'odontologia', nome: 'Odontologia', anos: 5, custo: 60000, hab: 'ciencia', int: 55 }, { id: 'veterinaria', nome: 'Veterinária', anos: 5, custo: 50000, hab: 'ciencia', int: 50 },
  { id: 'arquitetura', nome: 'Arquitetura', anos: 5, custo: 42000, hab: 'arte', int: 50 }, { id: 'jornalismo', nome: 'Jornalismo', anos: 4, custo: 27000, hab: 'escrita', int: 40 },
  { id: 'artes', nome: 'Artes Visuais', anos: 4, custo: 25000, hab: 'arte', int: 30 }, { id: 'musica', nome: 'Música', anos: 4, custo: 25000, hab: 'musica', int: 30 },
  { id: 'cinema', nome: 'Cinema e Teatro', anos: 4, custo: 30000, hab: 'atuacao', int: 30 }, { id: 'letras', nome: 'Letras', anos: 4, custo: 22000, hab: 'escrita', int: 35 },
  { id: 'pedagogia', nome: 'Pedagogia', anos: 4, custo: 20000, hab: 'lideranca', int: 30 }, { id: 'edfisica', nome: 'Educação Física', anos: 4, custo: 22000, hab: 'esporte', int: 25 },
  { id: 'biologia', nome: 'Biologia', anos: 4, custo: 26000, hab: 'ciencia', int: 50 }, { id: 'quimica', nome: 'Química', anos: 4, custo: 28000, hab: 'ciencia', int: 55 },
  { id: 'fisica', nome: 'Física', anos: 4, custo: 28000, hab: 'ciencia', int: 65 }, { id: 'gastronomia', nome: 'Gastronomia', anos: 2, custo: 35000, hab: 'culinaria', int: 20 },
  { id: 'aviacao', nome: 'Aviação Civil', anos: 2, custo: 80000, hab: 'ciencia', int: 45 }, { id: 'moda', nome: 'Design de Moda', anos: 3, custo: 30000, hab: 'arte', int: 25 },
  { id: 'politica', nome: 'Ciência Política', anos: 4, custo: 26000, hab: 'lideranca', int: 45 }, { id: 'design', nome: 'Design Gráfico', anos: 4, custo: 27000, hab: 'arte', int: 30 },
  { id: 'agronomia', nome: 'Agronomia', anos: 5, custo: 30000, hab: 'ciencia', int: 40 }, { id: 'turismo', nome: 'Turismo', anos: 3, custo: 20000, hab: 'lideranca', int: 25 }
];
D.tecnicos = [
  { id: 'tec_enfermagem', nome: 'Técnico em Enfermagem', anos: 2, custo: 9000 }, { id: 'tec_informatica', nome: 'Técnico em Informática', anos: 2, custo: 8000, hab: 'codigo' },
  { id: 'tec_mecanica', nome: 'Técnico em Mecânica', anos: 2, custo: 8000 }, { id: 'tec_eletrica', nome: 'Técnico em Elétrica', anos: 2, custo: 8000 },
  { id: 'tec_cozinha', nome: 'Técnico em Cozinha', anos: 1, custo: 7000, hab: 'culinaria' }, { id: 'tec_estetica', nome: 'Técnico em Estética', anos: 1, custo: 7000 }
];
D.cursoPorId = id => D.cursos.find(c => c.id === id) || D.tecnicos.find(c => c.id === id);

/* empregos de meio período (14+) */
D.meioPeriodo = [
  { id: 'mp_lanche', nome: 'Atendente na Lanchonete Mordida', sal: 11000 }, { id: 'mp_caixa', nome: 'Caixa do Mercadão Pague Pouco', sal: 12000 },
  { id: 'mp_babá', nome: 'Babá da vizinhança', sal: 9000 }, { id: 'mp_caes', nome: 'Passeador de cães', sal: 8000, req: s => s.st.sau > 40 },
  { id: 'mp_lavador', nome: 'Lavador de carros', sal: 9500 }, { id: 'mp_garcom', nome: 'Garçom de fim de semana', sal: 12500 },
  { id: 'mp_repositor', nome: 'Repositor de loja', sal: 10500 }, { id: 'mp_monitor', nome: 'Monitor de colônia de férias', sal: 9000 },
  { id: 'mp_tutor', nome: 'Professor particular', sal: 14000, req: s => s.st.int > 65 }, { id: 'mp_salva', nome: 'Salva-vidas do clube', sal: 13000, req: s => s.st.sau > 65 },
  { id: 'mp_picole', nome: 'Vendedor de picolé na praia', sal: 7500 }, { id: 'mp_entrega', nome: 'Entregador de bicicleta', sal: 10000, req: s => s.st.sau > 35 },
  { id: 'mp_streamer', nome: 'Streamer de fim de semana na LiveZão', sal: 4000, req: s => s.hab.codigo > 15 || s.st.apa > 50 }, { id: 'mp_feira', nome: 'Ajudante na feira', sal: 8500 }
];

/* carreiras: req.edu = nível mínimo (0..6), req.cursos = algum destes formado, req.hab, req.st, req.lic
   tipo: normal | fama | politica | empresa | crime | esporte | realeza
   niveis: [cargo, salário por ano] */
const C = (id, area, icone, req, niveis, extra = {}) => ({ id, area, icone, req, niveis, tipo: 'normal', ...extra });
D.carreiras = [
  C('varejo', 'Comércio', 'saco', { edu: 0 }, [['Repositor', 22000], ['Vendedor', 28000], ['Supervisor de loja', 42000], ['Gerente de loja', 68000], ['Gerente regional', 120000]]),
  C('cozinha', 'Gastronomia', 'chef', { edu: 0 }, [['Auxiliar de cozinha', 21000], ['Cozinheiro', 32000], ['Sous-chef', 55000], ['Chef de cozinha', 95000], ['Chef executivo estrelado', 240000]], { hab: 'culinaria' }),
  C('obra', 'Construção', 'ferramenta', { edu: 0, st: { sau: 35 } }, [['Servente de obra', 23000], ['Pedreiro', 34000], ['Mestre de obras', 58000], ['Empreiteiro', 130000]]),
  C('limpeza', 'Limpeza', 'folha', { edu: 0 }, [['Auxiliar de limpeza', 20000], ['Zelador', 26000], ['Supervisor de limpeza', 38000], ['Dono de empresa de limpeza', 110000]]),
  C('rural', 'Agronegócio', 'arvore', { edu: 0 }, [['Trabalhador rural', 19000], ['Agricultor', 30000], ['Capataz', 52000], ['Dono de fazenda', 160000], ['Rei do agronegócio', 900000]], { hab: 'negocios' }),
  C('motorista', 'Transporte', 'carro', { edu: 1, lic: 'carro' }, [['Motorista de aplicativo', 30000], ['Motorista de ônibus', 38000], ['Caminhoneiro', 55000], ['Dono de transportadora', 180000]]),
  C('mecanico', 'Oficina', 'ferramenta', { edu: 1 }, [['Ajudante de oficina', 22000], ['Mecânico', 40000], ['Mecânico chefe', 62000], ['Dono de oficina', 120000]], { cursoBonus: ['tec_mecanica'] }),
  C('eletricista', 'Elétrica', 'raio', { edu: 3, cursos: ['tec_eletrica', 'engenharia'] }, [['Eletricista', 42000], ['Eletricista industrial', 65000], ['Supervisor de manutenção', 90000]]),
  C('seguranca', 'Segurança', 'escudo', { edu: 2, st: { sau: 40 } }, [['Vigia noturno', 26000], ['Segurança', 34000], ['Chefe de segurança', 55000], ['Diretor de segurança', 110000]]),
  C('escritorio', 'Escritório', 'maleta', { edu: 2 }, [['Recepcionista', 26000], ['Assistente administrativo', 34000], ['Analista', 55000], ['Coordenador', 85000], ['Gerente', 140000]]),
  C('telemarketing', 'Atendimento', 'celular', { edu: 2 }, [['Operador de telemarketing', 24000], ['Supervisor de atendimento', 38000], ['Coordenador de atendimento', 62000]]),
  C('estetica', 'Beleza', 'brilho', { edu: 1 }, [['Assistente de salão', 20000], ['Cabeleireiro', 36000], ['Maquiador das estrelas', 90000], ['Dono de rede de salões', 260000]], { cursoBonus: ['tec_estetica'], hab: 'arte' }),
  C('pm', 'Polícia Militar', 'escudo', { edu: 2, st: { sau: 45 }, idadeMin: 18, idadeMax: 35, semFicha: true }, [['Aluno da Academia de Polícia', 22000], ['Soldado PM', 46000], ['Cabo PM', 56000], ['Sargento PM', 70000], ['Subtenente PM', 82000], ['Tenente PM', 98000], ['Capitão PM', 125000], ['Major PM', 150000], ['Coronel PM', 190000]], { concurso: true }),
  C('bope', 'BOPE', 'escudo', { edu: 2, especial: 'Receber a carta do BOPE sendo PM no Brasil (o BOPE fica no Rio de Janeiro)' }, [['Operador do BOPE', 72000], ['Cabo do BOPE', 82000], ['Sargento do BOPE', 96000], ['Tenente do BOPE', 120000], ['Capitão do BOPE', 150000], ['Major do BOPE', 180000], ['Comandante do BOPE', 240000]], { semVaga: true, fama: [0, 0, 1, 1, 2, 3, 5] }),
  C('pf', 'Polícia Federal', 'lupa', { edu: 4, st: { sau: 45, int: 60 }, idadeMax: 40, semFicha: true }, [['Agente federal', 150000], ['Agente especial', 190000], ['Delegado federal', 280000], ['Diretor da Polícia Federal', 360000]], { concurso: true }),
  C('bombeiro', 'Bombeiros', 'fogo', { edu: 2, st: { sau: 55 }, idadeMax: 35, semFicha: true }, [['Recruta', 34000], ['Bombeiro', 46000], ['Cabo', 56000], ['Sargento', 70000], ['Capitão', 98000], ['Comandante', 170000]]),
  C('militar', 'Forças Armadas', 'escudo', { edu: 2, st: { sau: 50 }, idadeMax: 30, semFicha: true }, [['Recruta', 24000], ['Soldado', 32000], ['Sargento', 52000], ['Tenente', 78000], ['Capitão', 98000], ['Major', 125000], ['Coronel', 160000], ['General', 260000]], { hab: 'lideranca' }),
  C('enfermagem', 'Enfermagem', 'cruz', { edu: 3, cursos: ['enfermagem', 'tec_enfermagem'] }, [['Técnico de enfermagem', 36000], ['Enfermeiro', 62000], ['Enfermeiro chefe', 90000], ['Coordenador de enfermagem', 130000]]),
  C('medicina', 'Medicina', 'hospital', { edu: 4, cursos: ['medicina'], st: { int: 60 } }, [['Médico residente', 70000], ['Clínico geral', 180000], ['Especialista', 320000], ['Chefe de departamento', 480000], ['Diretor do hospital', 720000]], { hab: 'ciencia' }),
  C('cirurgia', 'Cirurgia', 'hospital', { edu: 5, cursos: ['medicina'], st: { int: 75 } }, [['Cirurgião residente', 110000], ['Cirurgião', 420000], ['Cirurgião-chefe', 780000], ['Lenda da cirurgia', 1300000]], { hab: 'ciencia' }),
  C('dentista', 'Odontologia', 'sorriso', { edu: 4, cursos: ['odontologia'] }, [['Dentista', 110000], ['Ortodontista', 190000], ['Dono de clínica', 380000]]),
  C('veterinario', 'Veterinária', 'pata', { edu: 4, cursos: ['veterinaria'] }, [['Veterinário', 80000], ['Veterinário chefe', 130000], ['Dono de clínica veterinária', 260000]]),
  C('psicologo', 'Psicologia', 'balao', { edu: 4, cursos: ['psicologia'] }, [['Psicólogo', 70000], ['Psicólogo clínico', 110000], ['Dono de consultório', 190000]]),
  C('advocacia', 'Direito', 'balanca', { edu: 4, cursos: ['direito'] }, [['Estagiário jurídico', 26000], ['Advogado júnior', 70000], ['Advogado', 140000], ['Advogado sênior', 260000], ['Sócio do escritório', 600000], ['Sócio-fundador', 1100000]], { hab: 'lideranca' }),
  C('juiz', 'Magistratura', 'balanca', { edu: 4, cursos: ['direito'], st: { int: 70 }, semFicha: true }, [['Juiz substituto', 330000], ['Juiz titular', 400000], ['Desembargador', 480000], ['Ministro do Supremo', 560000]]),
  C('engenharia', 'Engenharia', 'predio', { edu: 4, cursos: ['engenharia'] }, [['Engenheiro trainee', 60000], ['Engenheiro', 110000], ['Engenheiro sênior', 180000], ['Gerente de engenharia', 270000], ['Diretor técnico', 420000]], { hab: 'ciencia' }),
  C('ti', 'Tecnologia', 'codigo', { edu: 2, cursos: ['computacao', 'tec_informatica'], hab: { codigo: 45 }, ou: true }, [['Estagiário de TI', 24000], ['Desenvolvedor júnior', 70000], ['Desenvolvedor pleno', 120000], ['Desenvolvedor sênior', 190000], ['Líder técnico', 280000], ['Diretor de tecnologia', 520000]], { hab: 'codigo' }),
  C('jogos', 'Videogames', 'dado', { edu: 2, hab: { codigo: 40 } }, [['Testador de jogos', 30000], ['Programador de jogos', 90000], ['Designer de jogos', 150000], ['Diretor de jogos na StarDEV', 420000]], { hab: 'codigo' }),
  C('financas', 'Finanças', 'grafico', { edu: 4, cursos: ['economia', 'administracao'] }, [['Caixa do Banco Cifrão', 30000], ['Analista financeiro', 80000], ['Gerente de investimentos', 180000], ['Diretor financeiro', 420000], ['Presidente do Banco Cifrão', 2400000]], { hab: 'negocios' }),
  C('contabil', 'Contabilidade', 'moeda', { edu: 4, cursos: ['economia', 'administracao'] }, [['Assistente contábil', 32000], ['Contador', 70000], ['Contador sênior', 110000], ['Dono de escritório contábil', 200000]]),
  C('professor', 'Educação', 'capelo', { edu: 4, cursos: ['pedagogia', 'letras', 'biologia', 'quimica', 'fisica', 'edfisica', 'musica', 'artes'] }, [['Professor auxiliar', 28000], ['Professor', 46000], ['Coordenador pedagógico', 62000], ['Diretor de escola', 90000]]),
  C('universidade', 'Universidade', 'livro', { edu: 6 }, [['Professor universitário', 130000], ['Professor titular', 190000], ['Reitor', 300000]], { hab: 'ciencia' }),
  C('ciencia', 'Ciência', 'cerebro', { edu: 5, cursos: ['biologia', 'quimica', 'fisica', 'medicina', 'engenharia'] }, [['Assistente de laboratório', 40000], ['Pesquisador', 90000], ['Cientista sênior', 160000], ['Diretor de pesquisa', 280000]], { hab: 'ciencia' }),
  C('arquitetura', 'Arquitetura', 'predio', { edu: 4, cursos: ['arquitetura'] }, [['Arquiteto júnior', 55000], ['Arquiteto', 95000], ['Arquiteto sênior', 160000], ['Dono de escritório de arquitetura', 340000]], { hab: 'arte' }),
  C('design', 'Design', 'paleta', { edu: 4, cursos: ['design', 'artes', 'moda', 'arquitetura'] }, [['Designer júnior', 40000], ['Designer', 70000], ['Diretor de arte', 140000], ['Diretor criativo', 260000]], { hab: 'arte' }),
  C('jornalismo', 'Jornalismo', 'microfone', { edu: 4, cursos: ['jornalismo', 'letras'] }, [['Repórter estagiário', 24000], ['Repórter', 55000], ['Editor', 90000], ['Âncora do jornal da TV Farol', 320000], ['Diretor de jornalismo', 480000]], { hab: 'escrita', fama: [0, 0, 1, 6, 4] }),
  C('publicidade', 'Publicidade', 'balao', { edu: 4, cursos: ['jornalismo', 'design', 'administracao', 'letras'] }, [['Redator', 45000], ['Publicitário', 80000], ['Diretor de criação', 180000], ['Dono de agência', 420000]], { hab: 'escrita' }),
  C('aviacao', 'Aviação', 'aviao', { edu: 4, cursos: ['aviacao'], lic: 'aviao', st: { sau: 50 } }, [['Copiloto', 140000], ['Piloto', 260000], ['Comandante', 420000], ['Piloto-chefe da Asa Azul', 600000]]),
  C('comissario', 'Comissário de bordo', 'aviao', { edu: 2, st: { apa: 50, sau: 45 } }, [['Comissário de bordo', 48000], ['Chefe de cabine', 72000], ['Supervisor de tripulação', 105000]]),
  C('astronauta', 'Espaço', 'foguete', { edu: 5, cursos: ['fisica', 'engenharia', 'medicina', 'aviacao'], st: { sau: 75, int: 75 } }, [['Candidato a astronauta', 160000], ['Astronauta', 320000], ['Comandante de missão', 520000], ['Lenda do espaço', 800000]], { fama: [0, 3, 6, 8] }),
  C('agronomo', 'Agronomia', 'arvore', { edu: 4, cursos: ['agronomia', 'biologia'] }, [['Agrônomo', 70000], ['Consultor agrícola', 120000], ['Diretor de cooperativa', 240000]]),
  C('turismo', 'Turismo', 'globo', { edu: 2 }, [['Guia de turismo', 28000], ['Agente de viagens', 38000], ['Gerente de hotel', 90000], ['Dono de rede de hotéis', 600000]]),
  C('moda', 'Moda', 'brilho', { edu: 0, st: { apa: 70 }, idadeMax: 30 }, [['Modelo iniciante', 30000], ['Modelo', 90000], ['Top model', 400000], ['Supermodelo', 1500000]], { tipo: 'fama', fama: [1, 4, 8, 10] }),
  C('esporte', 'Esporte profissional', 'bola', { edu: 0, st: { sau: 65 }, hab: { esporte: 35 }, idadeMax: 26 }, [['Atleta da base', 18000], ['Atleta profissional', 160000], ['Titular do time principal', 900000], ['Jogador da seleção', 4000000], ['Lenda do esporte', 12000000]], { tipo: 'esporte', hab: 'esporte', fama: [0, 3, 6, 10, 12], aposenta: 38 }),
  C('musica', 'Música', 'musica', { edu: 0, hab: { musica: 30 } }, [['Músico de barzinho', 15000], ['Cantor da cena local', 40000], ['Artista revelação', 220000], ['Estrela da música', 2200000], ['Lenda da música', 9000000]], { tipo: 'fama', hab: 'musica', fama: [0, 2, 7, 12, 14] }),
  C('atuacao', 'Atuação', 'claquete', { edu: 0, hab: { atuacao: 30 } }, [['Figurante', 14000], ['Ator de comercial', 45000], ['Ator de novela', 260000], ['Protagonista', 1400000], ['Astro de cinema', 7000000]], { tipo: 'fama', hab: 'atuacao', fama: [0, 2, 7, 12, 14] }),
  C('escritor', 'Literatura', 'pena', { edu: 2, hab: { escrita: 30 } }, [['Escritor iniciante', 9000], ['Autor publicado', 45000], ['Autor de best-seller', 600000], ['Imortal da Academia de Letras', 900000]], { tipo: 'fama', hab: 'escrita', fama: [0, 2, 8, 8] }),
  C('artista', 'Artes plásticas', 'paleta', { edu: 0, hab: { arte: 35 } }, [['Artista de rua', 12000], ['Artista com galeria', 60000], ['Artista renomado', 400000], ['Gênio das artes', 2500000]], { tipo: 'fama', hab: 'arte', fama: [0, 2, 7, 12] }),
  C('chef_tv', 'Chef de TV', 'chef', { edu: 0, hab: { culinaria: 60 }, st: { apa: 40 } }, [['Chef convidado', 80000], ['Apresentador de culinária', 420000], ['Chef celebridade', 1800000]], { tipo: 'fama', hab: 'culinaria', fama: [2, 8, 12] }),
  C('politica', 'Política', 'urna', { edu: 2, idadeMin: 21, semFicha: true }, [['Assessor parlamentar', 60000], ['Vereador', 180000], ['Prefeito', 260000], ['Deputado', 400000], ['Governador', 420000], ['Senador', 450000], ['Presidente da República', 560000]], { tipo: 'politica', hab: 'lideranca', fama: [0, 2, 4, 5, 7, 8, 14] }),
  C('empresa', 'Empreendedorismo', 'saco', { edu: 0, idadeMin: 18 }, [['Dono de pequeno negócio', 30000], ['Empresário', 120000], ['Empresário de sucesso', 600000], ['Magnata', 6000000], ['Bilionário', 60000000]], { tipo: 'empresa', hab: 'negocios', fama: [0, 0, 2, 7, 12], semVaga: true }),
  C('startup', 'Startup de tecnologia', 'foguete', { edu: 2, hab: { codigo: 55 }, idadeMin: 18 }, [['Fundador de startup', 0], ['Startup com investidores', 140000], ['Startup unicórnio', 3000000], ['Gigante da tecnologia', 40000000]], { tipo: 'empresa', hab: 'codigo', fama: [0, 1, 7, 12], semVaga: true }),
  C('faccao', 'Facção', 'mascara', { edu: 0, idadeMin: 16 }, [['Novato', 12000], ['Soldado da facção', 40000], ['Gerente de área', 140000], ['Conselheiro', 420000], ['Braço direito', 900000], ['Chefão', 3000000]], { tipo: 'crime', fama: [0, 0, 1, 2, 4, 7], semVaga: true }),
  C('mototaxi', 'Mototáxi', 'carro', { edu: 0, lic: 'moto', local: ['favela'] }, [['Mototaxista', 26000], ['Dono de ponto de mototáxi', 60000]]),
  C('ambulante', 'Comércio de rua', 'saco', { edu: 0, local: ['favela', 'cidade'] }, [['Vendedor ambulante', 15000], ['Dono de barraca', 32000], ['Dono de loja na comunidade', 70000]], { hab: 'negocios' }),
  C('barbeiro', 'Barbearia', 'ferramenta', { edu: 0, local: ['favela', 'cidade'] }, [['Aprendiz de barbeiro', 14000], ['Barbeiro', 30000], ['Barbeiro famoso da quebrada', 70000], ['Dono de rede de barbearias', 220000]], { hab: 'arte' }),
  C('mc', 'Funk e rap', 'microfone', { edu: 0, hab: { musica: 20 }, local: ['favela'] }, [['MC de baile', 12000], ['MC com música no rádio', 90000], ['MC estourado', 900000], ['Lenda do funk', 5000000]], { tipo: 'fama', hab: 'musica', fama: [1, 5, 10, 13] }),
  C('lider', 'Liderança comunitária', 'pessoas', { edu: 1, local: ['favela'], idadeMin: 21, semFicha: true }, [['Voluntário da associação', 8000], ['Presidente da associação de moradores', 30000], ['Líder comunitário respeitado', 60000]], { hab: 'lideranca', fama: [0, 1, 3] }),
  C('vaqueiro', 'Lida com gado', 'arvore', { edu: 0, local: ['roca'], st: { sau: 40 } }, [['Ajudante de curral', 15000], ['Vaqueiro', 24000], ['Capataz da fazenda', 48000]]),
  C('rodeio', 'Rodeio', 'trofeu', { edu: 0, local: ['roca'], st: { sau: 60 }, idadeMax: 30 }, [['Peão iniciante', 12000], ['Peão de rodeio', 60000], ['Campeão de rodeio', 450000], ['Lenda das arenas', 1500000]], { tipo: 'esporte', hab: 'esporte', fama: [0, 2, 7, 10], aposenta: 40 }),
  C('tratorista', 'Máquinas agrícolas', 'ferramenta', { edu: 1, local: ['roca'], lic: 'carro' }, [['Tratorista', 30000], ['Operador de colheitadeira', 48000], ['Chefe de máquinas', 72000]]),
  C('queijo', 'Produção artesanal', 'chef', { edu: 0, local: ['roca'] }, [['Ajudante na queijaria', 14000], ['Queijeiro', 30000], ['Dono de queijaria premiada', 160000]], { hab: 'culinaria' }),
  C('sanfoneiro', 'Forró e sertanejo', 'musica', { edu: 0, hab: { musica: 20 }, local: ['roca'] }, [['Sanfoneiro de festa', 10000], ['Cantor de rodeio', 80000], ['Dupla sertaneja de sucesso', 1800000], ['Lenda do sertanejo', 6000000]], { tipo: 'fama', hab: 'musica', fama: [1, 4, 11, 13] }),
  C('metro', 'Metrô', 'trem', { edu: 2, local: ['cidade'] }, [['Agente de estação', 36000], ['Operador de trem', 62000], ['Supervisor de linha', 95000]]),
  C('corporativo', 'Mundo corporativo', 'predio', { edu: 4, local: ['cidade'] }, [['Trainee de multinacional', 60000], ['Gerente de projetos', 150000], ['Diretor', 420000], ['Presidente da multinacional', 2200000]], { hab: 'negocios' }),
  C('realeza', 'Realeza', 'coroa', { edu: 0 }, [['Príncipe herdeiro', 500000], ['Monarca de Valdória', 4000000]], { tipo: 'realeza', fama: [10, 14], semVaga: true })
];
D.carreiraPorId = id => D.carreiras.find(c => c.id === id);
/* facções (todas inventadas) */
D.faccoes = [
  { id: 'mandacaru', nome: 'Família Mandacaru', estilo: 'máfia de terno que manda nos cassinos', cor: '#7a2e2e', servico: 'cobrar dívidas dos cassinos' },
  { id: 'neon', nome: 'Comando Neon', estilo: 'gangue da cidade, das ruas e dos muros pichados', cor: '#2a6f97', servico: 'proteger o território da gangue' },
  { id: 'corvos', nome: 'Os Corvos', estilo: 'motoqueiros de jaqueta preta que roubam cargas na estrada', cor: '#333344', servico: 'roubar um caminhão na estrada' },
  { id: 'porto', nome: 'Irmandade do Porto', estilo: 'contrabandistas que controlam os navios', cor: '#2f5d62', servico: 'passar contrabando pelo porto' },
  { id: 'serpente', nome: 'Clã da Serpente', estilo: 'golpistas e hackers de mentirinha', cor: '#4f772d', servico: 'aplicar um golpe digital' }
];
D.modalidades = ['Futebol', 'Basquete', 'Vôlei', 'Tênis', 'Natação', 'Atletismo', 'Skate', 'Surfe', 'Judô', 'Ginástica'];
D.timesFicticios = ['Esporte Clube Trovão', 'Atlético Maré Alta', 'União Serrana', 'Real Capivara FC', 'Grêmio Tucano', 'Sociedade Esportiva Farol'];

/* bens */
D.imoveis = [
  { id: 'barraco', nome: 'Barraco no morro', preco: 18000, custo: 600, local: 'favela' }, { id: 'laje', nome: 'Casa com laje na comunidade', preco: 65000, custo: 1500, local: 'favela' },
  { id: 'sobrado_morro', nome: 'Sobrado de três andares no morro', preco: 140000, custo: 2500, local: 'favela' },
  { id: 'casinha_roca', nome: 'Casinha na roça', preco: 42000, custo: 800, local: 'roca' }, { id: 'chacara', nome: 'Chácara com pomar', preco: 260000, custo: 4000, local: 'roca' },
  { id: 'fazenda', nome: 'Fazenda com gado', preco: 3200000, custo: 60000, local: 'roca' },
  { id: 'quitinete', nome: 'Quitinete no centro', preco: 95000, custo: 4000, local: 'cidade' }, { id: 'ap1', nome: 'Apartamento de 1 quarto', preco: 190000, custo: 6000, local: 'cidade' },
  { id: 'casa_simples', nome: 'Casa simples no subúrbio', preco: 240000, custo: 5000, local: 'cidade' }, { id: 'ap2', nome: 'Apartamento de 2 quartos', preco: 340000, custo: 8000, local: 'cidade' },
  { id: 'casa_quintal', nome: 'Casa com quintal', preco: 520000, custo: 9000, local: 'cidade' }, { id: 'sitio', nome: 'Sítio no interior', preco: 680000, custo: 11000, local: 'roca' },
  { id: 'casa_praia', nome: 'Casa de praia', preco: 950000, custo: 15000 }, { id: 'cobertura', nome: 'Cobertura de luxo', preco: 1600000, custo: 26000, local: 'cidade' },
  { id: 'mansao', nome: 'Mansão com piscina', preco: 5200000, custo: 90000, local: 'cidade' }, { id: 'castelo', nome: 'Castelo na Europa', preco: 21000000, custo: 400000 },
  { id: 'ilha', nome: 'Ilha particular', preco: 70000000, custo: 1200000 }
];
D.veiculos = [
  { id: 'bike', nome: 'Bicicleta Pedalada', preco: 1800, custo: 100, tipo: 'bike' }, { id: 'moto', nome: 'Moto Zunido 160', preco: 19000, custo: 1500, tipo: 'moto' },
  { id: 'fiapo', nome: 'Fiapo Mimo (usado)', preco: 28000, custo: 2500, tipo: 'carro' }, { id: 'voltabola', nome: 'Volta Bola hatch', preco: 72000, custo: 3500, tipo: 'carro' },
  { id: 'rayo', nome: 'Rayo Sedan', preco: 118000, custo: 4500, tipo: 'carro' }, { id: 'galope', nome: 'Galope SUV', preco: 195000, custo: 6000, tipo: 'carro' },
  { id: 'lince', nome: 'Lince Picape 4x4', preco: 260000, custo: 7000, tipo: 'carro' }, { id: 'vortex', nome: 'Vortex Elétrico', preco: 340000, custo: 4000, tipo: 'carro' },
  { id: 'tornado', nome: 'Tornado GT', preco: 720000, custo: 18000, tipo: 'carro' }, { id: 'falcone', nome: 'Falcone Superesportivo', preco: 2800000, custo: 60000, tipo: 'carro' },
  { id: 'limusine', nome: 'Limusine Imperial', preco: 3200000, custo: 70000, tipo: 'carro' }, { id: 'lancha', nome: 'Lancha Maré', preco: 320000, custo: 18000, tipo: 'barco' },
  { id: 'iate', nome: 'Iate Netuno 80', preco: 9000000, custo: 400000, tipo: 'barco' }, { id: 'jatinho', nome: 'Jatinho Asa Azul', preco: 38000000, custo: 1500000, tipo: 'aviao' }
];
D.joias = [
  { id: 'relogio', nome: 'Relógio de ouro', preco: 42000 }, { id: 'colar', nome: 'Colar de diamantes', preco: 260000 },
  { id: 'anel', nome: 'Anel de rubi raro', preco: 900000 }, { id: 'quadro', nome: 'Quadro de pintor famoso', preco: 3500000 },
  { id: 'violao', nome: 'Violão autografado', preco: 18000 }, { id: 'tenis', nome: 'Tênis de colecionador', preco: 9000 }
];

/* bichos de estimação */
D.pets = [
  { id: 'cachorro', nome: 'Cachorro', preco: 0, vida: [10, 16], cores: ['#b98a5e', '#3b2a1f', '#e8d4b0', '#8a8a8a', '#d9a066'] },
  { id: 'gato', nome: 'Gato', preco: 0, vida: [12, 20], cores: ['#d9a066', '#3a3a3a', '#f0e6d6', '#8a7766', '#c87d3f'] },
  { id: 'coelho', nome: 'Coelho', preco: 150, vida: [7, 11], cores: ['#e8e2d8', '#8b6f55', '#bfb3a3'] },
  { id: 'passaro', nome: 'Calopsita', preco: 300, vida: [12, 20], cores: ['#f2d160', '#9cc2d6', '#e8e2d8'] },
  { id: 'hamster', nome: 'Hamster', preco: 60, vida: [2, 4], cores: ['#d9a066', '#e8d4b0', '#8b6f55'] },
  { id: 'tartaruga', nome: 'Tartaruga', preco: 200, vida: [40, 80], cores: ['#9db36c'] },
  { id: 'peixe', nome: 'Peixe beta', preco: 40, vida: [2, 5], cores: ['#d9455f', '#3b6aa0', '#7d5ba6'] },
  { id: 'cobra', nome: 'Cobra do milho', preco: 900, vida: [15, 22], cores: ['#d9822b', '#6b8e23'] },
  { id: 'cavalo', nome: 'Cavalo', preco: 25000, vida: [25, 32], cores: ['#7a4f2e', '#3b2a1f', '#d8cfc2'] }
];
D.nomesPet = ['Pipoca', 'Thor', 'Mel', 'Paçoca', 'Bolinha', 'Luna', 'Fred', 'Nina', 'Biscoito', 'Amora', 'Zeca', 'Pretinha', 'Feijão', 'Floquinho', 'Toddy', 'Princesa', 'Rex', 'Caramelo', 'Pandora', 'Tobias', 'Pirulito', 'Chiquinha', 'Bidu', 'Cacau', 'Sushi', 'Pudim', 'Floppa'];

/* doenças */
D.doencas = [
  { id: 'catapora', nome: 'Catapora', idade: [1, 12], p: 0.025, dano: 4, cura: 1, custo: 0, some: .9 },
  { id: 'gripe', nome: 'Gripe forte', idade: [0, 120], p: 0.03, dano: 5, cura: .95, custo: 150, some: .7 },
  { id: 'dengue', nome: 'Dengue', idade: [3, 120], p: 0.0125, dano: 10, cura: .9, custo: 400, some: .6 },
  { id: 'apendicite', nome: 'Apendicite', idade: [5, 60], p: 0.004, dano: 22, cura: .97, custo: 9000, some: 0, mata: .03 },
  { id: 'fratura', nome: 'Braço quebrado', idade: [4, 120], p: 0.01, dano: 8, cura: .98, custo: 1500, some: .4 },
  { id: 'enxaqueca', nome: 'Enxaqueca', idade: [12, 120], p: 0.0125, dano: 3, cura: .7, custo: 300, some: .2 },
  { id: 'costas', nome: 'Dor nas costas', idade: [25, 120], p: 0.02, dano: 3, cura: .65, custo: 900, some: .1 },
  { id: 'alergia', nome: 'Alergia', idade: [2, 120], p: 0.01, dano: 2, cura: .6, custo: 200, some: .15 },
  { id: 'insonia', nome: 'Insônia', idade: [16, 120], p: 0.0125, dano: 4, cura: .7, custo: 500, some: .2 },
  { id: 'pressao', nome: 'Pressão alta', idade: [35, 120], p: 0.0175, dano: 4, cura: .6, custo: 1200, some: 0, mata: .004 },
  { id: 'diabetes', nome: 'Diabetes', idade: [30, 120], p: 0.01, dano: 5, cura: .4, custo: 3000, some: 0, mata: .004 },
  { id: 'colesterol', nome: 'Colesterol alto', idade: [30, 120], p: 0.015, dano: 3, cura: .7, custo: 800, some: 0 },
  { id: 'artrite', nome: 'Artrite', idade: [50, 120], p: 0.015, dano: 4, cura: .4, custo: 2500, some: 0 },
  { id: 'coracao', nome: 'Doença do coração', idade: [45, 120], p: 0.011, dano: 9, cura: .5, custo: 60000, some: 0, mata: .035 },
  { id: 'rins', nome: 'Pedra nos rins', idade: [25, 120], p: 0.0075, dano: 8, cura: .92, custo: 7000, some: .2 },
  { id: 'pneumonia', nome: 'Pneumonia', idade: [0, 120], p: 0.006, dano: 14, cura: .85, custo: 5000, some: .2, mata: .03 },
  { id: 'cancer', nome: 'Câncer', idade: [30, 120], p: 0.0045, dano: 13, cura: .45, custo: 180000, some: 0, mata: .07 },
  { id: 'misterio', nome: 'Doença misteriosa da selva', idade: [10, 120], p: 0.001, dano: 16, cura: .3, custo: 90000, some: .1, mata: .09, viagem: true }
];

/* ----------------------- catálogo de finais -----------------------
   final = arquétipo da vida × causa da morte × fase da vida.
   Mais os finais raros, escritos à mão. */
D.fases = [
  { id: 'crianca', nome: 'na infância', ate: 12 }, { id: 'jovem', nome: 'na juventude', ate: 29 },
  { id: 'adulto', nome: 'na vida adulta', ate: 59 }, { id: 'idoso', nome: 'na velhice', ate: 89 }, { id: 'cent', nome: 'perto dos cem anos', ate: 999 }
];
D.arquetipos = [
  { id: 'presidente', titulo: 'Chefe da Nação', frase: 'governou o país inteiro' },
  { id: 'monarca', titulo: 'Majestade de Valdória', frase: 'usou a coroa até o fim' },
  { id: 'astro', titulo: 'Astro das Telas', frase: 'teve o nome brilhando nos cinemas' },
  { id: 'estrela_musica', titulo: 'Estrela da Música', frase: 'lotou estádios cantando' },
  { id: 'atleta', titulo: 'Lenda do Esporte', frase: 'ganhou tudo o que disputou' },
  { id: 'bilionario', titulo: 'Bilionário', frase: 'juntou uma fortuna absurda' },
  { id: 'cientista', titulo: 'Mente Brilhante', frase: 'mudou a ciência para sempre' },
  { id: 'medico', titulo: 'Salvador de Vidas', frase: 'salvou milhares de pessoas' },
  { id: 'jurista', titulo: 'Voz da Justiça', frase: 'decidiu os casos mais difíceis' },
  { id: 'influencer', titulo: 'Rosto da Internet', frase: 'teve milhões de seguidores' },
  { id: 'escritor', titulo: 'Pena de Ouro', frase: 'escreveu livros que todos leram' },
  { id: 'chef', titulo: 'Mestre da Cozinha', frase: 'cozinhou pratos inesquecíveis' },
  { id: 'artista', titulo: 'Gênio das Artes', frase: 'pintou obras de museu' },
  { id: 'astronauta', titulo: 'Viajante das Estrelas', frase: 'viu a Terra lá de cima' },
  { id: 'militar', titulo: 'Grande General', frase: 'comandou tropas inteiras' },
  { id: 'heroi', titulo: 'Herói da Cidade', frase: 'enfrentou perigos pelos outros' },
  { id: 'chefao', titulo: 'Chefão do Crime', frase: 'mandou no submundo' },
  { id: 'presidiario', titulo: 'Eterno Presidiário', frase: 'passou mais tempo atrás das grades do que fora' },
  { id: 'fugitivo', titulo: 'Fugitivo Lendário', frase: 'escapou da prisão e nunca mais foi pego' },
  { id: 'golpista', titulo: 'Rei da Malandragem', frase: 'viveu de golpes e trapaças' },
  { id: 'familia', titulo: 'Raiz de uma Grande Família', frase: 'criou uma família enorme' },
  { id: 'amor', titulo: 'Amor para a Vida Toda', frase: 'viveu um único grande amor' },
  { id: 'galanteador', titulo: 'Coração Inquieto', frase: 'teve amores demais para contar' },
  { id: 'solitario', titulo: 'Alma Solitária', frase: 'atravessou a vida quase sem ninguém' },
  { id: 'viajante', titulo: 'Cidadão do Mundo', frase: 'conheceu países sem fim' },
  { id: 'filantropo', titulo: 'Coração Generoso', frase: 'doou quase tudo o que ganhou' },
  { id: 'falido', titulo: 'Afogado em Dívidas', frase: 'terminou devendo para todo mundo' },
  { id: 'sortudo', titulo: 'Bilhete Premiado', frase: 'ganhou na loteria' },
  { id: 'genio', titulo: 'Gênio Incompreendido', frase: 'era brilhante, mas ninguém percebeu' },
  { id: 'professor', titulo: 'Mestre Querido', frase: 'ensinou gerações' },
  { id: 'tecnologia', titulo: 'Visionário da Tecnologia', frase: 'criou o futuro em código' },
  { id: 'politico', titulo: 'Político de Carreira', frase: 'viveu de campanha em campanha' },
  { id: 'empresario', titulo: 'Dono do Próprio Negócio', frase: 'construiu a própria empresa' },
  { id: 'bichos', titulo: 'Amigo dos Bichos', frase: 'teve uma casa cheia de bichos' },
  { id: 'atleta_amador', titulo: 'Corpo de Aço', frase: 'nunca faltou à academia' },
  { id: 'celebridade', titulo: 'Celebridade', frase: 'ficou famoso no país todo' },
  { id: 'escandalo', titulo: 'Rei dos Escândalos', frase: 'apareceu em todas as fofocas' },
  { id: 'trabalhador', titulo: 'Trabalhador Incansável', frase: 'trabalhou duro a vida toda' },
  { id: 'aposentado', titulo: 'Aposentadoria Tranquila', frase: 'descansou em paz depois de muito trabalho' },
  { id: 'estudioso', titulo: 'Eterno Estudante', frase: 'colecionou diplomas' },
  { id: 'nomade', titulo: 'Sem Lar Fixo', frase: 'nunca teve uma casa só sua' },
  { id: 'feliz', titulo: 'Vida Feliz', frase: 'sorriu quase todos os dias' },
  { id: 'triste', titulo: 'Vida Cinzenta', frase: 'carregou muita tristeza' },
  { id: 'curta', titulo: 'Vida Breve', frase: 'mal teve tempo de começar' },
  { id: 'comum', titulo: 'Vida Comum', frase: 'viveu uma vida simples e honesta' }
];
D.causas = [
  { id: 'velhice', nome: 'de velhice, dormindo', texto: 'morreu tranquilamente, dormindo' },
  { id: 'coracao', nome: 'do coração', texto: 'teve um problema no coração' },
  { id: 'cancer', nome: 'de câncer', texto: 'perdeu a luta contra o câncer' },
  { id: 'doenca', nome: 'de doença', texto: 'não resistiu a uma doença' },
  { id: 'pneumonia', nome: 'de pneumonia', texto: 'pegou uma pneumonia forte demais' },
  { id: 'misterio', nome: 'de doença misteriosa', texto: 'pegou uma doença que nenhum médico entendeu' },
  { id: 'carro', nome: 'em acidente de carro', texto: 'sofreu um acidente de carro' },
  { id: 'moto', nome: 'em acidente de moto', texto: 'caiu da moto numa curva' },
  { id: 'aviao', nome: 'em queda de avião', texto: 'estava no avião que caiu' },
  { id: 'afogado', nome: 'afogado', texto: 'se afogou no mar' },
  { id: 'raio', nome: 'atingido por um raio', texto: 'foi atingido por um raio' },
  { id: 'tubarao', nome: 'por um tubarão', texto: 'foi atacado por um tubarão' },
  { id: 'cobra', nome: 'por picada de cobra', texto: 'foi picado por uma cobra venenosa' },
  { id: 'queda', nome: 'numa queda', texto: 'caiu da escada' },
  { id: 'engasgo', nome: 'engasgado', texto: 'engasgou com um pedaço de bolo' },
  { id: 'cogumelo', nome: 'por cogumelo venenoso', texto: 'comeu um cogumelo do mato' },
  { id: 'prisao', nome: 'numa briga na prisão', texto: 'se meteu numa briga feia no pátio da prisão' },
  { id: 'crime', nome: 'num crime que deu errado', texto: 'morreu num assalto que deu errado' },
  { id: 'trabalho', nome: 'em acidente de trabalho', texto: 'sofreu um acidente no trabalho' },
  { id: 'missao', nome: 'em missão espacial', texto: 'nunca voltou de uma missão no espaço' },
  { id: 'esporte', nome: 'praticando esporte radical', texto: 'saltou de paraquedas e o paraquedas não abriu' },
  { id: 'cirurgia', nome: 'numa cirurgia plástica', texto: 'teve complicações numa cirurgia plástica' },
  { id: 'susto', nome: 'de susto', texto: 'levou um susto tão grande que o coração parou' },
  { id: 'cansaco', nome: 'de exaustão', texto: 'trabalhou até o corpo não aguentar' },
  { id: 'animal', nome: 'por um animal', texto: 'foi pisoteado por um cavalo bravo' },
  { id: 'avalanche', nome: 'numa avalanche', texto: 'foi soterrado por uma avalanche numa viagem' },
  { id: 'terremoto', nome: 'num terremoto', texto: 'estava viajando quando a terra tremeu' },
  { id: 'coco', nome: 'por um coco', texto: 'levou um coco na cabeça na praia' },
  { id: 'calor', nome: 'de insolação', texto: 'ficou tempo demais no sol forte' },
  { id: 'fogo', nome: 'num incêndio', texto: 'ficou preso num incêndio' },
  { id: 'duelo', nome: 'num desafio idiota', texto: 'aceitou um desafio idiota da internet' },
  { id: 'saude', nome: 'por saúde muito fraca', texto: 'deixou a saúde chegar a zero' },
  { id: 'tristeza', nome: 'de coração partido', texto: 'perdeu a vontade de viver depois de tanta tristeza' },
  { id: 'gato', nome: 'tropeçando no gato', texto: 'tropeçou no gato no meio da noite' },
  { id: 'patinete', nome: 'atropelado por um patinete', texto: 'foi atropelado por um patinete elétrico desgovernado' },
  { id: 'nascimento', nome: 'ao nascer', texto: 'não sobreviveu aos primeiros dias' }
];
// finais raros (escritos à mão): ganham prioridade quando acontecem
D.finaisRaros = [
  { id: 'r_120', titulo: 'Cento e Vinte Velas', texto: 'Chegou aos 120 anos. O bolo precisou de três mesas.' },
  { id: 'r_aniver', titulo: 'Parabéns pra Você', texto: 'Morreu no próprio aniversário, depois de apagar as velas.' },
  { id: 'r_bebe', titulo: 'Estrela Pequenina', texto: 'Partiu antes de dizer a primeira palavra.' },
  { id: 'r_presidente_crime', titulo: 'Do Palácio à Cela', texto: 'Foi presidente e depois foi preso. Os livros de história ainda discutem.' },
  { id: 'r_bilionario_falido', titulo: 'Do Topo ao Fundo', texto: 'Já foi bilionário e terminou devendo dinheiro.' },
  { id: 'r_loteria_falido', titulo: 'O Bilhete Amaldiçoado', texto: 'Ganhou na loteria e gastou tudo.' },
  { id: 'r_rei_ator', titulo: 'Rei de Verdade e de Mentira', texto: 'Foi rei de Valdória e também astro de cinema.' },
  { id: 'r_100_amigos', titulo: 'Amigo de Todo Mundo', texto: 'Teve mais de trinta amigos de verdade ao mesmo tempo.' },
  { id: 'r_10_filhos', titulo: 'Time de Futebol', texto: 'Teve dez filhos ou mais. O almoço de domingo parecia um festival.' },
  { id: 'r_5_casamentos', titulo: 'Sim, Sim, Sim, Sim, Sim', texto: 'Casou cinco vezes ou mais.' },
  { id: 'r_nunca_trabalhou', titulo: 'Nunca Bateu Ponto', texto: 'Chegou à velhice sem nunca ter trabalhado.' },
  { id: 'r_todos_diplomas', titulo: 'Doutor em Tudo', texto: 'Se formou em quatro faculdades ou mais.' },
  { id: 'r_imortal_pato', titulo: 'Quack Final', texto: 'Morreu de susto quando um pato entrou na sala.' },
  { id: 'r_geracoes', titulo: 'Dinastia', texto: 'Foi a quinta geração da mesma família ou mais.' },
  { id: 'r_fama_max', titulo: 'Todo Mundo Sabe Seu Nome', texto: 'Chegou à fama máxima.' },
  { id: 'r_karma_santo', titulo: 'Quase um Santo', texto: 'Nunca fez nada de errado. Nem furou fila.' },
  { id: 'r_karma_vilao', titulo: 'Vilão de Novela', texto: 'Fez tanta maldade que viraram filme sobre você.' },
  { id: 'r_espaco', titulo: 'Poeira de Estrelas', texto: 'Morreu no espaço, longe de tudo.' },
  { id: 'r_jovem_milionario', titulo: 'Milionário Antes dos 25', texto: 'Ficou milionário antes dos 25 anos, com o próprio trabalho.' },
  { id: 'r_tudo_perfeito', titulo: 'Vida Perfeita', texto: 'Morreu com felicidade, saúde, inteligência e aparência acima de 90.' },
  { id: 'r_zero_tudo', titulo: 'Fundo do Poço', texto: 'Terminou com felicidade e dinheiro no zero.' },
  { id: 'r_pets_10', titulo: 'Arca de Noé', texto: 'Teve dez bichos de estimação ou mais ao longo da vida.' },
  { id: 'r_carros_10', titulo: 'Garagem Sem Fim', texto: 'Teve dez carros ou mais ao mesmo tempo.' },
  { id: 'r_fugas_3', titulo: 'Ninguém Me Segura', texto: 'Fugiu da prisão três vezes.' },
  { id: 'r_viagens_20', titulo: 'Passaporte Cheio', texto: 'Fez vinte viagens internacionais ou mais.' },
  { id: 'r_crianca_genio', titulo: 'Pequeno Gênio', texto: 'Terminou a faculdade antes dos 20 anos.' },
  { id: 'r_medico_paciente', titulo: 'Casa de Ferreiro', texto: 'Era médico e morreu de uma doença que não tratou.' },
  { id: 'r_bombeiro_fogo', titulo: 'Até o Último Incêndio', texto: 'Era bombeiro e morreu num incêndio.' },
  { id: 'r_gato_gato', titulo: 'Traição Felina', texto: 'Tinha cinco gatos ou mais e morreu tropeçando num deles.' },
  { id: 'r_paises', titulo: 'Cidadão do Planeta', texto: 'Morou em cinco países ou mais.' },
  { id: 'r_moto_carro0', titulo: 'Sem Carteira, Sem Juízo', texto: 'Morreu num acidente sem nunca ter tirado a carteira de motorista.' }
];
D.totalFinais = () => D.arquetipos.length * D.causas.length * D.fases.length + D.finaisRaros.length;
})();
