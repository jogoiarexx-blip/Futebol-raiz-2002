'use strict';
// Futebol Raiz 2002 — src/data/clubs.js
const clubs=[['Palmeiras','PAL','#0f5c35','#ffffff',85],['União da Capital','UNI','#efefee','#242b34',80],['Rubro da Guanabara','RUB','#bb2537','#20212b',83],['Estrela da Serra','EST','#2363cb','#f3f5ff',76],['Tricolor dos Pampas','PAM','#39a9d7','#182c39',77],['Leões do Recife','REC','#c54725','#efcf53',74],['Aurora da Bahia','AUR','#3557c9','#ed4251',75],['Fortaleza do Sol','SOL','#ef9738','#173b64',73]];
const names=['Rafael','Diego','Luan','Breno','Caio','Vinícius','Gabriel','Juninho','Davi','Matheus','Rômulo','Igor','Murilo','Pedro','André','Tiago','Lucas','Danilo','Renan','Fábio','Wesley','Nicolas'];
const formation=[[-48,0,1,'GOL'],[-30,-23,2,'LD'],[-33,-8,3,'ZAG'],[-33,8,4,'ZAG'],[-30,23,6,'LE'],[-12,-15,5,'VOL'],[-10,15,8,'MC'],[3,0,10,'MEI'],[16,-23,7,'PD'],[22,0,9,'CA'],[16,23,11,'PE']];

// V0.4: Brazilian competitions, persistent editor and tactical squads.
const additions=[
['Ferroviário Paulista','FER','#a52b36','#ffffff',79],['Bandeirantes FC','BAN','#254886','#ffffff',81],['Alvinegro da Vila','VIL','#eeeeee','#222222',82],['Atlético Mineiro do Sul','AMS','#252525','#eeeeee',80],['Cruzeiro da Montanha','MON','#2854ad','#ffffff',79],['Esportivo da Fronteira','FRO','#a62d32','#ffffff',77],['Mar Azul FC','MAZ','#126b86','#eeeeee',75],['Operário da Mata','OMA','#6a242a','#eeeeee',74],['Clube do Cerrado','CER','#277d48','#eeeeee',76],['Independente do Norte','IND','#d4b23b','#263348',73],['Rio Branco da Costa','RBC','#eeeeee','#222222',74],['Atlético das Dunas','DUN','#b32f3d','#243d70',75],
['Comercial do Interior','COM','#b63837','#222222',70],['Portuário Santista','POR','#145c77','#f5f5f5',71],['Grêmio da Mogiana','MOG','#286c43','#ffffff',72],['Noroeste Estrelado','NOR','#9b3032','#ffffff',69],['Nacional do Triângulo','NAT','#304f9b','#eeeeee',70],['Vila do Ouro','OUV','#dfbc38','#242424',71],['Serra Verde FC','SVE','#247044','#eeeeee',68],['Atlético da Chapada','CHA','#214f89','#ffffff',70],['União Pantaneira','PAN','#9c392f','#eeeeee',68],['Esportivo do Iguaçu','IGU','#394b99','#ffffff',72],['Guarani das Missões','MIS','#2d7c45','#eeeeee',70],['Rubro do Litoral','RLI','#b92f37','#222222',72],['Pioneiros do Oeste','PIO','#e4a338','#24394c',69],['Estrela de Alagoas','EAL','#346ab5','#eeeeee',70],['Atlético do Sertão','SER','#b03539','#eeeeee',68],['União do Maranhão','UMA','#24855a','#ffffff',71],['Falcões do Pará','FAP','#234a91','#ffffff',72],['Rio Negro da Amazônia','RNA','#252525','#f5f5f5',71],['Atlético do Acre','ACR','#b33733','#eeeeee',67],['Sol do Tocantins','STO','#e8c23c','#263f65',68]];
clubs.push(...additions);
const stateCodes=['SP','DF','RJ','MG','RS','PE','BA','CE','SP','SP','SP','MG','MG','RS','SC','MG','GO','PA','ES','RN','SP','SP','SP','SP','MG','MG','MG','BA','MS','PR','RS','SC','PR','AL','PE','MA','PA','AM','AC','TO'];
const towns=[['SP','Sorocaba'],['SP','Franca'],['SP','Jundiaí'],['SP','Bauru'],['RJ','Niterói'],['RJ','Petrópolis'],['RJ','Campos'],['RJ','Volta Redonda'],['MG','Uberaba'],['MG','Montes Claros'],['MG','Ipatinga'],['RS','Pelotas'],['RS','Bagé'],['RS','Santa Maria'],['PR','Maringá'],['PR','Cascavel'],['PR','Londrina'],['SC','Blumenau'],['SC','Lages'],['SC','Joinville'],['BA','Ilhéus'],['BA','Juazeiro'],['BA','Feira de Santana'],['PE','Caruaru'],['PE','Petrolina'],['CE','Sobral'],['CE','Juazeiro do Norte'],['CE','Crato'],['GO','Anápolis'],['GO','Rio Verde'],['GO','Catalão'],['DF','Gama'],['DF','Taguatinga'],['MS','Dourados'],['MS','Corumbá'],['MS','Três Lagoas'],['ES','Colatina'],['ES','Linhares'],['ES','Guarapari'],['RN','Mossoró'],['RN','Caicó'],['RN','Parnamirim'],['AL','Arapiraca'],['AL','Palmeira dos Índios'],['AL','Penedo'],['MA','Imperatriz'],['MA','Caxias'],['MA','Bacabal'],['PA','Santarém'],['PA','Marabá'],['AM','Manacapuru'],['AM','Parintins'],['AM','Itacoatiara'],['AC','Cruzeiro do Sul'],['AC','Sena Madureira'],['AC','Tarauacá'],['TO','Araguaína'],['TO','Gurupi'],['TO','Porto Nacional'],['PB','Campina Grande'],['PB','Patos'],['PB','Sousa'],['PI','Parnaíba'],['PI','Picos']];
const palette=['#a73536','#2263a0','#267b49','#663e85','#c79025','#272a35'];
for(let [i,[uf,city]] of towns.entries()){let id=clubs.length;clubs.push([city+' Esportivo','C'+i.toString(36).padStart(2,'0').toUpperCase(),palette[i%6],'#eeeeee',id<60?66+i%7:57+i%10]);stateCodes.push(uf)}
const foreignCities=['Buenos Aires','Rosário','Córdoba','Mendoza','Montevidéu','Salto','Assunção','Encarnación','Santiago','Valparaíso','Lima','Cusco','Quito','Guayaquil','Bogotá','Medellín','Cali','La Paz','Santa Cruz','Caracas','Maracaibo','Tucumán','Mar del Plata','Paysandú','Concepción','Arequipa','Cuenca','Barranquilla'];
for(let j=0;j<56;j++)clubs.push([foreignCities[j%28]+(j<28?' União':' Atlético'),'I'+j.toString(36).padStart(2,'0').toUpperCase(),palette[j%6],'#eeeeee',68+j%15]);
for(let [j,city] of ['Londres','Madrid','Milão','Tóquio','Cairo','Cidade do México','Auckland'].entries())clubs.push([city+' Estrelas','M0'+j,palette[j%6],'#eeeeee',77+j%7]);
const domesticIds=Array.from({length:104},(_,i)=>i);
function clubLabel(i){return i<20?'A':i<40?'B':i<60?'C':i<104?'D':'INT'}

// Original fictional alviverde identity. Stable ID 0 preserves competition and save references.
const valeClubId=0;
const valeAthletes=[
 ['Marcos Valente',81,64,83,72,91],
 ['Rafael Monteiro',85,72,84,85,48],
 ['Gustavo Barreto',80,68,81,90,48],
 ['Murilo Azevedo',80,69,82,87,48],
 ['Caio Lacerda',87,74,84,83,48],
 ['Danilo Siqueira',82,77,89,89,48],
 ['Bruno Esteves',82,79,86,84,48],
 ['Lucas Veiga',84,89,91,76,48],
 ['Gabriel Nogueira',89,84,84,72,48],
 ['Pedro Ferraz',85,90,80,73,48],
 ['Vinícius Duarte',90,84,83,71,48],
 ['André Batista',76,63,77,68,83],
 ['Renan Tavares',78,66,77,84,48],
 ['Igor Almeida',83,70,81,82,48],
 ['Mateus Rocha',80,76,85,83,48],
 ['Davi Campos',85,81,86,74,48],
 ['Wesley Ramos',89,80,79,69,48],
 ['Breno Martins',82,86,77,70,48]
];

// Fictional rival IDs: no club reorder or save migration required.
const palmeirasRivals={1:'Clássico alviverde e alvinegro',8:'Clássico paulista',9:'Clássico paulista',10:'Clássico da Vila'};
function palmeirasDerby(home,away){if(home===valeClubId)return palmeirasRivals[away]||'';if(away===valeClubId)return palmeirasRivals[home]||'';return ''}
